// @window 390,844
// @phone true
// Firestore clips (owner 05.12, approved): a camera suggestion's evidence.clip → camera/clip_<slot>_<k> Bytes chunks, reassembled
// and checked (item_id, sha256_16 of the whole file, k / n, the exact keys, centre in the item's window ±60 s, an MP4) before it
// plays; nothing fetched before her tap; a suggestion with no clip is not a normal question (no play button, said plainly).
// Synthetic bytes only.
(async function(){
  try {
    const subs = {}, got = []; let DOCS = {};
    let T = Date.now();
    const mk = n => { const u = new Uint8Array(n); for(let i = 0; i < n; i++) u[i] = (i * 31 + 7) & 255; u.set([0, 0, 0, 24, 0x66, 0x74, 0x79, 0x70], 0); return u; };
    const hex16 = async u => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', u)).slice(0, 8), b => b.toString(16).padStart(2, '0')).join('');
    const B = u => ({ toUint8Array: () => u, toBase64: () => '' });
    const FILE = mk(150000), SHA = await hex16(FILE), N = 3, SL = 2;
    const C0 = T - 20*MIN, link = { slot: SL, sha256_16: SHA, n: N, t_start_ms: C0 - 6000, t_end_ms: C0 + 6000, centre_ms: C0 };
    const chunk = (k, o = {}) => ({ schema: 'cam-clip/1', cam: 'cam1', k, n: N, clip_id: `clip_${SL}_${SHA}`, item_id: 'sug_a', sha256_16: SHA, mime: 'video/mp4',
      bytes: B(FILE.slice(k * 61440, Math.min(FILE.length, (k + 1) * 61440))), t_start_ms: link.t_start_ms, t_end_ms: link.t_end_ms, centre_ms: C0, expires_at: T + 48*HOUR, ...o });
    const put = (o = {}) => { DOCS = {}; for(let k = 0; k < N; k++) DOCS[`clip_${SL}_${k}`] = chunk(k, o[k] || {}); };
    const SUG = (id, ts, o = {}) => ({ id, kind: 'eating_suggestion', ts, lo: ts - 60000, hi: ts + 60000, confidence: .9, image_id: null, image_ts: null, ir: false,
      status: 'active', validated: false, model_version: 'eat-frozen-test', created_at: T, evidence: { frames: 10, camera: 'cam1' }, ...o });
    const SDOC = list => ({ schema: 'cam-suggestions/1', enabled: true, disabled: false, lighting: { cam1: 'day', cam2: 'day' }, suggestions: list, note: 'synthetic', published_at: Date.now(), model_version: 'eat-frozen-test' });
    const sugs = async d => { if(subs.suggestions) subs.suggestions(d, false); await wait(3); render(); await wait(2); };
    const fresh = async () => { reset(); localStorage.removeItem('pets-timers-v1-cam'); got.length = 0;
      fb = { auth:{ currentUser:{} }, camDoc: (n, on) => { subs[n] = on; return () => { delete subs[n]; }; }, camGet: async n => { got.push(n); return n.startsWith('clip_') ? (DOCS[n] || null) : null; }, camMerge: async () => {} };
      CAMJ.fbLocal = {}; CAMJ.ev0 = []; CAMJ.sev = []; CAMJ.ev = []; CAMJ.ready = CAMJ.sready = false; T = Date.now(); seed([]); serverSeen = true; pet = 'kishmish'; view = 'now'; render(); await wait(2);
      if(subs.feedback) subs.feedback({ decisions: {} }, false); await wait(1); };
    const clipGets = () => got.filter(n => n.startsWith('clip_')).length;

    await fresh(); put();
    await sugs(SDOC([SUG('sug_a', C0, { episode_id: 'eat_1', evidence: { frames: 10, camera: 'cam1', clip: link } })]));
    const btn = document.querySelector('[data-clip^="fc:sug_a:"]');
    ok('a suggestion with a clip shows a play button, and nothing is fetched before the tap', !!btn && clipGets() === 0);
    const key = btn && btn.dataset.clip;
    const r = await fcFetch(key);
    ok('the clip is reassembled from its ' + N + ' chunks and verified (sha256_16 of the whole file) ' + JSON.stringify({ ok: r.ok, why: r.why, bytes: r.bytes }), r.ok && r.bytes === FILE.length && r.blob.type === 'video/mp4' && r.start === link.t_start_ms && r.end === link.t_end_ms && clipGets() === N);
    const bad = async (o, why, tag) => { put(o); const z = await fcFetch(key); ok(tag + ' → no video (' + JSON.stringify(z) + ')', !z.ok && z.why === why); };
    await bad({ 1: { item_id: 'sug_other' } }, 'bad', 'a chunk of another item');
    await bad({ 0: { bytes: B(mk(61440).map((v, i) => i === 100 ? v ^ 1 : v)) } }, 'bad', 'a changed byte (hash mismatch)');
    await bad({ 2: { k: 1 } }, 'bad', 'a chunk out of order');
    await bad({ 0: { extra: 1 } }, 'bad', 'an extra field');
    await bad({ 1: { expires_at: T - 1000 } }, 'bad', 'an expired chunk');
    put(); delete DOCS[`clip_${SL}_1`]; { const z = await fcFetch(key); ok('a missing chunk → no video, "no longer kept" (' + z.why + ')', !z.ok && z.why === 'expired'); }
    // the tap: fetched then, played from a blob
    put(); got.length = 0; btn.click(); await wait(4);
    ok('her tap fetches it and opens the player (' + JSON.stringify({ st: CLIP.st, f: CLIP.fail[key], key: CLIP.key === key }) + ')', clipGets() === N && (CLIP.st === 'ok' || CLIP.fail[key] === 'decode') && CLIP.fail[key] !== 'bad');
    clipClose(true);

    // a centre outside the item's own window: never played
    await fresh(); put();
    await sugs(SDOC([SUG('sug_a', C0 + 10*MIN, { episode_id: 'eat_2', evidence: { frames: 10, camera: 'cam1', clip: link } })]));
    { const b2 = document.querySelector('[data-clip^="fc:sug_a:"]'), z = b2 ? await fcFetch(b2.dataset.clip) : { ok: true }; ok('a clip centred outside the detection\'s window is not played', !z.ok && z.why === 'bad'); }

    // no clip: not a normal question — no play button on a still, said plainly
    await fresh(); put();
    await sugs(SDOC([SUG('sug_b', T - 5*MIN, { episode_id: 'eat_3' })]));
    const sc = (b => { b.querySelectorAll('script,style,template,[hidden]').forEach(x => x.remove()); return b.textContent; })(document.body.cloneNode(true));   // the rendered screen, not the page's source
    ok('a suggestion with no clip: no play button, "אין סרטון לאימות" said once (' + JSON.stringify({ n: (sc.match(/אין סרטון לאימות/g) || []).length, clip: [...document.querySelectorAll('[data-clip]')].map(b => b.dataset.clip), q: /אכלה ב/.test(sc), where: [...document.querySelectorAll('.fc-none')].map(n => { const out = []; for(let e = n.parentElement; e && e !== document.body && out.length < 4; e = e.parentElement) out.push((e.id ? '#' + e.id : '') + '.' + String(e.className || '').split(' ').slice(0, 2).join('.')); return out.join('<'); }), hidden: [...document.querySelectorAll('.fc-none')].map(n => !!n.closest('[hidden],template')) }) + ')', !document.querySelector('[data-clip]') && (sc.match(/אין סרטון לאימות/g) || []).length === 1 && clipGets() === 0);
    done();
  } catch(e){ crashed(e); }
})();
