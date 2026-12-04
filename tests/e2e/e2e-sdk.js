// Fake Firebase SDK for the e2e harness: documents live in tests/e2e/server.py (same origin), reached with fetch / long-poll.
// Signed in as a fixed user. window.__e2e.offline = true makes every request fail (a phone with no connection).
// A small per-profile cache (localStorage) lets onSnapshot send a fromCache snapshot first, like Firestore's persistent cache.
window.__e2e = { offline: (()=>{ try { return localStorage.getItem('__e2e_offline') === '1'; } catch(e){ return false; } })(), reqs: 0, tx: 0, txRetry: 0, sets: 0, user: { email: 'e2e@example.com', uid: 'e2e-uid' }, listeners: [], subs: 0, delayTx: 0 };
const FAKE = (() => {
  const E = window.__e2e, sleep = ms => new Promise(r => setTimeout(r, ms));
  const call = async (path, opt) => { if(E.offline) throw { code: 'unavailable' }; E.reqs++; const r = await fetch(path, opt); return r; };
  const jget = async p => (await call(p)).json();
  const jpost = async (p, b) => { const r = await call(p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }); return { status: r.status, body: await r.json() }; };
  const cacheKey = p => '__e2e_cache:' + p;
  const snapOf = (data, fromCache) => ({ metadata: { fromCache: !!fromCache, hasPendingWrites: false }, exists: () => data != null, data: () => JSON.parse(JSON.stringify(data)) });
  // ONE long-poll for all listeners of the page (Chrome allows only 6 connections per host)
  const subs = new Set(); let loop = 0, ctl = null;
  const kick = () => { if(ctl) ctl.abort(); if(!loop) pump(); };
  const pump = async () => {
    loop = 1;
    while(subs.size){
      const since = {}; for(const s of subs) since[s.path] = Math.min(since[s.path] === undefined ? 1e18 : since[s.path], s.since);
      ctl = new AbortController();
      try {
        if(E.offline) throw { code: 'unavailable' };
        const r = await fetch('/watchm', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ since }), signal: ctl.signal });
        const j = await r.json(); E.reqs++;
        for(const [path, c] of Object.entries(j.changes || {})){
          try { localStorage.setItem(cacheKey(path), JSON.stringify({ data: c.data })); } catch(e){}
          for(const s of [...subs]) if(s.path === path && s.since !== c.ver){ s.since = c.ver; s.ok(snapOf(c.data, false)); }
        }
      } catch(e){ if(e && e.name === 'AbortError') continue; await sleep(300); }
    }
    loop = 0;
  };
  return {
    app: { initializeApp: () => ({}) },
    auth: { getAuth: () => ({ get currentUser(){ return E.user; } }), GoogleAuthProvider: function(){}, signInWithPopup: async () => {}, signInWithRedirect: async () => {}, getRedirectResult: async () => null,
            signOut: async () => {}, onAuthStateChanged: (a, f) => { E.listeners.push(f); setTimeout(() => f(E.user), 10); return () => {}; } },
    firestore: {
      initializeFirestore: () => ({}), persistentLocalCache: () => ({}), persistentMultipleTabManager: () => ({}), getFirestore: () => ({}),
      doc: (s, ...parts) => ({ path: parts.join('/') }),
      onSnapshot: (ref, opts, ok, err) => {
        if(typeof opts === 'function'){ err = ok; ok = opts; opts = {}; }
        const meta = !!(opts && opts.includeMetadataChanges), sub = { path: ref.path, ok, since: -1 }; E.subs++;
        let cached = null; try { cached = localStorage.getItem(cacheKey(ref.path)); } catch(e){}
        if(cached !== null && meta) setTimeout(() => { try { if(subs.has(sub)) ok(snapOf(JSON.parse(cached).data, true)); } catch(e){} }, 0);
        subs.add(sub); kick();
        return () => { subs.delete(sub); E.subs--; kick(); };
      },
      getDocFromServer: async ref => { const r = await jget('/doc?path=' + encodeURIComponent(ref.path)); return snapOf(r.data, false); },
      setDoc: async (ref, data, opt) => { E.sets++; const r = await jpost('/set', { path: ref.path, data: JSON.parse(JSON.stringify(data)), merge: !!(opt && opt.merge), who: 'app' }); if(r.status !== 200) throw { code: 'unavailable' }; },
      runTransaction: async (store, fn) => {
        for(let i = 0; i < 6; i++){
          let got = null; const out = {};
          const tx = { get: async ref => { const r = await jget('/doc?path=' + encodeURIComponent(ref.path)); got = { ref, ver: r.ver }; if(E.delayTx) await sleep(E.delayTx); return snapOf(r.data, false); },
                       set: (ref, data) => { out.ref = ref; out.data = data; } };
          const res = await fn(tx);
          const r = await jpost('/tx', { path: out.ref.path, expect: got.ver, data: JSON.parse(JSON.stringify(out.data)), who: 'app' });
          if(r.status === 200){ E.tx++; return res; }
          E.txRetry++;
        }
        throw { code: 'aborted' };
      }
    }
  };
})();
// per-profile defaults: a signed-in phone that picked a user, so commit() stamps entries
try { if(!localStorage.getItem('pets-timers-v1-user')) localStorage.setItem('pets-timers-v1-user', 'shai'); } catch(e){}
