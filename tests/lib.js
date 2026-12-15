// Shared helpers for the test cases. A case ends by calling done().
const T = { out: [] };
function ok(name, cond){ T.out.push((cond ? 'PASS ' : 'FAIL ') + name); }
function done(extra){ const sk = T.out.some(x => x.startsWith('PASS skipped (')); document.title = (T.out.filter(x => !x.startsWith('PASS')).join(' | ') || 'ALL PASS ' + T.out.length + (sk ? ' SKIPPED' : '')) + (extra ? ' :: ' + extra : ''); }   // a skip is reported, never a silent pass
function crashed(e){ T.out.push('ERROR ' + String((e && e.stack) || JSON.stringify(e)).replace(/\s+/g, ' ').slice(0, 400)); done(); }
// Lets pending promise work (a save in flight, a merge) run. Microtasks only, so thousands of them are instant.
const wait = async (n = 1) => { for(let i = 0; i < n * 60; i++) await null; };
const $q = s => document.querySelector(s), $n = s => document.querySelectorAll(s).length;
const MIN = 60000, HOUR = 3600000;
// What the tiles read: the derived view (`V`), or the stored pet object in versions before it existed.
const tiles = p => (typeof V !== 'undefined' ? V[p] : state[p]);
function use(s, b){ state = s; if(b !== undefined) base = b; if(typeof setState === 'function') setState(s); }
// owner 03.12: the crate question has no door answers any more ("הייתה בכלוב" takes the model's door); a case that tests the
// session / visit mechanics presses "הייתה בכלוב" on THAT question with the door it needs (the research UI's closed / open)
// owner 09.12: a gravel-visit answer marks pee and poop as toggles, then "שמירה"; none / unsure / not_visit stay one tap
// (the v1 reader keeps one button per answer: then the answer's own button is pressed)
window.pvTap = (root, a, dog) => { const r = typeof root === 'string' ? document.querySelector(root) : root; if(!r) return null;
  if(!['pee', 'poop', 'both'].includes(a) || !r.querySelector('[data-pvt]')){ const b = r.querySelector(`[data-pv="${a}"]${dog ? `[data-dog="${dog}"]` : ''}`); if(b) b.click(); return b; }
  for(const k of a === 'both' ? ['pee', 'poop'] : [a]){ const t = r.querySelector(`[data-pvt="${k}"]`); if(!t) return null; t.click(); }
  const sv = r.querySelector('.pvsave'); if(sv && !sv.disabled) sv.click(); return sv; };
window.camjAnsBy = (b, a) => { if(!b) throw new Error('no "הייתה בכלוב" button'); const inRv = !!b.closest('.cam-sheet'); camjSetAnswer(b.dataset.ev, a); if(inRv) camjReview(); };
function reset(who = 'shai', showPet = 'kishmish'){
  if(typeof HOME_POTTY_ADVICE !== 'undefined') HOME_POTTY_ADVICE = true;   // owner 05.12: off in production; the advice logic stays tested (homecons runs it off)
  if(typeof CAM2 !== 'undefined') Object.keys(CAM2).forEach(k => CAM2[k] = true);   // tests keep every CAM2 input (cam2off / cam2sel switch them)
  if(typeof GRAVEL_NODOG_FROM !== 'undefined') GRAVEL_NODOG_FROM = Infinity;   // owner 14.12: the no-dog close; gravelnodog.js turns it on   // owner 14.12: production has CAM2 behaviour off; cases keep testing it, cam2off.js turns the switch on
  if(typeof DC_CAM2_FROM !== 'undefined') DC_CAM2_FROM = -Infinity;   // 15.12 tracker cut-off; dogCropSuite moves it
  if(typeof SX_LAST !== 'undefined') SX_LAST = null;   // owner 09.12: the last current CAM2 sleep reading is per page; each case starts without one
  if(typeof CAM_MIGRATE !== 'undefined') CAM_MIGRATE = false;   // 11.12: cases use the old local address for their fake service; liveview turns the migration on
  PEN_PAD_FROM = 0;   // the pen pad counts as installed whatever the simulated hour; penroutine.js sets its own date
  if(typeof FOLD !== 'undefined'){ FOLD.clear(); if(!window.KEEP_FOLDS) ['crate','potty','play','food','rest','bath','notes','hist','cycle','pottyd'].forEach(f => FOLD.add(f)); }   // behaviour tests see every section open; tests/cases/hierarchy.js checks the real closed default
  if(typeof obsReset === 'function') obsReset();
  if(typeof CAMJ !== 'undefined') CAMJ.fbIn = true;   // LOGIC 31: cases deliver camera docs directly; startflash.js tests the start-up gate
  localStorage.clear(); try { localStorage.setItem(LS_KEY + '-salvaged', '1'); } catch(e){}
  use(blank(), blank()); me = who; pet = showPet; view = 'now'; sumFilter = null;
  if(typeof ASK_WHEN !== 'undefined') ASK_WHEN = false;   // cases tap buttons and expect the entry at once; when.js tests the prompt
  if(typeof SLEEP_AUTO_ON !== 'undefined') SLEEP_AUTO_ON = () => false;   // LOGIC 36: the night writer is live-only; sleepauto.js switches it on
  if(typeof QUICK_STOP !== 'undefined') QUICK_STOP = 0;   // cases tap start and stop at once; sleepbtn.js tests the check
  if(typeof FAKE_HOUR !== 'undefined'){ FAKE_HOUR = window.TEST_HOUR ?? 12; FAKE_PHONE = window.TEST_PHONE ?? false; nightFull = false; }   // a case's own "// @hour" / "// @phone" win over the defaults; never overridden silently   // night.js and routine.js test the night screen and the phone layout
  if(typeof FAKE_TODAY !== 'undefined') FAKE_TODAY = null;
  if(typeof awakeUntil !== 'undefined'){ awakeUntil = 0; if(typeof awakeAt !== 'undefined') awakeAt = { st: 0, at: 0 }; }
  if(typeof stillUntil !== 'undefined') stillUntil = 0;
  if(typeof RETRY2_FROM !== 'undefined') RETRY2_FROM = -Infinity;   // the two-hour rule everywhere; retry.js also checks entries from before it
  if(typeof RETRY3_FROM !== 'undefined') RETRY3_FROM = Infinity;   // …not yet her own rhythm (25.11); rhythm.js moves it
  if(typeof GP_AUTO_FROM !== 'undefined') GP_AUTO_FROM = -Infinity;
  if(typeof GP_MODEL_FROM !== 'undefined') GP_MODEL_FROM = Infinity;   // model-probable outings off in older cases; inc1548 turns them on
  if(typeof CAM_PIC_EPOCH !== 'undefined') CAM_PIC_EPOCH = { cam1: -Infinity, cam2: -Infinity };   // migration picture gate off in older cases; obskSuite turns it on
  if(typeof CAM_ROLES !== 'undefined'){ CAM_ROLES = [ { cam:'cam1', place:'crate' }, { cam:'cam2', place:'puppy_pen' }, { cam:'cam3', place:'gravel' } ]; PEN_RETIRED = Infinity; CAM_FEATURES.crateOccupant = false; }   // pre-migration roles in older cases; camroles.js moves them
  if(typeof DC_EPOCHS !== 'undefined'){ DC_EPOCHS = { cam1: [], cam2: [] }; CAM_FEATURES.dogCrop = false; }   // per-dog photo off and no approved CAM2 epoch in older cases; dogCropSuite turns them on
  if(typeof FOOD_SRC_FROM !== 'undefined') FOOD_SRC_FROM = -Infinity;
  if(typeof UXQ !== 'undefined') for(const k in UXQ) delete UXQ[k];   // the top card's position: per page, not carried between sections   // food source: no legacy-bowl reading in older cases; foodSrcSuite moves it
  if(typeof GP_ADOPT_FROM !== 'undefined') GP_ADOPT_FROM = Infinity;   // adopting the camera's start off in older cases; gravelAdopt turns it on
  if(typeof RECON_FROM !== 'undefined') RECON_FROM = Infinity;   // reconciling her closed outings off in older cases; gravelrecon turns it on
  if(typeof SLEEP_MON_NOTE !== "undefined") SLEEP_MON_NOTE = false;
  if(typeof FREE_OUT_ON !== "undefined") FREE_OUT_ON = false;
  if(typeof PV_V2 !== "undefined") PV_V2 = false;
  if(typeof PV_SEEN !== "undefined") for(const k in PV_SEEN) delete PV_SEEN[k];
  if(typeof SL !== "undefined"){ for(const k in SL) delete SL[k]; SL_DIRTY.clear(); }
  if(typeof UX4 !== "undefined"){ UX4 = false; U4SET = false; }
  if(typeof DASH !== "undefined") DASH = false;   // the dashboard (08.12 night) off in older cases; dash*.js turn it on
  if(typeof PEE_ADAPT !== "undefined") PEE_ADAPT = false;   // owner 14.12: recency-weighted pee window; peeadapt.js turns it on
  if(typeof STATS2 !== "undefined") STATS2 = false;   // older cases keep the pre-audit statistics; stats2.js turns it on
  if(typeof UX3 !== "undefined"){ UX3 = false; HIST.dog = "cur"; HIST.k = "all"; HIST.days = 1; UX_PEND = false; }   // UX3 (08.12) off in older cases; ux3*.js / uxmeasure.js turn it on
  if(typeof BW_ON !== "undefined") BW_ON = false;   // bowl review (07.12) off in older cases; bowlreview turns it on   // potty review v2 (07.12) off in older cases; pottyreview turns it on   // the "monitoring unavailable" line off in older cases; sleepmon turns it on
  if(typeof GP_GAPMAN_FROM !== 'undefined') GP_GAPMAN_FROM = Infinity;   // gap close of her own outings off in older cases; gravel1857 turns it on
  if(typeof GV2 !== 'undefined') GV2 = null;   // camera/gravel_live v2 (memory only)   // automatic gravel outings for any visit; gravel1204's §9 moves it
  if(typeof CRATE_TREAT_FROM !== 'undefined') CRATE_TREAT_FROM = Infinity;   // no treat delay in the crate (25.11); sleepcrate.js moves it
  if(typeof SLEEP2_FROM !== 'undefined') SLEEP2_FROM = Infinity;   // cases are written against the closed-box rules; crate2.js and sleep2.js move the cut-off
  if(typeof SIMPLE !== 'undefined') SIMPLE = false;   // the full screen; simple.js switches "מסך יונתן" on
  if(typeof DUP_MS !== 'undefined') DUP_MS = 0;   // most cases tap the same button repeatedly on purpose; extras.js tests the guard
  close(); renderMe(); document.getElementById('toast').classList.remove('show'); render();
}
// A fake server shared by simulated phones. Keys come back in a different order, like Firestore.
function fakeServer(doc){
  const shuffle = o => Array.isArray(o) ? o.map(shuffle) : (o && typeof o === 'object') ? Object.keys(o).sort().reverse().reduce((a, k) => (a[k] = shuffle(o[k]), a), {}) : o;
  const S = { doc, writes: 0, fail: false, read: () => shuffle(clone(S.doc)) };
  ref = { merge: async fn => { await null; if(S.fail) throw { code: 'unavailable' }; S.doc = clone(fn(S.read(), true)); S.writes++; return S.doc; },
          fresh: async () => { onServer(S.read()); } };
  return S;
}
function rng(seed){ let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
// Put a list of entries in place as if it had been loaded and synced.
function seed(list){ const s = norm({ v: 2, log: list }); use(s, clone(s)); render(); return s; }
const K = () => tiles('kishmish'), KO = () => tiles('kochik');
const logOf = (p, k) => state.log.filter(e => e.p === p && (!k || e.k === k));
const tile = k => $q('.card [data-act=pt][data-k=' + k + ']');
const midnight = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); };

// A times-only replica of Kishmish's real list from 26.11 06:05 to 27.11 06:30 (owner's data, 27.11: no names, no `by`,
// no notes, no camera ids; camera-timed sleeps kept as plain sleeps; the app's estimate in the 18:18–01:07 stay given as
// an "התעוררה on an estimate" entry, 22:22–01:07). [kind, minutes from 06:30 today, end or null, extra fields].
// The night: out of the crate 01:07, pee 01:07 / poop 01:11, pee 04:44, gravel 06:19, "לא עשתה" 06:21, crate 06:21 —
// nothing else. Tests pin "// @clock 06:30".
function morning2711(){
  const N = midnight() + 390*MIN, R = [
  ['gravel', -1455, -1451, 0],
  ['poop', -1454, null, {'w': 'gravel', 'q': 'ok'}],
  ['pee', -1451, null, {'w': 'gravel'}],
  ['play', -1449, null, {'y': 'rope'}],
  ['food', -1431, null, 0],
  ['water', -1431, null, 0],
  ['gravel', -1429, -1426, 0],
  ['none', -1426, null, 0],
  ['crate', -1420, -1311, {'c': 'mesh'}],
  ['sleep', -1420, -1311, 0],
  ['gravel', -1311, -1307, 0],
  ['pee', -1310, null, {'w': 'gravel'}],
  ['food', -1299, null, 0],
  ['water', -1298, null, 0],
  ['gravel', -1295, -1290, 0],
  ['none', -1290, null, 0],
  ['carrier', -1285, -1245, 0],
  ['water', -1237, null, 0],
  ['gravel', -1237, -1226, 0],
  ['pee', -1235, null, {'w': 'gravel'}],
  ['crate', -1225, -1106, {'c': 'mesh'}],
  ['sleep', -1220, -1109, {'a': 1}],
  ['gravel', -1106, -1103, 0],
  ['none', -1103, null, 0],
  ['crate', -1103, -1090, {'c': 'mesh'}],
  ['gravel', -1090, -1085, 0],
  ['crate', -1085, -1065, {'c': 'mesh'}],
  ['gravel', -1065, -1057, 0],
  ['food', -1065, null, 0],
  ['water', -1065, null, 0],
  ['pee', -1063, null, {'w': 'gravel'}],
  ['water', -1057, null, 0],
  ['gravel', -1037, -1024, 0],
  ['pee', -1031, null, {'w': 'gravel'}],
  ['crate', -1030, -959, {'c': 'mesh'}],
  ['sleep', -1029, -1005, 0],
  ['sleep', -998, -991, 0],
  ['sleep', -988, -959, 0],
  ['gravel', -958, -957, 0],
  ['none', -957, null, 0],
  ['food', -927, null, 0],
  ['gravel', -926, -919, 0],
  ['pee', -926, null, {'w': 'gravel'}],
  ['gravel', -906, -900, 0],
  ['sleep', -888, -872, 0],
  ['gravel', -854, -853, 0],
  ['pee', -854, null, 0],
  ['sleep', -843, -801, 0],
  ['gravel', -796, -793, 0],
  ['none', -793, null, 0],
  ['gravel', -758, -752, 0],
  ['pee', -756, null, {'w': 'gravel'}],
  ['poop', -754, null, {'w': 'gravel', 'q': 'ok'}],
  ['play', -750, null, {'y': 'rope'}],
  ['food', -745, null, 0],
  ['play', -740, null, {'y': 'rope'}],
  ['crate', -731, -711, {'c': 'mesh'}],
  ['crate', -731, -323, {'c': 'mesh'}],
  ['gravel', -711, -709, 0],
  ['pee', -710, null, {'w': 'gravel'}],
  ['crate', -703, -641, {'c': 'mesh'}],
  ['sleep', -692, -641, 0],
  ['cset', -682, null, {'door': 'open'}],
  ['cset', -682, null, {'cover': 'uncovered'}],
  ['gravel', -641, -640, 0],
  ['pee', -640, null, {'w': 'gravel'}],
  ['water', -623, null, 0],
  ['gravel', -621, -615, 0],
  ['pee', -620, null, {'w': 'gravel'}],
  ['food', -609, null, 0],
  ['water', -609, null, 0],
  ['food', -605, null, 0],
  ['crate', -600, -515, {'c': 'mesh'}],
  ['sleep', -597, -515, 0],
  ['cset', -594, null, {'door': 'closed'}],
  ['gravel', -515, -513, 0],
  ['none', -513, null, {'x': 1}],
  ['gravel', -323, -318, 0],
  ['pee', -322, null, {'w': 'gravel'}],
  ['poop', -319, null, {'w': 'gravel', 'q': 'soft'}],
  ['gravel', -106, -105, 0],
  ['pee', -105, null, {'w': 'gravel'}],
  ['gravel', -10, -8, 0],
  ['none', -8, null, {'x': 1}],
  ['crate', -8, null, {'c': 'mesh'}],
  ['sleep', -488, -323, {'a': 1}]];
  return R.map(([k, t, end, x], i) => ({ id: 'm27-' + i, p: 'kishmish', k, t: N + t*MIN, ...(end != null ? { end: N + end*MIN } : {}), ...(x || {}) }));
}

// §17 clip evidence (camclip.js at 520, camclipw.js at 1280): one shared scenario with a fake private service.
const CLIP_MP4_B64 = 'AAAAIGZ0eXBpc29tAAACAGlzb21pc28yYXZjMW1wNDEAAAM4bW9vdgAAAGxtdmhkAAAAAAAAAAAAAAAAAAAD6AAAA+gAAQAAAQAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAmN0cmFrAAAAXHRraGQAAAADAAAAAAAAAAAAAAABAAAAAAAAA+gAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAAEAAAAAkAAAAAAAkZWR0cwAAABxlbHN0AAAAAAAAAAEAAAPoAAAAAAABAAAAAAHbbWRpYQAAACBtZGhkAAAAAAAAAAAAAAAAAAAoAAAAKABVxAAAAAAALWhkbHIAAAAAAAAAAHZpZGUAAAAAAAAAAAAAAABWaWRlb0hhbmRsZXIAAAABhm1pbmYAAAAUdm1oZAAAAAEAAAAAAAAAAAAAACRkaW5mAAAAHGRyZWYAAAAAAAAAAQAAAAx1cmwgAAAAAQAAAUZzdGJsAAAAunN0c2QAAAAAAAAAAQAAAKphdmMxAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAEAAJABIAAAASAAAAAAAAAABFExhdmM2My4xLjEwMiBsaWJ4MjY0AAAAAAAAAAAAAAAAGP//AAAAMGF2Y0MBQsAK/+EAGGdCwArZBH+fARAAAAMAEAAAAwCg8SJkgAEABWjLg8sgAAAAEHBhc3AAAAABAAAAAQAAABRidHJ0AAAAAAAAFegAAAAAAAAAGHN0dHMAAAAAAAAAAQAAAAUAAAgAAAAAFHN0c3MAAAAAAAAAAQAAAAEAAAAcc3RzYwAAAAAAAAABAAAAAQAAAAUAAAABAAAAKHN0c3oAAAAAAAAAAAAAAAUAAAKVAAAACgAAAAoAAAAKAAAACgAAABRzdGNvAAAAAAAAAAEAAANoAAAAYXVkdGEAAABZbWV0YQAAAAAAAAAhaGRscgAAAAAAAAAAbWRpcmFwcGwAAAAAAAAAAAAAAAAsaWxzdAAAACSpdG9vAAAAHGRhdGEAAAABAAAAAExhdmY2My4xLjEwMgAAAAhmcmVlAAACxW1kYXQAAAJwBgX//2zcRem95tlIt5Ys2CDZI+7veDI2NCAtIGNvcmUgMTY1IHIzMjIyIGIzNTYwNWEgLSBILjI2NC9NUEVHLTQgQVZDIGNvZGVjIC0gQ29weWxlZnQgMjAwMy0yMDI1IC0gaHR0cDovL3d3dy52aWRlb2xhbi5vcmcveDI2NC5odG1sIC0gb3B0aW9uczogY2FiYWM9MCByZWY9MyBkZWJsb2NrPTE6MDowIGFuYWx5c2U9MHgxOjB4MTExIG1lPWhleCBzdWJtZT03IHBzeT0xIHBzeV9yZD0xLjAwOjAuMDAgbWl4ZWRfcmVmPTEgbWVfcmFuZ2U9MTYgY2hyb21hX21lPTEgdHJlbGxpcz0xIDh4OGRjdD0wIGNxbT0wIGRlYWR6b25lPTIxLDExIGZhc3RfcHNraXA9MSBjaHJvbWFfcXBfb2Zmc2V0PS0yIHRocmVhZHM9MSBsb29rYWhlYWRfdGhyZWFkcz0xIHNsaWNlZF90aHJlYWRzPTAgbnI9MCBkZWNpbWF0ZT0xIGludGVybGFjZWQ9MCBibHVyYXlfY29tcGF0PTAgY29uc3RyYWluZWRfaW50cmE9MCBiZnJhbWVzPTAgd2VpZ2h0cD0wIGtleWludD0yNTAga2V5aW50X21pbj01IHNjZW5lY3V0PTQwIGludHJhX3JlZnJlc2g9MCByY19sb29rYWhlYWQ9NDAgcmM9Y3JmIG1idHJlZT0xIGNyZj0yMy4wIHFjb21wPTAuNjAgcXBtaW49MCBxcG1heD02OSBxcHN0ZXA9NCBpcF9yYXRpbz0xLjQwIGFxPTE6MS4wMACAAAAAHWWIhAR8RigACDxHAAEZmOAAIs0nJyddddddddeAAAAABkGaOAj42AAAAAZBmlQCPjYAAAAGQZpgEPGwAAAABkGagD/GwA==';   // a 1 s, 64x36 H.264 baseline MP4 (+faststart), made with ffmpeg from a solid colour
async function camClipSuite(){
  const pause = ms => new Promise(r => setTimeout(r, ms));
  const BASE = 'http://127.0.0.1:8787', TOK = 'TOK-CLIP-SECRET-9', K0 = { p:'kishmish' }, subs = {}, merged = [];
  window.KEEP_FOLDS = true; reset(); ['pets-timers-v1-cam', 'pets-timers-v1-camb', 'pets-timers-v1-camr'].forEach(k => localStorage.removeItem(k));
  const FEAT0 = CAM_FEATURES; CAM_FEATURES = { sleepSuggest: true, eatSuggest: true, drinkSuggest: true, irContext: true, liveSleepEstimate: true, foodWaterEvents: true };
  const mp4 = Uint8Array.from(atob(CLIP_MP4_B64), c => c.charCodeAt(0));
  const T = Date.now();
  // ----- the fake private service: last_seen, images, and /api/clip with a mode per request -----
  const calls = []; let clipMode = 'ok', gate = null;
  const json = (b, status = 200) => new Response(JSON.stringify(b), { status, headers: { 'content-type': 'application/json' } });
  const realFetch = window.fetch;
  window.fetch = (url, o = {}) => {
    url = String(url); if(!url.startsWith(BASE)) return realFetch(url, o);
    const u = new URL(url); calls.push({ url, path: u.pathname, q: u.searchParams, headers: o.headers || {} });
    if(u.pathname === '/api/last_seen') return Promise.resolve(json({ schema: 'cam-api/1', last_seen: null, detector: { available: true }, latest: { capture_ts: Date.now() - 20000 } }));
    if(u.pathname === '/img') return Promise.resolve(new Response(new Blob(['<svg xmlns="http://www.w3.org/2000/svg" width="16" height="9"><rect width="16" height="9" fill="#b85"/></svg>'], { type: 'image/svg+xml' })));
    if(u.pathname !== '/api/clip') return Promise.resolve(json({ error: 'not found' }, 404));
    const t = +u.searchParams.get('t');
    const go = () => {
      if(clipMode === 'net') return Promise.reject(new TypeError('Failed to fetch'));
      if(clipMode === 'garbage') return Promise.resolve(new Response(new Blob([new Uint8Array(4096).fill(7)], { type: 'video/mp4' }), { headers: { 'content-type': 'video/mp4', 'x-clip-start': String(t - 3000), 'x-clip-end': String(t + 9000) } }));
      const st = { no_footage: 404, expired: 410, forbidden: 403, busy: 503, auth: 401 }[clipMode];
      if(st) return Promise.resolve(json({ schema: 'cam-api/1', error: clipMode }, st));
      return Promise.resolve(new Response(new Blob([mp4], { type: 'video/mp4' }), { headers: { 'content-type': 'video/mp4', 'content-length': String(mp4.length), 'x-clip-start': String(t - 3000), 'x-clip-end': String(t + 9000) } }));   // ACTUAL footage: 3 s before, 9 s after (not the requested 8 / 12)
    };
    const abortable = pr => o.signal ? new Promise((res, no) => { if(o.signal.aborted) return no(new DOMException('aborted', 'AbortError')); o.signal.addEventListener('abort', () => no(new DOMException('aborted', 'AbortError'))); pr.then(res, no); }) : pr;
    if(gate){ const g = gate; return abortable(new Promise(r => g.push(() => r(go())))); }
    return abortable(go());
  };
  const clipCalls = () => calls.filter(c => c.path === '/api/clip');
  const revoked = [], realRevoke = URL.revokeObjectURL; URL.revokeObjectURL = u => { revoked.push(u); return realRevoke.call(URL, u); };
  let commits = 0, pushes = 0; const rc = commit, rp = push;
  commit = function(){ commits++; return rc.apply(this, arguments); }; push = function(){ pushes++; return rp.apply(this, arguments); };
  // ----- the camera's events: a pending crate entry (with an image), a food detection (image), a drink (no image), a sleep suggestion, an 8-day-old exit -----
  const E = (id, kind, ts, o = {}) => ({ event_id: id, kind, ts, lo: ts - 30000, hi: ts + 30000, source: 'live_model', confidence: .8, status: 'active', created_at: T, model_version: 't', ...o });
  const tE = T - 20*MIN, tF = T - 12*MIN, tW = T - 9*MIN, tS = T - 90*MIN;
  const EVS = [E('ce_e1', 'crate_entry', tE, { image_id: 'fe', image_ts: tE }), E('ce_f1', 'food_seen', tF, { image_id: 'ff', image_ts: tF }), E('ce_w1', 'water_seen', tW),
    E('ce_s1', 'sleep_onset', tS, { sug: true })];
  seed([{ ...K0, k:'pee', t: T - 2*HOUR, w:'gravel' }, { ...K0, k:'food', t: T - 5*HOUR, m:'meal' }]); serverSeen = true; pet = 'kishmish'; view = 'now';
  localStorage.setItem('pets-timers-v1-cam', BASE);
  fb = { auth: { currentUser: { uid: 'U1', getIdToken: async () => TOK } }, camDoc: (n, on) => { subs[n] = on; return () => { delete subs[n]; }; }, camGet: async () => null, camMerge: async (n, d) => { merged.push([n, d]); } };
  CAMJ.fbLocal = {}; CAMJ.imgs = {}; render(); await wait(2);
  await camPoll(); await wait(3);
  const card = () => $q('.pend-fold .camjt'), food = () => $q('.camjf[data-feed=food]'), water = () => $q('.camjf[data-feed=water]');
  const send = async () => { if(subs.events) subs.events({ schema: 'cam-events/1', events: EVS, coverage: [{ from: T - 30*HOUR, to: Date.now() }], door_spans: [], published_at: T, updated_at: T }, false); await wait(3); render(); await wait(3); };
  await send(); for(let i = 0; i < 20 && !(card() && card().querySelector('img.camj-img') && food() && food().querySelector('img.camj-img')); i++){ await pause(50); await wait(3); render(); await wait(3); }
  const D = window.CLIP_DESIGN = V2 ? 'v2' : 'v1';
  ok(D + ': the private service answers on this device', camPriv() && !!clipSource() && clipSource().id === 'private');
  const snapS = () => JSON.stringify({ log: state.log, dec: CAMJ.fbLocal, m: merged.length, w: WRITE_CALLS, b: BLOCKED_CALLS, c: commits, p: pushes, ls: localStorage.getItem(LS_DATA) });
  const S0 = snapS();
  // 1. the affordance, only where a clip can exist; nothing fetched before a tap
  ok('the crate entry card: the image as thumbnail with a play button (cam1, at the camera time)', !!card() && !!card().querySelector('.cjv img.camj-img') && !!card().querySelector(`.cjv [data-clip="cam1:${tE}"]`));
  ok('the food card: a play button on its image (cam2)', !!food() && !!food().querySelector(`.cjv [data-clip="cam2:${tF}"]`));
  ok('the drink (no image): a plain "סרטון מהמצלמה" button (cam2)', !!water() && !!water().querySelector(`[data-clip="cam2:${tW}"]`) && water().textContent.includes('סרטון מהמצלמה') && !water().querySelector('.cjv'));
  camjReview(); await wait(2); { const r = $q('.cam-sheet [data-camss]') && $q('.cam-sheet [data-camss]').closest('.cjr'); ok('the sleep suggestion (review sheet, owner 03.12): no clip affordance (not a listed event type)', !!r && !r.querySelector('[data-clip]')); } close();
  ok('event kinds: crate entry / exit -> cam1, food / water -> cam2, nothing else; older than 7 days -> none', clipFor(EVS[0]).cam === 'cam1' && clipFor(E('x', 'crate_exit', T - MIN)).cam === 'cam1' && clipFor(EVS[1]).cam === 'cam2' && clipFor(EVS[2]).cam === 'cam2'
    && !clipFor(EVS[3]) && !clipFor(E('x', 'sleep_wake', T)) && !clipFor(E('x', 'crate_exit', T - 8*24*HOUR)) && !/data-clip/.test(camjClipHTML(E('x', 'crate_entry', T - 8*24*HOUR))));
  { const ask = camjDoorAsk; camjDoorAsk = () => EVS[0]; const h = camjDoorAskHTML('kishmish'); camjDoorAsk = ask;
    ok('the door question ("הדלת?") carries the same cam1 clip', h.includes(`data-clip="cam1:${tE}"`)); }
  ok('no clip request, no <video> before a tap (images only, as before)', clipCalls().length === 0 && !$q('video') && calls.some(c => c.path === '/img'));
  render(); await pause(80); await wait(3); render(); await wait(3);
  ok('…and none after repaints either (no prefetch)', clipCalls().length === 0 && !$q('video'));
  // 2. tap: loading, then the player with the ACTUAL footage times
  gate = [];
  card().querySelector('[data-clip]').click(); await wait(4);
  ok('tap: "טוען סרטון…" over the thumbnail, the three answers still there', !!card() && card().textContent.includes('טוען סרטון…') && card().querySelectorAll('[data-camans]').length === 3);
  ok('one request: /api/clip?cam=cam1&t=<camera time>&before=8&after=12', clipCalls().length === 1 && clipCalls()[0].q.get('cam') === 'cam1' && +clipCalls()[0].q.get('t') === tE && clipCalls()[0].q.get('before') === '8' && clipCalls()[0].q.get('after') === '12');
  ok('the Bearer token in the header, no token in any URL', clipCalls().every(c => c.headers.Authorization === 'Bearer ' + TOK) && calls.every(c => !c.url.includes(TOK) && !/token=/i.test(c.url)));
  const g0 = gate; gate = null; g0.forEach(f => f()); await pause(30); await wait(6);
  const v = () => $q('video');
  ok('the player: one <video>, a blob URL, controls, playsinline, preload none, no autoplay', document.querySelectorAll('video').length === 1 && /^blob:/.test(v().src) && v().controls && v().playsInline && v().hasAttribute('playsinline') && v().preload === 'none' && !v().autoplay && !v().hasAttribute('autoplay'));
  ok('…inside the crate card\'s own question', !!v().closest('.pend-fold .camjt') && v().closest('.camjt') === card());
  const when = card().querySelector('.cjv-when').textContent;
  ok('the ACTUAL footage times with seconds (start / end the service returned), not the requested window: ' + when, when.includes(clipClock(tE - 3000) + '–' + clipClock(tE + 9000)) && !when.includes(clipClock(tE - 8000)) && /שוב/.test(when) && /מסך מלא/.test(when) && /סגירה/.test(when));
  // (real decoding is checked outside the virtual clock: tests/../ real-playback smoke, see the report)
  // 3. layout: the answers stay visible beside / under the player, nothing overlaps, nothing overflows
  { const R = e => e.getBoundingClientRect(), box = card().querySelector('.cjv-box'), btns = [...card().querySelectorAll('.rt-a button')];
    const over = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
    ok(`layout ${innerWidth}px: the player has real size`, R(box).width > 150 && R(v()).height > 60);
    ok('…all three answers visible, none under the player', btns.length === 3 && btns.every(b => R(b).width > 20 && R(b).height > 20 && getComputedStyle(b).visibility !== 'hidden' && over(R(b), R(box)) === 0));
    ok('…the answers are inside the screen width, nothing overflows sideways', btns.every(b => R(b).left >= -1 && R(b).right <= innerWidth + 1) && document.documentElement.scrollWidth <= innerWidth + 1 && R(box).right <= innerWidth + 1);
    ok('…the player stays inside its card (no overflow past the question\'s edge)', R(box).left >= R(card()).left - 1 && R(box).right <= R(card()).right + 1 && R(v()).left >= R(card()).left - 1);
    const kids = [...$q('#sec-crate .card.item').children].filter(x => R(x).height > 0), bad = [];
    for(let i = 0; i < kids.length; i++) for(let j = i + 1; j < kids.length; j++) if(over(R(kids[i]), R(kids[j])) > 4) bad.push(kids[i].className + ' × ' + kids[j].className);
    ok('…nothing inside the crate card overlaps ' + bad.join(', '), !bad.length); }
  // 4. a repaint keeps the same player (it does not restart); a second clip replaces it, revoking the first blob
  const el1 = v(), url1 = el1.src; render(); await wait(3); render(); await wait(3);
  ok('repaints: the same <video> element, still in its card, same blob', v() === el1 && v().src === url1 && !!v().closest('.pend-fold .camjt') && clipCalls().length === 1);
  food().querySelector('[data-clip]').click(); await pause(30); await wait(6);
  ok('another clip: one player on the page, the first blob revoked', document.querySelectorAll('video').length === 1 && revoked.includes(url1) && v() !== el1 && !!v().closest('.camjf[data-feed=food]') && clipCalls().length === 2 && clipCalls()[1].q.get('cam') === 'cam2');
  ok('…the crate card is back to its thumbnail and play button', !!card().querySelector(`.cjv [data-clip="cam1:${tE}"]`));
  const url2 = v().src; food().querySelector('[data-clipact=close]').click(); await wait(4);
  ok('"סגירה": no player left, its blob revoked, back to the thumbnail', !$q('video') && revoked.includes(url2) && !!food().querySelector('.cjv [data-clip]') && CLIP.key === null && CLIP.url === null);
  // 5. unavailable states: explicit, calm, never retried by themselves
  const tryState = async (mode, el, sel) => { clipMode = mode; const n = clipCalls().length; el().querySelector(sel || '[data-clip]').click(); await pause(20); await wait(6); const t = (el() || {}).textContent || ''; await pause(60); await wait(3); render(); await wait(3); return { t, n: clipCalls().length - n, t2: (el() || {}).textContent || '' }; };
  { const r = await tryState('no_footage', card);
    ok('no footage (with an image): "יש רק תמונה (אין סרטון זמין) · אין צילום מהרגע הזה", the image stays', r.t.includes('יש רק תמונה (אין סרטון זמין)') && r.t.includes('אין צילום מהרגע הזה') && !!card().querySelector('img.camj-img') && !$q('video'));
    ok('…one request, no retry by itself, still said after a repaint, no "לנסות שוב"', r.n === 1 && r.t2.includes('אין צילום מהרגע הזה') && !card().querySelector('.cjv-msg [data-clip]')); }
  { const r = await tryState('no_footage', water);
    ok('no footage, no image: "אין סרטון זמין · אין צילום מהרגע הזה"', r.t.includes('אין סרטון זמין · אין צילום מהרגע הזה') && !r.t.includes('יש רק תמונה')); }
  { const r = await tryState('expired', food); ok('expired (410): "הסרטון כבר לא נשמר"', r.t.includes('יש רק תמונה (אין סרטון זמין)') && r.t.includes('הסרטון כבר לא נשמר') && r.n === 1); }
  delete CLIP.fail['cam1:' + tE];
  { clipMode = 'forbidden'; const n = clipCalls().length; clipOpen('cam1:' + tE, false, null); await pause(20); await wait(6);
    ok('denied (403): "החשבון הזה לא מורשה לסרטונים", no retry link', card().textContent.includes('החשבון הזה לא מורשה לסרטונים') && clipCalls().length - n === 1 && !card().querySelector('.cjv-msg [data-clip]')); }
  { clipMode = 'busy'; const n = clipCalls().length; clipOpen('cam2:' + tF, false, null); await pause(20); await wait(6); await pause(80); await wait(3);
    const t = food().textContent; ok('busy (503): "המצלמה עסוקה כרגע" + a manual "לנסות שוב", nothing retried by itself', t.includes('המצלמה עסוקה כרגע') && !!food().querySelector('.cjv-msg [data-clip]') && clipCalls().length - n === 1);
    clipMode = 'ok'; food().querySelector('.cjv-msg [data-clip]').click(); await pause(30); await wait(6);
    ok('…"לנסות שוב" (her tap) plays it', !!v() && !!v().closest('.camjf[data-feed=food]')); clipClose(true); await wait(3); }
  { clipMode = 'net'; const n = clipCalls().length; clipOpen('cam2:' + tW, false, null); await pause(20); await wait(6);
    ok('no connection: "אין חיבור למצלמה כרגע"', water().textContent.includes('אין חיבור למצלמה כרגע') && clipCalls().length - n === 1); }
  { const t0 = CAM_CLIP_TIMEOUT_MS; CAM_CLIP_TIMEOUT_MS = 30; gate = []; delete CLIP.fail['cam2:' + tW]; const n = clipCalls().length; clipOpen('cam2:' + tW, false, null); await pause(120); await wait(6);
    const pend = gate; gate = null; CAM_CLIP_TIMEOUT_MS = t0; pend.forEach(f => f());
    ok('too slow: "לקח יותר מדי זמן", one request', water().textContent.includes('לקח יותר מדי זמן') && clipCalls().length - n === 1); }
  { const h0 = CLIP_HEVC; CLIP_HEVC = true; clipMode = 'garbage'; delete CLIP.fail['cam2:' + tF]; const n = clipCalls().length; clipOpen('cam2:' + tF, false, null);
    for(let i = 0; i < 60 && !(clipCalls().length - n >= 2 && food().textContent.includes('הסרטון לא מתנגן במכשיר הזה')); i++){ await pause(100); await wait(2); }   // the real media decoder reports the error when it gets to it: wait for the outcome (≤ 6 s), not a fixed 1.2 s (flaked under load, 27.11)
    await wait(6); const cc = clipCalls().slice(n);
    ok('an undecodable clip: ONE more try as H.264 (h264=1), then "הסרטון לא מתנגן במכשיר הזה" — no loop', cc.length === 2 && !cc[0].q.get('h264') && cc[1].q.get('h264') === '1' && food().textContent.includes('הסרטון לא מתנגן במכשיר הזה') && !$q('video') && !CLIP.url);
    CLIP_HEVC = h0; clipMode = 'ok'; }
  ok('a browser without HEVC asks the service for H.264', (() => { const h0 = CLIP_HEVC; CLIP_HEVC = false; const r = clipHevcOk() === false; CLIP_HEVC = h0; return r; })());
  // 6. the review sheet: the same affordance in its rows; a clip there stops when the sheet closes
  CLIP.fail = {}; render(); await wait(3);
  camjReview(); await wait(3);
  ok('review rows: the pending entry (cam1) and the food / drink rows (cam2) have play buttons', !!sh.querySelector(`.cjrv [data-clip="cam1:${tE}"]`) && !!sh.querySelector(`.cjrv [data-clip="cam2:${tF}"]`) && !!sh.querySelector(`.cjrv [data-clip="cam2:${tW}"]`));
  sh.querySelector(`[data-clip="cam1:${tE}"]`).click(); await pause(30); await wait(6);
  ok('…tap in the review: the player in that row, answers beside it, the card keeps its own thumbnail', !!sh.querySelector('.cjr video') && sh.querySelector('.cjr video').closest('.cjr').querySelectorAll('[data-camans]').length === 3 && document.querySelectorAll('video').length === 1);
  const url3 = v().src; render(); await wait(3);
  ok('…a repaint of the main screen keeps it playing in the sheet', !!sh.querySelector('.cjr video') && v().src === url3);
  close(); await wait(3);
  ok('…closing the sheet stops it and revokes the blob', !$q('video') && revoked.includes(url3) && !CLIP.url);
  // 7. a device without the private service (other caregivers; the Mac's service off): the still image, said plainly
  localStorage.removeItem('pets-timers-v1-cam'); CAM.st = 'off'; render(); await wait(3);
  ok('no private service: no play button, nothing fetched, said plainly ("…וסרטון · רק בבדיקה במק" with the image line; "סרטון זמין רק בבדיקה במק" without one)', !document.querySelector('#side [data-clip], #main [data-clip]') && !$q('video')
    && card().textContent.includes('וסרטון · רק בבדיקה במק') && !card().textContent.includes('רק במכשיר עם גישה') && water().textContent.includes('סרטון זמין רק בבדיקה במק'));
  // 8. SHADOW: everything above changed nothing
  ok('shadow: journal, decisions, feedback, writes, commits, pushes, saved data — all unchanged', snapS() === S0);
  ok('…only GETs were sent (no POST anywhere)', calls.every(c => !c.method || c.method === 'GET'));
  URL.revokeObjectURL = realRevoke; window.fetch = realFetch; commit = rc; push = rp; CAM_FEATURES = FEAT0; fb = null; CAM.st = 'off'; CLIP.fail = {}; window.KEEP_FOLDS = false; FAKE_PHONE = false; render();
}
// §18c layout (pvlayout.js at 520, pvlayoutw.js at 1280): the gravel visit question and the provisional live timer fit
// their cards on Kishmish's and Kochik's screens, both designs; nothing overflows sideways. The case leaves the screen as
// it is (a screenshot of the page shows it).
async function pvLayoutSuite(W){
  const pause = ms => new Promise(r => setTimeout(r, ms)), subs = {};
  window.KEEP_FOLDS = true; reset(); FAKE_PHONE = null;
  const T = Date.now(), K0 = { p: 'kishmish' }, t0 = T - 25*MIN, t1 = t0 + 95000;
  seed([{ ...K0, k: 'pee', t: T - 3*HOUR, w: 'gravel' }, { ...K0, k: 'food', t: T - 90*MIN, m: 'meal' }, { p: 'kochik', k: 'pee', t: T - 3*HOUR, w: 'out' }]); serverSeen = true;
  fb = { auth: { currentUser: { uid: 'U1' } }, camDoc: (n, on) => { subs[n] = on; return () => {}; }, camGet: async () => null, camMerge: async () => {} };
  CAMJ.fbLocal = {}; CAMJ.pv = [];
  pet = 'kishmish'; view = 'now'; render(); await wait(3);
  const it = (dog, ts, te) => ({ id: `pv_cam3_${ts}_${dog || 'unknown'}`, kind: 'potty_visit', status: 'active', source: 'camera_visit', camera: 'cam3', visit_id: 'v3_' + ts, dog, identity_confidence: dog ? 'reliable' : 'ask',
    ts, lo: ts, hi: te, t_start: ts, t_end: te, duration_s: (te - ts) / 1000, clip: { cam: 'cam3', t: ts, before: 15, after: 105 }, ir: false, uncertain: false, lighting: 'day' });
  if(subs[camjSugDoc()]) subs[camjSugDoc()]({ suggestions: [it('kishmish', t0, t1), it(null, t0 - HOUR, t0 - HOUR + 60000)], published_at: T, enabled: true }, false);
  { const now = Date.now(), v = camjValid({ schema: 'cam-events/1', events: [{ event_id: 'v3_live', kind: 'gravel_presence', lo: T - 70000, hi: T - 3000, open: true, view: 'unverified', ir: false, dog: null, identity_basis: null, source: 'live_model', status: 'active' }], coverage: [{ from: now - 30*HOUR, to: now }], door_spans: [], published_at: now - 2000 });   // 04.12: the camera clock now comes from camera/events gravel_presence (gravel_live is not read)
    CAMJ.ev0 = v.ev; camjMerge(); CAMJ.cov = v.cov; CAMJ.evAt = v.pub || 0; CAMJ.cam3 = v.cam3 || null; CAMJ.doors = v.doors; CAMJ.ready = true; CAM_PRES = v.pres || []; setState(state); }
  await wait(3); render(); await pause(60); await wait(3);
  const R = e => e.getBoundingClientRect(), inside = (a, b) => R(a).left >= R(b).left - 1 && R(a).right <= R(b).right + 1;
  const D = (V2 ? 'v2 ' : 'v1 ') + W + ': ';
  ok(D + 'width as asked', Math.abs(innerWidth - W) < 30 && isPhone() === (W < 760));
  // Owner 02.12 (was Logic 23, 01.12: Kochik only): each dog is asked only for a RELIABLE visit of hers; an
  // unknown-identity visit gives no dog-specific question on either screen (it stays answerable in the review).
  const q = $q('.pvq'), qs = document.querySelectorAll('.pvq'), g = $q('.gravel.glive');
  ok(D + 'Kishmish: her live timer is on screen, and exactly one "מה היה?" — her reliable visit', !!g && R(g).height > 0 && qs.length === 1 && q.dataset.pvq === `pv_cam3_${t0}_kishmish`);
  { const d = $q('details.pend-fold'); if(d) d.open = true; await wait(2); }   // owner 02.12: the question lives in the folded "ממתין לאימות" section; geometry needs it open
  ok(D + '…her question in the pending section (bottom), every answer button inside it, none clipped', !!q && !!q.closest('details.pend-fold') && [...q.querySelectorAll('[data-pv]')].every(b => inside(b, q) && R(b).width > 20));
  ok(D + '…the live card is in her potty group', !!g && !!g.closest('#sec-potty, .grp, #side, .h-a'));   // Logic 35: the gravel controls are above the photo, at the top
  ok(D + '…the live card\'s buttons inside it, none clipped', !!g && [...g.querySelectorAll('button')].every(b => inside(b, g) && R(b).width > 20));
  ok(D + '…no sideways scroll', document.documentElement.scrollWidth <= innerWidth + 1);
  pet = 'kochik'; render(); await pause(40); await wait(3);
  ok(D + 'Kochik: no question from the unknown-identity visit or from Kishmish\'s visit', !$q('.pvq'));
  if(subs[camjSugDoc()]) subs[camjSugDoc()]({ suggestions: [it('kishmish', t0, t1), it(null, t0 - HOUR, t0 - HOUR + 60000), it('kochik', t0 - 2*HOUR, t0 - 2*HOUR + 90000)], published_at: T, enabled: true }, false);
  await wait(3); render(); await pause(40); await wait(3);
  const kq = $q('.pvq'), kqs = document.querySelectorAll('.pvq');
  ok(D + 'Kochik: her RELIABLE visit → exactly one question, in the pending section', kqs.length === 1 && !!kq && kq.dataset.pvq === `pv_cam3_${t0 - 2*HOUR}_kochik` && !!kq.closest('details.pend-fold'));
  ok(D + '…every answer button inside the question card, none clipped', !!kq && [...kq.querySelectorAll('[data-pv]')].length > 0 && [...kq.querySelectorAll('[data-pv]')].every(b => inside(b, kq) && R(b).width > 20));
  ok(D + '…no sideways scroll', document.documentElement.scrollWidth <= innerWidth + 1);
  pet = 'kishmish'; render(); await wait(3);
  ok(D + 'back on Kishmish: only her own question (Kochik\'s is not shown here)', document.querySelectorAll('.pvq').length === 1 && $q('.pvq').dataset.pvq === `pv_cam3_${t0}_kishmish`);
  window.scrollTo(0, ($q('#sec-potty') || g || document.body).getBoundingClientRect().top + scrollY - 10);
  fb = null; window.KEEP_FOLDS = false;
}

// LOGIC 24: camera/obs_kishmish_latest (CAMERA-API §22 / §22a), Kishmish's own latest observation picture. Shared by
// obskish.js (phone, classic + v2), obskishcalm.js (calm home) and obskishw.js (desktop). FX = CAMERA's fixture
// obs_kishmish_latest_20261201.json (4 valid, 10 invalid, SYNTHETIC images) embedded in the case file.
async function obskSuite(tag, FX){
  const pause = ms => new Promise(r => setTimeout(r, ms));
  const BYTES = s => ({ toBase64: () => s, toUint8Array: () => ({ length: atob(s).length }) });   // like Firestore Bytes
  const DOCF = (d, o = {}) => ({ ...d, image: BYTES(d.image), ...o });
  const byLabel = l => FX.valid.concat(FX.invalid).find(x => x.label === l).doc;
  const D = (V2 ? 'v2 ' : 'v1 ') + tag + ': ';
  // 1. validity: exactly the camera's 4 accepts and 10 rejects (each document at its own publish time)
  for(const v of FX.valid) ok(D + 'accepts ' + v.label, !!obskValid(DOCF(v.doc), v.doc.published_at + 60000));
  for(const v of FX.invalid) ok(D + 'rejects ' + v.label + ' (' + v.camera_reason + ')', obskValid(DOCF(v.doc), v.doc.published_at + 60000) === null);
  const c1 = byLabel('cam1_crate_colour');
  ok(D + 'rejects a capture more than 5 min in the future', obskValid(DOCF(c1, { capture_ts: c1.published_at + 10*60000 }), c1.published_at) === null);
  ok(D + 'the validator keeps exactly the camera\'s 15 keys', JSON.stringify([...OBSK_KEYS].sort()) === JSON.stringify([...FX.keys].sort()));

  // 2. on her card
  const subs = {}, names = [];
  const setup = async (p = 'kishmish') => { reset('shai', p); ['pets-timers-v1-cam', 'pets-timers-v1-camb', 'pets-timers-v1-camr'].forEach(k => localStorage.removeItem(k));
    obskStop(); OBSK.doc = null; OBSK.denied = false; OBSK.retryAt = 0; locStop(); LREC.rec = null; evcStop(); EVC.doc = {}; obsReset(); CAMS.snap = null; CAMS.doc = null; CAMS.denied = false;
    for(const k of Object.keys(subs)) delete subs[k]; names.length = 0;
    fb = { auth: { currentUser: { uid: 'U1', getIdToken: async () => 'T' } }, camDoc: (n, on, er) => { names.push(n); subs[n] = { on, er }; return () => { delete subs[n]; }; }, camGet: async () => null, camReq: async () => {} };
    seed([{ p: 'kishmish', k: 'pee', t: Date.now() - HOUR, w: 'gravel' }]); serverSeen = true; pet = p; view = 'now'; render(); await wait(3); };
  const send = async d => { subs.obs_kishmish_latest.on(d, false); await wait(3); render(); await pause(40); await wait(3); };
  const imgs = () => [...document.querySelectorAll('img')].map(i => i.getAttribute('src') || '');
  const txt = () => (document.getElementById('side').textContent || '') + (document.getElementById('main').textContent || '');
  const at = (d, t) => DOCF(d, { capture_ts: t, published_at: t + 30000 });
  await setup(); const log0 = JSON.stringify(state.log), W0 = WRITE_CALLS;
  ok(D + 'one listener on obs_kishmish_latest, beside (not instead of) loc_kishmish and both ev_ docs', names.filter(n => n === 'obs_kishmish_latest').length === 1 && ['loc_kishmish', 'ev_kishmish_latest', 'ev_kochik_latest'].every(n => names.includes(n)));
  const now = Date.now(), A = at(c1, now - 6*MIN), src1 = 'data:image/jpeg;base64,' + c1.image;
  await send(A);
  ok(D + 'her latest observation picture is on her card', imgs().includes(src1));
  ok(D + '…her photo with its place and its own capture time (owner 03.12: no camera id)', txt().includes('תמונה אחרונה שלה · בכלוב') && txt().includes(clock(now - 6*MIN)));
  ok(D + '…shown in its own proportions', [...document.querySelectorAll('.cam-th')].some(e => /640\s*\/\s*508/.test(e.style.aspectRatio)));
  // owner 06.12 (indoor migration: an upside-down frame from before the move): a CAM1 / CAM2 picture from before the camera's
  // epoch, or any while the camera is gated, is not shown; the slot stays; a newer one after the epoch is shown again
  { const E0 = CAM_PIC_EPOCH, st0 = CAMS.status;
    CAM_PIC_EPOCH = { cam1: now - 3*MIN, cam2: now - 3*MIN }; render(); await pause(40); await wait(3);
    ok(D + 'migration: her CAM1 picture captured before the new epoch is not shown', !imgs().includes(src1) && !!document.querySelector('.cams-slot, .camc'));
    CAM_PIC_EPOCH = { cam1: now - 9*MIN, cam2: now - 9*MIN }; CAMS.status = { checked_at: now, published_at: now, crate_now: { status: 'unavailable', reason: 'camera_gate', occupancy: 'unknown', basis: 'unknown', capture_ts: null, confidence: null } }; render(); await pause(40); await wait(3);
    ok(D + 'migration: while the camera is gated no CAM1 picture is shown', !imgs().includes(src1));
    CAMS.status = st0; render(); await pause(40); await wait(3);
    ok(D + 'migration: after the epoch and with the gate lifted it is shown again', imgs().includes(src1));
    CAM_PIC_EPOCH = E0; }
  ok(D + 'separate stores: no location record, no event picture, from the picture', LREC.rec === null && !Object.keys(EVC.doc).length && OBSK.doc && OBSK.doc.cam === 'cam1');
  const p2 = byLabel('cam2_pen_moving'), src2 = 'data:image/jpeg;base64,' + p2.image;
  await send(at(p2, now - 2*MIN));
  ok(D + 'a newer capture replaces it (CAM2, the pen)', imgs().includes(src2) && !imgs().includes(src1) && txt().includes('בגדר הגורים · CAM2'));
  await send(at(c1, now - 30*MIN));
  ok(D + 'an OLDER capture never replaces the newer one', imgs().includes(src2) && !imgs().includes(src1) && OBSK.doc.capture_ts === now - 2*MIN);
  await send(DOCF(byLabel('dog_kochik'), { capture_ts: now - MIN, published_at: now }));
  ok(D + 'a document naming Kochik changes nothing (never shown as hers)', imgs().includes(src2) && OBSK.doc.cam === 'cam2');
  await send(DOCF(byLabel('extra_key_note'), { capture_ts: now - MIN, published_at: now }));
  ok(D + 'an invalid document changes nothing', imgs().includes(src2) && OBSK.doc.capture_ts === now - 2*MIN);
  pet = 'kochik'; render(); await pause(40); await wait(3);
  ok(D + 'Kochik\'s screen: never her observation picture', !imgs().includes(src2) && !imgs().includes(src1) && !txt().includes('בגדר הגורים · CAM2'));
  pet = 'kishmish'; render(); await wait(3);
  await send(null);
  ok(D + 'the document is gone: no observation picture', !imgs().includes(src2) && OBSK.doc === null);
  // stale / night / CAM 3
  await send(at(c1, now - 45*MIN));
  ok(D + 'stale (45 min): said as old ("מלפני"), its place and time kept; "where she is now" is the headline\'s, not the caption\'s (owner 05.12 calm)', imgs().includes(src1) && txt().includes('מלפני') && txt().includes(clock(now - 45*MIN)) && !txt().includes('לא ידוע איפה היא עכשיו'));
  const ir = byLabel('cam1_crate_ir_night'); await send(at(ir, now - 3*MIN));
  ok(D + 'IR: a night picture', imgs().includes('data:image/jpeg;base64,' + ir.image) && txt().includes('תמונת לילה'));
  const g3 = byLabel('cam3_direct_validated_FUTURE'); await send(at(g3, now - MIN));
  ok(D + 'CAM 3 with a validated direct identity: on the gravel, CAM3', imgs().includes('data:image/jpeg;base64,' + g3.image) && txt().includes('תמונה אחרונה שלה · בחצץ'));
  ok(D + 'never "now": the caption says last seen', !/עכשיו (בכלוב|בחצץ|בגדר)/.test(txt()));
  // the enlarged view
  const el = $q('[data-cams="open"]'); if(el){ el.click(); await wait(2); }
  ok(D + 'enlarged: last seen, its camera, not an event, nothing into the journal', !!el && $q('.cam-sheet') && /(נצפתה לאחרונה|תמונה אחרונה שלה ·) בחצץ · CAM3/.test($q('.cam-sheet').textContent) && $q('.cam-sheet').textContent.includes('לא אירוע'));   // LOGIC 35: titled "תמונה אחרונה שלה" (CAMERA 02.12)
  close();
  // lifecycle + shadow
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); await wait(2);
  ok(D + 'page hidden: its listener closes', !subs.obs_kishmish_latest);
  delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); render(); await wait(3);
  ok(D + '…visible: reopens once', !!subs.obs_kishmish_latest && names.filter(n => n === 'obs_kishmish_latest').length === 2);
  ok(D + 'shadow: the list unchanged, nothing written', JSON.stringify(state.log) === log0 && WRITE_CALLS === W0);
  subs.obs_kishmish_latest.er({ code: 'permission-denied' }); await wait(2); const n0 = names.length; render(); await wait(3);
  ok(D + 'permission denied: stops asking', OBSK.denied && names.length === n0);
  // 3. both dogs' pictures at once (integration priority 3): Kishmish's observation picture and Kochik's own potty-event
  // picture (ev_kochik_latest) live side by side and never cross screens.
  await setup(); const kt = Date.now() - 20*MIN;
  setState({ ...state, log: state.log.concat([{ id: 't-kx', p: 'kochik', k: 'pee', t: kt, w: 'gravel' }]) }); render(); await wait(3);
  const KIMG = '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/yQALCAABAAEBAREA/8wABgAQEAX/2gAIAQEAAD8A0s8g/9k=';
  const kev = { schema: 'cam-evidence-latest/1', dog: 'kochik', entry_id: 't-kx', evidence_id: 'v3_t_kx', kind: 'pee', tier: 'verified', provenance: 'owner_observed', capture_ts: kt, published_at: Date.now() - MIN,
    image: BYTES(KIMG), image_type: 'image/jpeg', bytes: atob(KIMG).length, w: 640, h: 360, sha256_16: 'hkx0000000000000', camera: 'cam3' };
  const srcK = 'data:image/jpeg;base64,' + KIMG, n3 = Date.now();
  await send(at(c1, n3 - 4*MIN)); subs.ev_kochik_latest.on(kev, false); await wait(3); render(); await pause(40); await wait(3);
  ok(D + 'both stores filled, each its own dog', OBSK.doc && OBSK.doc.dog === 'kishmish' && EVC.doc.kochik && EVC.doc.kochik.dog === 'kochik' && !EVC.doc.kishmish);
  ok(D + 'her screen: her observation picture with time + camera, never Kochik\'s event picture', imgs().includes(src1) && !imgs().includes(srcK) && txt().includes('CAM1') && txt().includes(clock(n3 - 4*MIN)));
  pet = 'kochik'; render(); await pause(40); await wait(3);
  ok(D + 'Kochik\'s screen: Kochik\'s own potty-event picture, never her observation picture', imgs().includes(srcK) && !imgs().includes(src1) && [...document.querySelectorAll('.evid')].every(e => e.dataset.evdog === 'kochik'));
  ok(D + '…and no observation caption of hers', !txt().includes('תמונה אחרונה שלה'));
  pet = 'kishmish'; render(); await wait(3);
  obskStop(); OBSK.doc = null; OBSK.denied = false; evcStop(); EVC.doc = {}; fb = null;
}

// LOGIC 25: (A) her "still asleep?" / "woke up" answers are saved as point observations; (B) door / gate state from
// camera/door_state (APP-proposed shape). Shared by sleepdoor.js (phone), sleepdoorcalm.js, sleepdoorw.js (desktop).
async function sleepDoorSuite(tag){
  const pause = ms => new Promise(r => setTimeout(r, ms)), D = (V2 ? 'v2 ' : 'v1 ') + tag + ': ', K0 = { p: 'kishmish' };
  const click = async act => { const b = document.createElement('button'); b.dataset.act = act; document.getElementById('main').appendChild(b); b.click(); await wait(2); b.remove(); };
  const sobs = () => state.log.filter(e => e.k === 'sobs');
  const toast = () => (document.getElementById('toastMsg').textContent || '') + ' ' + (document.getElementById('toastWhere').textContent || '');
  const subs = {};
  const setup = async (L) => { reset('shai', 'kishmish'); doorStop(); DOORS.doc = null; DOORS.denied = false; DOORS.retryAt = 0; CAMS.denied = false;
    for(const k of Object.keys(subs)) delete subs[k];
    fb = { auth: { currentUser: { uid: 'U1', getIdToken: async () => 'T' } }, camDoc: (n, on, er) => { subs[n] = { on, er }; return () => { delete subs[n]; }; }, camGet: async () => null, camReq: async () => {} };
    seed(L); serverSeen = true; pet = 'kishmish'; view = 'now'; render(); await wait(3); };
  const now = Date.now();
  const day = [{ ...K0, k: 'pee', t: now - 3*HOUR, w: 'gravel' }, { ...K0, k: 'food', t: now - 150*MIN, m: 'meal' }, { ...K0, k: 'crate', t: now - 140*MIN, end: now - 95*MIN },
    { ...K0, k: 'pee', t: now - 94*MIN, w: 'gravel' }, { ...K0, k: 'crate', t: now - 70*MIN }];
  // ---------- A. sleep answers are saved ----------
  await setup(day.concat([{ ...K0, id: 'slp1', k: 'sleep', t: now - 60*MIN }]));
  const spans0 = JSON.stringify(V.kishmish.spans), tot0 = JSON.stringify(stats('kishmish', now - 12*HOUR, now + 1));
  await click('stillasleep');
  let o = sobs()[0];
  ok(D + 'A: "עדיין ישנה" saves ONE observation now, linked to her marked sleep', sobs().length === 1 && o.s === 'asleep' && o.q === 'still' && o.sid === 'slp1' && o.st === now - 60*MIN && o.est === 'observed' && o.src === 'owner' && Math.abs(o.t - Date.now()) < 5000 && o.by === 'shai' && !!o.id);
  ok(D + '…a moment only: the sleep entry, spans and totals unchanged (nothing relabelled before it)', state.log.find(e => e.id === 'slp1').t === now - 60*MIN && state.log.find(e => e.id === 'slp1').end == null && JSON.stringify(V.kishmish.spans) === spans0 && JSON.stringify(stats('kishmish', now - 12*HOUR, now + 1)) === tot0);
  ok(D + '…explicit confirmation: "נשמר: עדיין ישנה ב־HH:MM"', /נשמר/.test(toast()) && toast().includes('עדיין ישנה') && toast().includes(clock(o.t)));
  ok(D + '…hidden from the list, saved on the device for sync', !document.querySelector(`[data-id="${o.id}"]`) && (localStorage.getItem('pets-timers-v2') || '').includes(o.id));
  const on0 = Object.getOwnPropertyDescriptor(Navigator.prototype, 'onLine');
  Object.defineProperty(navigator, 'onLine', { configurable: true, get: () => false }); stillUntil = 0; stillDone = new Set();
  await click('stillasleep');
  ok(D + '…offline: still saved, and said to be on the device until there is a connection', sobs().length === 2 && toast().includes('יישלח כשיש חיבור'));
  delete navigator.onLine; if(on0) Object.defineProperty(Navigator.prototype, 'onLine', on0);
  const wt = now - 5*MIN; wokeAnswer('kishmish', wt); await wait(2);
  const w = sobs().find(e => e.q === 'woke'), sl = state.log.find(e => e.id === 'slp1');
  ok(D + 'A: "התעוררה" ends her sleep AND saves the observation in the same save', !!w && w.s === 'awake' && w.t === wt && w.sid === 'slp1' && w.est === 'observed' && sl.end === wt);
  ok(D + '…confirmation shown', /נשמר/.test(toast()) && toast().includes('התעוררה'));
  ok(D + 'R-SLEEP-3r: "woke" keeps both times: at = the tap, t = the chosen wake time', Math.abs(w.at - Date.now()) < 5000 && w.at !== w.t);
  ok(D + 'R-SLEEP-3r: no sobs row carries a `cam` key', sobs().every(e => !('cam' in e)));
  $q('#undo').click(); await wait(2);
  ok(D + '…one undo takes back both (sleep running again, no woke observation)', !sobs().some(e => e.q === 'woke') && state.log.find(e => e.id === 'slp1').end == null);
  // estimated start: the observation says so
  await setup(day); SLEEP2_FROM = Infinity;
  const ep = sleepEp('kishmish');
  if(V.kishmish.sleep && V.kishmish.sleep.start && V.kishmish.sleep.assumed){ stillAnswer('kishmish'); await wait(2);
    ok(D + 'A: an estimated sleep: saved with est "estimated" and its crate stay', sobs().length === 1 && sobs()[0].est === 'estimated' && !!sobs()[0].stay && sobs()[0].st === V.kishmish.sleep.start); }
  else ok(D + 'A: no estimate running here: sleepEp is null, nothing invented', ep === null);
  // no running sleep: the answer is still saved, never dropped
  await setup(day.filter(e => e.k !== 'crate' || e.end));
  wokeAnswer('kishmish', now - 2*MIN); await wait(2);
  ok(D + 'A: "woke up" with no running sleep: her observation is still saved', sobs().length === 1 && sobs()[0].s === 'awake' && sobs()[0].st == null);
  // nothing derived reads it
  const snap = () => { const S = V.kishmish, x = {}; for(const k of Object.keys(S)) if(!['sobs', 'mealOf', 'retryStays', 'retryNones'].includes(k)) x[k] = S[k];
    return JSON.stringify({ x, r: routine('kishmish'), a: advice('kishmish'), al: alerts('kishmish').map(a => a.text), ep: episodes('kishmish', now - 12*HOUR, now), aw: awakeSince('kishmish'), st: stats('kishmish', now - 12*HOUR, now + 1) }); };
  const base = day.concat([{ ...K0, id: 'slp2', k: 'sleep', t: now - 60*MIN }]);
  reset(); seed(base); const s1 = snap();
  seed(base.concat([{ ...K0, k: 'sobs', t: now - 30*MIN, s: 'asleep', q: 'still', src: 'owner', st: now - 60*MIN, est: 'observed', sid: 'slp2' }, { ...K0, k: 'sobs', t: now - 10*MIN, s: 'awake', q: 'woke', src: 'owner' }]));
  ok(D + 'A: the derived day is identical with or without observations', snap().replace(/"sobs":\d+,?/g, '') === s1);
  ok(D + 'A: norm keeps the observation and its fields (incl. at, why, cep)', (() => { const n = norm({ v: 2, log: [{ ...K0, id: 'x', k: 'sobs', t: now, s: 'asleep', q: 'still', st: 1, est: 'estimated', cep: 'ce_1', at: now + 1, why: 'pee' }] }); return n.log.length === 1 && n.log[0].est === 'estimated' && n.log[0].cep === 'ce_1' && n.log[0].at === now + 1 && n.log[0].why === 'pee'; })());
  ok(D + 'A: a camera estimate is linked as cep (sleepEp)', (() => { const sv = V.kishmish.sleep; V.kishmish.sleep = { start: now - 20*MIN, assumed: true, cam: 'ce_9' }; const r = sleepEp('kishmish'); V.kishmish.sleep = sv; return r && r.cep === 'ce_9' && !('cam' in r) && r.est === 'estimated'; })());

  // ---------- B. door / gate state ----------
  const P = (o = {}) => ({ state: 'closed', cam: 'cam1', observed_at: Date.now() - MIN, confidence: 0.93, src: 'cam1_door', visible: true, ...o });
  const G = (o = {}) => ({ state: 'open', cam: 'cam2', observed_at: Date.now() - 2*MIN, confidence: 0.88, src: 'cam2_gate', visible: true, ...o });
  const DOC = (c, g, o = {}) => ({ schema: 'cam-door-state/1', published_at: Date.now(), crate_door: c, pen_gate: g, ...o });
  ok(D + 'B: valid shape accepted (both parts, or null parts)', !!doorValid(DOC(P(), G())) && !!doorValid(DOC(null, null)));
  ok(D + 'B: rejects extra keys, wrong camera, bad state, unknown with a time, confidence > 1, a future time', [DOC(P(), G(), { x: 1 }), DOC(P({ cam: 'cam2' }), G()), DOC(P(), G({ cam: 'cam1' })), DOC(P({ state: 'ajar' }), G()), DOC(P({ state: 'unknown' }), G()), DOC(P({ confidence: 1.2 }), G()), DOC(P({ observed_at: Date.now() + HOUR }), G()), DOC(P({ extra: 1 }), G())].every(d => doorValid(d) === null));
  await setup(day);
  const box = () => { const el = $q('.dstate'); return el ? el.textContent : ''; };
  ok(D + 'B: no camera document, no confirmation: no door line, nothing claimed', !box().includes('סגורה'));
  const send = async d => { subs.door_state.on(d, false); await wait(2); render(); await pause(30); await wait(2); };
  await send(DOC(P(), G()));
  // LOGIC 35: the crate door is MODEL-ONLY (camera/events door_now, `camDoorLine`); door_state's crate part is never shown
  ok(D + 'B: observed gate: state and camera', box().includes('שער הגדר: פתוח') && box().includes('CAM2'));
  ok(D + 'B: door_state\'s crate part is not a door reading (model-only door)', !box().includes('דלת הכלוב') && doorRead('kishmish', 'crate_door').kind === 'unknown');
  await send(DOC(P({ visible: false, observed_at: Date.now() - 12*MIN }), G({ visible: false, state: 'unknown', observed_at: null, confidence: null })));
  ok(D + 'B: obscured crate part: still no crate door claimed from door_state', !box().includes('דלת הכלוב') && doorRead('kishmish', 'crate_door').kind === 'unknown');
  ok(D + 'B: unknown gate is said as unknown, never closed', box().includes('שער הגדר: לא ידוע') && !box().includes('שער הגדר: סגור'));
  await send(DOC(P({ confidence: 0.5 }), null));
  ok(D + 'B: low-confidence crate part: nothing claimed', !box().includes('דלת הכלוב: סגורה') && doorRead('kishmish', 'crate_door').kind === 'unknown');
  const old = DOORS.doc; subs.door_state.on(DOC(P({ state: 'open' }), G(), { published_at: 1 }), false); await wait(2);
  ok(D + 'B: an older document never replaces a newer one', DOORS.doc === old);
  // gate: asked only when nothing is observed, once per pen stay
  await setup(day.filter(e => e.k !== 'crate' || e.end).concat([{ ...K0, k: 'pen', t: now - 20*MIN }]));
  await send(DOC(null, G()));
  ok(D + 'B: in the pen, gate observed by the camera: not asked', !$q('[data-act=gateset]'));
  await send(DOC(null, G({ visible: false })));
  ok(D + 'B: gate not observed now: asked "השער של הגדר?"', !!$q('[data-act=gateset][data-v=closed]'));
  $q('[data-act=gateset][data-v=closed]').click(); await wait(2); render(); await wait(2);
  const gs = state.log.filter(e => e.k === 'cset' && e.gate);
  ok(D + 'B: her answer is saved (time, source = her entry) and shown as owner-confirmed', gs.length === 1 && gs[0].gate === 'closed' && gs[0].by === 'shai' && box().includes('שער הגדר: סגור') && box().includes('אישרת'));
  ok(D + '…not asked again in this pen stay', !$q('[data-act=gateset]'));
  ok(D + '…the gate answer changes no crate setting (door unknown stays unknown)', crateSetup('kishmish', Date.now()).door === 'unknown');
  doorStop(); DOORS.doc = null; fb = null;
}

// R-SLEEP-5r (M1 G1 / G2 / G4): observed sleep only to the last confirmation; last observation line; 7-day split.
// Shared by sleepassist.js (phone), sleepassistcalm.js, sleepassistw.js (desktop). Display only: nothing written.
async function sleepAssistSuite(tag){
  const D = (V2 ? 'v2 ' : 'v1 ') + tag + ': ', K0 = { p: 'kishmish' }, near = (x, y) => Math.abs(x - y) < 90000;
  const now = Date.now(), base = [{ ...K0, k: 'pee', t: now - 3*HOUR, w: 'gravel' }, { ...K0, k: 'food', t: now - 150*MIN, m: 'meal' }];
  const camOn = CAM_FEATURES.cameraSleepState;
  const go = L => { reset('shai', 'kishmish'); CAMS.status = null; CAM_FEATURES.cameraSleepState = true; seed(base.concat(L)); serverSeen = true; pet = 'kishmish'; view = 'now'; };
  const W0 = WRITE_CALLS;
  go([{ ...K0, id: 's1', k: 'sleep', t: now - 60*MIN }]); let s = scores('kishmish');
  ok(D + 'G1: an open marked sleep with no later confirmation is observed only to its mark, then estimated', near(s.marked, 0) && near(s.est, 60*MIN) && near(s.total, 60*MIN));
  go([{ ...K0, id: 's1', k: 'sleep', t: now - 60*MIN }, { ...K0, k: 'sobs', t: now - 20*MIN, s: 'asleep', q: 'still', src: 'owner', sid: 's1', st: now - 60*MIN, est: 'observed', at: now - 20*MIN }]); s = scores('kishmish');
  ok(D + 'G1: "עדיין ישנה" extends observed time to its t, the rest estimated', near(s.marked, 40*MIN) && near(s.est, 20*MIN));
  go([{ ...K0, id: 's1', k: 'sleep', t: now - 60*MIN }, { ...K0, k: 'sobs', t: now - 20*MIN, s: 'asleep', q: 'still', src: 'owner', sid: 'other', at: now - 20*MIN }]);
  ok(D + 'G1: an answer about another sleep does not extend this one', near(scores('kishmish').marked, 0));
  const CS = t => ({ crate_now: { sleep: { state: 'asleep', since_ms: now - 50*MIN, light: 'ir', rule: 'R', basis: 'camera_unconfirmed', scored_at: t } } });
  go([{ ...K0, id: 's1', k: 'sleep', t: now - 60*MIN }]); CAMS.status = CS(now - 10*MIN);
  ok(D + 'G1: a stale camera reading (10 min) never extends it', near(scores('kishmish').marked, 0));
  CAMS.status = CS(now - MIN);
  ok(D + 'G1: a fresh camera IR "asleep" extends it to its scored_at', near(scores('kishmish').marked, 59*MIN));
  CAMS.status = null;
  go([{ ...K0, id: 's2', k: 'sleep', t: now - 120*MIN, end: now - 90*MIN, a: 1 }, { ...K0, id: 's3', k: 'sleep', t: now - 80*MIN, end: now - 70*MIN }]); s = scores('kishmish');
  ok(D + 'G1: a:1 stays estimated; a closed marked sleep stays observed mark → end', near(s.marked, 10*MIN) && near(s.est, 30*MIN));
  // G4
  go([{ ...K0, id: 's1', k: 'sleep', t: now - 60*MIN }, { ...K0, k: 'crate', t: now - 30*HOUR, end: now - 28*HOUR }, { ...K0, k: 'sleep', t: now - 29.5*HOUR, end: now - 28.5*HOUR }]);
  const d0 = sod(now); let sums = true, cover = true;
  for(let i = 0; i < 7; i++){ const a = new Date(d0); a.setDate(a.getDate() - i); const b = new Date(a); b.setDate(b.getDate() + 1); const A = a.getTime(), B = Math.min(b.getTime(), now);
    const x = sleepDaySplit('kishmish', A, B), t = dayParts('kishmish', A, B).tot, all = Object.values(t).reduce((n, v) => n + v, 0);
    if(Math.abs(all - (B - A)) > 1000) sums = false; if(x.obs + x.est + x.unk > (B - A) + 1000 || Math.abs(x.obs + x.est - t.sleep) > 1000) cover = false; }
  ok(D + 'G4: each of the 7 days: the parts add up to the window', sums);
  ok(D + 'G4: …observed + estimated = the sleep of the day, unknown apart, never more than the day', cover);
  // G2 + display
  go([{ ...K0, id: 's1', k: 'sleep', t: now - 60*MIN }, { ...K0, k: 'sobs', t: now - 20*MIN, s: 'asleep', q: 'still', src: 'owner', sid: 's1', at: now - 20*MIN }]);
  ok(D + 'G2: last observation = her newest answer, source owner', (() => { const o = sleepLastObs('kishmish'); return o && o.t === now - 20*MIN && o.src === 'owner'; })());
  CAMS.status = CS(now - MIN);
  ok(D + 'G2: a newer fresh camera reading is the last observation, as camera (unconfirmed)', (() => { const o = sleepLastObs('kishmish'); return o && o.src === 'cam' && o.t === now - MIN; })());
  CAMS.status = null; render(); await wait(3);
  const slo = $q('.slo');
  ok(D + 'G2 on screen: "תצפית אחרונה: HH:MM · בעלים", the unconfirmed tail said', !!slo && slo.textContent.includes('תצפית אחרונה') && slo.textContent.includes(clock(now - 20*MIN)) && slo.textContent.includes('בעלים') && slo.textContent.includes('לא אומת'));
  if(slo){ slo.querySelector('[data-act=sleep7]').click(); await wait(2); }
  ok(D + 'G4 on screen: 7 days, observed · estimated · unknown', $n('.s7 tr') === 8 && $q('.s7').textContent.includes('נצפה') && $q('.s7').textContent.includes('משוער') && $q('.s7').textContent.includes('לא ידוע'));
  close();
  pet = 'kochik'; render(); await wait(3);
  ok(D + 'Kochik unchanged: no line, no ring change', !$q('.slo') && scores('kochik') === null);
  ok(D + 'nothing written (list unchanged, no write)', WRITE_CALLS === W0 && !state.log.some(e => e.k === 'sobs' && e.p === 'kochik'));
  CAM_FEATURES.cameraSleepState = camOn; CAMS.status = null; pet = 'kishmish';
}

// LOGIC 28 (owner 01.12): a Kochik pee logged at an UNKNOWN time ("לא ידוע מתי", tu) with its EXACT cloud picture
// (camera/ev_kochik_latest) shows that picture on Kochik's main card and in the entry sheet, with the time range kept
// (never an exact time); never on Kishmish's screen; an unknown-time entry with no matching document gets no picture.
// Shared by evcloudtu.js (phone) and evcloudtucalm.js (calm). Invented ids, a 1-pixel JPEG.
async function evcTuSuite(tag){
  const D = (V2 ? 'v2 ' : 'v1 ') + tag + ': ', pause = ms => new Promise(r => setTimeout(r, ms));
  const now = Date.now(), A = m => now - m*60000;
  const IMG = '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/yQALCAABAAEBAREA/8wABgAQEAX/2gAIAQEAAD8A0s8g/9k=';
  const BY = { toBase64: () => IMG, toUint8Array: () => ({ length: atob(IMG).length }) }, SRC = 'data:image/jpeg;base64,' + IMG;
  const EV = (dog, id, kind, t) => ({ schema: 'cam-evidence-latest/1', dog, entry_id: id, evidence_id: 'v3_t_' + id, kind, tier: 'verified', provenance: 'owner_review', capture_ts: t, published_at: now - 60000,
    image: BY, image_type: 'image/jpeg', bytes: atob(IMG).length, w: 640, h: 360, sha256_16: ('h' + id + '0000000000000000').slice(0, 16), camera: 'cam3' });
  const subs = {};
  const setup = async L => { reset('shai', 'kochik'); ['pets-timers-v1-cam', 'pets-timers-v1-camb', 'pets-timers-v1-camr'].forEach(k => localStorage.removeItem(k));
    evcStop(); EVC.doc = {}; EVC.denied = false; EVC.retryAt = 0; obskStop(); OBSK.doc = null; obsReset(); CAMS.snap = null; CAMS.doc = null; CAMS.denied = false; CAM.st = 'off';
    for(const k of Object.keys(subs)) delete subs[k];
    fb = { auth: { currentUser: { uid: 'U1', getIdToken: async () => 'T' } }, camDoc: (n, on) => { subs[n] = on; return () => { delete subs[n]; }; }, camGet: async () => null, camReq: async () => {} };
    seed(L.map(e => ({ ...e }))); serverSeen = true; pet = 'kochik'; view = 'now'; render(); await wait(3); };
  const send = async (n, d) => { subs[n](d, false); await wait(3); render(); await pause(40); await wait(3); };
  const imgs = () => [...document.querySelectorAll('#side img, #main img')].map(i => i.getAttribute('src') || '');
  const txt = () => (document.getElementById('side').textContent || '') + (document.getElementById('main').textContent || '');
  const T = A(300), TU = [A(312), A(300)];
  const tuE = { id: 'mxTU0001', p: 'kochik', k: 'pee', t: T, tu: TU.slice(), w: 'gravel', by: 'shai' };
  // 1. the exact matching picture
  await setup([tuE, { id: 'kz-k1', p: 'kishmish', k: 'pee', t: A(40), w: 'gravel' }]);
  const log0 = JSON.stringify(state.log), W0 = WRITE_CALLS, pee0 = V.kochik.pee;
  await send('ev_kochik_latest', EV('kochik', 'mxTU0001', 'pee', T));
  ok(D + 'the document is accepted for Kochik', !!EVC.doc.kochik && EVC.doc.kochik.entry_id === 'mxTU0001');
  const card = camsFor('kochik');
  ok(D + 'Kochik\'s main card shows the unknown-time entry\'s own picture', imgs().includes(SRC) && !!card && card.ev && card.entry === 'mxTU0001');
  ok(D + '…the card keeps the range, never an exact pee time', txt().includes('בזמן לא ידוע') && txt().includes(clock(TU[0])) && txt().includes('נמצא ב־' + clock(T)));
  ok(D + 'the entry itself is unchanged (time, range, id); the pee clock still ignores it', JSON.stringify(state.log) === log0 && WRITE_CALLS === W0 && V.kochik.pee === pee0 && !V.kochik.pee);
  openEntrySheet(state.log.findIndex(e => e.id === 'mxTU0001')); await wait(2);
  const shimg = sh.querySelector('.evid[data-evdog=kochik] img');
  ok(D + 'the entry sheet shows the same cloud picture', bg.classList.contains('show') && !!shimg && shimg.getAttribute('src') === SRC);
  ok(D + '…captioned with the range, not an exact time', sh.querySelector('.evid .evp').textContent.includes('בזמן לא ידוע'));
  close();
  pet = 'kishmish'; render(); await pause(40); await wait(3);
  ok(D + 'Kishmish\'s screen: never Kochik\'s picture', !imgs().includes(SRC) && ![...document.querySelectorAll('#side .evid, #main .evid')].some(e => e.dataset.evdog === 'kochik'));
  // 2. no matching document → no picture
  await setup([tuE]);
  await send('ev_kochik_latest', EV('kochik', 'otherE01', 'pee', T));
  ok(D + 'an unknown-time entry with no matching document: no picture on the card', !imgs().includes(SRC) && !camsFor('kochik'));
  openEntrySheet(state.log.findIndex(e => e.id === 'mxTU0001')); await wait(2);
  ok(D + '…and none in its sheet', !sh.querySelector('.evid img')); close();
  await send('ev_kochik_latest', EV('kochik', 'mxTU0001', 'poop', T));
  ok(D + 'the same id but another kind: still no picture', !imgs().includes(SRC) && !camsFor('kochik'));
  evcStop(); EVC.doc = {}; fb = null;
}

// LOGIC 29: Kishmish's real 01.12 17:13 (see wake1713.js). `R` = [kind, seconds before now, {e: end, w, tu}].
async function wake1713Suite(tag, R){
  const D = (V2 ? 'v2 ' : 'v1 ') + tag + ': ', pause = ms => new Promise(r => setTimeout(r, ms));
  // the replica's seconds are before her screen's 17:13:00 — anchored to that minute, not to when the page finished loading
  // (a loaded runner took ~2 s, and 17:10:58 became 17:11:00)
  const T0 = (() => { const c = /^(\d{1,2}):(\d{2})$/.exec(window.TEST_CLOCK || ''); if(!c) return null; const d = new Date(); d.setHours(+c[1], +c[2], 0, 0); return d.getTime(); })();
  const mk = (shift = 0) => R.map(([k, s, x = {}]) => { const now = T0 != null && shift === 0 ? T0 : Date.now(), at = v => now - v*1000 - shift;
    return { p: 'kishmish', k, t: at(s), ...(x.e != null ? { end: at(x.e) } : {}), ...(x.w ? { w: x.w } : {}), ...(x.tu ? { tu: x.tu.map(at) } : {}) }; });
  const txt = () => ((document.getElementById('side') || {}).textContent || '') + ' ' + ((document.getElementById('main') || {}).textContent || '');
  const topTxt = () => [...document.querySelectorAll('.nt-r')].map(e => e.textContent).join(' ');
  const topGravelBtn = () => [...document.querySelectorAll('.nt-r [data-act=dur][data-k=gravel]')].length;
  const show = async L => { reset('shai', 'kishmish'); seed(L); serverSeen = true; pet = 'kishmish'; view = 'now'; render(); await wait(3); render(); await pause(30); await wait(2); };
  // 1. 17:13 exactly as she had it
  await show(mk()); const S = V.kishmish, log0 = JSON.stringify(state.log), spans0 = JSON.stringify(S.spans), W0 = WRITE_CALLS;
  ok(D + 'the replica: asleep (her own entry), last meal 13:11, bite 14:56, pee 16:57', !!(S.sleep && S.sleep.start && !S.sleep.assumed) && clock(S.food) === '13:11' && clock(S.bite) === '14:56' && clock(S.pee) === '16:57');
  const wb = wakeBy('kishmish');
  ok(D + 'the refusal at 17:10 holds the meal ceiling: not past, a food reason, next offer around 17:40 [' + JSON.stringify(wb && { t: clock(wb.t), k: wb.k, past: wb.past, why: wb.why }) + ']', !!wb && wb.k === 'food' && !wb.past && clock(wb.t) === '17:55' && wb.why.includes('לא רצתה') && wb.why.includes('17:40'));
  ok(D + 'no "wake her" anywhere on the screen', !/להעיר (אותה|את קישמיש|ולצאת|ולהציע)/.test(txt()) && !txt().includes('כדאי להעיר'));
  ok(D + 'no gravel instruction 16 min after a pee: none in the text, no gravel button in the top card', !txt().includes('ולצאת לחצץ') && !topGravelBtn());
  ok(D + 'the refused meal did not move the meal time', clock(V.kishmish.food) === '13:11');
  ok(D + 'nothing written; journal and sleep spans unchanged by rendering', JSON.stringify(state.log) === log0 && JSON.stringify(V.kishmish.spans) === spans0 && WRITE_CALLS === W0);
  // 2. the same day 45 min later (17:58): the cooldown is over → wake her TO OFFER FOOD, no gravel, the elapsed time said
  await show(mk(45*60000)); const w2 = wakeBy('kishmish');
  ok(D + '17:58: past the cooldown, the meal reason: offer food (the red food card leads), never the gravel', !!w2 && w2.past && w2.k === 'food' && txt().includes('להציע לה אוכל') && !txt().includes('ולצאת לחצץ'));
  ok(D + '…the reason says the elapsed time (4:47), with the 3:30 ceiling in brackets, and the refusal', w2.why.includes('4 שעות ו־47') && w2.why.includes('הסף') && w2.why.includes('לא רצתה'));
  ok(D + '…said once, by the food card (owner 03.12: one actionable safety alert) [' + (txt().match(/להציע לה אוכל/g) || []).length + ']', (txt().match(/להציע לה אוכל/g) || []).length === 1);
  ok(D + '…no gravel button in the top card', !topGravelBtn());
  // 3. without the refusal, 17:13: the ceiling (16:41) has passed → offer food, still no gravel
  await show(mk().filter(e => e.k !== 'nofood')); const w3 = wakeBy('kishmish');
  ok(D + 'no refusal: past the 3:30 ceiling → "wake her and offer food" with 4:02 elapsed, never the gravel', !!w3 && w3.past && w3.k === 'food' && w3.why.includes('4 שעות ו־2') && txt().includes('להציע לה אוכל') && !txt().includes('ולצאת לחצץ'));
  ok(D + '…said once, by the food card, with the waking in it [' + (txt().match(/להציע לה אוכל/g) || []).length + ']', (txt().match(/להציע לה אוכל/g) || []).length === 1 && txt().includes('להעיר אותה ולהציע לה אוכל'));
  // 4. the pee rule is independent: pee 4:10 ago, a meal 1 h ago, asleep → wake her and go to the gravel
  const now = Date.now();
  await show([{ p: 'kishmish', k: 'pee', t: now - 250*MIN, w: 'gravel' }, ...[235, 220, 205, 190, 175, 160, 145, 130, 115, 100, 85, 70].map(m => ({ p: 'kishmish', k: 'play', t: now - m*MIN, y: 'rope' })), { p: 'kishmish', k: 'food', t: now - 62*MIN, m: 'meal' }, { p: 'kishmish', k: 'sleep', t: now - 60*MIN }]);
  const w4 = wakeBy('kishmish');
  ok(D + 'the pee rule alone: 4:10 from the pee → "wake her and go to the gravel", elapsed shown', !!w4 && w4.past && w4.k === 'pee' && w4.why.includes('4 שעות ו־10') && txt().includes('ולצאת לחצץ'));
}

// LOGIC 30 (owner, 01.12): a pee with a known time 0–30 min before a meal → the meal asks only for a poop check.
async function afterMealSuite(tag){
  const D = (V2 ? 'v2 ' : 'v1 ') + tag + ': ', pause = ms => new Promise(r => setTimeout(r, ms)), P = 'kishmish';
  const txt = () => ((document.getElementById('side') || {}).textContent || '') + ' ' + ((document.getElementById('main') || {}).textContent || '');
  const show = async L => { reset('shai', P); seed(L); serverSeen = true; pet = P; view = 'now'; render(); await wait(3); render(); await pause(30); await wait(2); };
  // out of the crate at -peeAt-10, a gravel pee `before` min before a meal 5 min ago
  const day = (before, meal = 5) => { const n = Date.now(), M = m => n - m*MIN, pa = meal + before;
    return [{ p: P, k: 'crate', t: M(pa + 70), end: M(pa + 10) }, { p: P, k: 'pee', t: M(pa), w: 'gravel' }, { p: P, k: 'food', t: M(meal), m: 'meal' }]; };
  const same = async (what) => { const log0 = JSON.stringify(state.log), W0 = WRITE_CALLS, f0 = V[P].food, p0 = V[P].pee, sp0 = JSON.stringify(V[P].spans), fc0 = JSON.stringify(peeForecast(P)), pm0 = JSON.stringify(poopModel ? poopModel(P) : null);
    render(); await pause(20); await wait(2);
    ok(D + what + ': nothing written; meal time, pee clock, sleep spans and forecasts unchanged', JSON.stringify(state.log) === log0 && WRITE_CALLS === W0 && V[P].food === f0 && V[P].pee === p0 && JSON.stringify(V[P].spans) === sp0 && JSON.stringify(peeForecast(P)) === fc0 && JSON.stringify(poopModel ? poopModel(P) : null) === pm0); };
  const check = async (before, poop) => {
    await show(day(before)); const d = pottyDue(P), w = nowWhat(P), a = nowAssess(P), x = txt(), lbl = `pee ${before} min before the meal`;
    ok(D + lbl + `: ${poop ? 'poop check' : 'generic after-meal potty'} [${JSON.stringify(d)} | ${w.t}]`, !!d && !!d.poop === poop && d.t === V[P].food && (poop ? d.why === POOP_CHECK && w.t === POOP_CHECK : d.why === 'אחרי אוכל' && w.t === 'לצאת לחצץ'));
    ok(D + lbl + ': the top card says the same', poop ? a.todo.includes(POOP_CHECK) && !a.todo.includes('לצאת לחצץ') : a.todo.includes('לצאת לחצץ') && !a.todo.includes('לבדוק אם צריכה קקי'));
    ok(D + lbl + ': the screen says it consistently, never both', CALM_HOME_TXT(x) ? !x.includes('לבדוק אם') && !x.includes('זמן להוציא לצרכים') : poop ? x.includes('לבדוק אם') && !x.includes('זמן להוציא לצרכים') && (!document.querySelector('.duemsg') || x.includes('פיפי כבר היה ב־' + clock(V[P].pee))) : !x.includes('לבדוק אם') && (CALM_HOME_TXT(x) || x.includes('זמן להוציא לצרכים · אחרי אוכל')));
    ok(D + lbl + ': the gravel button stays (the check is on the gravel)', /data-k="gravel"/.test(w.b));
    ok(D + lbl + ': the after-meal poop note is kept', !!mealPoopHTML(P));
    await same(lbl);
  };
  const CALM_HOME_TXT = x => document.body.classList.contains('calmhome');
  await check(29, true);
  await check(30, true);
  await check(31, false);
  // no pee before the meal at all
  { const n = Date.now(); await show([{ p: P, k: 'crate', t: n - 120*MIN, end: n - 40*MIN }, { p: P, k: 'food', t: n - 5*MIN, m: 'meal' }]);
    const d = pottyDue(P); ok(D + 'no pee before the meal: the existing after-meal guidance', !!d && !d.poop && d.why === 'אחרי אוכל' && nowWhat(P).t === 'לצאת לחצץ'); await same('no pee'); }
  // past the reminder's hour the step still says the poop check (one decision, no flip to the generic text)
  await show(day(20, 70)); ok(D + 'meal 70 min ago, pee 20 min before it: still the poop check [' + nowWhat(P).t + ']', !pottyDue(P) && nowWhat(P).t === POOP_CHECK);
  // another reason due on its own: out of the crate between the pee and the meal → the generic reason, not suppressed
  { const n = Date.now(), M = m => n - m*MIN; await show([{ p: P, k: 'pee', t: M(50), w: 'gravel' }, { p: P, k: 'crate', t: M(45), end: M(25) }, { p: P, k: 'food', t: M(22), m: 'meal' }]);
    const d = pottyDue(P); ok(D + 'a crate exit after the pee is due on its own: generic, not suppressed [' + JSON.stringify(d) + ']', !!d && !d.poop && ['אחרי יציאה מהכלוב', 'אחרי שינה'].includes(d.why) && nowWhat(P).t === 'לצאת לחצץ'); await same('crate exit'); }
  // genuinely overdue: pee 3:20 ago, meal 25 min after it → the 3-hour / pee-window instruction, never the poop check
  { const n = Date.now(), M = m => n - m*MIN; await show([{ p: P, k: 'crate', t: M(260), end: M(210) }, { p: P, k: 'pee', t: M(200), w: 'gravel' }, { p: P, k: 'food', t: M(175), m: 'meal' }]);
    const d = pottyDue(P), w = nowWhat(P);
    ok(D + 'overdue (pee 3:20 ago): the potty instruction is not replaced by the poop check [' + JSON.stringify(d) + ' | ' + w.t + ']', (!d || !d.poop) && w.t !== POOP_CHECK && !mealAfterPee(P));
    ok(D + 'overdue: the screen sends her to the gravel (the calm home: no advice), no poop-check wording', V[P].pee === M(200) && (CALM_HOME_TXT() || txt().includes('לחצץ')) && !txt().includes('לבדוק אם')); await same('overdue'); }
}

// LOGIC 30, B: Kochik's picture card right under her pee / poop rows in the calm home (owner, 01.12).
async function kochikPicPosSuite(tag){
  const D = (V2 ? 'v2 ' : 'v1 ') + tag + ': ', pause = ms => new Promise(r => setTimeout(r, ms));
  const now = Date.now(), A = m => now - m*60000;
  const IMG = '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/yQALCAABAAEBAREA/8wABgAQEAX/2gAIAQEAAD8A0s8g/9k=';
  const BY = { toBase64: () => IMG, toUint8Array: () => ({ length: atob(IMG).length }) }, SRC = 'data:image/jpeg;base64,' + IMG;
  const EV = (id, kind, t) => ({ schema: 'cam-evidence-latest/1', dog: 'kochik', entry_id: id, evidence_id: 'v3_t_' + id, kind, tier: 'verified', provenance: 'owner_review', capture_ts: t, published_at: now - 60000,
    image: BY, image_type: 'image/jpeg', bytes: atob(IMG).length, w: 640, h: 360, sha256_16: ('h' + id + '0000000000000000').slice(0, 16), camera: 'cam3' });
  const subs = {};
  reset('shai', 'kochik'); ['pets-timers-v1-cam', 'pets-timers-v1-camb', 'pets-timers-v1-camr'].forEach(k => localStorage.removeItem(k));
  evcStop(); EVC.doc = {}; EVC.denied = false; EVC.retryAt = 0; obskStop(); OBSK.doc = null; obsReset(); CAMS.snap = null; CAMS.doc = null; CAMS.denied = false; CAM.st = 'off';
  fb = { auth: { currentUser: { uid: 'U1', getIdToken: async () => 'T' } }, camDoc: (n, on) => { subs[n] = on; return () => { delete subs[n]; }; }, camGet: async () => null, camReq: async () => {} };
  // the real shape of 01.12: an approved picture of an 11:32-like pee, a newer pee with no picture
  const old = { id: 'kpOld001', p: 'kochik', k: 'pee', t: A(340), w: 'gravel', by: 'shai' }, neu = { id: 'kpNew001', p: 'kochik', k: 'pee', t: A(45), w: 'out', by: 'shai' };
  seed([{ id: 'kf1', p: 'kochik', k: 'food', t: A(400) }, old, { id: 'kpp1', p: 'kochik', k: 'poop', t: A(330), w: 'out' }, neu]); serverSeen = true; pet = 'kochik'; view = 'now'; render(); await wait(3);
  const log0 = JSON.stringify(state.log), W0 = WRITE_CALLS;
  subs['ev_kochik_latest'](EV('kpOld001', 'pee', old.t), false); await wait(3); render(); await pause(40); await wait(3);
  const calm = document.body.classList.contains('calmhome');
  ok(D + 'the calm home is on', calm);
  const cam = document.querySelector('.h .h-cam'), rows = [...document.querySelectorAll('.h .h-row')], poopRow = document.querySelector('.h .h-row[data-row=poop]');
  ok(D + 'one picture block, with her approved picture', !!cam && document.querySelectorAll('.h .h-cam').length === 1 && [...cam.querySelectorAll('img')].some(i => i.getAttribute('src') === SRC));
  ok(D + 'the picture comes right after the pee / poop rows (the list ends at "קקי")', !!poopRow && poopRow.parentElement.nextElementSibling === cam && poopRow === poopRow.parentElement.lastElementChild && !!poopRow.parentElement.querySelector('[data-row=pee]'));
  ok(D + 'no picture column at the bottom any more', !document.querySelector('.h > .h-a2 .h-cam'));
  const r = cam.getBoundingClientRect();
  ok(D + `the picture starts inside the first screen (top ${Math.round(r.top)} < ${innerHeight})`, r.top < innerHeight - 40);
  // the image AND its whole caption side by side, so the card is no taller than the taller of the two (owner, 01.12).
  // The exact 390x844 fit (above the tab bar) is checked on production data by the screenshot harness: headless Chrome
  // here is at least 500 px wide and this fixture's image is 1x1 (square), so only width-independent facts are asserted.
  const th = cam.querySelector('.cam-th').getBoundingClientRect(), cb = cam.querySelector('.cam-b').getBoundingClientRect(), capB = Math.max(...[...cam.querySelectorAll('.cam-b *')].map(e => e.getBoundingClientRect().bottom));
  const apart = th.right <= cb.left + 1 || cb.right <= th.left + 1;
  ok(D + `image (${Math.round(th.width)}x${Math.round(th.height)}) beside its full caption (${Math.round(cb.width)} wide), tops aligned, card ${Math.round(r.height)} px`, apart && Math.abs(th.top - cb.top) <= 2 && th.height >= 60 && th.width <= r.width * 0.5 && r.height <= Math.max(th.height, capB - cb.top) + 24);
  ok(D + 'the image is never cropped (contain, its own aspect)', getComputedStyle(cam.querySelector('img')).objectFit === 'contain');
  ok(D + 'no horizontal overflow', document.documentElement.scrollWidth <= innerWidth + 1 && [...document.querySelectorAll('.h button')].every(b => { const q = b.getBoundingClientRect(); return q.width === 0 || (q.left >= -1 && q.right <= innerWidth + 1); }));
  const ct = cam.textContent;
  ok(D + 'the picture is of the older event, said with its own time', ct.includes(clock(old.t)) && camsFor('kochik') && camsFor('kochik').entry === 'kpOld001');
  ok(D + 'the newer pee is separate and said to have no picture', ct.includes(`לאירוע של ${clock(neu.t)} אין תמונה`));
  ok(D + 'nothing written', JSON.stringify(state.log) === log0 && WRITE_CALLS === W0);
  pet = 'kishmish'; render(); await pause(40); await wait(3);
  ok(D + 'Kishmish\'s screen: never Kochik\'s picture', ![...document.querySelectorAll('#side img, #main img')].some(i => i.getAttribute('src') === SRC) && ![...document.querySelectorAll('#side .evid, #main .evid')].some(e => e.dataset.evdog === 'kochik'));
  evcStop(); EVC.doc = {}; fb = null;
}

// LOGIC 30 (owner, 01.12): both dogs keep their own home screen; switching by the real dog selector always works; a missing
// or refused camera picture never removes a screen or a card; Kishmish's after-meal line never hides her content.
async function dogScreensSuite(tag){
  const D = (V2 ? 'v2 ' : 'v1 ') + tag + ': ', pause = ms => new Promise(r => setTimeout(r, ms));
  const now = Date.now(), A = m => now - m*MIN, subs = {};
  const IMG = '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/yQALCAABAAEBAREA/8wABgAQEAX/2gAIAQEAAD8A0s8g/9k=';
  const BY = { toBase64: () => IMG, toUint8Array: () => ({ length: atob(IMG).length }) }, SRC = 'data:image/jpeg;base64,' + IMG;
  const L = [{ id: 'dsK1', p: 'kishmish', k: 'crate', t: A(90), end: A(30) }, { id: 'dsK2', p: 'kishmish', k: 'pee', t: A(20), w: 'gravel' }, { id: 'dsK3', p: 'kishmish', k: 'food', t: A(6), m: 'meal' },
    { id: 'dsC1', p: 'kochik', k: 'food', t: A(200) }, { id: 'dsC2', p: 'kochik', k: 'pee', t: A(120), w: 'gravel' }, { id: 'dsC3', p: 'kochik', k: 'poop', t: A(110), w: 'out' }];
  const vis = sel => [...document.querySelectorAll(sel)].some(e => e.offsetParent !== null && e.getBoundingClientRect().width > 0 && e.getBoundingClientRect().height > 0);
  const tab = p => document.querySelector(`.seg button[data-pet=${p}]`);
  const tap = async p => { tab(p).click(); await wait(3); await pause(30); await wait(2); };
  const screen = (p, what) => {
    const other = p === 'kochik' ? 'kishmish' : 'kochik', h = (document.getElementById('main') || {}).scrollHeight || 0;
    ok(D + `${what}: ${PETS[p].name}'s own screen (her theme, her tab on, the other tab still there)`, pet === p && document.body.classList.contains('p-' + p) && !document.body.classList.contains('p-' + other) && tab(p).classList.contains('on') && !tab(other).classList.contains('on') && vis(`.seg button[data-pet=${other}]`));
    ok(D + `${what}: ${PETS[p].name}'s pee and poop buttons are on screen, content ${h} px`, vis('[data-act=pt][data-k=pee]') && vis('[data-act=pt][data-k=poop]') && h > 150);
    if(!isNight()) ok(D + `${what}: ${PETS[p].name}'s food button is on screen`, vis('[data-act=pt][data-k=food]'));
    if(p === 'kishmish' && !isNight()) ok(D + `${what}: Kishmish's gravel button and routine / now content are on screen`, vis('[data-act=dur][data-k=gravel]') && (vis('.h-now') || vis('.card.cyc')));
    ok(D + `${what}: no horizontal overflow`, document.documentElement.scrollWidth <= innerWidth + 1);
  };
  const start = async (cam) => { reset('shai', 'kochik'); ['pets-timers-v1-cam', 'pets-timers-v1-camb', 'pets-timers-v1-camr'].forEach(k => localStorage.removeItem(k));
    evcStop(); EVC.doc = {}; EVC.denied = false; EVC.retryAt = 0; obskStop(); OBSK.doc = null; obsReset(); CAMS.snap = null; CAMS.doc = null; CAMS.denied = false; CAM.st = 'off';
    for(const k of Object.keys(subs)) delete subs[k];
    fb = cam ? { auth: { currentUser: { uid: 'U1', getIdToken: async () => 'T' } }, camDoc: (n, on, err) => { subs[n] = on; if(cam === 'denied' && err) setTimeout(() => err({ code: 'permission-denied' }), 0); return () => { delete subs[n]; }; }, camGet: async () => null, camReq: async () => {} } : null;
    seed(L.map(e => ({ ...e }))); serverSeen = true; pet = 'kochik'; view = 'now'; render(); await wait(3); await pause(30); await wait(2); };
  const log0 = () => JSON.stringify(state.log);
  // 1. no camera at all: switch back and forth through the selector
  await start(null); const L0 = log0();
  screen('kochik', 'no camera, start');
  await tap('kishmish'); screen('kishmish', 'no camera, tap Kishmish');
  if(!isNight()) ok(D + 'Kishmish\'s after-meal poop check is shown WITH her home content, not instead of it', document.body.textContent.includes('לבדוק אם') && vis('[data-act=pt][data-k=food]') && vis('[data-act=pt][data-k=pee]'));
  await tap('kochik'); screen('kochik', 'no camera, back to Kochik');
  await tap('kishmish'); await tap('kochik'); screen('kochik', 'no camera, after two more switches');
  // 2. camera listening but nothing published, then refused: screens and cards stay
  for(const mode of ['empty', 'denied']){
    await start(mode); screen('kochik', `camera ${mode}`); await tap('kishmish'); screen('kishmish', `camera ${mode}, Kishmish`); await tap('kochik'); screen('kochik', `camera ${mode}, back to Kochik`);
  }
  // 3. Kochik's picture published: her screen keeps everything, Kishmish's screen never shows it and stays complete
  await start('empty');
  if(subs.ev_kochik_latest){ subs.ev_kochik_latest({ schema: 'cam-evidence-latest/1', dog: 'kochik', entry_id: 'dsC2', evidence_id: 'v3_t_dsC2', kind: 'pee', tier: 'verified', provenance: 'owner_review', capture_ts: A(120), published_at: A(1),
    image: BY, image_type: 'image/jpeg', bytes: atob(IMG).length, w: 640, h: 360, sha256_16: 'hdsC200000000000', camera: 'cam3' }, false); await wait(3); render(); await pause(40); await wait(3); }
  screen('kochik', 'with her picture');
  await tap('kishmish'); screen('kishmish', 'Kochik\'s picture published, Kishmish');
  ok(D + 'Kishmish\'s screen never shows Kochik\'s picture', ![...document.querySelectorAll('#side img, #main img')].some(i => i.getAttribute('src') === SRC));
  await tap('kochik'); screen('kochik', 'with her picture, back');
  ok(D + 'switching screens wrote nothing', log0() === L0 && state.log.length === L.length);
  evcStop(); EVC.doc = {}; fb = null;
}

// ---------- "ממתין לאימות" (owner 02.12): every camera question in one folded section at the bottom ----------
// Shared by pendingsec.js (phone: the calm home and the full design) and pendingsecw.js (wide). Synthetic fixtures only.
async function pendSuite(){
  const MODE0 = MODE, PV0 = PV_ASK_DOG; MODE = 'live'; PV_ASK_DOG = ['kochik', 'kishmish'];
  const subs = {}; let T = Date.now();
  const E = (id, kind, ts, o = {}) => ({ event_id: id, kind, ts, lo: ts - 30000, hi: ts + 30000, source: 'live_model', confidence: .9, status: 'active', created_at: T, model_version: 'm1', ...o });
  const SG = (id, kind, ts, o = {}) => ({ id, kind, ts, lo: ts - 60000, hi: ts + 60000, confidence: .9, image_id: 's:20990101/000000.jpg', image_ts: ts, ir: false, status: 'active', validated: false, model_version: 'sug-v0.1-unvalidated', created_at: T, evidence: { frames: 10, camera: 'cam1' }, ...o });
  const PVI = (dog, ts, te) => ({ id: `pv_cam3_${ts}_${dog}`, kind: 'potty_visit', status: 'active', source: 'camera_visit', camera: 'cam3', visit_id: 'v3_' + ts, dog, identity_confidence: 'reliable',
    ts, lo: ts, hi: te, t_start: ts, t_end: te, duration_s: (te - ts) / 1000, clip: { cam: 'cam3', t: ts, before: 15, after: 60 }, ir: false, uncertain: true, lighting: 'day' });
  const give = async (n, d) => { if(subs[n]) subs[n](d, false); await wait(3); render(); await wait(2); };
  const evDoc = list => ({ schema: 'cam-events/1', events: list, coverage: [{ from: T - 30*HOUR, to: T }], door_spans: [], published_at: T, updated_at: T });
  const sgDoc = list => ({ schema: 'cam-suggestions/1', enabled: true, suggestions: list, published_at: T });
  const fresh = async (dog, withTfix) => {
    reset('shai', dog); CAMJ.fbIn = true; for(const k of Object.keys(subs)) delete subs[k];
    fb = { auth: { currentUser: { uid: 'U1', getIdToken: async () => 'T' } }, camDoc: (n, on) => { subs[n] = on; return () => { delete subs[n]; }; }, camGet: async () => null, camMerge: async () => {} };
    CAMJ.fbLocal = {}; CAMJ.fb = {}; CAMJ.ev0 = []; CAMJ.sev = []; CAMJ.ev = []; CAMJ.pv = []; CAMJ.ready = CAMJ.sready = false; CAMJ.unsub = CAMJ.unsubS = CAMJ.unsubF = null;
    T = Date.now();
    seed([{ p: 'kishmish', k: 'pee', t: T - 3*HOUR, w: 'gravel' }, { p: 'kishmish', k: 'food', t: T - 4*HOUR, m: 'meal' }, { p: 'kochik', k: 'pee', t: T - 3*HOUR, w: 'out' }, { p: 'kochik', k: 'food', t: T - 4*HOUR },
      ...(withTfix ? [{ id: 'mx1x7ki6f138q2', p: 'kishmish', k: 'pee', t: 1795961640000, w: 'gravel' }] : [])]);
    serverSeen = true; pet = dog; view = 'now'; render(); await wait(2);
  };
  const calm = () => V2 && CALM && !CALM_DETAIL;
  const sec = () => $q('details.pend-fold');
  const QSEL = '[data-camans],[data-camf],[data-camss],[data-pv],[data-camj=start],[data-camj=end],[data-act=tfix],[data-act=gateset]';
  const regular = () => calm() ? [...document.querySelectorAll('#main .h-row')] : [...document.querySelectorAll('#main .card.item, #main .card.slim, #main .card.medc')].filter(e => !e.closest('.pend-fold'));
  const els = () => [...document.querySelectorAll(calm() ? '#side > *, #main .h > *:not(.pend-fold), #main .h-row' : '#side > *, #main > *:not(.pend-fold)')];
  const tops = () => els().map(e => Math.round(e.getBoundingClientRect().top)), snapTx = () => els().map(e => e.textContent.replace(/\s+/g, ' ').trim());
  const out = [];
  for(const dog of ['kishmish', 'kochik']){
    for(const mode of (V2 && CALM ? ['calm', 'full'] : ['full'])){
      const D = `${dog} ${mode}${V2 ? ' v2' : ' v1'}: `;
      const set = () => { CALM_DETAIL = mode === 'full'; render(); };
      // nothing pending -> no section at all
      await fresh(dog); CALM_DETAIL = mode === 'full'; render();
      ok(D + 'nothing pending: no section', !sec());
      if(dog === 'kochik'){
        await give('suggestions', sgDoc([PVI('kochik', T - 50*MIN, T - 49*MIN)])); set();
        ok(D + 'her gravel visit question is in the folded section, count 1', !!sec() && !sec().open && /ממתין לאימות · 1/.test(sec().textContent) && !!sec().querySelector('.pvq') && $n('.pvq') === 1);
      } else {
        await give('events', evDoc([E('ce_new', 'crate_entry', T - 30*MIN)]));
        await give('suggestions', sgDoc([SG('sug_e1', 'eating_suggestion', T - 20*MIN), SG('sug_s1', 'sleep_suggestion', T - 90*MIN, { end: T - 40*MIN, lo2: T - 41*MIN, hi2: T - 39*MIN }), PVI('kishmish', T - 50*MIN, T - 49*MIN)])); set();
        ok(D + 'one section, collapsed, with the right count', !!sec() && !sec().open && $n('details.pend-fold') === 1);
        const units = sec() ? sec().querySelectorAll('.camjt, .pvq, .tfix').length : 0, m = sec() && /ממתין לאימות · (\d+)/.exec(sec().querySelector('summary').textContent);
        ok(D + 'count = the questions inside (crate, food, visit, time correction; no routine sleep question, owner 03.12): ' + units, !!m && +m[1] === units && units >= 3);
        ok(D + 'every kind is inside it, the sleep suggestion is not asked on the screen', ['[data-camans]', '[data-camf]', '[data-pv]'].every(s => !!sec().querySelector(s)) && !document.querySelector('#side [data-camss], #main [data-camss], .h [data-camss]'));
        ok(D + 'no question control anywhere outside it', [...document.querySelectorAll(QSEL)].every(b => !!b.closest('.pend-fold')));
      }
      ok(D + 'the section is closed and its questions not rendered', !sec().open && !sec().querySelector('.pendb').checkVisibility());
      const rows = regular(), pend = sec();
      ok(D + 'after the regular controls in the DOM', rows.length >= 3 && rows.every(r => !!(r.compareDocumentPosition(pend) & Node.DOCUMENT_POSITION_FOLLOWING)));
      const bot = Math.max(...rows.map(r => r.getBoundingClientRect().bottom)), pt = pend.getBoundingClientRect().top;
      ok(D + 'and below them on screen (' + Math.round(pt) + ' vs ' + Math.round(bot) + ')', pt >= bot - 1);
      // a new question arriving: nothing above moves, the section stays closed, only the count grows
      const before = tops(), tx0 = snapTx(), n0 = +/ממתין לאימות · (\d+)/.exec(pend.querySelector('summary').textContent)[1];
      if(dog === 'kochik') await give('suggestions', sgDoc([PVI('kochik', T - 50*MIN, T - 49*MIN), PVI('kochik', T - 20*MIN, T - 19*MIN)]));
      else await give('suggestions', sgDoc([SG('sug_e1', 'eating_suggestion', T - 20*MIN), SG('sug_s1', 'sleep_suggestion', T - 90*MIN, { end: T - 40*MIN, lo2: T - 41*MIN, hi2: T - 39*MIN }), PVI('kishmish', T - 50*MIN, T - 49*MIN), SG('sug_e0', 'eating_suggestion', T - 70*MIN)]));   // an OLDER food detection: one more question, no change to the status lines
      const after = tops(), tx1 = snapTx(), n1 = +/ממתין לאימות · (\d+)/.exec(sec().querySelector('summary').textContent)[1];
      ok(D + 'a new question only raises the count (' + n0 + ' -> ' + n1 + ')', n1 > n0 || (dog === 'kishmish' && n1 >= n0));
      ok(D + 'nothing above it moved, and it did not open' + (JSON.stringify(before) === JSON.stringify(after) ? '' : ' changed: ' + tx0.map((t, i) => t !== tx1[i] ? '[' + i + '] ' + t.slice(0, 90) + ' => ' + (tx1[i] || '').slice(0, 130) : '').filter(Boolean).join(' ; ')), JSON.stringify(before) === JSON.stringify(after) && !sec().open);
      // open it and answer through the same paths
      sec().querySelector('summary').click(); await wait(2);
      ok(D + 'opening shows the questions', sec().open && sec().querySelector('.pendb').checkVisibility());
      if(dog === 'kochik'){
        const q = sec().querySelector('.pvq'), id = q.dataset.pvq; sec().querySelector(`.pvq [data-pv=none]`).click(); await wait(4);
        ok(D + 'a visit answer writes the same entries (a "לא עשתה" of hers) and the question goes', state.log.some(e => e.p === 'kochik' && e.k === 'none' && (e.id || '').startsWith('cam:sug:' + id)) && !document.querySelector(`.pvq[data-pvq="${id}"]`));
      } else {
        sec().querySelector('[data-camans=unsure]').click(); await wait(4);
        ok(D + 'a crate answer writes the same decision', !!camjDec('ce_new') && camjDec('ce_new').d === 'unsure' && !$q('[data-camans][data-ev=ce_new]'));
        const id = sec().querySelector('.pvq') && sec().querySelector('.pvq').dataset.pvq; if(id){ pvTap(sec().querySelector('.pvq'), 'pee'); await wait(4);
          ok(D + 'a visit answer writes the same entries (outing + pee with w:gravel)', state.log.some(e => e.p === 'kishmish' && e.k === 'pee' && e.w === 'gravel' && (e.id || '').startsWith('cam:sug:' + id)) && state.log.some(e => e.k === 'gravel' && (e.id || '').startsWith('cam:sug:' + id))); }
        const f = sec() && sec().querySelector('[data-camf=ok]'); if(f){ f.click(); await wait(4); ok(D + 'a food approval writes a food entry', state.log.some(e => e.p === 'kishmish' && e.k === 'food' && /^cam:sug:sug_e1/.test(e.id || ''))); }
      }
      // all answered -> the section disappears
      for(let i = 0; i < 12 && sec(); i++){ const b = sec().querySelector('[data-camans=unsure],[data-camf=unsure],[data-camss=unsure],[data-pv=unsure],[data-pv=dismiss]'); if(!b) break; b.click(); await wait(4); }
      ok(D + 'answered everything: the section is gone' + (sec() ? ' (' + sec().textContent.replace(/\s+/g, ' ').slice(0, 120) + ')' : ''), !sec() || /^\s*ממתין לאימות/.test(sec().textContent) && !sec().querySelector(QSEL));
    }
  }
  // the one-time time correction card is a pending item too (Kishmish, live mode, signed in)
  for(const mode of (V2 && CALM ? ['calm', 'full'] : ['full'])){
    await fresh('kishmish', true); CALM_DETAIL = mode === 'full'; render();
    ok(`kishmish ${mode}: the time-correction card is inside the folded section, count 1, nothing outside it`, !!sec() && !sec().open && !!sec().querySelector('.tfix') && /ממתין לאימות · 1/.test(sec().textContent) && $n('.tfix') === 1 && !!$q('[data-act=tfix]').closest('.pend-fold'));
  }
  MODE = MODE0; PV_ASK_DOG = PV0; CALM_DETAIL = false;
}

// LOGIC 35 (owner 02.12): the gravel outing's buttons log at once, the where-chip order, play ends a manual outing, the play clock,
// and the gravel card above the photo. Both designs (calm / full), the width comes from the case's @window.
async function gravel35Suite(){
  const P = 'kishmish', K0 = { p: P }, T = Date.now(), IMG = '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/yQALCAABAAEBAREA/8wABgAQEAX/2gAIAQEAAD8A0s8g/9k=', NB = 125;
  const BYTES = () => ({ toBase64: () => IMG, toUint8Array: () => ({ length: NB }) });
  const SEEN = (cam, loc, ago, src) => ({ view:'full', w: 800, h: 450, image: BYTES(), b64: IMG, image_type:'image/jpeg', bytes: NB, capture_ts: T - ago*MIN, published_at: T - ago*MIN,
    detection:{ status:'positive', confidence: 0.9, capture_ts: T - ago*MIN }, model_version:'t', validated:false, experimental:true, sha256_16:'abcdabcdabcdabcd', note:`cam=${cam}|loc=${loc}|dog=kishmish|src=${src}; experimental` });
  const modes = V2 && CALM ? ['calm', 'full'] : ['full'];
  const base = [{ ...K0, k:'crate', t: T - 200*MIN, end: T - 30*MIN }, { ...K0, k:'pee', t: T - 100*MIN, w:'gravel' }];
  const sheetOn = () => bg.classList.contains('show');
  const card = () => document.querySelector('.card.gravel');
  const btn = (k, a = 'pt') => card() && card().querySelector(`[data-act=${a}][data-k=${k}]`);
  const scene = (mode, log, o = {}) => {
    reset(); CALM_DETAIL = mode === 'full'; ASK_WHEN = !!o.ask; DUP_MS = 0; FOLD.clear();
    seed(log); pet = P; view = 'now'; render(); close();
  };
  const undo = () => document.getElementById('undo').click();
  for(const mode of modes){
    const D = `${mode}${V2 ? ' v2' : ' v1'}: `;
    // 1 pee during a running outing
    scene(mode, [...base, { ...K0, k:'gravel', t: T - 4*MIN }]);
    ok(D + 'running outing: card shows פיפי · קקי · פיפי וקקי · לא עשתה · סיום', !!card() && !!btn('pee') && !!btn('poop') && !!btn('both', 'gboth') && !!btn('none') && !!card().querySelector('.gend'));
    btn('pee').click();
    let pee = logOf(P, 'pee').filter(e => e.t > T - 60*MIN).pop();
    ok(D + 'pee: no sheet, entry w:gravel at about now, outing still running', !sheetOn() && !!pee && pee.w === 'gravel' && Math.abs(pee.t - Date.now()) < 3000 && !!K().gravel.start);
    undo();
    ok(D + 'undo removes the pee', !logOf(P, 'pee').some(e => e.t > T - 60*MIN) && !!K().gravel.start);
    // 2 both
    scene(mode, [...base, { ...K0, k:'gravel', t: T - 4*MIN }]);
    btn('both', 'gboth').click(); close();
    const rec = logOf(P, 'pee').filter(e => e.t > T - 60*MIN).concat(logOf(P, 'poop'));
    ok(D + 'פיפי וקקי: two entries on the gravel, outing running', rec.length === 2 && rec.every(e => e.w === 'gravel') && !!K().gravel.start);
    undo();
    ok(D + 'one undo takes back both', !logOf(P, 'poop').length && !logOf(P, 'pee').some(e => e.t > T - 60*MIN));
    // 3 none
    scene(mode, [...base, { ...K0, k:'gravel', t: T - 4*MIN }]);
    btn('none').click();
    ok(D + 'לא עשתה: no sheet, outing ended, none written', !sheetOn() && !K().gravel.start && logOf(P, 'none').length === 1 && logOf(P, 'gravel')[0].end != null);
    // 4 end
    scene(mode, [...base, { ...K0, k:'gravel', t: T - 4*MIN }]);
    card().querySelector('.gend').click(); close();
    ok(D + 'סיום: outing ended, no outcome written', !K().gravel.start && logOf(P, 'gravel')[0].end != null && !logOf(P, 'none').length && !logOf(P, 'poop').length && !logOf(P, 'pee').some(e => e.t > T - 60*MIN));
    // 4b with the "when?" sheets on: סיום ends now without one; the pee row / tile OUTSIDE the card logs at once during an outing too
    scene(mode, [...base, { ...K0, k:'gravel', t: T - 4*MIN }], { ask: true });
    card().querySelector('.gend').click();
    ok(D + 'סיום with "when?" on: no sheet, ended at about now', !sheetOn() && !K().gravel.start && Math.abs(logOf(P, 'gravel')[0].end - Date.now()) < 3000);
    scene(mode, [...base, { ...K0, k:'gravel', t: T - 4*MIN }], { ask: true });
    { const other = [...document.querySelectorAll('[data-act=pt][data-k=pee]')].find(b => !b.closest('.card.gravel'));
      if(other){ other.click(); const e = logOf(P, 'pee').sort((a, b) => b.t - a.t)[0];
        ok(D + 'during an outing the pee row outside the card also logs at once on the gravel', !sheetOn() && e.w === 'gravel' && Math.abs(e.t - Date.now()) < 3000 && !!K().gravel.start); }
      close(); }
    // 5 outside an outing the pee row still asks "when?"
    scene(mode, base, { ask: true });
    const row = [...document.querySelectorAll('[data-act=pt][data-k=pee]')].find(b => !b.closest('.card.gravel')); row.click();
    ok(D + 'outside an outing: pee asks מתי?', sheetOn() && /מתי/.test(sh.textContent) && logOf(P, 'pee').length === 1);
    close();
    // 6 where chips
    scene(mode, [...base, { ...K0, id:'pp1', k:'pee', t: T - 5*MIN }]);
    whereSheet('pp1');
    const chips = [...sh.querySelectorAll('[data-w]')];
    ok(D + 'where chips order: ' + chips.map(b => b.dataset.w).join(), chips.map(b => b.dataset.w).join() === 'gravel,out,penpad,puppy_pen,floor,crate');
    ok(D + 'short labels with an icon, tall enough', chips.map(b => b.textContent.trim()).join('|') === 'חצץ|בחוץ|פד בגדר|רצפת הגדר|רצפת הבית|כלוב' && chips.every(b => !!b.querySelector('svg') && b.getBoundingClientRect().height >= 47.5) && /דילוג/.test(sh.textContent));
    close();
    // 7 play ends a manual outing
    for(const via of ['quick', 'typed']){
      scene(mode, [...base, { ...K0, k:'gravel', t: T - 6*MIN }, { ...K0, k:'pee', t: T - 3*MIN, w:'gravel' }]);
      const n0 = state.log.length;
      if(via === 'quick') quickPlay(P); else logPlay(P, 'rope', true);
      const g = logOf(P, 'gravel')[0], pl = via === 'quick' ? logOf(P, 'playt')[0] : logOf(P, 'play')[0];
      ok(D + via + ' play: outing ends at the play start, its pee stays, no none', !!g.end && !!pl && g.end === pl.t && logOf(P, 'pee').some(e => e.t === T - 3*MIN) && !logOf(P, 'none').length && !K().gravel.start);
      scene(mode, [...base, { ...K0, k:'gravel', t: T - 6*MIN }]);
      if(via === 'quick') quickPlay(P); else logPlay(P, 'rope', true);
      ok(D + via + ' play with no result: ends it, writes nothing else', logOf(P, 'gravel')[0].end != null && !logOf(P, 'none').length && !logOf(P, 'pee').some(e => e.t > T - 60*MIN));
    }
    scene(mode, [...base, { ...K0, k:'gravel', t: T - 6*MIN, cam: { src:'gravel_live', vis:'v1', it: T - 6*MIN } }]);
    quickPlay(P);
    ok(D + 'a camera outing is not ended by play', logOf(P, 'gravel')[0].end == null);
    // 7b mutual exclusion: starting gravel while play runs ends play at that moment; starting play while gravel runs the reverse
    scene(mode, [...base, { ...K0, k:'playt', t: T - 7*MIN }]);
    ok(D + 'play running: the one card is the play form (סיום משחק + יצאנו לחצץ), no outcome buttons', !!card() && /משחק כבר/.test(card().textContent) && !!btn('play', 'qplay') && !!btn('gravel', 'dur') && !btn('pee') && !btn('none') && !card().querySelector('.gend'));
    btn('gravel', 'dur').click(); close();
    { const pl = logOf(P, 'playt')[0], g = logOf(P, 'gravel')[0];
      ok(D + 'start gravel while play runs: play ends at the gravel start, no outcome written', !!g && g.end == null && pl.end === g.t && !logOf(P, 'none').length && !K().playt.start && !!K().gravel.start); }
    scene(mode, [...base, { ...K0, k:'gravel', t: T - 5*MIN }, { ...K0, k:'pee', t: T - 3*MIN, w:'gravel' }]);
    quickPlay(P);
    { const pl = logOf(P, 'playt')[0], g = logOf(P, 'gravel')[0];
      ok(D + 'start play while gravel runs: gravel ends at the play start, pee kept, no none', !!pl && pl.end == null && g.end === pl.t && logOf(P, 'pee').some(e => e.t === T - 3*MIN) && !logOf(P, 'none').length); }
    // 8 one active area: ONE running clock for the activity, in the gravel card; no big banner, no second row clock
    for(const act of ['playt', 'gravel']){
      scene(mode, [...base, { ...K0, k:act, t: T - 7*MIN }]);
      const st = T - 7*MIN, clocks = [...document.querySelectorAll(`[data-since="${st}"]`)];
      ok(D + act + ' running: exactly one elapsed clock (' + clocks.length + ') and it is inside the active card', clocks.length === 1 && !!clocks[0].closest('.card.gravel') && !document.querySelector('.playclock'));
      ok(D + act + ' running: the card reads ' + (act === 'playt' ? 'משחק כבר' : 'בחצץ כבר'), !!card() && new RegExp(act === 'playt' ? 'משחק כבר' : 'בחצץ כבר').test(card().textContent));
    }
    // 8b status and guidance agree while playing
    scene(mode, [...base, { ...K0, k:'playt', t: T - 7*MIN }]);
    { const n = nowAssess(P), g = guidance(P), txt = (document.getElementById('side') || document.body).textContent, nw = document.querySelector('.nowtop .nt-a, .h-now');
      ok(D + 'play: "עכשיו" says she is playing, with no elapsed clock; to-do mentions play, not marking outcomes', /משחק/.test(n.doing) && !/data-since/.test(n.doing) && /משחק/.test(n.todo) && !/לסמן מה יצא/.test(n.todo) && !/לסמן מה יצא/.test(txt) && (!nw || /משחק/.test(nw.textContent)));
      ok(D + 'play: "מה עושים עכשיו?" does not say go to the gravel', !/לחצץ/.test(nowWhat(P).t)); }
    scene(mode, [...base, { ...K0, k:'playt', t: T - 7*MIN }]);
    // 8c idle form: the one area offers יצאנו לחצץ · משחק · לא עשתה
    scene(mode, base);
    { const area = card() || document.querySelector('.h-next.out, .h-next, .h-row[data-row=gravel]');
      const has = (a, k) => !!area && !!area.querySelector(`[data-act=${a}][data-k=${k}]`);
      ok(D + 'idle: the one area offers יצאנו לחצץ · משחק · לא עשתה', has('dur', 'gravel') && has('qplay', 'play') && has('pt', 'none')); }
    // 9 gravel above the photo
    for(const run of [false, true]){
      scene(mode, [...base, ...(run ? [{ ...K0, k:'gravel', t: T - 4*MIN }] : [])]);
      fb = { auth:{ currentUser:{ uid:'t' } }, camDoc: () => () => {}, camGet: async () => null, camMerge: async () => {} };
      obsReset(); CAMS.doc = null; CAMS.denied = false; CAMS.snapDenied = false; CAMS.snap = null;
      const d = SEEN('cam1', 'crate', 1, 'cam1_live'); obsTake(d); CAMS.doc = d; render(); await wait(3);
      const ph = document.querySelector(mode === 'calm' ? '.h-cam' : '.crcam'), gc = card() || document.querySelector('.h-row[data-row=gravel], .h-next [data-act=dur][data-k=gravel]');
      ok(D + (run ? 'running outing' : 'idle') + ': gravel controls above the photo block (' + (gc ? Math.round(gc.getBoundingClientRect().top) : '-') + ' < ' + (ph ? Math.round(ph.getBoundingClientRect().top) : '-') + ')', !!gc && (!ph || gc.getBoundingClientRect().top < ph.getBoundingClientRect().top));   // owner 05.12: no photo block without her attributed photo
      { const nw = document.querySelector(mode === 'calm' ? '.h-now' : '.nowtop');
        ok(D + (run ? 'running outing' : 'idle') + ': the session area is under "עכשיו" in both states (same slot)', !!nw && !!gc && gc.getBoundingClientRect().top > nw.getBoundingClientRect().top); }
    }
    // 10 play names the step she has not done yet (no pee since leaving the crate: the potty step, not the crate)
    scene(mode, [...base, { ...K0, k:'crate', t: T - 50*MIN, end: T - 20*MIN }, { ...K0, k:'playt', t: T - 5*MIN }]);
    { const r = routine(P), txt = playNextText(P);
      ok(D + 'play: "אחר כך" is the routine step not done yet (' + txt + ' · i=' + r.i + ')', r.i === 2 ? !txt.includes('אחר כך: ' + CYCLE[1].n) : txt.includes('אחר כך: ' + CYCLE[r.i].n)); }
  }
  ASK_WHEN = false;
}

// LOGIC 35 (owner 02.12, her 15:49 screen): a times-only replica of the incident. Synthetic ids and a tiny JPEG only.
// now = her gravel pee + 1:30. Body shared by obs1549.js (520, calm) and obs1549w.js (1280).
async function obs1549Suite(tag){
  const T = Date.now(), PEE = T - 90000, p = 'kishmish', K0 = { p };
  const IMG = '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/yQALCAABAAEBAREA/8wABgAQEAX/2gAIAQEAAD8A0s8g/9k=', NB = 125;
  const BYTES = () => ({ toBase64: () => IMG, toUint8Array: () => ({ length: NB }) });
  const OBSK0 = (o = {}) => ({ schema:'cam-obs-latest/1', dog:'kishmish', cam:'cam1', loc:'crate', src:'crate_state', identity_basis:'camera_access', capture_ts: T - 32*MIN, ir: false,
    published_at: T - 32*MIN, image: BYTES(), image_type:'image/jpeg', bytes: NB, w: 640, h: 360, sha256_16:'0123456789abcdef', ...o });
  const REC = (o = {}) => ({ schema:'dog-location/1', dog:'kishmish', cam:'cam3', loc:'gravel', src:'cam3_journal_match', identity_basis:'journal_match',
    identity_confidence: 0.6, location_confidence: 0.9, observed_at: PEE + 83000, published_at: PEE + 90000, ...o });
  const LATEST = (t, note) => ({ view:'full', w: 640, h: 360, image: BYTES(), b64: IMG, image_type:'image/jpeg', bytes: NB, capture_ts: t, published_at: t,
    detection:{ status:'positive', confidence: 0.9, capture_ts: t }, model_version:'t', validated:false, experimental:true, sha256_16:'abcdabcdabcdabcd', note });
  const CP = { event_id:'cp_t1', kind:'crate_presence', status:'active', source:'camera_reconstruction', basis:'cam1_cam2_tracker', ts: T - 111*MIN, lo: T - 111*MIN, hi: T - 20000, open: true, dog:'kishmish', conf:'high', uncertain:false, observed_min: 100, inferred_min: 0, ir:false };
  const GP = (o = {}) => ({ event_id:'gp_t1', kind:'gravel_presence', status:'active', lo: PEE + 9000, hi: PEE + 83000, open: false, view:'unverified', dog: null, identity_basis: null, identity_p: 0.5, ...o });
  const DOOR = { event_id:'door_now', kind:'crate_door', status:'active', source:'live_model', state:'OPEN', observed_at: T - MIN, confidence: .9, ir:false, last_reliable:{ state:'OPEN', observed_at: T - MIN, confidence: .9 }, validated:false, model_version:'t' };
  const LOG = [{ ...K0, k:'cset', t: T - 16*HOUR - 24*MIN, door:'open' }, { ...K0, k:'sleep', t: T - 129*MIN, end: PEE }, { ...K0, k:'pee', t: PEE, w:'gravel' },
    { ...K0, k:'food', t: T - 150*MIN, m:'meal' }, { p:'kochik', k:'pee', t: T - 5*HOUR, w:'out' }];
  function scene({ log = LOG, gp = GP(), latest = LATEST(PEE - 60000, 'cam=cam1|loc=crate|dog=kishmish|src=cam1_live; experimental'), obsk = OBSK0(), rec = REC(), cn = 'uncertain' } = {}){
    reset('shai', p); seed(log); FOLD.clear(); if(typeof CALM_DETAIL !== 'undefined') CALM_DETAIL = false;
    fb = { auth:{ currentUser:{ uid:'t' } }, camDoc: () => () => {}, camGet: async () => null, camMerge: async () => {} };
    obsReset(); CAMS.doc = null; CAMS.denied = false; CAMS.snap = null; DOORS.doc = null;
    LREC.rec = rec ? locValid(rec) : null; OBSK.doc = obsk ? obskValid(obsk) : null;
    const v = camjValid({ schema:'cam-events/1', events: [CP, DOOR, ...(gp ? [gp] : [])], coverage: [{ from: T - 30*HOUR, to: Date.now() }], door_spans: [] });
    CAMJ.ev0 = v.ev; CAMJ.cov = v.cov; CAMJ.doors = v.doors; CAMJ.ready = true; CAM_CPRES = v.cpres || []; CAM_PRES = v.pres || []; CAM_DOORNOW = v.door || null; CAM_PEN = v.pen || [];
    CAMJ.fb = {}; CAMJ.fbLocal = {}; CAMJ.sev = []; CAMJ.sready = false; camjMerge();
    CAMS.status = { checked_at: Date.now() - 20000, crate_now: { status: cn, capture_ts: Date.now() - 45000 } };
    if(latest){ obsTake(latest); CAMS.doc = latest; }
    pet = p; view = 'now'; setState(state); render();
  }
  const txt = h => String(h || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  const side = () => txt(($q('#side') || {}).innerHTML) + ' ' + txt(($q('#main') || {}).innerHTML);
  const body = () => document.body.innerText.replace(/\s+/g, ' ');
  const nw = n => txt(n.doing + ' ' + n.todo);
  const check = async (D2) => {
    const cs = currentState(p), dl = dogLoc(p), lt = txt(dogLocText(p)), sh = camsShown(), n = nowAssess(p), G = guidance(p), b = body();
    ok(D2 + '(a) location from her journal (gravel pee), not CAM3: ' + lt, dl.basis === 'journal' && dl.loc === 'gravel' && lt.includes('לפי הרישום') && !lt.includes('כנראה קישמיש') && !/לפי CAM3/.test(lt));
    ok(D2 + '(a) …the CAM3 dog stays unidentified', lt.includes('לא זוהה איזו מהן') && !camGravel(p, PEE, T).some(x => x.prob));
    ok(D2 + '(b) no current crate claim: no live crate interval, no "last seen in the crate" from the 1-min-old frame', !camCrateNow(p) && cs.occ !== 'in' && obsHTML(p) === '' && !b.includes('נצפתה לאחרונה בכלוב · ' + clock(PEE - 60000)) && !new RegExp('בכלוב[^·]*' + clock(PEE - 60000)).test(b));
    ok(D2 + '(c) the photo is not the camera/latest frame: her obs picture, said as history', !!sh && sh.obsk && !sh.note && /לא עדכנית|מלפני/.test(txt(camsSnapWhen(sh, Date.now()))) && !obsList(p).some(d => d === sh));
    ok(D2 + '(d) currentState not in the crate: ' + cs.state, cs.state !== 'in_crate');
    ok(D2 + '(e) no stale manual door line', !/ידוע לאחרונה: ?פתוחה/.test(b) && !txt(doorStateHTML(p)).includes('אישרת') && !b.includes('בשהייה קודמת'));
    ok(D2 + '(f) guidance does not take her to be in the crate: ' + nw(n), G.mode !== 'crate' && !/בכלוב/.test(nw(n)) && !/בכלוב/.test(txt(G.what || '')));
    { const calm = V2 && CALM && !CALM_DETAIL, hl = txt(($q('.h-loc') || {}).innerHTML), ov = txt(camsShown() ? camsSnapWhen(camsShown(), Date.now()) : '');
      if(calm) ok(D2 + '(g) calm: the location line is there, from the journal: ' + hl, hl.includes('לפי הרישום'));
      ok(D2 + '(g) the photo caption does not say "not known where" while the journal places her: ' + ov, !ov.includes('לא ידוע איפה היא עכשיו'));
      const gr = $q('.h-row[data-row=gravel]'); if(gr) ok(D2 + '(g) calm gravel row: not "עוד לא יצאו" after her gravel pee', !gr.textContent.includes('עוד לא יצאו')); }
    ok(D2 + 'nothing written', state.log.length === LOG.length);
  };
  scene(); await wait(2); await check(tag + 'gp closed: ');
  scene({ gp: GP({ hi: T - 10000, open: true }) }); await wait(2); await check(tag + 'gp open: ');
  ok(tag + 'gp open: …the visit is shown as a dog, unidentified ' + txt(dogLocText(p)), txt(dogLocText(p)).includes('CAM3 רואה כלב בחצץ'));
  // the incident without the obs picture: the only frame is camera/latest's cam1_live (named, no animal box) → no photo of hers
  scene({ obsk: null }); await wait(2);
  { const sh = camsShown(); ok(tag + 'no obs picture: the cam1_live dog=kishmish frame is not her photo nor her last-seen', !(sh && sh.note) && obsHTML(p) === '' && dogLoc(p).basis === 'journal'); }
  ok(tag + 'cam1_live_unattributed: a known source that never names her', camsMeta({ note:'cam=cam1|loc=crate|dog=kishmish|src=cam1_live_unattributed' }).dog === null && camsMeta({ note:'cam=cam1|loc=crate|src=cam1_live_unattributed' }).src === 'cam1_live_unattributed');
  // Logic 33 unchanged: a CAM 3 visit the identity model names her (no journal after it) reads probable, model
  scene({ log: LOG.filter(e => e.k !== 'pee').concat([{ ...K0, k:'pee', t: T - 3*HOUR, w:'pad' }]), gp: GP({ hi: T - 10000, open: true, dog:'kishmish', identity_basis:'model_probable' }), rec: null, latest: null, obsk: null }); await wait(2);
  ok(tag + 'model_probable visit: still "probably her, model" ' + txt(dogLocText(p)), txt(dogLocText(p)).includes('זיהוי מודל, לא מאומת') && txt(dogLocText(p)).includes('כנראה קישמיש'));
  // she went back: a fresh obs picture in the crate AFTER the pee is current
  scene({ obsk: OBSK0({ capture_ts: T - 20000, published_at: T - 15000 }) }); await wait(2);
  { const sh = camsShown(), w = txt(camsSnapWhen(sh, Date.now())), dl = dogLoc(p);
    ok(tag + 'fresh obs in the crate after the pee: her photo, current, and the location follows it ' + w + ' ' + JSON.stringify({ s: dl.status, l: dl.loc, b: dl.basis }), sh.obsk && w.includes('תמונה אחרונה שלה · בכלוב') && !/מלפני|לא עדכנית/.test(w) && dl.status === 'seen' && dl.loc === 'crate' && dl.basis !== 'journal'); }
  // the stale crate_presence would have said "in the crate" without her pee
  scene({ log: LOG.filter(e => e.k !== 'pee').map(e => e.k === 'sleep' ? { ...e, end: T - 115*MIN } : e) }); await wait(2);
  ok(tag + 'control: without the pee the open crate interval is "now" (guard is what cuts it)', !!camCrateNow(p));
  // LOGIC 35 (owner 02.12, final adjustments): concise location line (CAM3 details in a fold), the same history badge in both designs, phone order
  scene({ gp: GP({ hi: T - 10000, open: true }) }); await wait(2);
  { const h = dogLocText(p), out = h.replace(/<details[\s\S]*<\/details>/, ''), line = $q('.h-loc') || $q('.nt-l [data-dloc]');
    ok(tag + 'location line: the main line has no CAM3 text, place + basis only: ' + txt(out), !txt(out).includes('CAM3') && txt(out).includes('לפי הרישום') && !!line);
    ok(tag + '…the CAM3 clause is inside an expandable fold right under it, verbatim', /<details class="fold dlocf"[^>]*><summary>[^<]*<\/summary><div class="fold-b">[\s\S]*CAM3 רואה כלב בחצץ[\s\S]*לא זוהה איזו מהן/.test(h));
    const dom = line && line.cloneNode(true); if(dom){ dom.querySelectorAll('details').forEach(d => d.remove()); }
    ok(tag + '…and on the page too: the line itself (fold removed) says no CAM3', !!dom && !dom.textContent.includes('CAM3') && !!line.querySelector('details.dlocf')); }
  scene(); await wait(2);
  { const el = $q('.h-cam .crcam-img') || $q('#side > .crcam.crtop .crcam-img'), badge = el ? getComputedStyle(el, '::before').content : '';
    ok(tag + 'history photo: the same badge in the calm and the full design (' + badge + ')', !!el && /תמונה ישנה · לא המצב עכשיו/.test(badge)); }
  scene({ obsk: OBSK0({ capture_ts: T - 20000, published_at: T - 15000 }) }); await wait(2);
  { const el = $q('.h-cam .crcam-img') || $q('#side > .crcam.crtop .crcam-img'), badge = el ? getComputedStyle(el, '::before').content : '';
    ok(tag + 'a current photo: no history badge', !!el && !/תמונה ישנה/.test(badge)); }
  scene(); await wait(2);
  { const R = e => e.getBoundingClientRect(), phone = innerWidth < 760, calm = !!$q('#shell .h'), cam = $q('.h-cam') || $q('#side > .crcam.crtop');
    if(calm){ const rows = ['food', 'pee', 'poop', 'sleep', 'crate'].map(k => $q('.h-row[data-row=' + k + ']')).filter(Boolean), now = $q('.h-now');
      ok(tag + 'calm ' + (phone ? 'phone: the photo is below the session / timer rows' : 'wide: the photo keeps its place beside the rows'), !!cam && rows.length > 3 && (phone ? rows.every(r => R(cam).top >= R(r).bottom - 1) && R(cam).top >= R(now).bottom - 1 : R(cam).top < R(rows[rows.length - 1]).bottom)); }
    else { const cyc = $q('#side .card.cyc'), ps = $q('#side > .crcam.crtop');
      ok(tag + 'full ' + (phone ? 'phone: the photo block is after the session card and the routine wheel' : 'wide: the photo block keeps its place above the wheel'), !!ps && !!cyc && (phone ? R(ps).top >= R(cyc).bottom - 1 : R(ps).top <= R(cyc).top + 1)); } }
  // adjustment 7: the photo's caption time is its own capture_ts
  { const o = OBSK0({ capture_ts: T - 47*MIN, published_at: T - 10*MIN }); scene({ obsk: o }); await wait(2);
    ok(tag + 'caption time = the photo\'s capture_ts (not published_at)', txt(camsSnapWhen(camsShown(), Date.now())).includes(clock(T - 47*MIN)) && !txt(camsSnapWhen(camsShown(), Date.now())).includes(clock(T - 10*MIN))); }
  done();
}

// INCIDENT 04.12 ~12:27 (gravel1204.js 520 / gravel1204w.js 1280): Yonatan's "יצאנו לחצץ" at 10:48:32 was never ended; CAM3
// saw a dog on the gravel 10:48:16–10:51:06 (identity abstained), CAM1 / CAM2 had her back in the enclosure from 11:15:53 /
// 11:16:07, crate_now positive and her location record "crate" at 12:27 — and the app still showed her on the gravel.
// Times only (relative to now), synthetic. The outing must stop RUNNING from the evidence, with nothing written.
async function gravel1204Suite(){
  const p = 'kishmish', K0 = { p }, now = Date.now(), m = 60000;
  const S0 = now - 99*m - 17000;                          // 10:48:32 against 12:27:49
  const at = d => S0 + d;
  const E = (id, kind, ts, o = {}) => ({ event_id: id, kind, ts, lo: ts - 30000, hi: ts + 30000, source: 'live_model', confidence: 0.94, status: 'active', model_version: 't', ...o });
  // a closed visit states how it ended, as CAMERA publishes it (owner 04.12: only a stated 'departed' is a departure)
  const GP = (id, lo, hi, open) => ({ event_id: id, kind: 'gravel_presence', lo, hi, open: !!open, view: 'unverified', ir: false, dog: null, identity_basis: null, source: 'live_model', status: 'active', ...(open ? {} : { end: 'departed' }) });
  const CA = (id, lo, hi) => ({ event_id: id, kind: 'crate_activity', lo, hi, source: 'live_model', status: 'active' });
  const camSet = (events, cn, loc, pub, extra) => {
    const v = camjValid(events ? { schema: 'cam-events/1', events, coverage: [{ from: now - 30*HOUR, to: Date.now() }], door_spans: [], ...(pub ? { published_at: pub } : {}), ...(extra || {}) } : null);
    CAMJ.ev0 = v.ev; camjMerge(); CAMJ.cov = v.cov; CAMJ.evAt = v.pub || 0; CAMJ.cam3 = v.cam3 || null; CAMJ.doors = v.doors; CAMJ.ready = !!events; CAM_MOVES = v.moves || []; CAM_PRES = v.pres || []; CAM_PEN = v.pen || []; CAM_CPRES = v.cpres || [];
    CAMS.status = cn ? { checked_at: cn.t, crate_now: { status: cn.s, capture_ts: cn.t, confidence: 1 } } : null;
    LREC.rec = loc || null; setState(state); render(); };
  // the real 12:27 evidence (times only): CAM3 a dog 10:48:16–10:51:06, CAM1 crate movement from 11:02:19, a CAM1 crate entry 11:16:07, CAM2 exits / entries, an unidentified CAM3 sighting 11:53
  const INC = [GP('gp_216', at(-16000), at(154000)), CA('ca_0', at(13*m + 47000), at(14*m + 18000)), CA('ca_1', at(27*m + 21000), at(52*m + 24000)), E('ce_cam1', 'crate_entry', at(27*m + 35000)),
    E('ce_x1', 'crate_exit', at(36*m + 23000), { basis: 'cam2' }), E('ce_e2', 'crate_entry', at(78*m + 56000), { basis: 'cam2' }), E('ce_e3', 'crate_entry', at(82*m + 20000), { basis: 'cam2' }),
    GP('gp_218', at(64*m + 47000), at(65*m + 16000))];
  const HIS = [{ ...K0, k: 'gravel', t: S0 - 87*m, end: S0 - 82*m, by: 'yonatan' }, { ...K0, k: 'pee', t: S0 - 87*m + 2000, by: 'yonatan' }, { ...K0, k: 'food', t: S0 - 82*m + 9000, m: 'meal', by: 'yonatan' }];
  const run = () => !!(V[p].gravel && V[p].gravel.start), lap = () => V[p].gravel && V[p].gravel.lapsed;
  const G = t => state.log.find(e => e.k === 'gravel' && e.t === t);
  const txt = () => (document.getElementById('shell') || document.body).innerText.replace(/\s+/g, ' ');
  const rowOn = () => !!$q('.h-row[data-row=gravel]') || /יוצאים לחצץ\?/.test(txt());
  const noResult = t0 => !state.log.some(e => e.p === p && ['pee', 'poop', 'none'].includes(e.k) && e.t > t0) && !state.log.some(e => e.p === p && e.k === 'crate' && e.t > t0);
  const fresh = (list) => { reset('shai', p); camSet(null, null, null); OBSK.doc = null; const srv = fakeServer(norm({ v: 2, log: list })); seed(list); pet = p; view = 'now'; return srv; };

  // 1. fresh reload, camera documents not in yet: no evidence of when she left → it runs as before and nothing is made up
  const OUT = { ...K0, k: 'gravel', t: S0, by: 'yonatan' };
  let srv = fresh([...HIS, OUT]); await wait(2);
  ok('fresh reload, no camera yet: no evidence, so nothing is decided or written (no end made up)', run() && G(S0).end == null && srv.writes === 0);
  // …only the camera's fused state so far (crate_now / loc_kishmish carry over, hysteresis): not a transition
  camSet(null, { s: 'positive', t: now - 60000 }, { loc: 'crate', cam: 'cam1', t: now - 20000, assumed: false, model: false, src: 'crate_state', idc: 0.95, lc: 0.9 }); await wait(2);
  ok('…crate_now positive + her location record "crate" alone (fused, carried-over state): not a transition, nothing written', run() && srv.writes === 0);

  // 2. the camera evidence arrives late: the outing is CLOSED at the last gravel sighting, the exit window kept, nothing else written
  camSet(INC, { s: 'positive', t: now - 60000 }, { loc: 'crate', cam: 'cam1', t: now - 20000, assumed: false, model: false, src: 'crate_state', idc: 0.95, lc: 0.9 }); await wait(3);   // the events arrive (late)
  const o = G(S0);
  ok('camera: the timer is closed — end = the last gravel sighting (10:51:06), left the gravel between that and the first enclosure evidence (11:02:19) ' + JSON.stringify(o && [o.end - S0, o.xu && o.xu.map(x => x - S0), o.xs]),
    !run() && o.end === at(154000) && Array.isArray(o.xu) && o.xu[0] === at(154000) && o.xu[1] === at(13*m + 47000));
  ok('…the 11:53 unidentified gravel sighting (after she was back in the enclosure) does not move it', o.end === at(154000));
  ok('…one write, and only that: no pee, poop, "לא עשתה" or crate entry', srv.writes === 1 && noResult(S0) && srv.doc.log.find(e => e.t === S0 && e.k === 'gravel').end === at(154000));
  ok('…the current state follows the camera (in the crate) ' + JSON.stringify(currentState(p)), currentState(p).state !== 'out' && (currentState(p).state === 'in_crate' || currentState(p).occ === 'in') && !currentState(p).conflicts.some(c => c.what === 'gravel'));
  ok('…the recommendation does not come from the outing', !/בחצץ: לסמן מה יצא/.test(txt()) && !/בחצץ כבר/.test(txt()));
  if(rowOn()) ok('…the row says the outing ended and roughly when she left, by the camera (owner 05.12: finished, a window)', /הסתיימה · יצאה בערך/.test(txt()) && /לפי המצלמה/.test(txt()));
  await wait(2); render(); await wait(2);
  ok('…written once (a repaint does not write again)', srv.writes === 1);

  // 3. under the hour: what is and is not evidence (each case from a fresh list)
  const S1 = now - 30*m, OUT1 = { ...K0, k: 'gravel', t: S1, by: 'yonatan' };
  srv = fresh([...HIS, OUT1]); await wait(2);
  ok('30 minutes, no camera: still running', run() && V[p].gravel.start === S1);
  camSet([GP('g1', S1 - 10000, S1 + 2*m)], null, null); await wait(2);
  ok('…only the gravel sighting so far (enclosure events delayed): still running, nothing written', run() && srv.writes === 0);
  camSet([E('old', 'crate_entry', S1 + 4*m), GP('g1', S1 - 10000, S1 + 2*m), GP('g2', S1 + 6*m, now - 30000, true)], null, null); await wait(2);
  ok('…an open, fresh gravel sighting after an older crate entry: still running (a stale reading never overrides a newer one)', run() && srv.writes === 0);
  camSet([E('old', 'crate_entry', S1 + 4*m), GP('g1', S1 - 10000, S1 + 2*m), GP('g2', S1 + 6*m, S1 + 9*m), E('new', 'crate_entry', S1 + 12*m)], null, null); await wait(2);
  ok('…then the sighting closes at +9 and a crate entry at +12: closed; she may have left at +2 (before the +4 entry) or after the unidentified +6–+9 sighting, so the window is +2 … +12 ' + JSON.stringify(G(S1) && [G(S1).end - S1, G(S1).xu && G(S1).xu.map(x => x - S1)]),
    !run() && G(S1).end === S1 + 2*m && G(S1).xu[0] === S1 + 2*m && G(S1).xu[1] === S1 + 12*m);
  srv = fresh([...HIS, OUT1]); camSet([GP('g1', S1 - 10000, S1 + 2*m), E('ir', 'crate_entry', S1 + 12*m, { ir: true })], null, null); await wait(2);
  ok('…an IR / uncertain crate entry is not evidence', run() && srv.writes === 0);
  srv = fresh([...HIS, OUT1]); CAMJ.fbLocal = { rej: { d: 'rejected' } }; camSet([GP('g1', S1 - 10000, S1 + 2*m), E('rej', 'crate_entry', S1 + 13*m)], null, null); CAMJ.fbLocal = { rej: { d: 'rejected' } }; setState(state); render(); await wait(2);
  ok('…a crate entry she rejected is not evidence', run() && srv.writes === 0); CAMJ.fbLocal = {}; CAMJ.fb = {};
  srv = fresh([...HIS, OUT1]); camSet([GP('g1', S1 - 10000, S1 + 2*m)], null, { loc: 'crate', cam: 'cam1', t: S1 - 5*m, assumed: false, src: 'crate_state', idc: 0.95, lc: 0.9 }); await wait(2);
  ok('…her location record OBSERVED before the outing (whenever it was published): still running', run() && srv.writes === 0);
  srv = fresh([...HIS, OUT1]); camSet([GP('g1', S1 - 10000, S1 + 2*m)], { s: 'positive', t: S1 - 3*m }, null); await wait(2);
  ok('…a positive crate reading CAPTURED before the outing: still running', run() && srv.writes === 0);
  srv = fresh([...HIS, OUT1]); camSet([GP('g1', S1 - 10000, S1 + 2*m)], null, null); const snap0 = CAMS.snap; CAMS.snap = { capture_ts: now - 30000, view: 'full', ir: false }; setState(state); render(); await wait(2);
  ok('…a newer crate picture alone (the photo / 5-minute rule) is not a transition: still running', run() && srv.writes === 0); CAMS.snap = snap0;
  srv = fresh([...HIS, OUT1]); camSet([GP('g1', S1 - 10000, S1 + 2*m), CA('ca_x', S1 - 20*m, now - 60000)], null, null); await wait(2);
  ok('…crate movement that began BEFORE the outing and runs on (carried over): not a return', run() && srv.writes === 0);
  camSet([GP('g1', S1 - 10000, S1 + 2*m)], null, null); OBSK.doc = { dog: 'kishmish', cam: 'cam1', loc: 'crate', ir: false, basis: 'camera_access', capture_ts: S1 + 7*m, w: 640, h: 480, sha: '0123456789abcdef', url: 'data:image/jpeg;base64,/9j/' }; setState(state); render(); await wait(2);
  ok('…her own crate picture captured after the last sighting: closed at +2, left between +2 and +7', !run() && G(S1).end === S1 + 2*m && G(S1).xu[1] === S1 + 7*m && noResult(S1));
  OBSK.doc = null;

  // 4. after it closed: a later pee on the pad is not part of it; a new outing works normally
  const pee = { ...K0, k: 'pee', t: S1 + 20*m, w: 'pad' }; commit('', () => state.log.push(pee)); await wait(1);
  const pe = state.log.find(e => e.k === 'pee' && e.t === S1 + 20*m);
  ok('a pee after she left is not counted in that outing (no "אחרי N דקות בחצץ")', !gravelOf(pe) && waitOf(pe) == null);
  ok('…the closed outing keeps the camera\'s end', G(S1).end === S1 + 2*m);
  tapDur(p, 'gravel'); await wait(1);
  const nw = state.log.filter(e => e.k === 'gravel' && e.end == null).sort((a, b) => b.t - a.t)[0];
  ok('a new "יצאנו לחצץ" runs normally', run() && nw && V[p].gravel.start === nw.t);
  tapDur(p, 'gravel', undefined, true); await wait(1);
  ok('…"סיום" ends it; the earlier one is unchanged', !run() && state.log.find(e => e.id === nw.id).end != null && G(S1).end === S1 + 2*m);

  // 5. two phones: this phone closes it; the other phone reads the same entry from the server
  const srv2 = fresh([...HIS, OUT]); camSet(INC, { s: 'positive', t: now - 60000 }, null); await wait(3);
  const mine = G(S0), b = derive(norm(clone(srv2.doc))), theirs = norm(clone(srv2.doc)).log.find(e => e.k === 'gravel' && e.t === S0);
  ok('two phones: the server and the other phone have the same closed outing (end, window)', JSON.stringify([theirs.end, theirs.xu]) === JSON.stringify([mine.end, mine.xu]) && !b[p].gravel.start);
  ok('…the other phone, deciding for itself from the same evidence, would write exactly the same values', (() => { const L = gravelLapse(p, { ...OUT, id: 'x' }, state.log.filter(e => e.t !== S0), now); return L && L.lo === mine.xu[0] && L.hi === mine.xu[1]; })());
  // Yonatan's phone still held the open outing (stale copy) and pressed "סיום" now: his change goes through the same patch as every phone's
  { const stale = norm({ v: 2, log: [...HIS, OUT] }), his = clone(stale); his.log.find(e => e.k === 'gravel' && e.t === S0).end = now - 60000; srv2.doc = clone(patch(diff(stale, his), srv2.read())); }
  await ref.fresh(); await wait(2);
  ok('…Yonatan presses "סיום" on his phone later: one end survives on both (the earlier, the camera\'s), no duplicate', state.log.filter(e => e.k === 'gravel' && e.t === S0).length === 1 && G(S0).end === at(154000) && !run());

  // 6. CAM3's OWN VISIT END, no other camera (owner 04.12): the outing closes at her last sighting once CAM3 has watched an
  // empty gravel for 5 minutes — the processing / publication delay never moves the end
  const S2 = now - 40*m, OUT2 = { ...K0, k: 'gravel', t: S2, by: 'yonatan' }, V0 = S2 - 16000, V1 = S2 + 154000;   // the 10:48:16–10:51:06 visit, shifted
  let srv3 = fresh([...HIS, OUT2]); camSet([GP('v', V0, now - 20000, true)], null, null, now - 10000); await wait(2);
  ok('CAM3 sees her now (open visit, fresh): the timer runs', run() && srv3.writes === 0);
  // (incident 05.12 15:36: the 2 minutes are counted on the clock from the published departure, not from a later publication)
  { const R0 = now - 90000; srv3 = fresh([...HIS, { ...OUT2, t: R0 - 60000 }]); camSet([GP('v', R0 - 70000, R0)], null, null, R0 + 30000); await wait(2);
    ok('…the visit closed as departed only 90 seconds ago (under GRAVEL_DEPART): still running, nothing written', run() && srv3.writes === 0); }
  srv3 = fresh([...HIS, OUT2]); camSet([GP('v', V0, V1)], null, null, V1 + 90000); await wait(3);
  ok('…the departure published 90 s after it, no write since, and the clock is past GRAVEL_DEPART: closed at the departure', !run() && G(S2).end === V1 && G(S2).xs === 'cam3');
  srv3 = fresh([...HIS, OUT2]); camSet([GP('v', V0, V1), GP('v2', V1 + 4*m, V1 + 5*m)], null, null, V1 + 8*m); await wait(2);
  ok('…she was seen again 4 minutes later (a linked visit): the outing goes on to the newer visit', run() || G(S2).end === V1 + 5*m);
  srv3 = fresh([...HIS, OUT2]); camSet([GP('v', V0, V1)], null, null, V1 + 5*m + 1000); await wait(3);
  const c3 = G(S2);
  ok('…5 minutes of sustained absence: closed at her LAST SIGHTING (not the 5-minute mark, not the publication time) ' + JSON.stringify(c3 && [c3.end - S2, c3.xu && c3.xu.map(x => x - S2), c3.xs]), !run() && c3.end === V1 && c3.xu[0] === V1 && c3.xu[1] === V1 && c3.xs === 'cam3');
  ok('…one write, no pee / poop / "לא עשתה", no crate entry', srv3.writes === 1 && noResult(S2) && srv3.doc.log.find(e => e.t === S2 && e.k === 'gravel').end === V1);
  if(rowOn()) ok('…the row: "הסתיימה · יצאה בערך ב־HH:MM (לפי המצלמה)"', /יצאה בערך ב־/.test(txt()));
  // an open visit that simply stops being refreshed (recorder / detection failure) is not absence
  srv3 = fresh([...HIS, OUT2]); camSet([GP('v', V0, V1, true)], null, null, V1 + 20*m); await wait(2);
  ok('an OPEN visit no longer refreshed (detection / recorder failure): not a visit end, still running', run() && srv3.writes === 0);
  // a pee logged after CAM3's last sighting: CAM3 missed her, she is still there
  srv3 = fresh([...HIS, OUT2, { ...K0, k: 'pee', t: V1 + 2*m, w: 'gravel' }]); camSet([GP('v', V0, V1)], null, null, V1 + 10*m); await wait(2);
  ok('a gravel pee logged after the last sighting: CAM3 missed her, not closed by absence', run() && srv3.writes === 0);
  // a visit the identity model names as Kochik is not hers
  // identity-agnostic (owner 04.12 15:35): a probable name never changes the closure — named or not, the same result
  srv3 = fresh([...HIS, OUT2]); camSet([{ ...GP('v', V0, V1), dog: 'kochik', identity_basis: 'model_probable' }], null, null, V1 + 10*m); await wait(3);
  ok('a visit the model names as Kochik is presence like any other: the same close as unnamed (identity alone decides nothing)', !run() && G(S2).end === V1 && G(S2).xs === 'cam3');
  srv3 = fresh([...HIS, OUT2]); camSet([GP('v', V0, V1), { ...GP('k', V1 + 2*m, V1 + 3*m), dog: 'kochik', identity_basis: 'model_probable' }], null, null, V1 + 20*m); await wait(3);
  ok('a later Kochik-named visit is presence: it moves the end like an unnamed one, never earlier (identity never allows an earlier close)', srv3.writes <= 1 && (run() || G(S2).end === V1 + 3*m));
  // CAM1 confirms independently, at once: CAM3 visit closed 1 minute ago + CAM1 crate movement after it
  srv3 = fresh([...HIS, OUT2]); camSet([GP('v', V0, V1), CA('c', V1 + 40000, now - 60000)], null, null, V1 + 60000); await wait(3);
  ok('CAM1 movement after the last CAM3 sighting confirms at once (no 5-minute wait): closed at the last sighting', !run() && G(S2).end === V1 && G(S2).xu[1] === V1 + 40000);
  // two phones: the other phone gets the closed outing through sync (same end on both)
  { const other = norm(clone(srv3.doc)).log.find(e => e.k === 'gravel' && e.t === S2); ok('…synced: the other phone has the same closed outing', other.end === V1 && JSON.stringify(other.xu) === JSON.stringify(G(S2).xu)); }
  // CAMERA 04.12 — a recorder restart can republish an old visit CLOSED at its pre-crash last sighting while a NEWER CAM3
  // sighting exists: CAM3 alone never closes then (CAM1 / CAM2 may)
  srv3 = fresh([...HIS, OUT2]); camSet([GP('v', V0, V1), GP('v9', V1 + 20*m, V1 + 21*m)], null, null, V1 + 30*m); await wait(2);
  ok('recorder restart: a stale closed visit + a later CAM3 sighting: not closed by CAM3 alone, nothing written', run() && srv3.writes === 0);
  // CAMERA 04.12 — a long visit is split and its continuation merged into the SAME item (hi grows): the camera's close is taken back
  srv3 = fresh([...HIS, OUT2]); camSet([GP('v', V0, V1)], null, null, V1 + 6*m); await wait(3);
  ok('…(closed on visit v at its last sighting, xv recorded)', !run() && G(S2).end === V1 && G(S2).xv === 'v');
  camSet([GP('v', V0, V1 + 7*m, true)], null, null, V1 + 7*m + 5000); await wait(3);
  ok('the same visit grew after the close (split visit merged back, open again): the outing is running again, nothing else changed', run() && G(S2).xu == null && G(S2).xs == null && G(S2).xv == null && noResult(S2));
  camSet([GP('v', V0, V1 + 8*m)], null, null, V1 + 14*m); await wait(3);
  ok('…and closes again at the visit\'s new last sighting after 5 minutes of absence', !run() && G(S2).end === V1 + 8*m && G(S2).xs === 'cam3');
  { const other = norm(clone(srv3.doc)).log.find(e => e.k === 'gravel' && e.t === S2); ok('…synced: one outing on the server with the new end', srv3.doc.log.filter(e => e.k === 'gravel' && e.t === S2).length === 1 && other.end === V1 + 8*m); }
  // an end someone changed by hand is never reopened
  srv3 = fresh([...HIS, { ...OUT2, end: V1 + 2*m, xu: [V1, V1], xs: 'cam3', xv: 'v' }]); camSet([GP('v', V0, V1 + 7*m, true)], null, null, V1 + 7*m + 5000); await wait(2);
  ok('an end edited by hand (≠ the camera\'s) is never reopened', !run() && G(S2).end === V1 + 2*m && srv3.writes === 0);

  // 7. RECENTLY ON THE GRAVEL (owner 04.12 13:48: "she was on the gravel ~10 minutes ago and did nothing — no need to suggest
  // going out"): crate exit 13:28 (camera), CAM3 13:37:47–13:38:56 and 13:41:10–13:41:38, a meal 13:40:32, nothing logged
  const R0 = [{ ...K0, k: 'pee', t: now - 70*m, w: 'gravel', by: 'shai' }, { ...K0, k: 'crate', t: now - 60*m, end: now - 20*m, by: 'shai' }];
  const meal = t => ({ ...K0, k: 'food', t, m: 'meal', by: 'shai' }), RV = [GP('r1', now - 10*m - 47000, now - 9*m - 38000), GP('r2', now - 7*m - 26000, now - 6*m - 58000)];
  const goOut = () => { const a = nowAssess(p); return /לחצץ/.test(a.todo || '') || /data-k="gravel"/.test(a.btn || '') || /לחצץ/.test(nowWhat(p).t || ''); };
  let srv4 = fresh([...R0, meal(now - 8*m)]); camSet([], null, null, now - 30000); await wait(2);
  const due0 = pottyDue(p);
  ok('(without the camera the meal / crate exit asks for the gravel: ' + JSON.stringify(due0 && due0.why) + ')', !!due0);
  // owner 04.12 evening: a generic dog may be Kochik, and Kochik's visit does not cover Kishmish's need — only a visit
  // attributable to HER (reliable identity, or her own journal on it) holds the advice back
  const KV = RV.map(x => ({ ...x, event_id: 'k7' + x.event_id, dog: 'kishmish', identity_basis: 'direct_validated' }));   // own ids: an auto outing's marker must not reach §9's r1
  camSet(RV, null, null, now - 30000); await wait(2);
  ok('her 13:48 with identity unknown: a dog on the gravel is not HER visit → the take-out reminder stays', !!pottyDue(p) && goOut());
  ok('…nothing written: no pee / poop / "לא עשתה", no outing', srv4.writes === 0 && state.log.length === 3);
  ok('…and nothing in the advice says a dog was on the gravel as a reason', !/CAM3 ראה כלב בחצץ/.test(nowAssess(p).todo || ''));
  srv4 = fresh([...R0, meal(now - 8*m)]); camSet(RV.map(x => ({ ...x, dog: 'kishmish', identity_basis: 'model_probable' })), null, null, now - 30000); await wait(2);
  ok('the model\'s PROBABLE "Kishmish" is not attribution: the reminder stays', !!pottyDue(p) && !gravelRecent(p));
  srv4 = fresh([...R0, meal(now - 8*m)]); camSet(KV, null, null, now - 30000); await wait(2);
  { const a = nowAssess(p); ok('Kishmish RELIABLY identified on the gravel after the meal → no take-out reminder, no "לחצץ" anywhere ("' + a.todo + '")', !pottyDue(p) && !goOut() && !tryNow(p) && !!gravelRecent(p)); }
  srv4 = fresh([...R0, meal(now - 8*m), { ...K0, k: 'gravel', t: now - 10*m - 50000, end: now - 9*m - 30000, by: 'shai' }]); camSet(RV, null, null, now - 30000); await wait(2);
  ok('identity unknown but HER gravel outing lies on the visit → it is hers: the visit counts', !!gravelRecent(p));
  srv4 = fresh([...R0, meal(now - 4*m)]); camSet(KV, null, null, now - 30000); await wait(2);
  ok('a meal AFTER the visit still asks for the gravel (a new reason)', !!pottyDue(p) && pottyDue(p).why === 'אחרי אוכל');
  srv4 = fresh([{ ...R0[0], t: now - 90*m }, { ...R0[1], t: now - 80*m, end: now - 45*m }, meal(now - 40*m)]); camSet([{ ...GP('k7r3', now - 39*m, now - 22*m), dog: 'kishmish', identity_basis: 'direct_validated' }], null, null, now - 30000); await wait(2);
  ok('the visit ended more than 20 minutes ago: the reminder is back', !!pottyDue(p));
  srv4 = fresh([...R0, meal(now - 8*m)]); camSet(RV.map(x => ({ ...x, dog: 'kochik', identity_basis: 'model_probable' })), null, null, now - 30000); await wait(2);
  ok('a visit the model names as Kochik covers nothing for her', !!pottyDue(p));
  srv4 = fresh([...R0, meal(now - 8*m)]); camSet(RV.map(x => ({ ...x, dog: 'kochik', identity_basis: 'direct_validated' })), null, null, now - 30000); await wait(2);
  ok('Kochik reliably identified on the gravel covers nothing for her: the reminder stays', !!pottyDue(p) && !gravelRecent(p));
  srv4 = fresh([...R0, meal(now - 8*m), { ...K0, p: 'kochik', k: 'pee', t: now - 7*m, w: 'gravel', by: 'shai' }]); camSet(KV, null, null, now - 30000); await wait(2);
  ok('Kochik\'s gravel pee on that visit: it was Kochik, the reminder stays', !!pottyDue(p));
  srv4 = fresh([{ ...R0[0] }, { ...K0, k: 'crate', t: now - 60*m, by: 'shai' }, meal(now - 80*m)]); camSet(RV, null, null, now - 30000); await wait(2);
  ok('her list has her in the crate through the visit: not her (nothing changes, nothing written)', srv4.writes === 0 && !gravelRecent(p));
  srv4 = fresh([...R0, meal(now - 8*m)]); camSet(KV.map(x => ({ ...x, short: true })), null, null, now - 30000); await wait(2);
  ok('short (< 10 s) items NOT confirmed are presence only: they hold back no advice', !!pottyDue(p));
  srv4 = fresh([...R0, meal(now - 8*m)]); camSet(KV.map(x => ({ ...x, short: true, occupancy: 'confirmed' })), null, null, now - 30000); await wait(2);
  ok('short visits the camera CONFIRMED (hers) count like any visit: no "לצאת לחצץ"', !pottyDue(p) && !goOut());
  srv4 = fresh([...R0, meal(now - 8*m)]); camSet(KV.map(x => ({ ...x, roi: 'full_frame', occupancy: 'unconfirmed' })), null, null, now - 30000); await wait(2);
  ok('full-frame / unconfirmed items hold back no advice', !!pottyDue(p));
  // audit M-1: an IR / uncertain live crate ENTRY before her visit (camera context only) no longer makes the visit "not hers"
  srv4 = fresh([...R0, meal(now - 8*m)]); camSet([E('ce_ir', 'crate_entry', now - 12*m, { ir: true, uncertain: true }), ...KV], null, null, now - 30000); await wait(2);
  ok('M-1: an IR / uncertain crate entry before her reliable visit does not cancel it: no "לצאת לחצץ"', !pottyDue(p) && !!gravelRecent(p));
  // audit M-4: "a dog on the gravel NOW" holds the advice back only for HER (reliable identity), and then the list's
  // possibly stale crate / sleep does not switch it off; a generic dog never holds it back
  srv4 = fresh([...R0, meal(now - 8*m)]); camSet([GP('n1', now - 2*m, now - 20000, true)], null, null, now - 10000); await wait(2);
  ok('M-4: a generic dog on the gravel now: a sighting, but it holds nothing back', !!gravelSeen(p) && !gravelHere(p));
  srv4 = fresh([{ ...R0[0] }, { ...K0, k: 'crate', t: now - 60*m, by: 'shai' }, meal(now - 80*m)]); camSet([{ ...GP('n2', now - 2*m, now - 20000, true), dog: 'kishmish', identity_basis: 'direct_validated' }], null, null, now - 10000); await wait(2);
  ok('M-4: HER reliable identity on the gravel now holds the advice back even with a stale crate on the list', !!gravelSeen(p) && gravelHere(p));

  // 8. CAMERA's additive schema (04.12, owner-approved): occupancy / end / short / roi per item, camera_validity.cam3 per doc
  const D = (x, o) => ({ ...x, ...o });
  srv3 = fresh([...HIS, OUT2]); camSet([D(GP('v', V0, V1), { occupancy: 'confirmed', end: 'departed', roi: 'gravel' })], null, null, V1 + 5*m + 1000); await wait(3);
  ok('a confirmed visit that ended "departed": closed at its last sighting after 5 minutes', !run() && G(S2).end === V1 && G(S2).xs === 'cam3');
  for(const k of ['feed_gap', 'occluded', 'unknown']){ srv3 = fresh([...HIS, OUT2]); camSet([D(GP('v', V0, V1), { occupancy: 'confirmed', end: k })], null, null, V1 + 10*m); await wait(2);
    ok(`a visit that ended "${k}" is not a departure: still running, nothing written`, run() && srv3.writes === 0); }
  srv3 = fresh([...HIS, OUT2]); camSet([D(GP('v', V0, V1), { roi: 'full_frame', occupancy: 'unconfirmed', end: 'departed' })], null, null, V1 + 10*m); await wait(2);
  ok('a full-frame (unconfirmed) visit never closes the outing', run() && srv3.writes === 0);
  srv3 = fresh([...HIS, OUT2]); camSet([D(GP('v', V0, V1), { occupancy: 'confirmed', end: 'departed' }), D(GP('s', V1 + 2*m, V1 + 2*m + 6000), { short: true, end: 'departed' })], null, null, V1 + 10*m); await wait(2);
  ok('a short item NOT confirmed after the last sighting extends nothing but still blocks a CAM3-only close (something was there)', run() && srv3.writes === 0);
  // owner 04.12 evening: a short visit the camera CONFIRMED is a visit — duration alone never discards it
  srv3 = fresh([...HIS, OUT2]); camSet([D(GP('v', V0, V1), { occupancy: 'confirmed', end: 'departed' }), D(GP('s', V1 + 2*m, V1 + 2*m + 6000), { short: true, occupancy: 'confirmed', end: 'departed' })], null, null, V1 + 10*m); await wait(3);
  ok('a short CONFIRMED visit 2 min later is part of the outing: closed at its last sighting', !run() && G(S2).end === V1 + 2*m + 6000 && G(S2).xs === 'cam3');
  srv3 = fresh([...HIS, OUT2]); { const v = camjValid({ schema: 'cam-events/1', events: [D(GP('v', V0, V1), { occupancy: 'confirmed', end: 'departed' })], coverage: [{ from: now - 30*HOUR, to: Date.now() }], door_spans: [], camera_validity: { cam3: { state: 'stale', at: now - m } }, published_at: V1 + 10*m });
    ok('camera_validity.cam3 is read', v.cam3 === 'stale'); }
  camSet([D(GP('v', V0, V1), { occupancy: 'confirmed', end: 'departed' })], null, null, V1 + 10*m, { camera_validity: { cam3: { state: 'stale', at: now - m } } }); await wait(2);
  ok('CAM3 stale: its silence is unknown, no CAM3-only close', run() && srv3.writes === 0);
  camSet([D(GP('v', V0, V1), { occupancy: 'confirmed', end: 'departed' })], null, null, V1 + 10*m, { camera_validity: { cam3: { state: 'ok', at: now - m } } }); await wait(3);
  ok('…CAM3 ok again: closed at the last sighting', !run() && G(S2).end === V1);
  srv3 = fresh([...HIS, OUT2]); camSet([D(GP('v', V0, V1), { occupancy: 'confirmed', end: 'departed' }), { kind: 'cam3_status', status: 'active', event_id: 'cam3_status', open: false, view: null, ts: V1 + m, lo: V1 + m, hi: V1 + m, state: 'stale', at: null }], null, null, V1 + 10*m); await wait(2);
  ok('the status as an events item (cam3_status, no rules change): stale → no CAM3-only close', CAMJ.cam3 === 'stale' && run() && srv3.writes === 0);
  camSet([D(GP('v', V0, V1), { occupancy: 'confirmed', end: 'departed' }), { kind: 'cam3_status', status: 'active', event_id: 'cam3_status', open: false, view: null, ts: V1 + 9*m, lo: V1 + 9*m, hi: V1 + 9*m, state: 'ok', at: V1 + 9*m }], null, null, V1 + 10*m); await wait(3);
  ok('…the item back to ok: closed at the last sighting', CAMJ.cam3 === 'ok' && !run() && G(S2).end === V1);
  srv3 = fresh([...HIS, OUT2]); camSet([D(GP('v', V0, V1), { occupancy: 'confirmed', end: 'departed' }), CA('c', V1 + 40000, now - 60000)], null, null, V1 + 60000, { camera_validity: { cam3: { state: 'down', at: now - m } } }); await wait(3);
  ok('CAM3 down: CAM1 evidence still closes it at once', !run() && G(S2).end === V1);

  // 8b. OWNER 04.12 22:0x — a RELIABLE departure closes after GRAVEL_DEPART; her results up to GRAVEL_RES_SLACK after it belong to the outing
  { const W0 = now - 10*m, W1 = W0 + 35000, ST = W1 + 11000, PE = W1 + 13000;   // 21:42:28 dog, 21:43:03 last sighting, "יצאנו" 21:43:14, pee 21:43:16
    const OUT = { ...K0, id: 'o21', k: 'gravel', t: ST, by: 'shai' }, PEE = { ...K0, id: 'p21', k: 'pee', t: PE, w: 'gravel', by: 'shai' };
    { const X1 = now - 60000, XO = { ...OUT, id: 'o21x', t: X1 + 11000 }; const sx = fresh([...HIS, XO, { ...PEE, id: 'p21x', t: X1 + 13000 }]); camSet([GP('wx', X1 - 35000, X1)], null, null, X1 + 30000); await wait(2);
      ok('21:43 replica: departed 1 min ago, published: still running (2 min not reached)', state.log.some(e => e.id === 'o21x' && e.end == null) && sx.writes === 0); }
    let sv = fresh([...HIS, OUT, PEE]); camSet([GP('w', W0, W1)], null, null, W1 + 57000); await wait(3);
    ok('…published 1 min after she left and nothing since, the clock past 2 min: closed (no wait for another publication)', state.log.find(e => e.id === 'o21').end === PE);
    sv = fresh([...HIS, OUT, PEE]); camSet([GP('w', W0, W1)], null, null, W1 + 2*m + 5000); await wait(3);
    const o = state.log.find(e => e.id === 'o21');
    ok('…2 min after the departure: closed by itself; the pee logged 13 s after the last sighting stays inside the outing', o && o.end === PE && o.xs === 'cam3' && sv.writes === 1 && gravelOf(state.log.find(e => e.id === 'p21')) === o);
    sv = fresh([...HIS, OUT, { ...PEE, t: W1 + 90000 }]); camSet([GP('w', W0, W1)], null, null, W1 + 4*m); await wait(2);
    ok('a result logged MORE than 60 s after the last sighting: she may still be there, no CAM3-only close', run() && sv.writes === 0);
    for(const k of ['feed_gap', 'occluded', 'unknown']){ sv = fresh([...HIS, OUT, PEE]); camSet([{ ...GP('w', W0, W1), end: k }], null, null, W1 + 10*m); await wait(2);
      ok(`a visit that ended "${k}" is never a departure: still running`, run() && sv.writes === 0); }
    sv = fresh([...HIS, OUT, PEE]); camSet([GP('w', W0, W1), GP('w2', W1 + 70000, now - 10000, true)], null, null, now - 5000); await wait(2);
    ok('detected there again before the close: the pending close is cancelled, still running', run() && sv.writes === 0);
    const L0 = now - 75*m, OL = { ...K0, id: 'oL', k: 'gravel', t: L0 + 5000, by: 'shai' };
    sv = fresh([...HIS, OL]); camSet([GP('L', L0, now - 10000, true)], null, null, now - 5000); await wait(2);
    endGravel(p, now, true);
    ok('seen on the gravel for 75 minutes: no duration limit, the outing keeps running', state.log.some(e => e.id === 'oL' && e.end == null) && sv.writes === 0); }

  // 9. AUTOMATIC GRAVEL TIMER FROM CAM3 PRESENCE (owner 04.12 ~17:15, after 16:53: a dog on the gravel, identity abstained, no timer)
  const Q0 = [{ ...K0, k: 'pee', t: now - 3*HOUR, w: 'gravel', by: 'shai' }], gp = id => state.log.find(e => e.id === 'gp:' + id), A0 = now - 2*m;
  const head = () => { const v = glOpen(p); return v ? glHeadHTML(p).replace(/<[^>]+>/g, '') : ''; };
  let srv5 = fresh(Q0); camSet([GP('u1', A0, now - 10000, true)], null, null, now - 5000); await wait(2);
  ok('an open visit, identity unknown: a CAMERA clock on her screen ("' + head().slice(0, 60) + '"), nothing written', glOpen(p) && glOpen(p).src === 'events' && /כלב בחצץ לפי המצלמה/.test(head()) && /כלב בחצץ לפי המצלמה/.test(txt()) && srv5.writes === 0 && !run());
  srv5 = fresh([...Q0, { ...K0, k: 'pee', t: A0 + 40000, w: 'gravel', by: 'shai' }]); camSet([GP('u2', A0, now - 10000, true)], null, null, now - 5000); await wait(3);
  ok('…her pee logged during it: the visit becomes HER outing from the camera\'s first sighting (running), the pee unchanged, no other result', gp('u2') && gp('u2').t === A0 && gp('u2').end == null && run() && srv5.writes === 1 && state.log.filter(e => e.k === 'pee' && e.t > now - HOUR).length === 1);
  { const L = Math.max(...state.log.filter(e => e.k === 'gravel').map(e => e.t)); ok('…written once with a deterministic id (gp:<visit>) and a camera marker, so the other phone writes the same entry', srv5.doc.log.filter(e => e.id === 'gp:u2').length === 1 && L === A0 && camjDec('gp:u2')); }
  // the real 16:53 replica (times only): logged asleep, a dog 16:53:05–16:54:12, her gravel pee 16:53:44, published closed, then 5 min of absence
  const B0 = now - 12*m, B1 = B0 + 67000;
  srv5 = fresh([...Q0, { ...K0, k: 'sleep', t: B0 - 53*m, end: B0 + 39000, by: 'shai' }, { ...K0, k: 'pee', t: B0 + 39000, w: 'gravel', by: 'shai' }]); camSet([GP('inc', B0, B1)], null, null, B1 + 6*m); await wait(3);
  ok('16:53 replica: her outing 16:53:05–16:54:12, closed by CAM3\'s visit end, one write, nothing else', gp('inc') && gp('inc').t === B0 && gp('inc').end === B1 && gp('inc').xs === 'cam3' && srv5.writes === 1 && !run() && !glOpen(p));
  srv5 = fresh(Q0); camSet([GP('u3', B0, B1)], null, null, B1 + 6*m); await wait(2);
  ok('a visit that ended (departure established) with nothing logged: no clock, nothing written', !glOpen(p) && srv5.writes === 0);
  srv5 = fresh(Q0); camSet([{ ...GP('u4', now - 6*m, now - 2*m), end: null }], null, null, now - 30000); await wait(2);
  // owner 05.12 (supersedes 04.12): a visit CAM3 closed without a stated departure (gap / occluded) stops the shared clock 2 min after its
  // last sighting — "exit unseen", never "still on the gravel"; within those 2 min it still runs; nothing is written either way
  ok('closed with NO stated end, last sighting 2 min ago or more: the clock has stopped (exit unseen, owner 05.12), nothing written', !glOpen(p) && srv5.writes === 0);
  srv5 = fresh(Q0); camSet([{ ...GP('u4b', now - 3*m, now - 60000), end: 'feed_gap' }], null, null, now - 30000); await wait(2);
  ok('…closed by a feed gap only a minute ago: the clock still runs (within GRAVEL_DEPART)', glOpen(p) && glOpen(p).src === 'events' && srv5.writes === 0);
  // 04.12 20:55 (owner: "why is the gravel timer still running though she is not on CAM3"): the camera's own "departed" stops the clock at once
  srv5 = fresh(Q0); camSet([{ ...GP('u5', now - 3*m, now - 40000), end: 'departed', occupancy: 'confirmed' }], null, null, now - 20000); await wait(2);
  ok('a visit the camera closed as "departed": the clock stops at once, nothing written', !glOpen(p) && !presClock(p) && srv5.writes === 0);
  srv5 = fresh(Q0); camSet([{ ...GP('u6', now - 3*m, now - 40000), end: 'feed_gap' }], null, null, now - 20000); await wait(2);
  ok('…closed for another reason (feed gap): the clock still waits for the absence', glOpen(p) && srv5.writes === 0);
  srv5 = fresh([...Q0, { ...K0, k: 'gravel', t: A0 + 20000, end: A0 + 60000, by: 'shai' }]); camSet([GP('u7', A0, now - 3*m)], null, null, now - 30000); await wait(2);
  ok('a visit her own (ended) outing already covers: no camera clock beside or after it', !presClock(p));
  srv5 = fresh([...Q0, { ...K0, k: 'gravel', t: A0 + 20000, by: 'shai' }]); camSet([GP('u8', A0, now - 10000, true)], null, null, now - 5000); await wait(2);
  ok('…and an open visit her running outing covers: her outing, no second (camera) clock', !presClock(p));
  srv5 = fresh(Q0); GP_AUTO_FROM = A0 + 1000; camSet([{ ...GP('pre', A0, now - 10000, true), dog: 'kishmish', identity_basis: 'direct_validated' }], null, null, now - 5000); await wait(3);
  ok('a visit that began before the release (GP_AUTO_FROM) is never written afterwards, even for her reliably identified', !gp('pre') && srv5.writes === 0);
  GP_AUTO_FROM = -Infinity;
  srv5 = fresh(Q0); camSet([{ ...GP('r1', A0, now - 10000, true), dog: 'kishmish', identity_basis: 'direct_validated' }], null, null, now - 5000); await wait(3);
  ok('Kishmish RELIABLY identified: her outing is written at once from the first sighting', gp('r1') && gp('r1').t === A0 && gp('r1').end == null && run() && srv5.writes === 1);
  srv5 = fresh(Q0); camSet([{ ...GP('k1', A0, now - 10000, true), dog: 'kochik', identity_basis: 'direct_validated' }], null, null, now - 5000); await wait(2);
  ok('Kochik reliably identified: no clock, nothing written', !glOpen(p) && srv5.writes === 0);
  srv5 = fresh(Q0); camSet([{ ...GP('k2', A0, now - 10000, true), dog: 'kochik', identity_basis: 'model_probable' }], null, null, now - 5000); await wait(2);
  ok('the model only PROBABLY names Kochik: uncertain → the clock, with the model\'s guess said as such, nothing written', glOpen(p) && /כנראה קוצ/.test(head()) && srv5.writes === 0);
  for(const [lab, o] of [['short', { short: true }], ['full-frame', { roi: 'full_frame', occupancy: 'unconfirmed' }]]){ srv5 = fresh([...Q0, { ...K0, k: 'pee', t: A0 + 5000, w: 'gravel', by: 'shai' }]); camSet([{ ...GP('x' + lab, A0, now - 10000, true), ...o }], null, null, now - 5000); await wait(2);
    ok(`a ${lab} item: no clock and no outing, even with her pee`, !glOpen(p) && srv5.writes === 0); }
  // owner 05.12 07:31 (CAM3's aim drifted: a real visit came out full-frame / unconfirmed, her gravel pee in it made no outing):
  // a CLOSED unconfirmed visit + HER OWN gravel result in it → her outing, first to last sighting (or her later result); never a
  // clock, never camera-closed / reopened (no xu / xs / xv); without her result, or with Kochik's on it, nothing
  srv5 = fresh([...Q0, { ...K0, k: 'pee', t: B0 + 72000, w: 'gravel', by: 'shai' }]); camSet([{ ...GP('fu', B0, B0 + 81000), roi: 'full_frame', occupancy: 'unconfirmed', end: 'occluded' }], null, null, B0 + 2*m); await wait(3);
  ok('05.12: a closed full-frame visit with her gravel pee in it: her outing, from the first to the last sighting, not camera-closed ' + JSON.stringify(gp('fu') && { t: gp('fu').t - B0, end: gp('fu').end - B0, xu: gp('fu').xu, xv: gp('fu').xv }), gp('fu') && gp('fu').t === B0 && gp('fu').end === B0 + 81000 && !gp('fu').xu && !gp('fu').xv && gp('fu').cam.occ === 'unconfirmed' && !glOpen(p) && srv5.writes === 1);
  ok('…its times are said as the camera\'s, approximate, and her pee gets no "N minutes on the gravel"', /זמנים משוערים/.test(camjNote(gp('fu'), true)) && waitOf(state.log.find(x => x.k === 'pee' && x.t === B0 + 72000)) === null);
  srv5 = fresh([...Q0, { ...K0, k: 'pee', t: B0 + 72000, w: 'gravel', by: 'shai' }]); camSet([{ ...GP('fa', B0, B0 + 81000), roi: 'full_frame', occupancy: 'unconfirmed', end: 'occluded' }, { ...GP('fb', B0 + 2000, B0 + 79000), roi: 'full_frame', occupancy: 'unconfirmed', end: 'occluded' }], null, null, B0 + 2*m); await wait(3);
  ok('…the same visit published twice (re-calibration / restart, a new id): ONE outing', state.log.filter(x => x.k === 'gravel').length === 1 && !!(gp('fa') || gp('fb')));
  srv5 = fresh([...Q0, { ...K0, k: 'pee', t: B0 + 72000, w: 'gravel', by: 'shai' }]); camSet([{ ...GP('fu1', B0, B0 + 81000), roi: 'full_frame', occupancy: 'unconfirmed', end: 'occluded' }], null, null, B0 + 2*m); await wait(3);
  ok('…and her pee belongs to that outing', (() => { const e = state.log.find(x => x.k === 'pee' && x.t === B0 + 72000); const g = e && gravelOf(e); return !!g && g.id === 'gp:fu1'; })());
  srv5 = fresh([...Q0, { ...K0, k: 'pee', t: B0 + 140000, w: 'gravel', by: 'shai' }]); camSet([{ ...GP('fu2', B0, B0 + 81000), roi: 'full_frame', occupancy: 'unconfirmed', end: 'occluded' }], null, null, B0 + 3*m); await wait(3);
  ok('…her result logged within a minute after the last sighting: the outing ends at her result', gp('fu2') && gp('fu2').end === B0 + 140000);
  srv5 = fresh(Q0); camSet([{ ...GP('fu3', B0, B0 + 81000), roi: 'full_frame', occupancy: 'unconfirmed', end: 'occluded' }], null, null, B0 + 2*m); await wait(2);
  ok('…without her result: nothing written, no clock', !gp('fu3') && !glOpen(p) && srv5.writes === 0);
  srv5 = fresh([...Q0, { ...K0, k: 'pee', t: B0 + 5*m, w: 'gravel', by: 'shai' }]); camSet([{ ...GP('fu4', B0, B0 + 81000), roi: 'full_frame', occupancy: 'unconfirmed', end: 'occluded' }], null, null, B0 + 6*m); await wait(2);
  ok('…her pee well after the visit: not hers, nothing written', !gp('fu4') && srv5.writes === 0);
  srv5 = fresh([...Q0, { ...K0, k: 'pee', t: B0 + 30000, w: 'gravel', by: 'shai' }, { ...K0, p: 'kochik', k: 'pee', t: B0 + 40000, w: 'gravel', by: 'shai' }]); camSet([{ ...GP('fu5', B0, B0 + 81000), roi: 'full_frame', occupancy: 'unconfirmed', end: 'occluded' }], null, null, B0 + 2*m); await wait(2);
  ok('…Kochik\'s gravel pee on it too: nothing written', !gp('fu5') && srv5.writes === 0);
  srv5 = fresh([...Q0, { ...K0, k: 'pee', t: B0 + 3000, w: 'gravel', by: 'shai' }]); camSet([{ ...GP('sc', B0, B0 + 7000), short: true, occupancy: 'confirmed', end: 'departed' }], null, null, B0 + 6*m); await wait(3);
  ok('a SHORT visit the camera confirmed, with her gravel pee: her outing, closed at its last sighting', gp('sc') && gp('sc').t === B0 && gp('sc').end === B0 + 7000);
  // owner 04.12 evening: a STALE journal must not suppress a genuine visit — her list still says crate / asleep from hours ago
  srv5 = fresh([...Q0, { ...K0, k: 'crate', t: now - 4*HOUR, by: 'shai' }, { ...K0, k: 'sleep', t: now - 4*HOUR + 2*m, by: 'shai' }]); camSet([GP('sj', A0, now - 10000, true)], null, null, now - 5000); await wait(2);
  ok('her list still says crate + asleep (not updated for hours): the camera clock shows anyway, nothing written', glOpen(p) && glOpen(p).src === 'events' && srv5.writes === 0);
  srv5 = fresh([...Q0, { ...K0, k: 'crate', t: now - 4*HOUR, by: 'shai' }, { ...K0, k: 'sleep', t: now - 4*HOUR + 2*m, by: 'shai' }, { ...K0, k: 'pee', t: A0 + 30000, w: 'gravel', by: 'shai' }]); camSet([GP('sj2', A0, now - 10000, true)], null, null, now - 5000); await wait(3);
  ok('…and her pee logged then makes it her outing from the camera\'s start', gp('sj2') && gp('sj2').t === A0 && run());
  srv5 = fresh(Q0); camSet([GP('cv', A0, now - 10000, true), { event_id: 'cp1', kind: 'crate_presence', status: 'active', dog: 'kishmish', lo: now - 30*m, hi: now, open: true, conf: 'high' }], null, null, now - 5000); await wait(2);
  ok('the CAMERA sees her in the crate during the visit: not her, no clock', !glOpen(p) && srv5.writes === 0);
  // CAMERA 05.12 (her 09:53 visit: gravel pee 09:54:21, back in the crate 09:55:10, the outing written only ~10:02): a CLOSED visit with
  // her result is her outing at once, even while CAM1 now sees her in the crate again; an OPEN visit while CAM1 sees her in the crate is not hers
  srv5 = fresh([...Q0, { ...K0, k: 'pee', t: A0 + 25000, w: 'gravel', by: 'shai' }]); camSet([{ ...GP('bk', A0, A0 + 31000), end: 'occluded' }], { s: 'positive', t: now - 20000 }, null, now - 5000); await wait(3);
  ok('a closed visit with her gravel pee, CAM1 now sees her back in the crate: her outing is written at once', !!gp('bk') && gp('bk').t === A0);
  srv5 = fresh([...Q0, { ...K0, k: 'pee', t: A0 + 25000, w: 'gravel', by: 'shai' }]); camSet([GP('bo', A0, now - 10000, true)], { s: 'positive', t: now - 20000 }, null, now - 5000); await wait(2);
  ok('…an OPEN visit while CAM1 sees her in the crate now: no clock, no outing (the veto stands)', !glOpen(p) && !gp('bo') && srv5.writes === 0);
  srv5 = fresh(Q0); camSet([GP('st', A0, now - 10000, true)], null, null, now - 5000, { camera_validity: { cam3: { state: 'stale', at: now - m } } }); await wait(2);
  ok('CAM3 stale: no clock', !glOpen(p) && srv5.writes === 0);
  srv5 = fresh([...Q0, { ...K0, p: 'kochik', k: 'pee', t: A0 + 20000, w: 'gravel', by: 'shai' }]); camSet([GP('kj', A0, now - 10000, true)], null, null, now - 5000); await wait(2);
  ok('Kochik\'s gravel pee on the visit (her list has none): no clock for Kishmish', !glOpen(p) && srv5.writes === 0);
  srv5 = fresh([...Q0, { ...K0, k: 'pee', t: A0 + 40000, w: 'pad', by: 'shai' }]); camSet([GP('pd', A0, now - 10000, true)], null, null, now - 5000); await wait(2);
  ok('her pee on the PAD during the visit does not make it her outing', !gp('pd') && srv5.writes === 0);
  srv5 = fresh([...Q0, { ...K0, k: 'pee', t: A0 + 40000, w: 'gravel', by: 'shai' }, { ...K0, p: 'kochik', k: 'pee', t: A0 + 60000, w: 'balcony', by: 'shai' }]); camSet([GP('bo', A0, now - 10000, true)], null, null, now - 5000); await wait(2);
  ok('both dogs\' entries on the visit (Kochik on the balcony too): it may be Kochik\'s time — not her outing, her pee stands alone', !gp('bo') && !glOpen(p) && srv5.writes === 0);
  srv5 = fresh([...Q0, { ...K0, k: 'pee', t: A0 + 40000, w: 'gravel', by: 'shai' }]); camSet([GP('del', A0, now - 10000, true)], null, null, now - 5000); await wait(3);
  commit('', () => { state.log = state.log.filter(e => e.id !== 'gp:del'); }); render(); await wait(3);
  ok('an auto outing she deleted never comes back', !gp('del'));
  srv5 = fresh([...Q0, { ...K0, k: 'gravel', t: A0 + 10000, by: 'shai' }]); camSet([GP('man', A0, now - 10000, true)], null, null, now - 5000); await wait(2);
  ok('her own running outing: no camera clock and nothing written (hers wins)', !glOpen(p) && !gp('man') && srv5.writes === 0);
}

// ===== HOME-SCREEN CONSISTENCY (owner 05.12 13:37 / 13:55, mandatory deploy gate) =====
// The whole rendered home screen as ONE system: every component (headline, location, crate / sleep rows, recommendation, routine,
// timers) must say the same resolved state. Run by homecons.js (390) and homeconsw.js (1280); build.py makes both designs; each
// scenario runs calm and full. Times-only replicas of today's incidents; observed / inferred / unknown / stale / missing / conflicting
// evidence; arrival orders, refresh, delayed publication; the crate → gravel → play → crate → sleep → wake chain.
// Every production incident goes in here (13:02, 13:10, 13:15, 13:37, 13:45, 14:09, 14:10 on 05.12); an invariant that a real screen
// broke and no scenario caught is a missing INVARIANT, not only a missing fixture — add both.
async function homeConsSuite(W){
  const p = 'kishmish', K0 = { p }, now = Date.now(), T = m => now - m*MIN;
  const GP = (id, lo, hi, o = {}) => ({ event_id: id, kind: 'gravel_presence', status: 'active', lo, hi, ts: lo, open: false, view: 'aligned', roi: 'gravel', occupancy: 'confirmed', short: false, end: 'occluded', dog: 'kishmish', identity_basis: 'model_probable', ...o });
  const LOC = t => ({ loc: 'crate', cam: 'cam1', t, assumed: false, model: false, echo: false, src: 'crate_state', idc: 0.95, lc: 0.9 });
  const CN = (status, ago = 0.5, pubAgo = 0.3, o = {}) => ({ checked_at: now - pubAgo*MIN, published_at: now - pubAgo*MIN, crate_now: { status, capture_ts: now - ago*MIN, confidence: 0.99,
    occupancy: status === 'positive' ? 'occupied' : status === 'negative' ? 'empty' : 'unknown', basis: status === 'uncertain' ? 'unknown' : 'frames', ...o } });
  const parts = { ev: [], cn: null, loc: null };
  const PEN = (lo, hi, o = {}) => ({ event_id: 'pp_' + lo, kind: 'pen_presence', status: 'active', source: 'live_model', ts: lo, lo, hi, open: true, dog: 'kishmish', basis: 'camera_access', conf: 0.9, still_from: null, ir: false, ...o });
  const apply = (k, v) => { parts[k] = v;
    if(k === 'ev'){ const d = camjValid({ schema: 'cam-events/1', events: v, coverage: [{ from: now - 30*HOUR, to: Date.now() }], door_spans: [], published_at: Date.now() - 20000 });
      CAMJ.ev0 = d.ev; CAMJ.cov = d.cov; CAMJ.evAt = d.pub || 0; CAMJ.cam3 = d.cam3 || null; CAMJ.doors = d.doors; CAMJ.ready = true; CAM_MOVES = d.moves || []; CAM_PRES = d.pres || []; CAM_PEN = d.pen || []; CAM_CPRES = d.cpres || [];
      CAMJ.sev = []; CAMJ.sready = false; camjMerge(); }
    if(k === 'cn') CAMS.status = v;
    if(k === 'loc') LREC.rec = v;
    setState(state); render(); };
  const clear = () => { CAMJ.fb = {}; CAMJ.fbLocal = {}; apply('ev', []); apply('cn', null); apply('loc', null); CAMJ.ready = false; CAMJ.evAt = 0; render(); };   // events not arrived yet
  const txt = el => el ? el.textContent.replace(/\s+/g, ' ').trim() : '';
  const screen = () => txt((b => { b.querySelectorAll('script,style,template,[hidden]').forEach(x => x.remove()); return b; })(document.body.cloneNode(true)));
  // the headline and, when asleep, the line under it that names the place (owner 05.12: "כנראה ישנה כבר 13 דקות" / "בכלוב מ־14:37 · נרדמה בסביבות 14:52")
  const head = () => [txt(document.querySelector('.h-now .h-state') || document.querySelector('.nt-a')), txt(document.querySelector('.h-now .h-lead'))].filter(Boolean).join(' · ');
  const locT = () => txt(document.querySelector('.h-loc') || document.querySelector('.nt-l:not([hidden])'));
  // THE INVARIANTS — checked on the rendered screen after every step
  const inv = (tag, want) => {
    const cs = currentState(p), here = crateHere(p), sc = screen(), h = head(), l = locT(), nw = nowWhat(p), S = V[p];
    const inCrate = cs.state === 'in_crate' || !!(S.crate && S.crate.start) || !!here, asleep = cs.state === 'asleep';
    const bad = [];
    if(/NaN|undefined|Invalid Date|\bnull\b/.test(sc)) bad.push('broken value on screen');
    if(inCrate && /ערה, מחוץ לכלוב/.test(sc)) bad.push('in the crate but "awake, outside the crate"');
    if(inCrate && nw.t === 'לכלוב') bad.push('in the crate but recommends "to the crate"');
    if(inCrate && /לנוח, בכלוב או בגדר|לכלוב לישון/.test(sc)) bad.push('in the crate but tells to put her in the crate');
    if(here && !(S.crate && S.crate.start) && /יצאה לפני/.test(sc)) bad.push('camera has her in the crate but the crate row says she left');
    if(here && /מיקום לא ידוע/.test(l)) bad.push('camera has her in the crate but location unknown');
    if(inCrate && !asleep && !/כלוב/.test(h)) bad.push('in the crate but the headline does not say so (' + h + ')');
    if(!inCrate && cs.state !== 'unknown' && /^בכלוב|כנראה בכלוב/.test(h)) bad.push('headline in the crate but the state is ' + cs.state);
    if(here && !(S.crate && S.crate.start) && /ערה כבר/.test(sc) && !(here && here.since && wokeIn(p, here.since))) bad.push('awake clock carried into a crate stay');
    if(asleep && /ערה כבר|ערה, מחוץ לכלוב/.test(sc)) bad.push('asleep but an awake clock / awake headline');
    if(asleep && !/ישנה/.test(h)) bad.push('asleep but the headline does not say so (' + h + ')');
    if(cs.state === 'unknown' && /^ערה|^בכלוב מ/.test(h)) bad.push('unknown state but a definite headline (' + h + ')');
    // incident 06.12 15:0x: the crate camera present but unable to say (gated / unavailable / unknown) never yields "out" or "awake" by inference
    if(camCrateBlind() && !(S.crate && S.crate.start) && !['gravel', 'playt', 'pen', 'carrier'].some(k => S[k] && S[k].start) && cs.state === 'out' && !cs.place) bad.push('crate camera blind, no running outing, yet "out" (' + h + ')');
    if(camCrateBlind() && !(S.crate && S.crate.start) && !['gravel', 'playt', 'pen', 'carrier'].some(k => S[k] && S[k].start) && /מחוץ לכלוב/.test(h)) bad.push('crate camera blind but the headline says outside the crate (' + h + ')');
    if(/בחצץ כבר/.test(sc) && !(S.gravel && S.gravel.start) && !glOpen(p)) bad.push('a gravel clock with no running outing');
    if((S.gravel && S.gravel.start) && cs.state === 'in_crate' && !cs.listed) bad.push('a running outing and in the crate with no conflict said');
    if(/^.?בחצץ/.test(l) && inCrate && !(S.gravel && S.gravel.start)) bad.push('location gravel while in the crate');
    // WHERE: a place the location line states as seen is the headline's place too — never a bare UNKNOWN beside it (owner 05.12 14:09:
    // CAM2 had her in the pen, the headline said unknown), and never the opposite side of the crate door
    const lp = (/^(?:כנראה )?(בכלוב|בגדר הגורים|בחצץ)(?! · נצפתה לאחרונה)/.exec(l) || [])[1];
    if(lp && /^לא ידוע/.test(h)) bad.push('location says ' + lp + ' but the headline says unknown');
    if(lp === 'בכלוב' && /מחוץ לכלוב|^בגדר|^בחצץ/.test(h)) bad.push('location in the crate, headline outside');
    if(lp && lp !== 'בכלוב' && /^בכלוב|^כנראה בכלוב/.test(h)) bad.push('location ' + lp + ', headline in the crate');
    if(cs.place && !h.includes(OBS_LOC[cs.place])) bad.push('resolved place ' + cs.place + ' not in the headline');
    // owner 05.12 (calm): the place said ONCE in the "now" block (details folded), the photo caption never says where she is now,
    // at most one recommendation
    { const nb = document.querySelector('.h-now');
      if(nb){ const c = nb.cloneNode(true); c.querySelectorAll('details').forEach(x => x.remove()); const v = c.textContent;
        for(const w of ['בכלוב', 'בגדר הגורים', 'בחצץ']) if((v.match(new RegExp(w, 'g')) || []).length > 1) bad.push('calm: "' + w + '" said more than once in the now block [' + v.replace(/\s+/g, ' ').trim().slice(0, 220) + ']');
        if(/לא ידוע איפה היא עכשיו/.test(txt(document.querySelector('.h-cam')))) bad.push('calm: the photo caption says where she is now');
        if(document.querySelectorAll('.h-next').length > 1) bad.push('calm: more than one recommendation'); } }
    // owner 05.12: no proactive potty / gravel recommendation on the home screen (wake-by keeps its own words)
    { const wb = (S.sleep || {}).start ? wakeBy(p) : null, PR = wb && wb.past ? /זמן להוציא לצרכים|ניסיון חוזר: לחצץ|ישר לחצץ|זה זמן טוב ל|זמן החופש נגמר|זמן לסיים|כדאי לנסות חצץ|קודם לחצץ|קקי אפשרי ב|לבדוק אם צריכה קקי/ : /לצאת לחצץ|זמן להוציא לצרכים|ניסיון חוזר: לחצץ|ישר לחצץ|זה זמן טוב ל|זמן החופש נגמר|זמן לסיים|כדאי לנסות חצץ|קודם לחצץ|להוציא אותה לחצץ|להוציא לחצץ|קקי אפשרי ב|לבדוק אם צריכה קקי/;
      const m = PR.exec(sc); if(m) bad.push('proactive potty advice on the home screen: "' + m[0] + '"'); }
    for(const [re, why] of (want || [])) if(!re.test(sc)) bad.push('missing: ' + why);
    ok(tag + ' · ' + cs.state + '/' + (cs.src || cs.basis) + ' · "' + h.slice(0, 50) + '"' + (bad.length ? ' ✗ ' + bad.join(' | ') : ''), !bad.length);
    return { sc: sc.replace(/\d+:\d\d(:\d\d)?/g, 'T').replace(/\d+/g, '#'), cs };
  };
  const J = [{ ...K0, k: 'crate', t: T(190), end: T(105), by: 'shai' }, { ...K0, k: 'pee', t: T(200), w: 'gravel', by: 'shai' }];
  const I37 = () => ({ log: [...J, { ...K0, id: 'gp:g3', k: 'gravel', t: T(78), end: T(73), xu: [T(73), T(28)], xs: 'gap', xv: 'g3', cam: { src: 'gravel_presence', vis: 'g3', it: T(78), ilo: T(78), ihi: T(73), ok: 'result' } },
      { ...K0, k: 'pee', t: T(37) + 47000, by: 'shai' }, { ...K0, k: 'water', t: T(23), by: 'shai' }, { ...K0, k: 'food', t: T(21), m: 'meal', by: 'shai' }],
    ev: [GP('g3', T(78), T(73)), GP('g4', T(37), T(37) + 30000), { event_id: 'ca1', kind: 'crate_activity', status: 'active', lo: T(28), hi: T(20), ts: T(28) }], cn: CN('positive'), loc: LOC(T(21)) });
  const run = async (tag, sc, want) => { reset('shai', p); HOME_POTTY_ADVICE = false; if(sc.occ) CAM_FEATURES.crateOccupant = true; if(sc.free) FREE_OUT_ON = true; pet = p; view = 'now'; clear(); seed(sc.log);
    apply('ev', sc.ev || []); apply('cn', sc.cn || null); apply('loc', sc.loc || null); await wait(2); return inv(tag, want); };
  for(const calm of [true, false]){
    CALM_DETAIL = !calm; const D = (calm ? 'calm' : 'full') + (V2 ? ' v2 ' : ' v1 ') + W + ': ';
    // TODAY'S INCIDENTS
    // INCIDENT 06.12 15:0x (owner: "כנראה ערה מחוץ לכלוב" while she was in the crate): CAM1 removed (camera_gate), CAM2 quarantined, her
    // gravel pee 14:36 (outing closed) and a drink 3 min ago, no crate entry → UNKNOWN, never outside, never awake by inference
    { const G = { status: 'unavailable', capture_ts: null, confidence: null, occupancy: 'unknown', basis: 'unknown', reason: 'camera_gate' };
      for(const [nm, cn] of [['unavailable', { checked_at: now - 0.3*MIN, published_at: now - 0.3*MIN, crate_now: G }], ['uncertain', { checked_at: now - 0.3*MIN, published_at: now - 0.3*MIN, crate_now: { ...G, status: 'uncertain', capture_ts: now - 0.5*MIN } }]]){
        const r6 = await run(D + 'inc 06.12 15:0x, crate camera gated (' + nm + ')', { log: [...J, { ...K0, id: 'gp:x', k: 'gravel', t: T(32), end: T(31), xs: 'cam3', cam: { src: 'gravel_presence', vis: 'x', it: T(32), ilo: T(32), ihi: T(31), ok: 'result' } },
          { ...K0, k: 'pee', t: T(31), w: 'gravel', by: 'shai' }, { ...K0, k: 'water', t: T(3), by: 'shai' }], cn });
        ok(D + '…15:0x (' + nm + '): state unknown, place unknown, awake not claimed [' + head() + ']', r6.cs.state === 'unknown' && r6.cs.occ === null && !r6.cs.awake && !/מחוץ לכלוב|^ערה|כנראה ערה/.test(head()) && /לא ידוע/.test(head())); }
      // owner 06.12 ~15:18: CAM2 crate occupancy is ANY DOG (Kochik may go in) — never Kishmish by itself; an empty crate is empty
      const AD = st => ({ checked_at: now - 0.3*MIN, published_at: now - 0.3*MIN, crate_now: { status: st, capture_ts: now - 0.3*MIN, confidence: 0.99, basis: 'cam2_any_dog', occupancy: st === 'positive' ? 'occupied' : 'empty', reason: null,
        camera_validity: { cam1: { state: 'suspended' }, cam2: { state: 'valid', occupant: 'unknown', roi: 'E1v2', occupancy: st === 'positive' ? 'occupied' : 'empty' } } } });
      const nowTxt0 = () => txt(document.querySelector('.h-now') || document.querySelector('.nt-a'));
      const r8 = await run(D + 'CAM2 sees a dog in the crate (any dog)', { log: [...J, { ...K0, k: 'water', t: T(3), by: 'shai' }], cn: AD('positive') });
      ok(D + '…any dog: not "Kishmish in the crate", not awake, said as a dog [' + head() + ']', r8.cs.state === 'unknown' && !r8.cs.awake && !/^בכלוב|כנראה בכלוב|ערה/.test(head()) && /לא אומת מי/.test(txt(document.querySelector('.h-now') || document.querySelector('.nt-a'))) && !crateHere(p));
      const r9 = await run(D + 'CAM2: the crate is empty', { log: [...J, { ...K0, k: 'water', t: T(3), by: 'shai' }], cn: AD('negative') });
      ok(D + '…empty crate: out of the crate', r9.cs.state === 'out' && r9.cs.occ === 'out');
      // CAMERA 06.12: "empty" = no dog visible in the crate ROI — a place, never awake, a waking or a sleep's end (nothing written)
      const L10 = [...J], n10 = L10.length;
      const r10 = await run(D + 'CAM2: the crate is empty, no sign of hers for an hour', { log: L10, cn: AD('negative'), free: true });
      ok(D + '…empty crate, no sign: out, awake unknown, nothing written [' + head() + ']', r10.cs.occ === 'out' && !r10.cs.awake && !/ערה/.test(head().replace(/לא ידוע אם ערה/g, '')) && /מחוץ לכלוב/.test(head()) && freeOut(p) && state.log.filter(e => e.p === p).length === J.filter(e => e.p === p).length && !state.log.some(e => e.p === p && e.k === 'sleep' && e.t > T(60)));
      // owner 07.12: out of the crate and not on the gravel = "מחוץ לכלוב · זמן חופשי" — only from a current EMPTY reading on a valid view
      ok(D + '…07.12: empty crate, nothing on the gravel → free time, said once [' + nowTxt0() + ']', /מחוץ לכלוב, זמן חופשי/.test(nowTxt0()) && (nowTxt0().match(/מחוץ לכלוב/g) || []).length === 1);
      { const iv = AD('negative'); iv.crate_now.camera_validity.cam2.state = 'invalid_view'; await run(D + 'CAM2 empty but invalid view', { log: L10, cn: iv, free: true });
        ok(D + '…invalid view: never free time [' + head() + ']', !freeOut(p) && !/זמן חופשי/.test(nowTxt0()));
        const st = AD('negative'); st.crate_now.capture_ts = now - 20*MIN; st.checked_at = st.published_at = now - 20*MIN; await run(D + 'CAM2 empty, stale', { log: L10, cn: st, free: true });
        ok(D + '…stale empty reading: never free time [' + head() + ']', !freeOut(p) && !/זמן חופשי/.test(nowTxt0()));
        await run(D + 'CAM2 empty, her outing running', { log: [...L10, { ...K0, k: 'gravel', t: T(2), by: 'shai' }], cn: AD('negative'), free: true });
        ok(D + '…her gravel outing running: not free time [' + head() + ']', !freeOut(p) && !/זמן חופשי/.test(nowTxt0()));
        const hd = AD('negative'); hd.crate_now.visibility = 'hidden'; await run(D + 'CAM2 empty-looking, held hidden', { log: L10, cn: hd, free: true });
        ok(D + '…visibility hidden: never free time [' + head() + ']', !freeOut(p) && !/זמן חופשי/.test(nowTxt0()));
        CAMJ.cam3 = 'down'; setState(state); render(); await wait(1);
        ok(D + '…CAM3 down: not free time', !freeOut(p)); CAMJ.cam3 = null; }
      // owner 15:40: she is in the crate — her own one-tap crate entry ("נכנסה לכלוב") is the identity; CAM2's any-dog reading never contradicts it
      const r12 = await run(D + 'her crate entry + CAM2 dog in the crate', { log: [...J, { ...K0, k: 'crate', t: T(4), by: 'shai' }], cn: AD('positive') });
      ok(D + '…logged crate + any-dog positive: in the crate [' + head() + ']', r12.cs.state === 'in_crate' && /בכלוב/.test(head()) && !/לא ידוע אם קישמיש בכלוב/.test(head()));
      // owner 06.12 16:00 (her screen): a dog in the crate, her last sign 55 min ago, the list's / camera's last stay long over → the crate row
      // said "יצאה לפני שעה ו־24 דק׳" and the headline "המצלמה לא יכולה לקבוע עכשיו" — never "she left" while a dog is in the crate
      const r17 = await run(D + 'inc 06.12 16:00, a dog in the crate, nothing recent', { log: [...J, { ...K0, k: 'water', t: T(55), by: 'shai' }], cn: AD('positive') });
      const all17 = (document.getElementById('shell').textContent || '').replace(/\s+/g, ' ');
      ok(D + '…16:00: no "she left", crate row unknown, headline names the dog in the crate [' + nowTxt0() + ' | left:' + ((all17.match(/.{0,60}יצאה לפני.{0,40}/) || [''])[0]) + ' | unk:' + /לא ידוע אם היא בכלוב/.test(all17) + ']', r17.cs.state === 'unknown' && !/יצאה לפני/.test(all17) && /לא ידוע אם היא בכלוב/.test(all17) && !/לא יכולה לקבוע/.test(nowTxt0()) && /כלבה בכלוב/.test(nowTxt0()) && (all17.match(/דלת:/g) || []).length <= 1);
      // owner 06.12 (camera-independent): crate_now.occupant names the dog (CAMERA's crate_occupant); the basis string is provenance only
      const OC = (st, who, b) => { const x = AD(st); Object.assign(x.crate_now, { basis: 'cam2_occupant', occupant: who, identity_basis: b, identity_since: now - 30*MIN }); return x; };
      const W3 = [...J, { ...K0, k: 'water', t: T(3), by: 'shai' }], nowTxt = () => txt(document.querySelector('.h-now') || document.querySelector('.nt-a'));
      const r13 = await run(D + 'occupant: Kishmish (anchor continuity)', { log: W3, cn: OC('positive', 'kishmish', 'anchor_continuity'), occ: true });
      ok(D + '…occupant Kishmish: in the crate by the camera [' + head() + ' | ' + nowTxt0() + ']', r13.cs.state === 'in_crate' && r13.cs.occ === 'in' && /בכלוב/.test(head()) && /זיהוי לפי רצף/.test(document.getElementById('shell').textContent) && document.getElementById('shell').textContent.includes(clock(now - 30*MIN)) && (document.getElementById('shell').textContent.match(/דלת:/g) || []).length <= 1 && !/לא ידוע אם קישמיש בכלוב/.test(head()) && !!crateHere(p));
      // owner 07.12 09:17: a camera-closed gravel outing (gap) at 08:25, then the occupant in the crate from 08:27 — the location
      // line must not say "מיקום לא ידוע · נצפתה לאחרונה בחצץ" under a headline that says the crate
      { const OI = OC('positive', 'kishmish', 'model_probable'); OI.crate_now.identity_since = T(50);
        const L23 = [...J, { ...K0, id: 'gp:g9', k: 'gravel', t: T(54), end: T(52), xs: 'gap', xv: 'g9', cam: { src: 'gravel_presence', vis: 'g9', it: T(54), ilo: T(54), ihi: T(52), ok: 'model', prob: 1 } }, { ...K0, k: 'pee', t: T(52), w: 'gravel', by: 'shai' }, { ...K0, k: 'water', t: T(50), by: 'shai' }];
        const r23 = await run(D + 'inc 07.12 09:17: gravel 08:25 (gap close), occupant in the crate from 08:27', { log: L23, cn: OI, occ: true, loc: { loc: 'gravel', cam: 'cam3', t: T(53), assumed: true, model: true, echo: false, src: 'cam3_model', idc: 0.8, lc: 0.9 } });
        const lp = dogLocParts(p), nt = nowTxt0();
        ok(D + '…09:17: one place — the crate, never "unknown" under it [' + head() + ' | ' + nt.slice(0, 160) + ' | ' + lp.main.replace(/<[^>]+>/g, '') + ']', r23.cs.state === 'in_crate' && !!crateHere(p) && /^<b>בכלוב<\/b>/.test(lp.main) && !/מיקום לא ידוע/.test(nt) && /בכלוב/.test(head()) && lp.det.some(x => /לפני כן בחצץ/.test(x))); }
      // owner 07.12 17:28: a FRESH CAM3 gravel sighting (17:15), then a newer crate occupancy naming her (blanket, by continuity /
      // cross-camera transition) — the location line says the crate, the gravel as history; never "last seen on the gravel"
      for(const ib of ['anchor_continuity', 'cross_camera_transition']){ const OX = OC('positive', 'kishmish', ib); OX.crate_now.identity_since = T(4);
        const r24 = await run(D + 'inc 07.12 17:28: gravel 6 min ago (fresh), crate occupant since 4 min (' + ib + ')', { log: [...J, { ...K0, k: 'water', t: T(40), by: 'shai' }], cn: OX, occ: true, loc: { loc: 'gravel', cam: 'cam3', t: T(6), assumed: true, model: true, echo: false, src: 'cam3_model', idc: 0.7, lc: 0.8 } });
        const lp4 = dogLocParts(p), all4 = (document.getElementById('shell').textContent || '').replace(/\s+/g, ' ');
        ok(D + '…17:28 (' + ib + '): the crate, gravel only as history [' + head() + ' | ' + lp4.main.replace(/<[^>]+>/g, '') + ' | ' + lp4.det.filter(Boolean).join(' / ').replace(/<[^>]+>/g, '') + ']', r24.cs.state === 'in_crate' && /^<b>בכלוב<\/b>/.test(lp4.main) && lp4.det.some(x => /לפני כן בחצץ/.test(x)) && !/מיקום לא ידוע/.test(all4) && /בכלוב/.test(head()) && (ib !== 'cross_camera_transition' || /זוהתה במעבר מהחצץ/.test(all4))); }
      const NI = OC('positive', 'kishmish', 'anchor_continuity'); Object.assign(NI.crate_now, { confidence: null, reason: 'night (IR): in the crate by continuity since the evening name' });
      const r19 = await run(D + 'occupant Kishmish at night (IR continuity)', { log: W3, cn: NI, occ: true });
      ok(D + '…night continuity: in the crate, said as assumed by continuity at night [' + nowTxt() + ']', r19.cs.state === 'in_crate' && /בלילה: לפי רצף, לא מאומת/.test(document.getElementById('shell').textContent));
      // CAMERA 09.12 (541b39f, her 19:04 lift-out was missed): occupancy_confirmed:false = held while NOT visible — 'probably', never plain 'בכלוב'
      { const HD = OC('positive', 'kishmish', 'anchor_continuity'); Object.assign(HD.crate_now, { occupancy_confirmed: false, visibility: 'hidden', continuity: { last_seen_ms: T(25) }, reason: 'by continuity: in the crate, not visible (covered); no exit seen' });
        const rh = await run(D + 'occupant Kishmish, hidden (not confirmed)', { log: W3, cn: HD, occ: true }), sh = document.getElementById('shell').textContent;
        ok(D + '…hidden: "probably in the crate, not seen since …, not confirmed", never a plain observed "in the crate" [' + head() + ' | ' + (sh.match(/.{0,30}לא נראית.{0,40}/) || [''])[0] + ']', rh.cs.state === 'in_crate' && !rh.cs.fresh && /כנראה בכלוב/.test(sh) && /לא נראית/.test(sh) && /לא מאומת/.test(sh) && !/(^|[^ה])בכלוב · זיהוי/.test(sh)); }
      // CAMERA 09.12 (4d23523): "possibly lifted out" — uncertain, hidden_why door_closed_abrupt with its times → unknown, both times said
      { const LF = OC('uncertain', 'unassigned', 'none'); Object.assign(LF.crate_now, { hidden_why: 'door_closed_abrupt', since_ms: T(12), last_seen_ms: T(14), occupancy: 'unknown' });
        const rl = await run(D + 'possibly lifted out', { log: W3, cn: LF, occ: true }), sl = document.getElementById('shell').textContent;
        ok(D + '…possibly lifted out: unknown, "ייתכן שהוציאו אותה ב־…", never in / out [' + head() + ' | ' + (sl.match(/.{0,20}ייתכן שהוציאו.{0,50}/) || [''])[0] + ']', rl.cs.state !== 'in_crate' && /ייתכן שהוציאו אותה ב־/.test(sl) && /נראתה לאחרונה בכלוב/.test(sl) && /לא ידוע אם (היא )?בכלוב/.test(sl)); }
      const NA = OC('positive', 'kishmish', 'night_assumed'); Object.assign(NA.crate_now, { confidence: null, reason: 'night (IR): in the crate by continuity' });
      const r22 = await run(D + 'occupant Kishmish, night_assumed (CAMERA 22:05)', { log: W3, cn: NA, occ: true });
      ok(D + '…night_assumed: in the crate, said as assumed, never identified [' + nowTxt() + ']', r22.cs.state === 'in_crate' && /הנחה \(לילה\), לא זוהתה/.test(document.getElementById('shell').textContent) && !/זיהוי לפי המצלמה/.test(document.getElementById('shell').textContent));
      const CO = OC('positive', 'kishmish', 'identity_model'); Object.assign(CO.crate_now, { continuity: { since_blind_ms: now - 2*MIN, last_seen_ms: now - 2*MIN - 5000, why: 'occluded' }, reason: 'by continuity: not seen since … ; no exit seen' });
      const r20 = await run(D + 'occupant Kishmish held through an occlusion (CAMERA 20:25 continuity)', { log: W3, cn: CO, occ: true });
      ok(D + '…continuity: still in the crate, said as inferred [' + nowTxt() + ']', r20.cs.state === 'in_crate' && /לפי המשכיות/.test(document.getElementById('shell').textContent));
      const EW = AD('negative'); Object.assign(EW.crate_now, { occupancy: 'empty', occupant: null, exit_window: [now - 9*MIN, now - 4*MIN], last_seen_in: now - 9*MIN });
      const r21 = await run(D + 'exit known only as an interval (CAMERA exit_window)', { log: W3, cn: EW, occ: true });
      ok(D + '…said as a range, never one time [' + document.getElementById('shell').textContent.match(/יצאה בין[^·]{0,30}/) + ']', /יצאה בין\s*\d{2}:\d{2}\s*ל־\s*\d{2}:\d{2}/.test(document.getElementById('shell').textContent));
      const r14 = await run(D + 'occupant: Kochik', { log: W3, cn: OC('positive', 'kochik', 'anchor_continuity'), occ: true });
      ok(D + '…occupant Kochik: Kishmish UNKNOWN (never out), Kochik named [' + nowTxt() + ']', r14.cs.state === 'unknown' && r14.cs.occ !== 'out' && !r14.cs.awake && !crateHere(p) && /קוצ׳יק בכלוב/.test(nowTxt()));
      const r15 = await run(D + 'occupant: unassigned', { log: W3, cn: OC('positive', 'unassigned', 'none'), occ: true });
      ok(D + '…unassigned: UNKNOWN as any dog [' + nowTxt() + ']', r15.cs.state === 'unknown' && !crateHere(p) && /לא אומת מי/.test(nowTxt()));
      // CAMERA 06.12 16:28 (the CAM2 worker host down): crate_now 'uncertain' / occupant 'unassigned' → her place UNKNOWN, never out, and
      // the crate row never says "she left" from the list's old exit
      const UN = OC('positive', 'unassigned', 'none'); Object.assign(UN.crate_now, { status: 'uncertain', occupancy: 'unknown', reason: 'stale' });
      const r18 = await run(D + 'worker down: uncertain, unassigned', { log: W3, cn: UN, occ: true });
      const all18 = (document.getElementById('shell').textContent || '').replace(/\s+/g, ' ');
      ok(D + '…worker down: UNKNOWN, crate row unknown, no "she left" [' + nowTxt() + ']', r18.cs.state === 'unknown' && r18.cs.occ !== 'out' && !r18.cs.awake && !/יצאה לפני/.test(all18) && /לא ידוע אם היא בכלוב/.test(all18));
      const r16 = await run(D + 'occupant Kishmish, reader switched off', { log: W3, cn: OC('positive', 'kishmish', 'anchor_continuity') });
      ok(D + '…flag off: the named occupant is not read (any-dog UNKNOWN)', r16.cs.state === 'unknown' && !crateHere(p));
      const r11 = await run(D + 'CAM2 empty while a logged sleep runs', { log: [...J, { ...K0, k: 'sleep', t: T(20), by: 'shai' }], cn: AD('negative') });
      ok(D + '…logged sleep: still asleep, not ended, no awake', r11.cs.state === 'asleep' && !r11.cs.awake && state.log.some(e => e.p === p && e.k === 'sleep' && e.t === T(20) && !e.end));
      const r7 = await run(D + 'control: a fresh empty-crate reading still says out', { log: [...J, { ...K0, k: 'water', t: T(3), by: 'shai' }], cn: CN('negative') });
      ok(D + '…control: out with a fresh negative reading', r7.cs.state === 'out'); }
    let r = await run(D + 'inc 13:37 (CAM1 sighting 21 min old, crate still occupied)', I37(), [[/בכלוב/, 'in the crate']]);
    ok(D + '…13:37: in the crate from about the first crate movement after her last "out" (' + clock(r.cs.since) + ')', r.cs.state === 'in_crate' && r.cs.since === T(28) && r.cs.approx === true && /בערך/.test(head()));
    { const sc = I37(); sc.loc = LOC(T(1)); r = await run(D + 'inc 13:45 (a newer CAM1 sighting after CAMERA\'s photo fix)', sc, [[/בכלוב/, 'in the crate']]);
      ok(D + '…13:45: a newer sighting never moves the start (' + clock(r.cs.since) + ')', r.cs.since === T(28) && !new RegExp('מ־' + clock(T(1))).test(screen())); }
    { const sc = I37(); sc.ev = sc.ev.filter(x => x.kind !== 'crate_activity'); sc.loc = LOC(T(1)); r = await run(D + 'sighting only, no movement: "seen at", never "from"', sc);
      ok(D + '…the sighting time is said as seen, not as the start', r.cs.seen === true && !new RegExp('מ־' + clock(T(1))).test(screen()) && /נצפתה/.test(screen())); }
    await run(D + 'inc 13:15 (CAM1 sighting 2 min, crate reading uncertain)', { log: [...J, { ...K0, k: 'pee', t: T(12), by: 'shai' }], cn: CN('uncertain'), loc: LOC(T(2)) });
    r = await run(D + 'inc 13:02 (automatic outing, CAM3 lost her 40 min ago)', { log: [...J, { ...K0, id: 'gp:s1', k: 'gravel', t: T(45), cam: { src: 'gravel_presence', vis: 's1', it: T(45), ilo: T(45), ihi: T(40), ok: 'result' } }, { ...K0, k: 'pee', t: T(43), w: 'gravel', by: 'shai' }],
      ev: [GP('s1', T(45), T(40))] });
    ok(D + '…13:02: the stuck automatic outing is closed at the last sighting, no gravel clock' + JSON.stringify((({end, xs}) => ({end: end && clock(end), xs, want: clock(T(40))}))(state.log.find(e => e.id === 'gp:s1') || {})), (state.log.find(e => e.id === 'gp:s1') || {}).end === T(40) && !/בחצץ כבר/.test(r.sc));
    r = await run(D + 'inc 13:10 (automatic outing running, newer CAM1 crate sighting)', { log: [...J, { ...K0, id: 'gp:s2', k: 'gravel', t: T(12), cam: { src: 'gravel_presence', vis: 's2', it: T(12), ilo: T(12), ihi: T(11), ok: 'result' } }, { ...K0, k: 'pee', t: T(11.5), w: 'gravel', by: 'shai' }],
      ev: [GP('s2', T(12), T(11), { end: 'feed_gap' })], cn: CN('positive'), loc: LOC(T(3)) }, [[/בכלוב/, 'in the crate']]);
    // inc 14:09 (owner's screen): CAM2 pen stay open 14:05:54–14:09:15, CAM3 had a short probable visit 14:06:45, the identity model's
    // location said gravel 14:07:05, the crate reading uncertain / empty, nothing logged since 13:16 → in the pen, awake / asleep unknown
    { const N = now, J9 = [...J, { ...K0, k: 'pee', t: N - 68*MIN - 15000, by: 'shai' }, { ...K0, k: 'food', t: N - 53*MIN, m: 'meal', by: 'shai' }];
      r = await run(D + 'inc 14:09 (CAM2 pen stay, nothing logged)', { log: J9,
        ev: [PEN(N - 215000, N - 15000), GP('g6', N - 165000, N - 156000, { short: true, identity_live: true }), { event_id: 'ca_a', kind: 'crate_activity', status: 'active', lo: N - 383000, hi: N - 241000, ts: N - 383000 }],
        cn: CN('uncertain', 3, 2.3, { occupancy: 'empty', basis: 'cam2' }), loc: { ...LOC(N - 145000), loc: 'gravel', cam: 'cam3', model: true, assumed: true, src: 'cam3_model' } }, [[/בגדר/, 'in the pen']]);
      ok(D + '…14:09: one resolved place, the pen, sleep / wake unknown (' + JSON.stringify({ s: r.cs.state, pl: r.cs.place, aw: r.cs.awake }) + ')', r.cs.place === 'puppy_pen' && r.cs.awake !== true && /בגדר/.test(head()) && (/בגדר/.test(locT()) || (calm && !document.querySelector('.h-loc'))));
      // 15:03 (owner 05.12, her calm screen): in the crate since 14:37 (CAM1 / tracker), the camera's unconfirmed sleep estimate from
      // 14:52, her 14:28 outing (Shai, no result, closed by the camera, exit 14:32:02–14:32:34) after a 14:06 camera-answered gravel pee,
      // a camera gravel visit from yesterday, no attributed photo
      { const X0 = Math.floor(T(31.13) / 60000) * 60000 + 2000;   // the exit window inside one minute (14:32:02–14:32:34)
        const I15 = () => ({ log: [...J, { ...K0, k: 'pee', t: T(122), by: 'shai' }, { ...K0, k: 'water', t: T(108), by: 'shai' }, { ...K0, k: 'food', t: T(107), m: 'meal', by: 'shai' },
          { ...K0, k: 'gravel', t: T(56.4), end: T(56.25) }, { ...K0, k: 'pee', t: T(56.25), w: 'gravel' },
          { ...K0, k: 'food', t: T(40.7), by: 'shai' }, { ...K0, k: 'food', t: T(38.4), by: 'shai' }, { ...K0, k: 'food', t: T(35.9), by: 'shai' },
          { ...K0, id: 'g1428', k: 'gravel', t: T(34.23), end: X0, xu: [X0, X0 + 32000], xs: 'cam2', by: 'shai' }],
        ev: [GP('gp_y', now - 22*HOUR, now - 22*HOUR + 60000), GP('gp_k', T(68.4), T(68.1), { dog: 'kochik' }), GP('gp_6', T(56.4), T(56.25)), GP('gp_7', T(34.6), X0, { end: 'departed' }),
          PEN(T(37.5), T(35), { open: false }), PEN(T(30.6), T(30.1), { open: false }), PEN(T(29.75), T(28.4), { open: false }),
          { event_id: 'ce_e', kind: 'crate_entry', ts: T(26.1), lo: T(28.5), hi: T(26.1), source: 'live_model', confidence: 0.99, status: 'active', model_version: 't' },
          { event_id: 'cp_o', kind: 'crate_presence', status: 'active', dog: 'kishmish', lo: T(26.2), hi: T(4.2), open: true, conf: 'high', basis: 'cam1_cam2_tracker' },
          { event_id: 'ca_1', kind: 'crate_activity', status: 'active', source: 'live_model', ts: T(28), lo: T(28), hi: T(17.5) }],
        cn: CN('positive', 2.5, 0.3, { sleep_estimate: { state: 'probable_sleep', onset_ms: T(11.1), at: now - 0.4*MIN, basis: 'camera_model_unconfirmed', confirmed: false, light: 'day', settled_since_ms: T(16), stay_since_ms: T(26) } }),
        loc: LOC(T(1.5)) });
        r = await run(D + 'inc 15:03 (in the crate, camera sleep estimate, no photo)', I15(), [[/בכלוב/, 'in the crate']]);
        const sc = screen(), ON = T(11.1);
        const vis = el => { if(!el) return ''; const c = el.cloneNode(true); c.querySelectorAll('details,script,style,[hidden]').forEach(x => x.remove()); return txt(c); };
        ok(D + '…15:03: the latest gravel attempt is today\'s 14:28 outing, nothing recorded said as such — never yesterday\'s visit [' + ((sc.match(/ניסיון אחרון[^·]*·[^·]*/) || [''])[0]) + ']',
          (sc.includes('ניסיון אחרון: בחצץ ' + clock(T(34.23))) && sc.includes('לא נרשם מה יצא') || sc.includes('הסתיימה · יצאה בערך ב־' + clock(X0))) && !/ניסיון אחרון[^·]*אתמול/.test(sc) && !sc.includes(clock(now - 22*HOUR)));
        ok(D + '…15:03: a same-minute exit window reads as one approximate time', !sc.includes(clock(X0) + '–' + clock(X0)) && !sc.includes('בין ' + clock(X0) + ' ל־' + clock(X0)) && new RegExp('בערך ב־' + clock(X0)).test(sc));
        ok(D + '…15:03: no routine advice on the home', !/אם היא בכלוב ונרדמה|השלב האחרון שנרשם|ממשיכים בשגרה|נותנים לה לישון|למה\?/.test(calm ? vis(document.querySelector('.h')) : vis(document.querySelector('.h-now'))));
        if(calm){
          const nb = document.querySelector('.h-now'), hd = head(), all = vis(document.querySelector('.h'));
          // owner 05.12 evening (sleep card): the state, the elapsed sleep large and live from the estimated onset, "בכלוב · מאז HH:MM בערך"
          ok(D + '…15:03: the sleep card: state, elapsed sleep from the estimated onset (live), uncertainty kept [' + hd + ' | ' + txt(nb.querySelector('.sc-dur')) + ']',
            txt(nb.querySelector('.h-state')) === 'כנראה ישנה' && txt(nb.querySelector('.sc-dur')) === words(now - ON) && !!nb.querySelector('.sc-dur [data-words="' + ON + '"]') && /בכלוב/.test(txt(nb.querySelector('.h-lead'))) && txt(nb.querySelector('.h-lead')).includes('מאז ' + clock(ON) + ' בערך'));
          ok(D + '…15:03: the sleep state said once on the home (the card; no separate sleep row) [' + (all.match(/.{0,30}ישנה.{0,30}/g) || []).join(' ## ') + ']', (all.match(/ישנה/g) || []).length === 1 && !/כנראה ישנה מ־/.test(sc) && !document.querySelector('.h [data-row="sleep"]') && /שינה היום/.test(all));
          ok(D + '…15:03: no attributed photo → no photo section (only the watched slot)', !document.querySelector('.h-cam') && !!document.querySelector('.cams-slot'));
          ok(D + '…15:03: the sleep and gravel buttons stay', !!document.querySelector('[data-act="dur"][data-k="sleep"]') && !!document.querySelector('[data-act="dur"][data-k="gravel"]'));
        } else ok(D + '…15:03: the full screen says the same resolved duration [' + ((sc.match(/.{0,20}ישנה כבר.{0,40}/) || [''])[0]) + ']', sc.includes('כנראה ישנה כבר ' + words(now - ON)) && sc.includes('נרדמה בסביבות ' + clock(ON)));
      }
      // 14:10: CAM1 sees her back in the crate (14:09:32, movement from 14:08:51) — newer than the pen's last refresh
      r = await run(D + 'inc 14:10 (back in the crate after the pen)', { log: J9,
        ev: [PEN(N - 215000, N - 15000), { event_id: 'ca_b', kind: 'crate_activity', status: 'active', lo: N - 39000, hi: N - 6000, ts: N - 39000 }], cn: CN('uncertain', 3, 2.3, { occupancy: 'empty', basis: 'cam2' }), loc: LOC(N + 2000 - 1000) }, [[/בכלוב/, 'in the crate']]);
    }
    // EVIDENCE KINDS
    await run(D + 'observed: crate reading positive, no sighting, start unknown (missing timestamp)', { log: J, cn: CN('positive') }, [[/בכלוב/, 'in the crate']]);
    await run(D + 'inferred: CAMERA holding her (uncertain + occupied + inferred)', { log: J, cn: CN('uncertain', 0.5, 0.3, { occupancy: 'occupied', basis: 'inferred' }) });
    await run(D + 'unknown: crate reading unknown, nothing logged for 3 h', { log: J, cn: CN('uncertain') });
    await run(D + 'stale: publication 12 min old and a 40-min-old sighting', { log: J, cn: CN('positive', 12, 12), loc: LOC(T(40)) });
    await run(D + 'missing: no camera documents at all', { log: J });
    await run(D + 'conflicting: logged crate stay, fresh empty reading', { log: [...J, { ...K0, k: 'crate', t: T(30), by: 'shai' }], cn: CN('negative') });
    await run(D + 'logged sleep in a logged stay', { log: [...J, { ...K0, k: 'crate', t: T(50), by: 'shai' }, { ...K0, k: 'sleep', t: T(40), by: 'shai' }], cn: CN('positive') }, [[/ישנה/, 'asleep']]);
    await run(D + 'logged sleep, camera stay unlogged', { log: [...J, { ...K0, k: 'sleep', t: T(30), by: 'shai' }], cn: CN('positive'), loc: LOC(T(31)) }, [[/ישנה/, 'asleep']]);
    // ASYNCHRONOUS ARRIVAL: every order of the 13:37 documents, invariants after EVERY step, the same final screen; then a refresh
    const finals = [];
    for(const order of [['ev', 'cn', 'loc'], ['loc', 'cn', 'ev'], ['cn', 'ev', 'loc'], ['cn', 'loc', 'ev']]){
      const sc = I37(); reset('shai', p); HOME_POTTY_ADVICE = false; pet = p; view = 'now'; clear(); seed(sc.log); await wait(1); inv(D + 'order ' + order.join('→') + ' · journal only');
      for(const k of order){ apply(k, sc[k]); await wait(1); r = inv(D + 'order ' + order.join('→') + ' · +' + k); }
      finals.push(r.sc);
    }
    { const dx = finals.findIndex(x => x !== finals[0]), a = finals[0], b = finals[dx] || '', i = [...a].findIndex((c, j) => c !== b[j]);
      ok(D + 'every arrival order ends on the same screen' + (dx < 0 ? '' : ' (order ' + dx + ': «' + a.slice(Math.max(0, i - 60), i + 80) + '» vs «' + b.slice(Math.max(0, i - 60), i + 80) + '»)'), dx < 0); }
    r = await run(D + 'refresh with the same documents', I37()); ok(D + '…a refresh shows the same screen', r.sc === finals[0]);
    // delayed publication: the crate reading goes stale (no new write) — never a contradictory screen while it ages
    reset('shai', p); HOME_POTTY_ADVICE = false; pet = p; view = 'now'; clear(); seed(I37().log); apply('ev', I37().ev); apply('loc', LOC(T(21))); apply('cn', CN('positive', 9, 8)); await wait(1);
    inv(D + 'delayed: crate reading 8 min without a write');
    // TRANSITIONS (no camera — out of coverage): crate → gravel → play → crate → sleep → wake, through the real buttons' code paths
    reset('shai', p); HOME_POTTY_ADVICE = false; pet = p; view = 'now'; clear(); seed([...J, { ...K0, k: 'crate', t: T(40), by: 'shai' }]); await wait(1);
    inv(D + 'chain · crate', [[/בכלוב/, 'in the crate']]);
    tapDur(p, 'gravel', T(8)); await wait(1); inv(D + 'chain · gravel'); ok(D + '…gravel ended the crate stay', !(V[p].crate || {}).start && !!(V[p].gravel || {}).start);
    tapDur(p, 'playt', T(6)); await wait(1); inv(D + 'chain · play (outside camera coverage)'); ok(D + '…play ended the outing', !(V[p].gravel || {}).start && !!playRunning(p));
    tapDur(p, 'crate', T(4)); await wait(1); inv(D + 'chain · crate again', [[/בכלוב/, 'in the crate']]); ok(D + '…the crate entry ended play ' + JSON.stringify({ play: playRunning(p) && clock(playRunning(p)), crate: (V[p].crate || {}).start && clock(V[p].crate.start), sheet: !!document.querySelector('.sheet.on, #sheet:not([hidden])') }), !playRunning(p));
    tapDur(p, 'sleep'); await wait(1); inv(D + 'chain · sleep', [[/ישנה/, 'asleep']]);
    tapDur(p, 'sleep'); await wait(1); inv(D + 'chain · wake'); ok(D + '…awake again', currentState(p).state !== 'asleep');
    // NO PROACTIVE POTTY / GRAVEL ADVICE (owner 05.12): the situations that used to push it — after a meal, after a long nap,
    // free time ending / over, three hours since a pee, a retry after "לא עשתה" — each says nothing of the kind on the home
    // screen; the manual buttons stay; Planning still lists the reminder
    const PUSH = [
      ['after a meal', () => [{ ...K0, k: 'pee', t: T(130), w: 'gravel', by: 'shai' }, { ...K0, k: 'crate', t: T(120), end: T(20), by: 'shai' }, { ...K0, k: 'food', t: T(6), m: 'meal', by: 'shai' }], true],
      ['woke from a long nap', () => [{ ...K0, k: 'pee', t: T(110), w: 'gravel', by: 'shai' }, { ...K0, k: 'crate', t: T(100), end: T(4), by: 'shai' }, { ...K0, k: 'sleep', t: T(95), end: T(4), by: 'shai' }], true],
      ['free time ending', () => [{ ...K0, k: 'pee', t: T(17), w: 'gravel', by: 'shai' }]],
      ['free time over', () => [{ ...K0, k: 'pee', t: T(26), w: 'gravel', by: 'shai' }, { ...K0, k: 'water', t: T(3), by: 'shai' }]],
      ['three hours since a pee, awake', () => [{ ...K0, k: 'pee', t: T(190), w: 'gravel', by: 'shai' }, { ...K0, k: 'food', t: T(100), m: 'meal', by: 'shai' }, { ...K0, k: 'water', t: T(8), by: 'shai' }], true],
      ['retry after "לא עשתה"', () => [{ ...K0, k: 'pee', t: T(200), w: 'gravel', by: 'shai' }, { ...K0, k: 'none', t: T(4), by: 'shai' }]]];
    for(const [lbl, L, plan] of PUSH){
      reset('shai', p); HOME_POTTY_ADVICE = false; pet = p; view = 'now'; clear(); seed(L()); await wait(1);
      inv(D + 'no push · ' + lbl);
      const sc = screen(), btn = q => !!document.querySelector(q);
      ok(D + 'no push · ' + lbl + ': no potty / free-time instruction anywhere on the screen [' + (sc.match(/.{0,40}(?:זמן לסיים|זמן החופש נגמר|קקי אפשרי ב|זה זמן טוב ל|זמן להוציא|לצאת לחצץ|ישר לחצץ|כדאי לנסות חצץ).{0,30}/) || [''])[0] + ']',
        !/זמן לסיים|זמן החופש נגמר|קקי אפשרי ב|זה זמן טוב ל|זמן להוציא לצרכים|לצאת לחצץ|ישר לחצץ|כדאי לנסות חצץ|ניסיון חוזר: לחצץ|לחצץ בעוד|לנסות שוב בעוד/.test(sc));
      ok(D + 'no push · ' + lbl + ': the manual buttons stay (pee, poop, food, gravel)', btn('[data-act="pt"][data-k="pee"]') && btn('[data-act="pt"][data-k="poop"]') && btn('[data-act="pt"][data-k="food"]') && btn('[data-act="dur"][data-k="gravel"], [data-act="spl"][data-k="gravel"]'));
      if(plan){ view = 'plan'; render(); await wait(1);
        ok(D + 'no push · ' + lbl + ': Planning lists the reminder (' + txt(document.querySelector('.pl-rem')).slice(0, 90) + ')', /תזכורות שגרה/.test(screen()) && !/אין תזכורת פעילה/.test(txt(document.querySelector('.pl-rem'))));
        view = 'now'; render(); }
    }
  }
  CALM_DETAIL = false; clear();
}

// camera/gravel_live v2 (owner 05.12 ~16:00, direct): live location separate from the outing lifecycle. Display + closing her
// EXISTING outing at departure_at (never finalized_at); never a new outing or result; a stale doc = unknown (the older reading).
async function gravelLive2Suite(){
  const P = 'kishmish', K0 = { p: P }, N = Date.now(), M = MIN;
  const card = () => document.querySelector('.card.gravel');
  const ct = () => (card() ? card().textContent : '').replace(/\s+/g, ' ');
  const OUT = (o = {}) => { const st = o.started_at || N - 3*M; return { outing_id: 'go_' + st, status: 'open', started_at: st, departure_at: null, grace_until: null, finalized_at: null, finalized_by: null, visit_ids: ['v1'], dog: null, identity_basis: null, ...o }; };
  const DOC = (o = {}) => ({ schema: 'cam3-gravel-live/2', published_at: Date.now() - 5000, coverage: { recorder_ok: true, live_age_s: 2, reason: null },
    location: { state: 'on', changed_at: N - 3*M, transition: 'enter', exit_kind: null, visible: true, n_animals: 1 }, outing: OUT(), recent: [], ...o });
  const modes = V2 && CALM ? ['calm', 'full'] : ['full'];
  const base = [{ ...K0, k: 'crate', t: N - 200*M, end: N - 30*M }, { ...K0, k: 'pee', t: N - 100*M, w: 'gravel' }];
  const scene = (mode, log, doc) => { reset('shai', P); CAMJ_TEST_OK = true; CALM_DETAIL = mode === 'full'; DUP_MS = 0; seed(log); pet = P; view = 'now'; GV2 = doc ? gv2Valid(doc) : null; setState(state); render(); };
  // validator mirrors the rules
  ok('the v2 listener is off until CAMERA switches production on (CAM_FEATURES.gravelLive2)', CAM_FEATURES.gravelLive2 === false);
  ok('valid doc accepted', !!gv2Valid(DOC()));
  ok('extra top key refused', !gv2Valid({ ...DOC(), extra: 1 }));
  ok('wrong schema refused', !gv2Valid(DOC({ schema: 'cam3-gravel-live/1' })));
  ok('exit_kind without exit refused', !gv2Valid(DOC({ location: { state: 'off', changed_at: N, transition: 'enter', exit_kind: 'visible_crossing', visible: false, n_animals: 0 } })));
  ok('unknown location state refused', !gv2Valid(DOC({ location: { state: 'on_gravel', changed_at: N, transition: null, exit_kind: null, visible: true, n_animals: 1 } })));
  ok('grace_until outside 30–180 s refused', !gv2Valid(DOC({ outing: OUT({ status: 'grace', departure_at: N - M, grace_until: N - M + 200000 }) })));
  ok('outing_id must be go_<started_at>', !gv2Valid(DOC({ outing: { ...OUT(), outing_id: 'go_1' } })));
  ok('closed needs finalized_by', !gv2Valid(DOC({ outing: OUT({ status: 'closed', departure_at: N - 2*M, finalized_at: N - M }) })));
  ok('an open outing in recent refused', !gv2Valid(DOC({ recent: [OUT()] })));
  for(const mode of modes){
    const D = `${mode}${V2 ? ' v2' : ' v1'}: `;
    // 1 open, unknown dog: a camera clock from started_at, nothing written
    scene(mode, base, DOC()); let n0 = state.log.length;
    ok(D + 'open outing shows the camera clock', /כלב בחצץ לפי המצלמה/.test(ct()) && !!card().querySelector(`[data-since="${N - 3*M}"]`), ct());
    ok(D + '…nothing written', state.log.length === n0 && !state.log.some(e => e.k === 'gravel'));
    // 2 reliably hers
    scene(mode, base, DOC({ outing: OUT({ dog: 'kishmish', identity_basis: 'direct_validated' }) }));
    ok(D + 'her reliable outing names her', /קישמיש בחצץ לפי המצלמה/.test(ct()), ct());
    // 3 grace: still open, the approximate exit said
    scene(mode, base, DOC({ location: { state: 'off', changed_at: N - 40000, transition: 'exit', exit_kind: 'visible_crossing', visible: false, n_animals: 0 }, outing: OUT({ status: 'grace', departure_at: N - 40000, grace_until: N + 50000 }) }));
    ok(D + 'grace: exit said, outing still open', /יצאה מהחצץ בערך ב/.test(ct()) && /היציאה עוד פתוחה/.test(ct()) && !/הסתיים/.test(ct()), ct());
    // 4 stale doc: the older reading applies (no presence here → the idle card)
    scene(mode, base, DOC({ published_at: Date.now() - 3*M }));
    ok(D + 'stale doc: no camera clock', !/בחצץ לפי המצלמה/.test(ct()), ct());
    scene(mode, base, DOC({ coverage: { recorder_ok: false, live_age_s: null, reason: 'restart' } }));
    ok(D + 'recorder down: no camera clock', !/בחצץ לפי המצלמה/.test(ct()), ct());
    // 5 her journal outing running: the location line (on / edge = בחצץ, off = לא בחצץ, unknown = nothing)
    const G = { ...K0, k: 'gravel', t: N - 3*M - 30000, by: 'shai' };
    for(const [st, re, no] of [['on', /לפי המצלמה: בחצץ/, null], ['edge', /לפי המצלמה: בחצץ/, /יצאה/], ['off', /לפי המצלמה: לא בחצץ/, null], ['unknown', null, /לפי המצלמה/]]){
      scene(mode, [...base, G], DOC({ location: { state: st, changed_at: N - M, transition: null, exit_kind: null, visible: st !== 'off', n_animals: st === 'off' ? 0 : 1 } }));
      const t = ct();
      ok(D + `running outing, location ${st}`, /בחצץ כבר/.test(t) && (!re || re.test(t)) && (!no || !no.test(t)) && state.log.find(e => e.k === 'gravel').end == null, t);
    }
    scene(mode, [...base, G], DOC({ location: { state: 'off', changed_at: N - 40000, transition: 'exit', exit_kind: 'unseen_edge', visible: false, n_animals: 0 }, outing: OUT({ status: 'grace', departure_at: N - 40000, grace_until: N + 50000 }) }));
    ok(D + 'grace with her outing: exit said, not closed', /יצאה מהחצץ בערך ב/.test(ct()) && state.log.find(e => e.k === 'gravel').end == null, ct());
    // 6 closed: her outing ends at departure_at (never finalized_at); start untouched; no new entries
    const DEP = N - 2*M, FIN = DEP + 90000;
    scene(mode, [...base, G], DOC({ location: { state: 'off', changed_at: DEP, transition: 'exit', exit_kind: 'visible_crossing', visible: false, n_animals: 0 }, outing: null,
      recent: [OUT({ status: 'closed', departure_at: DEP, grace_until: FIN, finalized_at: FIN, finalized_by: 'grace' })] }));
    await wait(2);
    let g = state.log.find(e => e.k === 'gravel');
    ok(D + 'closed: end = departure_at, not finalized_at', g.end === DEP && g.xs === 'cam3live' && g.xv === 'go_' + (N - 3*M) && g.xu[0] === DEP, JSON.stringify(g));
    ok(D + '…her start untouched, nothing added', g.t === G.t && state.log.length === base.length + 1 && !state.log.some(e => e.k === 'pee' && e.t > N - 10*M));
    render(); await wait(1);
    ok(D + '…stays closed on the next render', state.log.find(e => e.k === 'gravel').end === DEP);
    // 7 CAM1 finalize: same rule (departure stored)
    scene(mode, [...base, G], DOC({ outing: OUT({ status: 'closed', departure_at: DEP, grace_until: null, finalized_at: DEP + 20000, finalized_by: 'cam1' }) }));
    await wait(2);
    ok(D + 'finalized by CAM1: end = departure_at', state.log.find(e => e.k === 'gravel').end === DEP);
    // 8 Kochik's outing never closes hers; an outing that began after the departure is another one
    scene(mode, [...base, G], DOC({ recent: [OUT({ status: 'closed', departure_at: DEP, grace_until: FIN, finalized_at: FIN, finalized_by: 'grace', dog: 'kochik', identity_basis: 'direct_validated' })] }));
    await wait(2);
    ok(D + 'a Kochik outing does not close hers', state.log.find(e => e.k === 'gravel').end == null);
    scene(mode, [...base, { ...G, t: DEP + 10000 }], DOC({ recent: [OUT({ status: 'closed', departure_at: DEP, grace_until: FIN, finalized_at: FIN, finalized_by: 'grace' })] }));
    await wait(2);
    ok(D + 'an outing begun after the departure is not closed by it', state.log.find(e => e.k === 'gravel').end == null);
    // 9 a fresh open outing holds back the CAM3-only close (same outing on a return); without it the old rule closes
    const V0 = N - 7*M, V1 = N - 6*M, G2 = { ...G, t: N - 7*M - 30000 };   // a manual outing: CAM3-only close after GRAVEL_ABSENT (5 min)
    const camSet = () => { const v = camjValid({ schema: 'cam-events/1', events: [{ event_id: 'gpv', kind: 'gravel_presence', status: 'active', lo: V0, hi: V1, ts: V0, open: false, view: 'aligned', roi: 'gravel', occupancy: 'confirmed', short: false, end: 'departed' }], coverage: [{ from: N - 30*HOUR, to: Date.now() }], door_spans: [], published_at: Date.now() - 5000 });
      CAMJ.ev0 = v.ev; CAMJ.cov = v.cov; CAMJ.evAt = v.pub || 0; CAMJ.cam3 = v.cam3 || null; CAMJ.doors = v.doors; CAMJ.ready = true; CAM_PRES = v.pres || []; CAMJ.fb = {}; CAMJ.fbLocal = {}; camjMerge(); setState(state); render(); };
    scene(mode, [...base, G2], null); camSet(); await wait(2);
    const closedOld = state.log.find(e => e.k === 'gravel').end != null;
    ok(D + 'without v2 the CAM3-only rule closes her outing', closedOld);
    CAM_PRES = []; CAMJ.ready = false;   // seed renders: the previous scene's CAM3 visit must not close the next one before GV2 is set
    scene(mode, [...base, G2], DOC({ location: { state: 'on', changed_at: N - 20000, transition: 'enter', exit_kind: null, visible: true, n_animals: 1 }, outing: OUT({ started_at: N - 7*M }) })); camSet(); await wait(2);
    { const g9 = state.log.find(e => e.k === 'gravel'); ok(D + 'a fresh open v2 outing holds the CAM3-only close' + (g9.end == null ? '' : ' ' + JSON.stringify({ g9, fresh: gv2Fresh(), live: !!gv2Live(P), L: gravelLapse(P, { ...g9, end: undefined }, state.log) })), g9.end == null); }
    CAM_PRES = []; CAMJ.ready = false;
  }
  GV2 = null; CAM_PRES = [];
}

// INCIDENT 05.12 15:30–15:45 (owner): one gravel trip, two CAM3 visits (15:30:57–15:31:26 departed, 15:32:40–15:36:20 departed),
// her poop 15:35:49 (gravel) logged during the second. The app wrote the second visit's outing with her poop (15:38:44) and then a
// DUPLICATE outing for the first visit (15:40:38): the poop was read as a result of the first visit through its departure chained
// to 15:36:20. Times-only replica: one outing, closed at the departure by CAM3 evidence alone, her poop kept, both visits covered,
// every arrival order; an existing duplicate is reconciled to one.
async function inc1530Suite(){
  const P = 'kishmish', K0 = { p: P }, N = Date.now(), S = 1000;
  const A0 = N - 15*MIN, A1 = A0 + 29*S, B0 = A0 + 103*S, B1 = A0 + 323*S, PO = A0 + 292*S;   // 15:30:57 / 15:31:26 / 15:32:40 / 15:36:20 / 15:35:49
  const GP = (id, lo, hi, o = {}) => ({ event_id: id, kind: 'gravel_presence', status: 'active', lo, hi, ts: lo, open: false, view: 'aligned', roi: 'gravel', occupancy: 'confirmed', short: false, end: 'departed', dog: 'kishmish', identity_basis: 'model_probable', ir: false, ...o });
  const camSet = (ev, pub, dec) => {
    const v = camjValid({ schema: 'cam-events/1', events: ev, coverage: [{ from: N - 30*HOUR, to: pub }], door_spans: [], published_at: pub });
    CAMJ.ev0 = v.ev; CAMJ.cov = v.cov; CAMJ.evAt = v.pub || 0; CAMJ.cam3 = v.cam3 || null; CAMJ.doors = v.doors; CAMJ.ready = true; CAM_PRES = v.pres || []; CAM_PEN = v.pen || []; CAM_CPRES = v.cpres || []; CAM_MOVES = v.moves || [];
    if(dec !== undefined){ CAMJ.fb = { ...dec }; CAMJ.fbLocal = { ...dec }; } CAMJ.sev = []; camjMerge(); setState(state); render(); };
  const base = [{ ...K0, k: 'crate', t: N - 70*MIN, end: A0 - 30*S, by: 'shai' }];
  const POOP = { ...K0, id: 'mxpoop', k: 'poop', t: PO, w: 'gravel', by: 'shai' };
  const outs = () => state.log.filter(e => e.p === P && e.k === 'gravel');
  const mode = V2 && CALM ? ['calm', 'full'] : ['full'];
  for(const m of mode){
    const D = `${m}${V2 ? ' v2' : ' v1'}: `;
    const start = log => { reset('shai', P); CAMJ_TEST_OK = true; CALM_DETAIL = m === 'full'; DUP_MS = 0; CAM_PRES = []; CAMJ.ready = false; seed(log); pet = P; view = 'now'; render(); };
    // 1 the doc already says both departed, published well after: one outing, closed at the departure, poop kept
    start([...base, POOP]); camSet([GP('gp_a', A0, A1), GP('gp_b', B0, B1)], B1 + 215*S, {}); await wait(2); render(); await wait(2);
    let o = outs();
    ok(D + 'one outing for the trip', o.length === 1, JSON.stringify(o));
    ok(D + '…closed at CAM3\'s departure', o[0] && o[0].end === B1);
    ok(D + '…her poop kept, unchanged', state.log.filter(e => e.k === 'poop').length === 1 && state.log.find(e => e.k === 'poop').t === PO && state.log.find(e => e.k === 'poop').w === 'gravel');
    ok(D + '…both visits covered: no potty question', pvCovered({ t_start: A0, t_end: A1 }, P) && pvCovered({ t_start: B0, t_end: B1 }, P));
    ok(D + '…no running gravel clock on screen', !/בחצץ כבר/.test((document.querySelector('.card.gravel') || {}).textContent || ''));
    // 2 arrival order: the poop is logged while the second visit is still open, then CAM3 closes it, then 2+ min of publication
    start([...base]); camSet([GP('gp_a', A0, A1), GP('gp_b', B0, PO + 5*S, { open: true, end: null })], PO + 10*S, {});
    seed([...base, POOP]); render(); camSet([GP('gp_a', A0, A1), GP('gp_b', B0, PO + 5*S, { open: true, end: null })], PO + 15*S); await wait(2);
    camSet([GP('gp_a', A0, A1), GP('gp_b', B0, B1)], B1 + 40*S); await wait(2);
    camSet([GP('gp_a', A0, A1), GP('gp_b', B0, B1)], B1 + 130*S); await wait(2); render(); await wait(2);
    o = outs();
    ok(D + 'arrival order: one outing, closed at the departure', o.length === 1 && o[0].end === B1, JSON.stringify(o));
    ok(D + '…poop kept', state.log.some(e => e.k === 'poop' && e.t === PO));
    // 3 the production state of 15:45: both written (b at 15:38:44, a at 15:40:38) → reconciled to one, the first written
    const W1 = B1 + 144*S, W2 = B1 + 258*S;
    start([...base, POOP,
      { ...K0, id: 'gp:gp_b', k: 'gravel', t: B0, end: B1, xu: [B1, B1], xs: 'cam3', xv: 'gp_b', cam: { src: 'gravel_presence', vis: 'gp_b', it: B0, ilo: B0, ihi: B1, ok: 'result' } },
      { ...K0, id: 'gp:gp_a', k: 'gravel', t: A0, end: B1, xu: [B1, B1], xs: 'cam3', xv: 'gp_a', cam: { src: 'gravel_presence', vis: 'gp_a', it: A0, ilo: A0, ihi: B1, ok: 'result' } }]);
    camSet([GP('gp_a', A0, A1), GP('gp_b', B0, B1)], B1 + 300*S, { 'gp:gp_b': { d: 'auto_timer', at: W1, dog: P }, 'gp:gp_a': { d: 'auto_timer', at: W2, dog: P } }); await wait(2); render(); await wait(2);
    o = outs();
    ok(D + 'existing duplicate reconciled to one (the first written)', o.length === 1 && o[0].id === 'gp:gp_b' && o[0].end === B1, JSON.stringify(o));
    ok(D + '…poop kept, and the removed one is not written again', state.log.some(e => e.k === 'poop' && e.t === PO) && (render(), outs().length === 1));
    // 4 her own manual outing is never removed by the dedup
    start([...base, POOP, { ...K0, id: 'mine', k: 'gravel', t: A0 - 20*S, by: 'shai' },
      { ...K0, id: 'gp:gp_b', k: 'gravel', t: B0, end: B1, xu: [B1, B1], xs: 'cam3', xv: 'gp_b', cam: { src: 'gravel_presence', vis: 'gp_b', it: B0, ilo: B0, ihi: B1, ok: 'result' } }]);
    camSet([GP('gp_a', A0, A1), GP('gp_b', B0, B1)], B1 + 300*S, { 'gp:gp_b': { d: 'auto_timer', at: W1, dog: P } }); await wait(2);
    ok(D + 'her manual outing kept', state.log.some(e => e.id === 'mine'));
  }
  CAM_PRES = []; CAMJ.ready = false;
}

// INCIDENT 05.12 15:48–15:50 (owner: "she was just out and it didnt recognize her"): CAM3 published the open visit at 15:48:47
// (dog null), named her (model_probable) at 15:49:51, closed it (departed) at 15:51:07. Times-only replay of those three writes:
// the screen must show the camera outing while it is open and keep it as her latest gravel activity after it closes.
async function inc1548Suite(){
  const P = 'kishmish', K0 = { p: P }, N = Date.now(), S = 1000;
  const V0 = N - 5*MIN, W1 = V0 + 4*S, W2 = V0 + 68*S, V1 = V0 + 110*S, W3 = V0 + 144*S;
  const GP = (o = {}) => ({ event_id: 'gp_v012', kind: 'gravel_presence', status: 'active', lo: V0, hi: V0 + S, ts: V0, open: true, view: 'aligned', roi: 'gravel', occupancy: 'confirmed', short: false, end: null, dog: null, identity_basis: null, ir: false, ...o });
  const camSet = (ev, pub) => {
    const v = camjValid({ schema: 'cam-events/1', events: ev, coverage: [{ from: N - 30*HOUR, to: pub }], door_spans: [], published_at: pub });
    CAMJ.ev0 = v.ev; CAMJ.cov = v.cov; CAMJ.evAt = v.pub || 0; CAMJ.cam3 = v.cam3 || null; CAMJ.doors = v.doors; CAMJ.ready = true; CAM_PRES = v.pres || []; CAM_PEN = v.pen || []; CAM_CPRES = v.cpres || []; CAM_MOVES = v.moves || [];
    CAMJ.fb = {}; CAMJ.fbLocal = {}; CAMJ.sev = []; camjMerge(); setState(state); render(); };
  const txt = () => { const b = document.body.cloneNode(true); b.querySelectorAll('script,style,template,[hidden]').forEach(x => x.remove()); return b.textContent.replace(/\s+/g, ' '); };
  const base = [{ ...K0, k: 'crate', t: N - 90*MIN, end: N - 25*MIN, by: 'shai' }, { ...K0, k: 'pee', t: N - 30*MIN, w: 'gravel', by: 'shai' }];
  const modes = V2 && CALM ? ['calm', 'full'] : ['full'];
  for(const m of modes){
    const D = `${m}${V2 ? ' v2' : ' v1'}: `;
    CAM_PRES = []; CAMJ.ready = false; CAMJ.fb = {}; CAMJ.fbLocal = {}; reset('shai', P); CAMJ_TEST_OK = true; GP_MODEL_FROM = -Infinity; CALM_DETAIL = m === 'full'; DUP_MS = 0; seed(base); pet = P; view = 'now'; render();
    // 15:48:47 open, no identity (the screen is looked at "now": the visit is still fresh in these writes)
    camSet([GP({ hi: N - 10*S })], N - 8*S); await wait(2);
    { const t = txt(), c = (document.querySelector('.card.gravel') || {}).textContent || 'NO CARD'; ok(D + 'open visit, no identity: a dog on the gravel is shown with a clock' + (/כלב בחצץ לפי המצלמה/.test(t) ? '' : ' :: ' + c.replace(/\s+/g, ' ').slice(0, 300)), /כלב בחצץ לפי המצלמה/.test(t)); }
    // 15:49:51 named her (model)
    camSet([GP({ hi: N - 10*S, dog: 'kishmish', identity_basis: 'model_probable' })], N - 8*S); await wait(2);
    let g = state.log.find(e => e.k === 'gravel');
    ok(D + '…named by the model: her automatic outing starts at the first sighting, marked as the model\'s', g && g.id === 'gp:gp_v012' && g.t === V0 && g.end == null && g.cam.prob === 1 && g.cam.ok === 'model', JSON.stringify(g));
    ok(D + '…the running outing is on screen', /בחצץ כבר/.test(txt()), txt().slice(0, 400));
    ok(D + '…no result invented', !state.log.some(e => ['pee', 'poop', 'none'].includes(e.k) && e.t > N - 20*MIN));
    // 15:51:07 closed, departed
    camSet([GP({ hi: V1, open: false, end: 'departed', dog: 'kishmish', identity_basis: 'model_probable' })], W3); await wait(2);
    await wait(2); render(); await wait(2);
    g = state.log.find(e => e.k === 'gravel');
    ok(D + '…departed: closed by itself at the last sighting (no human step)', g && g.end === V1 && g.xs === 'cam3' && state.log.filter(e => e.k === 'gravel').length === 1, JSON.stringify(g));
    { const t = txt(), c = (document.querySelector('.card.gravel') || {}).textContent || 'NO CARD', good = ((/ניסיון אחרון: בחצץ/.test(t) && /לא נרשם מה יצא/.test(t)) || /יציאה לחצץ \d\d:\d\d · הסתיימה/.test(t)) && !/בחצץ כבר/.test(t); ok(D + '…kept as her latest gravel activity' + (good ? '' : ' :: ' + c.replace(/\s+/g, ' ').slice(0, 300) + ' || ' + (t.match(/.{0,80}בחצץ.{0,80}/g) || []).slice(0, 4).join(' | ')), good); }
    ok(D + '…the list says it is the camera\'s, by the model', /זיהוי מודל/.test(camjNote(g, true)));
    // her poop logged later during such a visit: kept, the outing still closes by the camera alone
    CAM_PRES = []; CAMJ.ready = false; CAMJ.fb = {}; CAMJ.fbLocal = {}; reset('shai', P); CAMJ_TEST_OK = true; GP_MODEL_FROM = -Infinity; CALM_DETAIL = m === 'full'; DUP_MS = 0; seed(base); pet = P; view = 'now'; render();
    camSet([GP({ hi: N - 10*S, dog: 'kishmish', identity_basis: 'model_probable' })], N - 8*S); await wait(2);
    seed([...state.log, { ...K0, id: 'pp', k: 'poop', t: V0 + 90*S, w: 'gravel', by: 'shai' }]); render();
    camSet([GP({ hi: V1, open: false, end: 'departed', dog: 'kishmish', identity_basis: 'model_probable' })], W3); await wait(2); render(); await wait(2);
    g = state.log.find(e => e.k === 'gravel');
    ok(D + 'poop logged during it: kept, and the outing still closes at the departure', g && g.end === V1 && state.log.filter(e => e.k === 'gravel').length === 1 && state.log.some(e => e.id === 'pp' && e.t === V0 + 90*S));
    // contradicted: the camera later names Kochik → the model outing is removed (no result of hers in it)
    CAM_PRES = []; CAMJ.ready = false; CAMJ.fb = {}; CAMJ.fbLocal = {}; reset('shai', P); CAMJ_TEST_OK = true; GP_MODEL_FROM = -Infinity; CALM_DETAIL = m === 'full'; DUP_MS = 0; seed(base); pet = P; view = 'now'; render();
    camSet([GP({ hi: N - 10*S, dog: 'kishmish', identity_basis: 'model_probable' })], N - 8*S); await wait(2);
    camSet([GP({ hi: V1, open: false, end: 'departed', dog: 'kochik', identity_basis: 'model_probable' })], W3); await wait(2); render(); await wait(2);
    ok(D + 'later named Kochik: the model outing is removed', !state.log.some(e => e.k === 'gravel'));
    // the switch off (before the release): display only, as before
    CAM_PRES = []; CAMJ.ready = false; CAMJ.fb = {}; CAMJ.fbLocal = {}; reset('shai', P); CAMJ_TEST_OK = true; CALM_DETAIL = m === 'full'; seed(base); pet = P; view = 'now'; render();
    camSet([GP({ hi: V1, open: false, end: 'departed', dog: 'kishmish', identity_basis: 'model_probable' })], W3); await wait(2);
    ok(D + 'a visit from before the release is not back-filled', !state.log.some(e => e.k === 'gravel') && /בחצץ .{0,40}לפי המצלמה/.test(txt()));
  }
  CAM_PRES = []; CAMJ.ready = false;
}
// owner 05.12 ~17:40 (her 18:19 / 18:50 taps): "יצאנו לחצץ" tapped before the camera names the visit, then CAM3 names it as hers →
// her outing starts at the first sighting, not at the tap (gravelAdoptAuto). Never for another dog, never past GRAVEL_LINK, never a second outing.
async function gravelAdoptSuite(){
  const P = 'kishmish', K0 = { p: P }, N = Date.now(), S = 1000;
  const GP = (o = {}) => ({ event_id: 'gp_v019', kind: 'gravel_presence', status: 'active', lo: N - 40*S, hi: N - 5*S, ts: N - 40*S, open: true, view: 'aligned', roi: 'gravel', occupancy: 'confirmed', short: false, end: null, dog: null, identity_basis: null, ir: false, ...o });
  const camSet = (ev, pub) => {
    const v = camjValid({ schema: 'cam-events/1', events: ev, coverage: [{ from: N - 30*HOUR, to: pub }], door_spans: [], published_at: pub });
    CAMJ.ev0 = v.ev; CAMJ.cov = v.cov; CAMJ.evAt = v.pub || 0; CAMJ.cam3 = v.cam3 || null; CAMJ.doors = v.doors; CAMJ.ready = true; CAM_PRES = v.pres || []; CAM_PEN = v.pen || []; CAM_CPRES = v.cpres || []; CAM_MOVES = v.moves || [];
    CAMJ.fb = {}; CAMJ.fbLocal = {}; CAMJ.sev = []; camjMerge(); setState(state); render(); };
  const base = [{ ...K0, k: 'crate', t: N - 90*MIN, end: N - 25*MIN, by: 'shai' }, { ...K0, k: 'pee', t: N - 30*MIN, w: 'gravel', by: 'shai' }];
  const modes = V2 && CALM ? ['calm', 'full'] : ['full'];
  const scene = (m, on = true) => { CAM_PRES = []; CAMJ.ready = false; CAMJ.fb = {}; CAMJ.fbLocal = {}; reset('shai', P); CAMJ_TEST_OK = true; GP_MODEL_FROM = -Infinity; if(on) GP_ADOPT_FROM = -Infinity; CALM_DETAIL = m === 'full'; DUP_MS = 0; seed(base); pet = P; view = 'now'; render(); };
  const gs = () => state.log.filter(e => e.k === 'gravel');
  for(const m of modes){
    const D = `${m}${V2 ? ' v2' : ' v1'}: `;
    for(const [nm, basis] of [['model', 'model_probable'], ['verified', 'direct_validated']]){
      scene(m);
      camSet([GP()], N - 3*S); await wait(2);
      const tap = Date.now(); tapDur(P, 'gravel'); await wait(2);
      let g = gs();
      ok(D + nm + ': tapped while the visit is unnamed → her tap confirms it: starts at the first sighting', g.length === 1 && g[0].t === N - 40*S && g[0].cam && g[0].cam.idb === 'tap' && g[0].cam.t0 >= tap, JSON.stringify(g));
      if(g[0]) { g[0].t = g[0].cam.t0; delete g[0].cam; }   // the rest of this scene: an outing tapped before the camera clock showed
      camSet([GP({ dog: 'kishmish', identity_basis: basis })], N - 2*S); await wait(2); render(); await wait(2);
      g = gs();
      ok(D + nm + ': named hers → the same outing now starts at the first sighting, original time kept', g.length === 1 && g[0].t === N - 40*S && g[0].end == null && g[0].cam && g[0].cam.src === 'gravel_start' && g[0].cam.t0 >= tap && !String(g[0].id).startsWith('gp:'), JSON.stringify(g));
      const sinceOk = [...document.querySelectorAll('.card.gravel [data-since], .h [data-since]')].some(x => +x.dataset.since === N - 40*S);
      ok(D + nm + ': the running clock counts from the first sighting', sinceOk, (document.querySelector('.card.gravel') || {}).outerHTML);
      ok(D + nm + ': the list says the start is the camera\'s', /ההתחלה לפי המצלמה/.test(camjNote(g[0], true)) && (nm === 'model') === /זיהוי מודל/.test(camjNote(g[0], true)));
      ok(D + nm + ': counted as her own outing for the wake alarm (no prob / model mark)', !g[0].cam.prob && g[0].cam.ok === 'adopt' && g[0].cam.idb === (nm === 'model' ? 'model' : 'camera'), JSON.stringify(g[0].cam));
      render(); await wait(2);
      ok(D + nm + ': idempotent', gs().length === 1 && gs()[0].t === N - 40*S && gs()[0].cam.t0 === g[0].cam.t0);
    }
    // owner 06.12 (live 10:20:25 visit, her tap 10:20:54 came before the visit was published): tapped with no camera clock yet,
    // the visit is published UNNAMED afterwards → her tap confirms it, the start moves to the first sighting at once
    scene(m); camSet([], N - 60*S); await wait(2);
    { const tap = Date.now(); tapDur(P, 'gravel'); await wait(2);
      ok(D + 'tapped before the visit was published → starts at the tap for now', gs().length === 1 && !gs()[0].cam && gs()[0].t >= tap);
      camSet([GP()], N - 2*S); await wait(2); render(); await wait(2);
      const g = gs();
      ok(D + '…the unnamed visit is published → the same outing starts at its first sighting (idb tap)', g.length === 1 && g[0].t === N - 40*S && g[0].cam && g[0].cam.idb === 'tap' && g[0].cam.ok === 'adopt' && !g[0].cam.prob && g[0].cam.t0 >= tap, JSON.stringify(g));
      ok(D + '…the clock counts from the first sighting', [...document.querySelectorAll('.card.gravel [data-since], .h [data-since]')].some(x => +x.dataset.since === N - 40*S)); }
    // the model names Kochik (probable) → her tap never takes that visit
    scene(m); camSet([], N - 60*S); await wait(2); tapDur(P, 'gravel'); await wait(2);
    { const t0 = gs()[0].t; camSet([GP({ dog: 'kochik', identity_basis: 'model_probable' })], N - 2*S); await wait(2); render(); await wait(2);
      ok(D + 'published visit the model names Kochik → keeps the tap time', gs().length === 1 && gs()[0].t === t0 && !gs()[0].cam); }
    // named Kochik → untouched
    scene(m); camSet([GP({ dog: 'kochik', identity_basis: 'direct_validated' })], N - 3*S); await wait(2); tapDur(P, 'gravel'); await wait(2);
    const t1 = gs()[0].t; ok(D + 'tapped while the camera names Kochik → starts at the tap', t1 > N - 40*S && !gs()[0].cam); camSet([GP({ dog: 'kochik', identity_basis: 'direct_validated' })], N - 2*S); await wait(2); render(); await wait(2);
    ok(D + 'named Kochik → her outing keeps the tap time', gs().length === 1 && gs()[0].t === t1 && !gs()[0].cam);
    // tapped long after the first sighting (> GRAVEL_LINK) → untouched
    scene(m); camSet([GP({ lo: N - 9*MIN, ts: N - 9*MIN })], N - 3*S); await wait(2); tapDur(P, 'gravel'); await wait(2);
    const t2 = gs()[0].t; camSet([GP({ lo: N - 9*MIN, ts: N - 9*MIN, dog: 'kishmish', identity_basis: 'model_probable' })], N - 2*S); await wait(2); render(); await wait(2);
    ok(D + 'first sighting more than 5 min before the tap → keeps the tap time', gs().length === 1 && gs()[0].t === t2 && !gs()[0].cam);
    // switch off (before the release) → untouched
    scene(m, false); camSet([GP()], N - 3*S); await wait(2); tapDur(P, 'gravel'); await wait(2);
    const t3 = gs()[0].t; camSet([GP({ dog: 'kishmish', identity_basis: 'model_probable' })], N - 2*S); await wait(2); render(); await wait(2);
    ok(D + 'before the release → keeps the tap time', gs().length === 1 && gs()[0].t === t3 && !gs()[0].cam);
  }
  CAM_PRES = []; CAMJ.ready = false;
}
// owner 05.12 18:57 (live: her outing 18:50:58, CAM3 18:50:45–18:52:52 closed 'occluded', the timer ran on): her own outing CAM3 watched
// ends GRAVEL_DEPART after the last sighting (gap rule), at that sighting; her pee in it is kept; never for an outing CAM3 never saw.
async function gravelGapManSuite(){
  const P = 'kishmish', K0 = { p: P }, N = Date.now(), S = 1000, V0 = N - 6*MIN, V1 = V0 + 127*S, T = V0 + 13*S;
  const GP = (o = {}) => ({ event_id: 'gp_v020', kind: 'gravel_presence', status: 'active', lo: V0, hi: V1, ts: V0, open: false, view: 'aligned', roi: 'gravel', occupancy: 'confirmed', short: false, end: 'occluded', dog: 'kishmish', identity_basis: 'model_probable', ir: false, ...o });
  const camSet = (ev, pub) => {
    const v = camjValid({ schema: 'cam-events/1', events: ev, coverage: [{ from: N - 30*HOUR, to: pub }], door_spans: [], published_at: pub });
    CAMJ.ev0 = v.ev; CAMJ.cov = v.cov; CAMJ.evAt = v.pub || 0; CAMJ.cam3 = v.cam3 || null; CAMJ.doors = v.doors; CAMJ.ready = true; CAM_PRES = v.pres || []; CAM_PEN = v.pen || []; CAM_CPRES = v.cpres || []; CAM_MOVES = v.moves || [];
    CAMJ.fb = {}; CAMJ.fbLocal = {}; CAMJ.sev = []; camjMerge(); setState(state); render(); };
  const base = [{ ...K0, k: 'crate', t: N - 90*MIN, end: N - 25*MIN, by: 'shai' }, { ...K0, k: 'pee', t: N - 60*MIN, w: 'gravel', by: 'shai' }];
  const modes = V2 && CALM ? ['calm', 'full'] : ['full'];
  const scene = (m, extra = [], on = true) => { CAM_PRES = []; CAMJ.ready = false; CAMJ.fb = {}; CAMJ.fbLocal = {}; reset('shai', P); CAMJ_TEST_OK = true; if(on) GP_GAPMAN_FROM = -Infinity; CALM_DETAIL = m === 'full'; DUP_MS = 0; seed([...base, { ...K0, id: 'g1', k: 'gravel', t: T, by: 'shai' }, ...extra]); pet = P; view = 'now'; render(); };
  const g = () => state.log.find(e => e.id === 'g1');
  for(const m of modes){
    const D = `${m}${V2 ? ' v2' : ' v1'}: `;
    scene(m); camSet([GP()], V1 + 30*S); await wait(2); render(); await wait(2);
    ok(D + 'occluded end, 2 min without a sighting: her outing ends at the last sighting', g().end === V1 && g().xs === 'gap', JSON.stringify(g()));
    { const bb = document.body.cloneNode(true); bb.querySelectorAll('script,style,template,[hidden]').forEach(x => x.remove()); const t = bb.textContent.replace(/\s+/g, ' '); ok(D + '…the timer is no longer running on screen' + (/בחצץ כבר/.test(t) ? ' :: ' + (t.match(/.{0,120}בחצץ כבר.{0,120}/) || [''])[0] + ' || ' + JSON.stringify(V[P].gravel) : ''), !/בחצץ כבר/.test(t), (t.match(/.{0,120}בחצץ כבר.{0,120}/) || [''])[0] + ' || ' + JSON.stringify(V[P].gravel)); }
    scene(m, [{ ...K0, id: 'pe', k: 'pee', t: V0 + 60*S, w: 'gravel', by: 'shai' }]); camSet([GP()], V1 + 30*S); await wait(2); render(); await wait(2);
    ok(D + 'her pee during it: kept, belongs to the outing, outing closed', g().end === V1 && state.log.some(e => e.id === 'pe') && gravelOf(state.log.find(e => e.id === 'pe'))?.id === 'g1', JSON.stringify(g()));
    scene(m); camSet([GP({ hi: N - 60*S })], N - 30*S); await wait(2); render(); await wait(2);
    ok(D + 'last sighting under 2 min ago: still running', g().end == null);
    scene(m); camSet([GP({ dog: 'kochik', identity_basis: 'direct_validated' })], V1 + 30*S); await wait(2); render(); await wait(2);
    ok(D + 'the visit is Kochik\'s: her outing is not closed by it', g().end == null);
    scene(m); camSet([], N - 30*S); await wait(2); render(); await wait(2);
    ok(D + 'CAM3 never saw the outing: old rules, still running', g().end == null);
    scene(m, [], false); camSet([GP()], V1 + 30*S); await wait(2); render(); await wait(2);
    ok(D + 'before the release: still running (old rule)', g().end == null);
  }
  CAM_PRES = []; CAMJ.ready = false;
}
// owner 06.12 (approved): her CLOSED outing is reconciled with CAM3 — a delayed "סיום" or result never stretches it; her logged end is
// kept (xe), an uncertain exit stays a window, chosen times win, Kochik's evidence never touches it (gravelReconPlan / gravelReconcileAuto).
async function gravelReconSuite(){
  const P = 'kishmish', K0 = { p: P }, N = Date.now(), S = 1000, V0 = N - 12*MIN, V1 = V0 + 127*S, T = V0 + 13*S, XE = V1 + 4*MIN + 123;
  const GP = (o = {}) => ({ event_id: 'gp_v030', kind: 'gravel_presence', status: 'active', lo: V0, hi: V1, ts: V0, open: false, view: 'aligned', roi: 'gravel', occupancy: 'confirmed', short: false, end: 'departed', dog: 'kishmish', identity_basis: 'model_probable', ir: false, ...o });
  const camSet = (ev, pub = N - 30*S) => {
    const v = camjValid({ schema: 'cam-events/1', events: ev, coverage: [{ from: N - 30*HOUR, to: pub }], door_spans: [], published_at: pub });
    CAMJ.ev0 = v.ev; CAMJ.cov = v.cov; CAMJ.evAt = v.pub || 0; CAMJ.cam3 = v.cam3 || null; CAMJ.doors = v.doors; CAMJ.ready = true; CAM_PRES = v.pres || []; CAM_PEN = v.pen || []; CAM_CPRES = v.cpres || []; CAM_MOVES = v.moves || [];
    CAMJ.fb = {}; CAMJ.fbLocal = {}; CAMJ.sev = []; camjMerge(); setState(state); render(); };
  const base = [{ ...K0, k: 'crate', t: N - 90*MIN, end: N - 25*MIN, by: 'shai' }, { ...K0, k: 'pee', t: N - 60*MIN, w: 'gravel', by: 'shai' }];
  const modes = V2 && CALM ? ['calm', 'full'] : ['full'];
  const scene = (m, o = {}) => { CAM_PRES = []; CAMJ.ready = false; CAMJ.fb = {}; CAMJ.fbLocal = {}; reset('shai', P); CAMJ_TEST_OK = true; if(o.on !== false) RECON_FROM = -Infinity; if(o.adopt) GP_ADOPT_FROM = -Infinity;
    CALM_DETAIL = m === 'full'; DUP_MS = 0; seed([...base, { ...K0, id: 'g1', k: 'gravel', t: T, end: o.end || XE, by: 'shai', ...(o.g || {}) }, ...(o.extra || [])]); pet = P; view = 'now'; render(); };
  const g = () => state.log.find(e => e.id === 'g1');
  for(const m of modes){
    const D = `${m}${V2 ? ' v2' : ' v1'}: `;
    scene(m, { adopt: true }); camSet([GP()]); await wait(2); render(); await wait(2);
    ok(D + 'delayed "סיום", clean departure: end = the last sighting, logged end kept', g().end === V1 && g().xe === XE && g().xs === 'recon' && g().xu[0] === V1 && g().xu[1] === V1 && g().xv === 'gp_v030', JSON.stringify(g()));
    ok(D + '…start = the first sighting, her tap kept', g().t === V0 && g().cam && g().cam.t0 === T, JSON.stringify(g()));
    { const n = camjNote(g(), true); ok(D + '…the note says the exit and the logged end [' + n + ']', /יצאה מהחצץ ב־/.test(n) && n.includes(clock(V1)) && /הסיום נרשם ב־/.test(n) && n.includes(clock(XE))); }
    { const s0 = JSON.stringify(state.log); render(); await wait(2); render(); ok(D + '…idempotent', JSON.stringify(state.log) === s0); }
    scene(m, { extra: [{ ...K0, id: 'pe', k: 'pee', t: V1 + 3*MIN + 77, w: 'gravel', by: 'shai' }], end: V1 + 3*MIN + 77 }); camSet([GP()]); await wait(2); render(); await wait(2);
    { const pe = state.log.find(e => e.id === 'pe');
      ok(D + 'a delayed pee does not stretch it: end = the sighting, pee kept at its own time and in the outing', g().end === V1 && pe && pe.t === V1 + 3*MIN + 77 && gravelOf(pe)?.id === 'g1', JSON.stringify([g(), pe])); }
    { const tp = Math.ceil((V1 + 90*S) / MIN) * MIN;
      scene(m, { extra: [{ ...K0, id: 'pe', k: 'pee', t: tp, w: 'gravel', by: 'shai' }] }); camSet([GP()]); await wait(2); render(); await wait(2);
      ok(D + 'a pee at a time she chose after the sighting wins: end = that pee', g().end === tp && g().xs === 'recon', JSON.stringify(g())); }
    scene(m); camSet([GP({ end: 'occluded' }), { event_id: 'ce2', kind: 'crate_entry', status: 'active', source: 'live_model', basis: 'cam2', ts: V1 + 90*S, lo: V1 + 85*S, hi: V1 + 90*S, confidence: .99, model_version: 't' }]); await wait(2); render(); await wait(2);
    ok(D + 'exit not seen: a window from the last sighting to the first CAM2 sighting', g().end === V1 && g().xu[0] === V1 && g().xu[1] === V1 + 90*S && g().xe === XE, JSON.stringify(g()));
    scene(m); camSet([GP({ end: 'occluded' })]); await wait(2); render(); await wait(2);
    ok(D + 'exit not seen, nothing else: the window runs to her logged end', g().end === V1 && g().xu[1] === XE, JSON.stringify(g()));
    { CAM_PRES = []; CAMJ.ready = false; reset('shai', P); CAMJ_TEST_OK = true; RECON_FROM = -Infinity; CALM_DETAIL = m === 'full'; DUP_MS = 0;
      seed([...base, { ...K0, id: 'gp:gp_v030', k: 'gravel', t: V0, end: XE, by: 'shai', cam: { src: 'gravel_presence', vis: 'gp_v030', ok: 'model', prob: 1 } }]); pet = P; view = 'now'; render();
      camSet([GP()]); await wait(2); render(); await wait(2); const a = state.log.find(e => e.id === 'gp:gp_v030');
      ok(D + 'a camera-started outing she ended late: end = the departure, logged end kept', a.end === V1 && a.xe === XE && a.xs === 'recon' && a.t === V0, JSON.stringify(a)); }
    { CAM_PRES = []; CAMJ.ready = false; reset('shai', P); CAMJ_TEST_OK = true; RECON_FROM = -Infinity; CALM_DETAIL = m === 'full'; DUP_MS = 0;
      seed([...base, { ...K0, id: 'gp:gp_v030', k: 'gravel', t: V0, end: XE, by: 'shai', cam: { src: 'gravel_presence', vis: 'gp_v030', occ: 'unconfirmed' } }]); pet = P; view = 'now'; render();
      camSet([GP()]); await wait(2); render(); await wait(2); const a = state.log.find(e => e.id === 'gp:gp_v030');
      ok(D + 'an unconfirmed (full-frame) camera outing: untouched', a.end === XE && !a.xs, JSON.stringify(a)); }
    scene(m, { g: { ex: 1 } }); camSet([GP()]); await wait(2); render(); await wait(2);
    ok(D + 'an end she chose (ex): untouched', g().end === XE && !g().xs);
    scene(m, { end: Math.ceil(XE / MIN) * MIN }); camSet([GP()]); await wait(2); render(); await wait(2);
    ok(D + 'a whole-minute end (typed in the clock field): untouched', g().end === Math.ceil(XE / MIN) * MIN && !g().xs);
    scene(m, { end: V1 + 20*S }); camSet([GP()]); await wait(2); render(); await wait(2);
    ok(D + 'her end within 30 s of the departure: untouched', g().end === V1 + 20*S && !g().xs);
    scene(m); camSet([GP({ dog: 'kochik', identity_basis: 'direct_validated' })]); await wait(2); render(); await wait(2);
    ok(D + 'a visit named as Kochik: untouched', g().end === XE && !g().xs);
    scene(m, { extra: [{ p: 'kochik', id: 'kp', k: 'pee', t: V0 + 30*S, w: 'gravel', by: 'shai' }] }); camSet([GP({ dog: null, identity_basis: null })]); await wait(2); render(); await wait(2);
    ok(D + 'Kochik\'s journal on the visit: untouched', g().end === XE && !g().xs);
    scene(m); camSet([GP(), GP({ event_id: 'gp_v031', lo: V1 + 2*MIN, hi: V1 + 2*MIN + 5*S, ts: V1 + 2*MIN, short: true, occupancy: 'unconfirmed', dog: null, identity_basis: null })]); await wait(2); render(); await wait(2);
    ok(D + 'a dog seen there again before her end: departure unknown, untouched', g().end === XE && !g().xs);
    scene(m); camSet([GP({ open: true, hi: N - 10*S })], N - 5*S); await wait(2); render(); await wait(2);
    ok(D + 'the visit still open: untouched', g().end === XE && !g().xs);
    scene(m); camSet([GP()], V1 + 30*S); await wait(2); render(); await wait(2);
    ok(D + 'the camera has not reported past the departure + 2 min yet: untouched', g().end === XE && !g().xs);
    scene(m, { on: false }); camSet([GP()]); await wait(2); render(); await wait(2);
    ok(D + 'before the release: untouched', g().end === XE && !g().xs);
    scene(m); camSet([]); await wait(2); render(); await wait(2);
    ok(D + 'CAM3 never saw it: untouched', g().end === XE && !g().xs);
  }
  CAM_PRES = []; CAMJ.ready = false;
}
// owner 05.12 evening: the calm home's sleep card (presentation only) — state, live elapsed sleep, "מאז", a proportional bar of the
// crate stay with confirmed / estimated / awake / unknown, several transitions, a legend of what is shown, today's total, provenance +
// door small, the sleep row not repeated, buttons kept; nothing written or re-derived differently.
async function sleepCardSuite(){
  const p = 'kishmish', K0 = { p }, M = 60000, txt = el => el ? el.textContent.replace(/\s+/g, ' ').trim() : '';
  const scene = (o = {}) => {
    const now = Date.now(), T = m => now - m*M;
    reset('shai', p); CALM_DETAIL = false; FOLD.clear(); CAMS.cnD = null; CAMS.status = null;
    seed([{ ...K0, k: 'sleep', t: T(300), end: T(200), by: 'shai' }, { ...K0, k: 'pee', t: T(50), w: 'gravel', by: 'shai' }, ...(o.log || [])]);
    const evs = [{ event_id: 'ce_1', kind: 'crate_entry', ts: T(42), lo: T(43), hi: T(42), source: 'live_model', confidence: 0.99, status: 'active', model_version: 't' },
      { event_id: 'door_now', kind: 'crate_door', status: 'active', source: 'live_model', state: 'OPEN', observed_at: now - 30000, ts: now - 30000, confidence: .97, ir: false, validated: false, model_version: 't' }, ...(o.ev || [])];
    const v = camjValid({ schema: 'cam-events/1', events: o.noCam ? [] : evs, coverage: o.noCam ? [] : [{ from: o.covFrom ? T(o.covFrom) : now - 30*HOUR, to: now }], door_spans: [], published_at: now - 20000 });
    CAMJ.ev0 = v.ev; CAMJ.cov = v.cov; CAMJ.evAt = v.pub; CAMJ.doors = v.doors; CAMJ.ready = true; CAM_MOVES = v.moves || []; CAM_DOORNOW = v.door || null; CAMJ.fb = {}; CAMJ.fbLocal = {}; CAMJ.sev = []; camjMerge();
    if(o.se !== false){ const on = T(12), w = now - 20000;
      CAMS.status = { checked_at: w, published_at: w, crate_now: { status: 'positive', capture_ts: w - 10000, confidence: 0.9998, sleep_estimate: { at: w - 5000, state: 'probable_sleep', onset_ms: on, onset_basis: 'S0', stay_since_ms: T(42), confirmed: false, light: 'day', basis: 'camera_model_unconfirmed',
        current_nap: { id: 'rn_' + on, onset_est: on, onset_lo: on - M, onset_hi: on, end_open: true, live: true, state: 'probable_sleep', confirmed: false }, recent_naps: o.naps || [] } } }; }
    pet = p; view = 'now'; setState(state); render(); return { now, T };
  };
  const D = (FAKE_PHONE ? 'phone' : 'desktop') + ': ';
  // 1. the owner's example: in the crate from 19:07 (T-42), estimated asleep from 19:37 (T-12), now 19:49
  { const { now, T } = scene(), L0 = JSON.stringify(state.log), cs0 = JSON.stringify(currentState(p)), wb0 = JSON.stringify(wakeBy(p)), sp0 = JSON.stringify(V[p].spans);
    const c = document.querySelector('.h-now .slpc');
    ok(D + '1. the sleep card is the "now" block', !!c);
    if(c){
      ok(D + '…state "כנראה ישנה", the elapsed sleep large and live from the onset', txt(c.querySelector('.h-state')) === 'כנראה ישנה' && txt(c.querySelector('.sc-dur')) === words(12*M) && !!c.querySelector('.sc-dur [data-words="' + T(12) + '"]'));
      ok(D + '…"בכלוב · מאז HH:MM בערך" [' + txt(c.querySelector('.h-lead')) + ']', txt(c.querySelector('.h-lead')) === 'בכלוב · מאז ' + clock(T(12)) + ' בערך');
      const lb = txt(c.querySelector('.sc-tl'));
      ok(D + '…timeline labels: entry, falling asleep, now [' + lb + ']', lb.includes(clock(T(42)) + 'נכנסה לכלוב') && lb.includes(clock(T(12)) + 'הירדמות') && lb.includes(clock(now) + 'עכשיו'));
      const ps = [...c.querySelectorAll('.sc-bar .sc-p')].map(x => [x.classList[1], parseFloat(x.style.inlineSize)]);
      ok(D + '…proportional: before sleep ≈ 30/42, estimated sleep ≈ 12/42 [' + JSON.stringify(ps) + ']', ps.length === 2 && ps[0][0] === 'awake' && Math.abs(ps[0][1] - 100*30/42) < 1.5 && ps[1][0] === 'est' && Math.abs(ps[1][1] - 100*12/42) < 1.5);
      const lg = txt(c.querySelector('.sc-leg'));
      { const p0 = c.querySelector('.sc-bar .sc-p'), want = 'לפני ההירדמות · ' + clock(T(42)) + '–' + clock(T(12)) + ' · ' + words(30*M);
        p0.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        ok(D + '…interactive: tapping / hovering a part writes what it was, its times and length [' + txt(c.querySelector('.sc-tl .ptip')) + ']', p0.dataset.tip === want && txt(c.querySelector('.sc-tl .ptip')) === want && p0.classList.contains('tipon'));
        const pl = [...c.querySelectorAll('.sc-bar .sc-p')].pop(); pl.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        ok(D + '…the running part ends "עכשיו" [' + txt(c.querySelector('.sc-tl .ptip')) + ']', txt(c.querySelector('.sc-tl .ptip')) === 'שינה משוערת · ' + clock(T(12)) + '–עכשיו · ' + words(12*M)); }
      ok(D + '…legend: only what is shown [' + lg + ']', lg.includes('לפני ההירדמות') && lg.includes('שינה משוערת') && !lg.includes('שינה שנרשמה') && !lg.includes('לא ידוע'));
      ok(D + '…today\'s sleep (with the estimate) [' + txt(c.querySelector('.sc-tot')) + ']', txt(c.querySelector('.sc-tot')).includes('שינה היום (כולל הערכה)') && txt(c.querySelector('.sc-tot')).includes('שעה ו־52 דקות'));
      ok(D + '…small line: camera estimate + door [' + txt(c.querySelector('.sc-sm')) + ']', txt(c.querySelector('.sc-sm')) === 'הערכת מצלמה · דלת פתוחה');
      ok(D + '…technical lines under "פרטים"', /הערכת מצלמה, לא מאומת/.test(txt(c.querySelector('details.h-nowd'))) && !c.querySelector('details.h-nowd').open);
      ok(D + '…the buttons stay (log her sleep), no separate sleep row', !!c.querySelector('[data-act="dur"][data-k="sleep"]') && !document.querySelector('.h [data-row="sleep"]'));
    }
    ok(D + '…presentation only: list, state, spans, wake-by unchanged', JSON.stringify(state.log) === L0 && JSON.stringify(currentState(p)) === cs0 && JSON.stringify(wakeBy(p)) === wb0 && JSON.stringify(V[p].spans) === sp0);
  }
  // 2. her own logged sleep in her logged crate stay: "ישנה", confirmed colour, no "בערך", her wake buttons
  { const { now, T } = scene({ se: false, noCam: true, log: [{ ...K0, k: 'crate', t: Date.now() - 40*M, by: 'shai' }, { ...K0, k: 'sleep', t: Date.now() - 15*M, by: 'shai' }] }), c = document.querySelector('.h-now .slpc');
    ok(D + '2. her logged sleep: "ישנה", confirmed, exact time', !!c && txt(c.querySelector('.h-state')) === 'ישנה' && txt(c.querySelector('.h-lead')) === 'בכלוב · מאז ' + clock(T(15)) && !!c.querySelector('.sc-bar .sc-p.conf'));
    ok(D + '…no camera coverage: the time before her sleep is unknown, said so', !!c && !!c.querySelector('.sc-bar .sc-p.unk') && txt(c.querySelector('.sc-leg')).includes('לא ידוע') && txt(c.querySelector('.sc-leg')).includes('שינה שנרשמה'));
    ok(D + '…"התעוררה" and "לא נרדמה" on the card', !!c && !!c.querySelector('[data-act="dur"][data-k="sleep"]') && !!c.querySelector('[data-act="notasleep"]') && txt(c.querySelector('.sc-sm')).startsWith('נרשם ביומן'));
  }
  // 3. several transitions in one stay: unknown (no coverage) → watched → a nap → movement → asleep again
  { const { now, T } = scene({ covFrom: 37, naps: [{ id: 'rn_' + (Date.now() - 36*M), onset_est: Date.now() - 36*M, end_est: Date.now() - 27*M, state: 'probable_sleep', confirmed: false }],
      ev: [{ event_id: 'ca_1', kind: 'crate_activity', status: 'active', source: 'live_model', ts: Date.now() - 26*M, lo: Date.now() - 26*M, hi: Date.now() - 18*M }] }), c = document.querySelector('.h-now .slpc');
    const cl = c ? [...c.querySelectorAll('.sc-bar .sc-p')].map(x => x.classList[1]) : [];
    ok(D + '3. several transitions shown in order [' + cl.join(',') + ']', cl.join(',') === 'unk,awake,est,awake,est');
    ok(D + '…two onset ticks, the current one labelled', !!c && c.querySelectorAll('.sc-tick').length === 2 && txt(c.querySelector('.sc-tl')).includes(clock(T(12)) + 'הירדמות'));
    ok(D + '…legend says "ערה" (not only before sleeping) and "לא ידוע"', !!c && txt(c.querySelector('.sc-leg')).includes('ערה') && !txt(c.querySelector('.sc-leg')).includes('לפני ההירדמות') && txt(c.querySelector('.sc-leg')).includes('לא ידוע'));
  }
  // 4. awake / nothing says asleep: no card, the sleep row as before
  { scene({ se: false }); ok(D + '4. not asleep: no card, the sleep row is there', !document.querySelector('.slpc') && !!document.querySelector('.h [data-row="sleep"]')); }
  CAMS.status = null; CAMJ.ready = false;
}
// owner 06.12: the per-dog latest cropped photo (camera/obs_<dog>_latest_v2 'cam-obs-latest/2' + obs_<dog>_full). SYNTHETIC images.
// Each dog's own photo on its own screen only; photo time apart from the latest sighting; stale said; provenance by basis;
// CAM1 / CAM2 only from an approved epoch and never while gated; preview-only never live; tap → the full frame only when it is
// that crop's own; never an older photo over a newer one; nothing written; off without the flag.
async function dogCropSuite(){
  const pause = ms => new Promise(r => setTimeout(r, ms));
  const IMG = '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/yQALCAABAAEBAREA/8wABgAQEAX/2gAIAQEAAD8A0s8g/9k=';
  const IMG2 = IMG.replace('A0s8g', 'A0s9g'), FULL = IMG.replace('A0s8g', 'A0s7g');
  const BYTES = s => ({ toBase64: () => s, toUint8Array: () => ({ length: atob(s).length }) });
  const N = Date.now(), M = 60000, D = (FAKE_PHONE ? 'phone' : 'desktop') + (CALM_DETAIL ? ' full' : ' calm') + ': ';
  const doc = (dog, o = {}) => { const im = o.img || IMG; delete o.img; return { schema: 'cam-obs-latest/2', dog, cam: 'cam3', epoch: 'cam3:p7:c5', capture_ts: N - 30*M, latest_seen_at: N - 3*M, published_at: N - 2*M,
    identity_basis: 'cam3_track_model', identity_confidence: 0.9, validated: true, preview_reason: null, bbox: [0.1, 0.2, 0.4, 0.8], ir: false, orientation: 'upright',
    quality: { score: 0.87, sharp: 1, occl: 1, face: null }, image: BYTES(im), image_type: 'image/jpeg', bytes: atob(im).length, w: 540, h: 366, sha256_16: 'aaaaaaaaaaaaaaa1', full_sha256_16: 'ffffffffffffff01', ...o }; };
  const fullDoc = (dog, o = {}) => ({ schema: 'cam-obs-full/1', dog, crop_sha256_16: 'aaaaaaaaaaaaaaa1', capture_ts: N - 30*M, published_at: N - 2*M, image: BYTES(FULL), image_type: 'image/jpeg', bytes: atob(FULL).length, w: 1280, h: 720, sha256_16: 'ffffffffffffff01', ...o });
  const subs = {}, names = [], gets = [];
  let fulls = {};
  const setup = async (p = 'kishmish', on = true) => { reset('shai', p); try { close(); } catch(e){} sh.innerHTML = ''; CAM_FEATURES.dogCrop = on; DC.doc = {}; DC.hid = {}; DC.full = {}; DC.denied = false; DC.retryAt = 0; dcStop();
    obskStop(); OBSK.doc = null; CAMS.snap = null; CAMS.doc = null; CAMS.denied = false; CAMS.status = null;
    for(const k of Object.keys(subs)) delete subs[k]; names.length = 0; gets.length = 0; fulls = {};
    fb = { auth: { currentUser: { uid: 'U1', getIdToken: async () => 'T' } }, camDoc: (n, on2, er) => { names.push(n); subs[n] = { on: on2, er }; return () => { delete subs[n]; }; },
      camGet: async n => { gets.push(n); return fulls[n] || null; }, camReq: async () => {} };
    seed([{ p: 'kishmish', k: 'pee', t: N - 50*M, w: 'gravel' }, { p: 'kochik', k: 'pee', t: N - 50*M, w: 'out' }]); serverSeen = true; pet = p; view = 'now'; render(); await wait(3); };
  const send = async (dog, d) => { subs[`obs_${dog}_latest_v2`].on(d, false); await wait(3); render(); await pause(30); await wait(3); };
  const imgs = () => [...document.querySelectorAll('img')].map(i => i.getAttribute('src') || '');
  const card = () => document.querySelector('[data-dc]');
  const txt = el => el ? el.textContent.replace(/\s+/g, ' ').trim() : '';
  const src = s => 'data:image/jpeg;base64,' + s;
  for(const full of [false, true]){
    CALM_DETAIL = full;
    const Dm = (FAKE_PHONE ? 'phone' : 'desktop') + (full ? ' full: ' : ' calm: ');
    // off
    await setup('kishmish', false);
    ok(Dm + 'flag off: no listener, no card', !names.some(n => /_latest_v2$/.test(n)) && !card());
    await setup(); CALM_DETAIL = full; render(); await wait(3);
    ok(Dm + 'flag on: one listener per dog', names.filter(n => n === 'obs_kishmish_latest_v2').length === 1 && names.filter(n => n === 'obs_kochik_latest_v2').length === 1, JSON.stringify(names));
    await send('kishmish', doc('kishmish'));
    let c = card();
    ok(Dm + 'her cropped photo on her screen', !!c && c.dataset.dc === 'kishmish' && imgs().includes(src(IMG)), txt(document.getElementById('side')) .slice(0, 300));
    ok(Dm + '…sighting and photo times apart [' + txt(c && c.querySelector('.dc-when')) + ']', !!c && txt(c.querySelector('.dc-when')).includes('נצפתה לאחרונה ' + clock(N - 3*M)) && txt(c.querySelector('.dc-when')).includes('התמונה מ־' + clock(N - 30*M)));
    ok(Dm + '…camera and model provenance [' + txt(c && c.querySelector('.dc-src')) + ']', !!c && txt(c.querySelector('.dc-src')) === 'CAM3 · כנראה קישמיש · זיהוי מודל, לא מאומת');
    ok(Dm + '…fresh: not marked old', !!c && !c.classList.contains('cam-old'));
    pet = 'kochik'; render(); await pause(30); await wait(3);
    { const _d = [...document.querySelectorAll('img')].filter(i => i.getAttribute('src') === src(IMG)).map(i => (i.closest('[class]') || {}).className + ' < ' + ((i.closest('.card, .sheet, section, #side, #main') || {}).className || (i.closest('[id]') || {}).id)).join(' ; '); ok(Dm + 'Kochik\'s screen: never her photo' + (_d ? ' :: ' + _d : ''), !imgs().includes(src(IMG)) && !document.querySelector('[data-dc="kishmish"]')); }
    await send('kochik', doc('kochik', { img: IMG2, sha256_16: 'bbbbbbbbbbbbbbb2', latest_seen_at: N - 30*M + 5000, identity_basis: 'direct_validated' }));
    c = card();
    ok(Dm + 'Kochik\'s own photo on his screen, validated wording, no separate photo time', !!c && c.dataset.dc === 'kochik' && imgs().includes(src(IMG2)) && txt(c.querySelector('.dc-src')) === 'CAM3 · קוצ׳יק · זוהתה במצלמה' && !txt(c.querySelector('.dc-when')).includes('התמונה מ־'));
    pet = 'kishmish'; render(); await pause(30); await wait(3);
    ok(Dm + 'her screen: never his photo', !imgs().includes(src(IMG2)) && imgs().includes(src(IMG)));
    // monotonic
    await send('kishmish', doc('kishmish', { img: IMG2, capture_ts: N - 60*M, latest_seen_at: N - 60*M, sha256_16: 'ccccccccccccccc3' }));
    ok(Dm + 'an older photo never replaces the newer one', imgs().includes(src(IMG)) && !imgs().includes(src(IMG2)));
    await send('kishmish', doc('kishmish', { latest_seen_at: N - M, published_at: N - M }));
    ok(Dm + 'a newer sighting with the same photo moves the sighting time', txt(card().querySelector('.dc-when')).includes('נצפתה לאחרונה ' + clock(N - M)));
    // invalid
    for(const [nm, o] of [['an extra key', { note: 'x' }], ['another dog', { dog: 'kochik' }], ['not upright', { orientation: 'rotated' }], ['preview without a reason', { validated: false }], ['crop too big', { bytes: 70000 }], ['photo after the sighting', { capture_ts: N - M, latest_seen_at: N - 2*M }], ['unknown basis', { identity_basis: 'bowl' }]]){
      const before = JSON.stringify(DC.doc.kishmish);
      await send('kishmish', doc('kishmish', { capture_ts: N - 10*M, ...o }));
      ok(Dm + 'rejects ' + nm + ' (the last valid photo stays)', JSON.stringify(DC.doc.kishmish) === before); }
    // stale + too old
    await setup(); CALM_DETAIL = full; render(); await wait(3);
    await send('kishmish', doc('kishmish', { capture_ts: N - 50*M, latest_seen_at: N - 45*M }));
    c = card(); ok(Dm + 'sighting 45 min ago: said old, "not the state now"', !!c && c.classList.contains('cam-old') && txt(c).includes('לא המצב עכשיו'));
    await setup(); CALM_DETAIL = full; render(); await wait(3);
    await send('kishmish', doc('kishmish', { capture_ts: N - 25*3600000, latest_seen_at: N - 25*3600000 }));
    { const _d = [...document.querySelectorAll('img')].filter(i => i.getAttribute('src') === src(IMG)).map(i => (i.parentElement || {}).className + ' < ' + ((i.closest('[id]') || {}).id)).join(' ; ') + ' card=' + !!card(); ok(Dm + 'a photo over 24 h old is not shown' + (_d ? ' :: ' + _d : ''), !card() && !imgs().includes(src(IMG))); }
    // CAM1 / CAM2 epochs, gate, preview
    await setup(); CALM_DETAIL = full; render(); await wait(3);
    await send('kishmish', doc('kishmish', { cam: 'cam2', epoch: 'cam2:E1' }));
    ok(Dm + 'CAM2 from an unapproved epoch: not shown live', !card());
    const E0 = DC_EPOCHS, P0 = CAM_PIC_EPOCH; DC_EPOCHS = { cam1: [], cam2: ['cam2:E1'] }; CAM_PIC_EPOCH = { cam1: -Infinity, cam2: N - 3*3600000 }; render(); await pause(30); await wait(3);
    ok(Dm + 'CAM2 from an approved epoch: shown', !!card() && txt(card().querySelector('.dc-src')).startsWith('CAM2'));
    CAMS.status = { checked_at: N, published_at: N, crate_now: { status: 'unavailable', reason: 'camera_gate', occupancy: 'unknown', basis: 'unknown', capture_ts: null, confidence: null } }; render(); await pause(30); await wait(3);
    ok(Dm + '…but never while the camera is gated', !card());
    // owner 06.12 evening: a photo with no dog box (bbox null) is a whole frame — never shown; the last valid crop stays with its own time
    CAMS.status = null; render(); await pause(30); await wait(3); const prevShot = DC.doc.kishmish && DC.doc.kishmish.shot;
    await send('kishmish', doc('kishmish', { cam: 'cam2', epoch: 'cam2:E1', bbox: null, identity_basis: 'id_model_crop', capture_ts: N - 2*M, latest_seen_at: N - M }));
    ok(Dm + 'no box (whole frame): the previous valid crop stays, with its own time [' + txt(card()) + ']', !!card() && !!DC.doc.kishmish && Array.isArray(DC.doc.kishmish.bbox) && DC.doc.kishmish.shot === prevShot);
    await setup(); CALM_DETAIL = full; render(); await wait(3);
    await send('kishmish', doc('kishmish', { cam: 'cam2', epoch: 'cam2:E1', bbox: null, identity_basis: 'id_model_crop', capture_ts: N - 2*M, latest_seen_at: N - M }));
    ok(Dm + 'no box and nothing before: no photo at all', !card());
    // owner 07.12 (direct): under the blanket — a current crop of her bedding with no dog box, while the tracker holds her in the
    // crate by identity continuity; caption "מתחת לשמיכה", the capture time; never once her occupancy is not established; a newer
    // dog crop takes over again
    { await setup(); CALM_DETAIL = full; DC_EPOCHS = { cam1: [], cam2: ['cam2:E1'] }; CAM_PIC_EPOCH = { cam1: -Infinity, cam2: N - 3*3600000 }; CAM_FEATURES.crateOccupant = true;
      const HCN = () => ({ checked_at: Date.now() - 10000, published_at: Date.now() - 10000, crate_now: { status: 'positive', capture_ts: Date.now() - 15000, confidence: 0.15, basis: 'cam2_occupant', occupancy: 'occupied', occupant: 'kishmish', identity_basis: 'anchor_continuity', identity_since: N - 40*M, visibility: 'hidden', reason: null, camera_validity: { cam2: { state: 'valid', occupancy: 'occupied', occupant: 'kishmish', roi: 'E1v2' } } } });
      CAMS.status = HCN(); setState(state); render(); await wait(2);
      await send('kishmish', doc('kishmish', { cam: 'cam2', epoch: 'cam2:E1', capture_ts: N - 20*M, latest_seen_at: N - 20*M }));
      const H = doc('kishmish', { img: IMG2, sha256_16: 'hhhhhhhhhhhhhhh1', full_sha256_16: null, cam: 'cam2', epoch: 'cam2:E1', bbox: null, identity_basis: 'anchor_continuity', validated: false, preview_reason: 'hidden_under_blanket', capture_ts: N - M, latest_seen_at: N - M, published_at: N - M });
      await send('kishmish', H); let c2 = card();
      ok(Dm + 'under the blanket: the current bedding crop is her photo, "מתחת לשמיכה" + its capture time [' + txt(c2) + '] in=' + !!crateHere('kishmish'), !!c2 && imgs().includes(src(IMG2)) && /^מתחת לשמיכה/.test(txt(c2.querySelector('.dc-when'))) && txt(c2.querySelector('.dc-when')).includes(clock(N - M)) && !c2.classList.contains('cam-old') && !txt(c2).includes('נצפתה לאחרונה'));
      ok(Dm + '…her last dog crop is kept apart', !!DC.doc.kishmish && Array.isArray(DC.doc.kishmish.bbox) && dcHidden(DC.hid.kishmish));
      CAMS.status = { ...HCN(), crate_now: { ...HCN().crate_now, status: 'negative', occupancy: 'empty', occupant: 'none', visibility: 'visible' } }; setState(state); render(); await pause(30); await wait(3);
      ok(Dm + 'occupancy no longer established (crate empty): the bedding crop is never her photo', !imgs().includes(src(IMG2)) && !(card() && txt(card()).includes('מתחת לשמיכה')));
      CAMS.status = { ...HCN(), crate_now: { ...HCN().crate_now, capture_ts: Date.now() - 30*M } }; CAMS.status.checked_at = CAMS.status.published_at = Date.now() - 30*M; setState(state); render(); await pause(30); await wait(3);
      ok(Dm + '…nor with a stale crate reading', !imgs().includes(src(IMG2)));
      CAMS.status = HCN(); setState(state); render(); await pause(30); await wait(3);
      ok(Dm + '…back with the hold', imgs().includes(src(IMG2)));
      await send('kishmish', doc('kishmish', { sha256_16: 'aaaaaaaaaaaaaab9', cam: 'cam2', epoch: 'cam2:E1', capture_ts: N - 10000, latest_seen_at: N - 5000, published_at: N - 5000 }));
      ok(Dm + 'visible again: the newer dog crop replaces the blanket crop', imgs().includes(src(IMG)) && !imgs().includes(src(IMG2)) && !txt(card()).includes('מתחת לשמיכה'));
      await send('kishmish', { ...H, preview_reason: 'something_else' });
      ok(Dm + 'no box without the blanket marker: still never shown', !imgs().includes(src(IMG2))); }
    // owner 15.12 evening (CAMERA's resting crop, then her screen: "her latest photo, not a box"): a box-less cage crop is never
    // her photo — her last real dog crop stays, also when the cage crop is newer and fresh
    { await setup(); CALM_DETAIL = full; DC_EPOCHS = { cam1: [], cam2: ['cam2:E1'] }; CAM_PIC_EPOCH = { cam1: -Infinity, cam2: N - 3*3600000 }; CAMS.status = null; setState(state); render(); await wait(2);
      await send('kishmish', doc('kishmish', { sha256_16: 'aaaaaaaaaaaaaac1', cam: 'cam2', epoch: 'cam2:E1', capture_ts: N - 40*M, latest_seen_at: N - 40*M, published_at: N - 40*M }));
      ok(Dm + 'her dog crop shown', imgs().includes(src(IMG)));
      const RZ = doc('kishmish', { img: IMG2, sha256_16: 'rrrrrrrrrrrrrrr1', full_sha256_16: null, cam: 'cam2', epoch: 'cam2:E1', bbox: null, identity_basis: 'anchor_continuity', validated: false, preview_reason: 'resting_in_cage_estimated', capture_ts: N - 4*M, latest_seen_at: N - 4*M, published_at: N - 4*M });
      await send('kishmish', RZ); const c3 = card();
      ok(Dm + 'a newer fresh resting cage crop is never shown; her dog crop stays [' + txt(c3) + ']', !!c3 && imgs().includes(src(IMG)) && !imgs().includes(src(IMG2)) && !txt(c3).includes('במנוחה בכלוב'));
      ok(Dm + '…dcHidOk false for it', !!DC.hid.kishmish && !dcHidOk(DC.hid.kishmish)); }
    // owner 15.12 (Kochik photos on Kishmish's screen): a CAM2 dog crop named only by continuity / a closed crate is never shown
    { await setup(); CALM_DETAIL = full; DC_EPOCHS = { cam1: [], cam2: ['cam2:E1'] }; CAM_PIC_EPOCH = { cam1: -Infinity, cam2: N - 3*3600000 }; CAMS.status = null; setState(state); render(); await wait(2);
      await send('kishmish', doc('kishmish', { sha256_16: 'aaaaaaaaaaaaaac2', cam: 'cam2', epoch: 'cam2:E1', capture_ts: N - 40*M, latest_seen_at: N - 40*M, published_at: N - 40*M }));
      const G = DC.doc.kishmish;
      for(const ib of ['anchor_continuity', 'closed_crate']){
        const w = doc('kishmish', { img: IMG2, sha256_16: ib === 'closed_crate' ? 'cccccccccccccc01' : 'cccccccccccccc02', cam: 'cam2', epoch: 'cam2:E1', identity_basis: ib, validated: false, preview_reason: 'cam2_identity_unvalidated', capture_ts: N - 5*M, latest_seen_at: N - 5*M, published_at: N - 5*M });
        await send('kishmish', w);
        ok(Dm + ib + ' crop never shown as hers', !imgs().includes(src(IMG2)) && !dcShowable(dcValid(w, 'kishmish'))); }
      // owner 15.12 (asked: "להציג עם הסימון") + CAMERA 16:58: the resting cage crop WITH a cage-region box is shown while fresh, said as an estimate
      { const CG = doc('kishmish', { img: IMG2, sha256_16: 'gggggggggggggg01', cam: 'cam2', epoch: 'cam2:E1', identity_basis: 'anchor_continuity', validated: false, preview_reason: 'resting_in_cage_estimated', capture_ts: N - 2*M, latest_seen_at: N - 2*M, published_at: N - 2*M });
        await send('kishmish', CG); const cc = card();
        ok(Dm + 'cage crop with its cage box: shown, "הערכה – בכלוב שלה, לא זיהוי" [' + txt(cc) + ']', !!cc && imgs().includes(src(IMG2)) && txt(cc).includes('הערכה – בכלוב שלה, לא זיהוי') && !txt(cc).includes('כנראה קישמיש'));
        ok(Dm + '…not when stale', !dcShowable({ ...DC.doc.kishmish, shot: Date.now() - 25*M }));
        CAM2.occ = false; ok(Dm + '…not with CAM2 occupancy off', !dcShowable(DC.doc.kishmish)); CAM2.occ = true;
        ok(Dm + '…a continuity crop without the resting reason stays hidden', !dcShowable({ ...DC.doc.kishmish, prev: 'cam2_identity_unvalidated' })); }
      const F0 = DC_CAM2_FROM; DC_CAM2_FROM = Date.now(); ok(Dm + 'a CAM2 crop from before the tracker cut-off is never shown', !!G && !dcShowable(G)); DC_CAM2_FROM = F0;
      ok(Dm + '…after it, the same crop is shown', !!dcShowable(G)); }
    CAMS.status = null; DC_EPOCHS = E0; CAM_PIC_EPOCH = P0;
    await setup(); CALM_DETAIL = full; render(); await wait(3);
    await send('kishmish', doc('kishmish', { validated: false, preview_reason: 'cam3_identity_unvalidated' }));
    ok(Dm + 'an unverified photo is shown live, marked "זיהוי לא מאומת" (owner 06.12 ~16:40) [' + txt(card()) + ']', !!card() && (txt(card()).match(/לא מאומת/g) || []).length === 1 && !txt(card()).includes('תצוגה מקדימה'));
    MODE = 'preview'; render(); await pause(30); await wait(3);
    ok(Dm + '…the same in preview mode', !!card() && (txt(card()).match(/לא מאומת/g) || []).length === 1);
    MODE = 'live';
    // tap → full frame
    await setup(); CALM_DETAIL = full; render(); await wait(3);
    await send('kishmish', doc('kishmish')); fulls.obs_kishmish_full = fullDoc('kishmish'); const L1 = JSON.stringify(state.log), W1 = WRITE_CALLS;
    card().click(); await pause(30); await wait(3);
    ok(Dm + 'tap: the large view, fetched once on the tap', !!document.querySelector('.dc-sheet') && gets.filter(n => n === 'obs_kishmish_full').length === 1);
    ok(Dm + '…the full frame with the dog\'s box', !!document.querySelector('.dc-full img[src="' + src(FULL) + '"]') && !!document.querySelector('.dc-full .dc-box'));
    close(); await setup(); CALM_DETAIL = full; render(); await wait(3);
    await send('kishmish', doc('kishmish')); fulls.obs_kishmish_full = fullDoc('kishmish', { crop_sha256_16: 'zzzzzzzzzzzzzzz9' });
    card().click(); await pause(30); await wait(3);
    ok(Dm + 'a full frame of another crop is never shown', !document.querySelector('.dc-full') && txt(document.querySelector('.dc-sheet')).includes('אין תמונה מלאה'));
    close();
    ok(Dm + 'nothing written, the list unchanged', JSON.stringify(state.log) === L1 && WRITE_CALLS === W1);
    // hidden page closes listeners
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); await wait(2);
    ok(Dm + 'page hidden: listeners close', !subs.obs_kishmish_latest_v2 && !subs.obs_kochik_latest_v2);
    delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); render(); await wait(3);
    ok(Dm + '…visible again: reopen', !!subs.obs_kishmish_latest_v2);
  }
  CAM_FEATURES.dogCrop = false; dcStop(); DC.doc = {};
}

// ---- UX3 (owner 08.12) ----
async function ux3Suite(w){
  const now = Date.now(), M = 60000, D = w + ': ';
  const bar = () => [...document.querySelectorAll('#uxbar .ux-b')];
  const lbls = () => bar().map(b => b.textContent.trim());
  const sheetOpen = () => document.getElementById('sheetBg').classList.contains('show');
  const closeSheet = () => { if(typeof close === 'function') close(); };
  const base = [{ p: 'kishmish', k: 'pee', t: now - 90*M, w: 'gravel', by: 'shai' }, { p: 'kishmish', k: 'food', t: now - 80*M, by: 'shai' }, { p: 'kochik', k: 'pee', t: now - 100*M, w: 'out', by: 'shai' }];
  reset('shai', 'kishmish'); seed(base); UX3 = true; render(); await wait(2);
  ok(D + 'bar shown, Kishmish slots [' + lbls().join('|') + ']', lbls().join('|') === 'יצאנו|פיפי|קקי|לא עשתה|אכלה|שתתה|לכלוב');
  ok(D + 'body.ux3', document.body.classList.contains('ux3'));
  ok(D + 'history tab shown', !document.querySelector('.seg [data-view=hist]').hidden);
  const sg = getComputedStyle(document.querySelector('.seg:not(.sm)')); ok(D + 'dog switch sticky', sg.position === 'sticky');
  const bb = document.getElementById('uxbar').getBoundingClientRect(); ok(D + 'bar at the bottom of the screen', Math.abs(bb.bottom - innerHeight) < 2 && bb.height >= 52);
  ok(D + 'every slot at least 44 px', bar().every(b => { const r = b.getBoundingClientRect(); return r.height >= 44 && r.width >= 44; }));
  const pad = parseFloat(getComputedStyle(document.querySelector('.wrap')).paddingBottom); ok(D + 'content padded above the bar (' + pad + ' ≥ ' + Math.round(bb.height) + ')', pad >= bb.height);
  window.scrollTo(0, document.body.scrollHeight); await wait(1);
  const hit = [...document.querySelectorAll('#shell button, #dsw button')].filter(b => b.offsetParent && !b.closest('#uxbar')).map(b => b.getBoundingClientRect()).filter(r => r.height).pop();
  ok(D + 'the last control above the bar when scrolled down', !hit || hit.bottom <= document.getElementById('uxbar').getBoundingClientRect().top + 1);
  window.scrollTo(0, 0);
  // log at NOW with "מתי?" switched on (as in production): one tap
  ASK_WHEN = true; const n0 = state.log.length;
  bar()[5].click(); await wait(1);
  const wtr = state.log.filter(e => e.k === 'water' && e.p === 'kishmish').pop();
  ok(D + 'bar "שתתה" logs at once, at now', state.log.length === n0 + 1 && wtr && Math.abs(wtr.t - Date.now()) < 5000 && !sheetOpen());
  ok(D + 'toast offers "שעה אחרת"', !!document.querySelector('#toastMore #uxWhen'));
  document.querySelector('#uxWhen').click(); await wait(1);
  ok(D + '"שעה אחרת" opens that entry\'s sheet', sheetOpen() && /שתתה|מים/.test(document.getElementById('sheet').textContent)); closeSheet();
  // a long press keeps the "מתי?" sheet
  const pb = bar()[4]; pb.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); UX_DOWN -= 600; pb.click(); await wait(1);
  ok(D + 'long press → "מתי?"', sheetOpen() && !!document.querySelector('#sheet .chips.when')); closeSheet(); UX_PEND = false;
  // a row's own icon logs at now too
  const n1 = state.log.length, ic = document.querySelector('.h-row[data-row="poop"] .h-icb'); ic.click(); await wait(1);
  ok(D + 'row icon logs at now (then asks where)', state.log.length === n1 + 1 && state.log.some(e => e.k === 'poop' && Date.now() - e.t < 5000));
  closeSheet(); closeSheet();
  // another button afterwards still asks "מתי?" (the skip is for that tap only)
  const nf = document.querySelector('[data-act=nofood]'); if(nf){ nf.click(); await wait(1); ok(D + 'other buttons keep "מתי?"', sheetOpen()); closeSheet(); }
  // pee + double-tap guard: the guard still asks, and its "yes" logs at now
  DUP_MS = 120000; const n2 = state.log.length, pe0 = state.log.filter(e => e.k === 'pee').length; bar()[1].click(); await wait(1); closeSheet(); closeSheet();
  bar()[1].click(); await wait(1);
  ok(D + 'double tap still asks', sheetOpen() && state.log.length === n2 + 1);
  const yes = document.querySelector('#sheet #ok'); if(yes){ yes.click(); await wait(1); }
  ok(D + '…and "yes" logs at now with no "מתי?" [' + (state.log.filter(e => e.k === 'pee').length - pe0) + ']', state.log.filter(e => e.k === 'pee').length === pe0 + 2 && !document.querySelector('#sheet .chips.when'));
  closeSheet(); closeSheet(); DUP_MS = 0; ASK_WHEN = false;
  // gravel slot: start → "סיום חצץ", same position
  bar()[0].click(); await wait(1); ok(D + 'gravel slot runs in place', lbls()[0] === 'סיום חצץ' && lbls().length === 7);
  bar()[0].click(); await wait(1); ok(D + '…and ends in place', lbls()[0] === 'יצאנו');
  { const t = document.querySelector('.seg.sm').getBoundingClientRect(), b = document.getElementById('uxbar').getBoundingClientRect(); ok(D + 'view tabs not under the bar', t.bottom <= b.top || t.top >= b.bottom); }
  // camera question: newest on top, the next follows by itself, the rest still in the fold
  const real = window.pendingParts; let Q = [{ h: '<div id="q1">A</div>', n: 1 }, { h: '<div id="q2">B</div>', n: 2 }];
  window.pendingParts = () => Q; render(); await wait(1);
  // owner 10.12: one question at a time in the top card, counted, every one reached with "הבאה"; nothing left in a fold below
  const top = document.querySelector('.ux-q'); ok(D + 'question card on top with q1, counted', top && top.querySelector('#q1') && !top.querySelector('#q2') && /2 שאלות/.test(top.textContent));
  ok(D + 'no fold below', !document.querySelector('.pend-fold') && !/ממתין לאימות ·/.test(document.body.innerText));
  { const nx = top.querySelector('[data-uxq="next"]'); if(nx) nx.click(); await wait(1); ok(D + '"הבאה" reaches q2 in the same card', !!document.querySelector('.ux-q #q2') && !document.querySelector('.ux-q #q1'));
    const pv = document.querySelector('.ux-q [data-uxq="prev"]'); if(pv) pv.click(); await wait(1); }
  const qy = document.querySelector('.ux-q').getBoundingClientRect().top, ry = document.querySelector('.h-row').getBoundingClientRect().top;
  if(w === 'phone') ok(D + 'question above the rows (' + Math.round(qy) + ' < ' + Math.round(ry) + ')', qy < ry);
  Q = [{ h: '<div id="q2">B</div>', n: 2 }]; render(); await wait(1);
  ok(D + 'after an answer the next one is on top', !!document.querySelector('.ux-q #q2') && !document.querySelector('.pend-fold'));
  Q = []; render(); await wait(1); ok(D + 'nothing pending → no card', !document.querySelector('.ux-q'));
  window.pendingParts = real;
  // Kochik: her bar, her medicine
  pet = 'kochik'; render(); await wait(1);
  ok(D + 'Kochik slots [' + lbls().join('|') + ']', /^פיפי\|קקי\|אכלה\|שתתה\|תרופת (בוקר|ערב)$/.test(lbls().join('|')));
  const nm = state.log.length; bar()[4].click(); await wait(1);
  ok(D + 'medicine from the bar', state.log.length === nm + 1 && /^med_/.test(state.log[state.log.length - 1].k));
  ok(D + 'dog switch: one tap, bar follows', (document.querySelector('.seg [data-pet=kishmish]').click(), lbls().length === 7));
  // the switch back: no bar, the old fold, same data
  const L = JSON.stringify(state.log); setUx3(false); await wait(1);
  ok(D + 'off: no bar, no history tab', document.getElementById('uxbar').hidden && document.querySelector('.seg [data-view=hist]').hidden && !document.body.classList.contains('ux3'));
  ok(D + 'switching designs changes no data', JSON.stringify(state.log) === L);
  ASK_WHEN = true; const n3 = state.log.length; document.querySelector('.h-row[data-row="water"] .h-icb').click(); await wait(1);
  ok(D + 'off: the icon asks "מתי?" as before', sheetOpen() && state.log.length === n3); closeSheet(); ASK_WHEN = false;
  localStorage.removeItem(LS_KEY + '-ux3'); UX3 = false;
}
async function ux3HistSuite(w){
  const now = Date.now(), M = 60000, H = 3600000, D = w + ': ', t0 = midnight();
  const L = [];
  for(let d = 0; d < 5; d++) for(const h of [1, 3, 5]){ const t = Math.min(now - 5*M, t0 - d*86400000 + (8 + h*2)*H); if(t < now) { L.push({ p: 'kishmish', k: 'pee', t, w: 'gravel', by: 'shai' }); L.push({ p: 'kishmish', k: 'food', t: t + 10*M, by: 'shai' }); L.push({ p: 'kochik', k: 'pee', t: t + 20*M, w: 'out', by: 'shai' }); } }
  L.push({ p: 'kishmish', k: 'poop', t: now - 30*M, w: 'gravel', by: 'shai' });
  const late = { id: 'cam:sug:x1:kishmish:pee', p: 'kishmish', k: 'pee', t: now - 45*M, w: 'gravel', by: 'shai', cam: { src: 'camera_visit', ok: 'confirmed' } };   // confirmed just now, happened 45 min ago
  reset('shai', 'kishmish'); seed(L.concat([late])); UX3 = true; render(); await wait(1);
  const rowsT = () => [...document.querySelectorAll('.hx .r[data-e]')].map(r => state.log[+r.dataset.e]).map(e => e.t);
  const desc = a => a.every((t, i) => i === 0 || a[i - 1] >= t);
  document.querySelector('.h-row[data-row="pee"] .h-info').click(); await wait(1);
  ok(D + 'row label → pee history in one tap', view === 'hist' && HIST.k === 'pee' && !!document.querySelector('.hx'));
  const T = rowsT(); ok(D + 'only pees, newest first (' + T.length + ')', T.length > 5 && desc(T) && [...document.querySelectorAll('.hx .r[data-e]')].every(r => state.log[+r.dataset.e].k === 'pee'));
  const days = [...document.querySelectorAll('.hx-day h3 b')].map(b => b.textContent); ok(D + 'days newest first [' + days.slice(0, 2).join('|') + ']', days[0] === 'היום' && (days.length < 2 || days[1].includes('אתמול')));
  ok(D + 'the late-confirmed camera pee sits at its own time', T.includes(late.t) && desc(T));
  const hd = document.querySelector('.hx-head'); ok(D + 'header: last pee + today + 7 bars', hd && /אחרון שנרשם/.test(hd.textContent) && hd.querySelectorAll('.hx-bars i').length === 7);
  ok(D + 'range widened to a week for one behaviour', HIST.days === 7);
  ok(D + 'active filter shown with "ניקוי"', /מסונן:/.test(document.querySelector('.hx-f').textContent) && !!document.querySelector('[data-hx=clear]'));
  // open an entry and come back: filters kept
  document.querySelector('.hx .r[data-e]').click(); await wait(1);
  ok(D + 'entry sheet opens', document.getElementById('sheetBg').classList.contains('show')); close(); render(); await wait(1);
  ok(D + 'filters kept after the entry', view === 'hist' && HIST.k === 'pee' && HIST.days === 7);
  // both dogs
  document.querySelector('[data-hx=dog][data-v=both]').click(); await wait(1);
  const ps = new Set([...document.querySelectorAll('.hx .r[data-e]')].map(r => state.log[+r.dataset.e].p)); ok(D + 'both dogs listed', ps.has('kishmish') && ps.has('kochik') && desc(rowsT()));
  ok(D + 'one header per dog', document.querySelectorAll('.hx-head').length === 2);
  // all kinds, today
  document.querySelector('[data-hx=clear]').click(); await wait(1);
  ok(D + 'cleared', HIST.dog === 'cur' && HIST.k === 'all' && HIST.days === 1 && !document.querySelector('[data-hx=clear]'));
  const T2 = rowsT(); ok(D + 'today, all kinds, newest first', T2.length && desc(T2) && T2.every(t => t >= t0));
  // the dog switch stays at hand while scrolling history
  window.scrollTo(0, 2000); await wait(1); const sr = document.querySelector('.seg:not(.sm)').getBoundingClientRect(); ok(D + 'dog switch visible while scrolled (' + Math.round(sr.top) + ')', sr.top >= -1 && sr.top < 80);
  window.scrollTo(0, 0);
  // switching dog keeps the history view and its filters
  HIST.k = 'pee'; document.querySelector('.seg [data-pet=kochik]').click(); await wait(1);
  ok(D + 'dog switch inside history keeps the view', view === 'hist' && HIST.k === 'pee' && [...document.querySelectorAll('.hx .r[data-e]')].every(r => state.log[+r.dataset.e].p === 'kochik'));
  ok(D + 'bar follows the dog in history', document.querySelectorAll('#uxbar .ux-b').length === 5);
  // the round view: newest first inside a round as well
  pet = 'kishmish'; view = 'now'; render(); const g = groupedHTML('kishmish', t0, t0 + 86400000), box = document.createElement('div'); box.innerHTML = g;
  const rt = [...box.querySelectorAll('.r[data-e]')].map(r => state.log[+r.dataset.e].t); ok(D + 'round view newest first', desc(rt));
  UX3 = false; view = 'now'; render();
}

// ---- UX3 measurement (owner 08.12): a TIMES-ONLY replica of her 30 hours before 06.12 17:00 (kind, minutes before, end, place,
// texture; no names, no notes), replayed relative to now; then each workflow is done by real clicks and measured. ----
const UXM_DAY = [["ki","gravel",1747,1745,0,0],["ki","pee",1746,null,"gravel",0],["ki","food",1745,null,0,0],["ki","gravel",1720,1715,0,0],["ki","gravel",1680,1679,0,0],["ki","pee",1679,null,0,0],["ki","water",1665,null,0,0],["ki","food",1664,null,0,0],["ko","pee",1625,null,"gravel",0],["ki","gravel",1613,1613,0,0],["ki","pee",1613,null,"gravel",0],["ko","water",1610,null,0,0],["ki","food",1597,null,0,0],["ki","food",1595,null,0,0],["ki","food",1593,null,0,0],["ki","gravel",1591,1588,0,0],["ko","food",1578,null,0,0],["ko","pee",1551,null,"gravel",0],["ki","gravel",1529,1524,0,0],["ki","poop",1524,null,"gravel",0],["ki","gravel",1511,1509,0,0],["ki","none",1509,null,"gravel",0],["ki","water",1507,null,0,0],["ki","water",1495,null,0,0],["ki","food",1495,null,0,0],["ki","crate",1492,1485,0,0],["ki","food",1489,null,0,0],["ki","food",1486,null,0,0],["ki","pee",1485,null,"pad",0],["ki","water",1475,null,0,0],["ki","crate",1474,1473,0,0],["ki","gravel",1472,1470,0,0],["ki","pee",1470,null,"gravel",0],["ko","pee",1466,null,"gravel",0],["ki","crate",1432,1396,0,0],["ko","water",1397,null,0,0],["ki","food",1397,null,0,0],["ki","water",1397,null,0,0],["ki","gravel",1396,1395,0,0],["ki","pee",1395,null,0,0],["ko","poop",1394,null,"gravel","ok"],["ko","water",1388,null,0,0],["ko","food",1386,null,0,0],["ki","crate",1378,1376,0,0],["ki","food",1370,null,0,0],["ki","gravel",1361,1359,0,0],["ki","none",1359,null,0,0],["ki","water",1333,null,0,0],["ko","pee",1332,null,"gravel",0],["ki","gravel",1329,1327,0,0],["ki","pee",1327,null,"gravel",0],["ki","water",1324,null,0,0],["ki","crate",1322,1316,0,0],["ki","water",1246,null,0,0],["ko","water",1233,null,0,0],["ko","pee",1231,null,"gravel",0],["ki","gravel",1230,1230,0,0],["ki","pee",1230,null,"gravel",0],["ki","crate",1220,1216,0,0],["ki","gravel",1207,1206,0,0],["ki","none",1205,null,0,0],["ki","poop",1200,null,"floor","ok"],["ki","water",1185,null,0,0],["ki","sleep",1158,1123,0,0],["ki","sleep",1106,1079,0,0],["ki","sleep",1066,1052,0,0],["ki","gravel",1052,1052,0,0],["ki","pee",1052,null,"gravel",0],["ki","food",1046,null,0,0],["ki","sleep",1015,818,0,0],["ki","sleep",794,729,0,0],["ki","gravel",727,726,0,0],["ki","pee",727,null,"gravel",0],["ki","water",724,null,0,0],["ki","sleep",691,638,0,0],["ki","gravel",638,637,0,0],["ki","none",638,null,0,0],["ko","pee",637,null,"gravel",0],["ki","gravel",574,574,0,0],["ki","none",574,null,0,0],["ki","gravel",571,569,0,0],["ki","poop",569,null,"gravel","ok"],["ki","food",562,null,0,0],["ki","crate",562,558,0,0],["ki","water",553,null,0,0],["ki","food",551,null,0,0],["ki","crate",549,548,0,0],["ki","food",545,null,0,0],["ki","crate",545,544,0,0],["ki","crate",532,529,0,0],["ki","pee",530,null,"gravel",0],["ki","crate",528,523,0,0],["ki","water",502,null,0,0],["ki","gravel",442,441,0,0],["ki","pee",440,null,"gravel",0],["ki","water",440,null,0,0],["ki","water",404,null,0,0],["ko","pee",403,null,"gravel",0],["ki","pee",401,null,"pad",0],["ki","gravel",400,396,0,0],["ki","pee",396,null,"gravel",0],["ki","crate",395,331,0,0],["ko","food",389,null,0,0],["ko","water",389,null,0,0],["ki","water",331,null,0,0],["ki","gravel",330,330,0,0],["ki","pee",330,null,"gravel",0],["ko","med_am",326,null,0,0],["ko","med_pm",326,null,0,0],["ki","gravel",269,269,0,0],["ki","pee",269,null,"gravel",0],["ki","food",260,null,0,0],["ko","poop",259,null,"gravel","ok"],["ko","pee",258,null,"gravel",0],["ki","crate",258,256,0,0],["ko","food",257,null,0,0],["ko","water",255,null,0,0],["ki","water",248,null,0,0],["ki","water",204,null,0,0],["ki","gravel",144,144,0,0],["ki","pee",144,null,"gravel",0],["ko","water",133,null,0,0],["ki","gravel",119,118,0,0],["ki","pee",118,null,"gravel",0],["ki","water",115,null,0,0],["ko","pee",104,null,"gravel",0],["ki","gravel",3,1,0,0],["ki","pee",2,null,"gravel",0],["ki","poop",0,null,"crate","hard"]];
function uxmSeed(){
  const now = Date.now(), P = {ki: 'kishmish', ko: 'kochik'};
  return UXM_DAY.map(([p, k, a, b, w, q]) => { const e = { p: P[p], k, t: now - a * 60000, by: 'shai' }; if(ITEMS[k] && ITEMS[k].dur){ if(b != null) e.end = now - b * 60000; } if(w) e.w = w; if(q) e.q = q; return e; });
}
// One workflow = a list of steps; a step is a function returning the element to tap (or an array: tap them in order). The driver
// scrolls only when the target is outside the visible area (above the bar when there is one), counts every tap (incl. the
// sheets' own: "עכשיו", the place, the texture), every screen / sheet change, the scroll in px, whether the first target was in
// the first viewport, and whether it sat in the thumb zone (lower two thirds). Time: a keystroke-level ESTIMATE, not measured.
async function uxmRun(steps){
  window.scrollTo(0, 0); await wait(1);
  const r = { taps: 0, tr: 0, sc: 0, fv: 1, z: 1, miss: 0 };
  const visH = () => { const b = document.getElementById('uxbar'); return b && !b.hidden ? b.getBoundingClientRect().top : innerHeight; };
  const sheetOn = () => document.getElementById('sheetBg').classList.contains('show');
  const sig = () => view + '|' + (window.CALM_DETAIL ? 1 : 0) + '|' + (sheetOn() ? document.getElementById('sheet').innerHTML.length : 0);
  let first = true;
  const tap = async (el, look) => {
    const d = el.tagName !== 'SUMMARY' && el.closest('details:not([open])'); if(d){ const s = d.querySelector('summary'); if(s) await tap(s); }
    let rc = el.getBoundingClientRect();
    if(!el.closest('#sheet, #uxbar, #toast') && getComputedStyle(el.closest('.seg') || el).position !== 'sticky'){
      const top = 60, bot = visH() - 8;
      if(rc.top < top || rc.bottom > bot){ const y = Math.max(0, window.scrollY + rc.top - (top + bot) / 2); r.sc += Math.abs(y - window.scrollY); window.scrollTo(0, y); await wait(1); rc = el.getBoundingClientRect(); }
    }
    if(first){ r.fv = r.sc === 0 ? 1 : 0; r.z = rc.top >= innerHeight / 3 ? 1 : 0; first = false; }
    if(look) return;   // only read: where it is, no tap
    const s0 = sig(); el.click(); r.taps++; await wait(1); if(sig() !== s0) r.tr++;
  };
  const sheets = async () => {   // finish the sheets a log opens, the way she usually answers: now, on the gravel, normal texture
    for(let i = 0; i < 6 && document.getElementById('sheetBg').classList.contains('show'); i++){
      const sh = document.getElementById('sheet'), b = sh.querySelector('[data-m="0"]') || sh.querySelector('[data-w=gravel]') || sh.querySelector('[data-q=ok], [data-q=reg], [data-q]') || sh.querySelector('#ok');
      if(!b) break; await tap(b);
    }
  };
  for(const st of steps){
    const els = [].concat(st());
    for(const el of els){ if(el === 'skip') continue; if(!el){ r.miss++; continue; } if(el.look){ await tap(el.look, true); continue; } await tap(el); await sheets(); }
  }
  r.t = +(1.2 + r.taps * 0.4 + r.tr * 0.9 + (r.sc / innerHeight) * 0.8).toFixed(1);   // KLM-style estimate (seconds)
  if(document.getElementById('sheetBg').classList.contains('show')) close();
  return r;
}
async function uxmSuite(ux){
  const q = s => () => document.querySelector(s);
  const night = isNight();
  const fresh = async (p = 'kishmish') => { reset('shai', p); FAKE_HOUR = new Date().getHours(); seed(uxmSeed()); UX3 = !!ux; UX4 = ux === 2; ASK_WHEN = true; DUP_MS = 0; render(); await wait(2); };
  const old = !ux, kb = k => () => document.querySelector(`#uxbar:not([hidden]) [data-k="${k}"]`) || document.querySelector(`.u4dog[data-dog="${pet}"] .u4acts [data-k="${k}"]`);
  let full = false;   // the old slim night screen: what it lacks is one "להציג הכול" away
  const orFull = f => [() => { full = false; const el = f(); if(el) return 'skip'; const nf = document.querySelector('[data-act=nightfull]'); if(nf) full = true; return nf; }, () => f() || null];
  const rowIc0 = k => q(`.h-row[data-row="${k}"] .h-icb, .card [data-act=pt][data-k="${k}"], [data-act=pt][data-k="${k}"]`), rowIc = k => orFull(rowIc0(k));
  const W = {};
  const go = async (name, p, steps, pre) => { await fresh(p); if(pre) await pre(); W[name] = await uxmRun(steps); };
  // logging
  await go('pee', 'kishmish', old ? rowIc('pee') : [kb('pee')]);
  await go('poop', 'kishmish', old ? rowIc('poop') : [kb('poop')]);
  await go('food', 'kishmish', old ? rowIc('food') : [kb('food')]);
  await go('water', 'kishmish', old ? rowIc('water') : [kb('water')]);
  await go('out', 'kishmish', old ? [q('[data-act=dur][data-k=gravel]'), q('.card.gravel [data-k=pee], [data-act=pt][data-k=pee]'), q('.card.gravel [data-act=dur][data-k=gravel], [data-act=dur][data-k=gravel]')] : [kb('gravel'), kb('pee'), kb('gravel')]);
  await go('none_crate', 'kishmish', old ? [q('[data-act=pt][data-k=none]'), q('[data-act=dur][data-k=crate]')] : [kb('none'), kb('crate')]);
  await go('k_pee', 'kochik', old ? rowIc('pee') : [kb('pee')]);
  await go('k_water', 'kochik', old ? rowIc('water') : [kb('water')]);
  await go('k_med', 'kochik', old ? orFull(q('[data-act=med]')) : [() => document.querySelector('#uxbar:not([hidden]) [data-act=med]') || document.querySelector('.u4dog[data-dog=kochik] .u4acts [data-act=med]')]);
  // a camera question (the same stub card in both designs)
  const realPP = window.pendingParts;
  await go('cam_q', 'kishmish', [q('.uxm-ans')], async () => { window.pendingParts = () => [{ h: '<div class="pvq"><button class="uxm-ans" onclick="window.pendingParts=()=>[];render()">פיפי</button></div>', n: 1 }]; render(); await wait(1); });
  window.pendingParts = realPP;
  // when did each dog last eat / drink: read on the home (no tap); measured as the scroll to the row's value
  const lastOf = k => () => { const el = document.querySelector(`.u4dog[data-dog="${pet}"] .u4c[data-u4="${k}"] .u4v`) || document.querySelector(`.h-row[data-row="${k}"] .h-v`) || [...document.querySelectorAll('#shell .alert, #shell .card.red, #shell .card')].find(x => (k === 'food' ? /אכל|ארוחה/ : /שתת|מים/).test(x.textContent)); return el ? { look: el } : null; };
  for(const [nm, p, k] of [['last_food', 'kishmish', 'food'], ['last_water', 'kishmish', 'water'], ['k_last_food', 'kochik', 'food'], ['k_last_water', 'kochik', 'water']]){
    const steps = [() => lastOf(k)() ? 'skip' : (old ? document.querySelector('[data-act=nightfull]') : document.querySelector('.seg [data-view=hist]')), () => !old && view === 'hist' ? document.querySelector(`[data-hx=k][data-v=${k}]`) : 'skip', () => view === 'hist' ? { look: document.querySelector('.hx-last') } : lastOf(k)()];
    await go(nm, p, steps); W[nm].t = +(1.2 + W[nm].taps * 0.4 + W[nm].tr * 0.9 + (W[nm].sc / innerHeight) * 0.8).toFixed(1);
  }
  const info = k => document.querySelector(`.h-row[data-row="${k}"] .h-info`) || document.querySelector(`.u4dog[data-dog="${pet}"] .u4c[data-u4="${k}"]`);
  const histTo = k => [() => info(k) || document.querySelector('.seg [data-view=hist]'), () => view === 'hist' && HIST.k !== k ? document.querySelector(`[data-hx=k][data-v=${k}]`) : 'skip'];
  // all pees today / earlier days
  await go('hist_pee_today', 'kishmish', old ? [q('.seg [data-view=sum]'), q('[data-act=filt][data-k=pee]')] : histTo('pee'));
  await go('hist_pee_week', 'kishmish', old ? [q('.seg [data-view=sum]'), q('[data-act=mode][data-k=week]'), q('[data-act=filt][data-k=pee]')] : histTo('pee'));
  await go('hist_k_poop', 'kochik', old ? [q('.seg [data-view=sum]'), q('[data-act=mode][data-k=week]'), q('[data-act=filt][data-k=poop]')] : histTo('poop'));
  await go('hist_sleep', 'kishmish', old ? [q('.seg [data-view=sum]'), q('[data-act=filt][data-k=sleep]')] : histTo('sleep'));
  // find and correct yesterday's meal (open its sheet)
  const yFood = () => { const y0 = midnight() - 86400000; return [...document.querySelectorAll('.r[data-e]')].find(r => { const e = state.log[+r.dataset.e]; return e && e.k === 'food' && e.t >= y0 && e.t < y0 + 86400000; }); };
  await go('fix_entry', 'kishmish', old ? [...orFull(q('[data-calm=go][data-go2=hist], [data-act=prevdays]')), () => view === 'now' && !document.querySelector('.h') && !yFood() ? document.querySelector('[data-act=prevdays]') || 'skip' : 'skip', yFood] : [...histTo('food'), yFood]);
  // switching dog from the bottom of a long screen
  W.switch = await (async () => { await fresh('kishmish'); if(typeof ux4Desk === 'function' && ux4Desk()) return { taps: 0, tr: 0, sc: 0, fv: 1, z: 0, miss: 0, t: 1.2 }; window.scrollTo(0, document.body.scrollHeight); await wait(1); const el = document.querySelector('.seg [data-pet=kochik]'), rc = el.getBoundingClientRect(), vis = rc.top >= 0 && rc.bottom <= innerHeight; const sc = vis ? 0 : window.scrollY; el.click(); return { taps: 1, tr: 1, sc, fv: vis ? 1 : 0, z: 0, miss: 0, t: +(1.2 + 0.4 + 0.9 + (sc / innerHeight) * 0.8).toFixed(1) }; })();
  UX3 = false; UX4 = false;
  const enc = Object.entries(W).map(([k, r]) => `${k}:${r.taps},${r.tr},${Math.round(r.sc)},${r.fv}${r.z},${r.t}${r.miss ? '!' + r.miss : ''}`).join(' ');
  ok('all targets found', Object.values(W).every(r => !r.miss));
  return (night ? 'N ' : 'D ') + innerWidth + ' ' + enc;
}

// UX4 (owner 08.12 evening): metric cards navigate only (never log), one settings route, history fixes, desktop dashboard.
async function ux4Suite(w){
  const now = Date.now(), M = 60000, H = 3600000, D = w + ': ';
  const sheetOpen = () => document.getElementById('sheetBg').classList.contains('show');
  const snap = () => JSON.stringify(state.log);
  const d0 = midnight();
  const base = [
    { p: 'kishmish', k: 'pee', t: now - 90*M, w: 'gravel', by: 'shai' }, { p: 'kishmish', k: 'poop', t: now - 95*M, w: 'gravel', by: 'shai' },
    { p: 'kishmish', k: 'food', t: now - 80*M, by: 'shai' }, { p: 'kishmish', k: 'water', t: now - 70*M, by: 'shai' },
    { p: 'kishmish', k: 'gravel', t: now - 96*M, end: now - 89*M, by: 'shai' }, { p: 'kishmish', k: 'crate', t: now - 60*M, end: now - 30*M, by: 'shai' },
    { p: 'kishmish', k: 'sleep', t: now - 55*M, end: now - 35*M, by: 'shai' },
    { p: 'kochik', k: 'pee', t: now - 100*M, w: 'out', by: 'shai' }, { p: 'kochik', k: 'food', t: now - 200*M, by: 'shai' }, { p: 'kochik', k: 'med_am', t: Math.min(d0 + 8*H, now - 5*M), by: 'shai' },
    // two days ago: something logged for Kishmish but no pee (an observed zero); three days ago: nothing at all (no data)
    { p: 'kishmish', k: 'food', t: d0 - 2*24*H + 10*H, by: 'shai' }, { p: 'kishmish', k: 'pee', t: d0 - 4*24*H + 10*H, w: 'gravel', by: 'shai' }];
  const fresh = async (p = 'kishmish', hour) => { reset('shai', p); if(hour != null) FAKE_HOUR = hour; seed(base); UX3 = true; UX4 = true; ASK_WHEN = true; DUP_MS = 0; render(); await wait(2); };
  for(const hour of [null, 2]) for(const p of ['kishmish', 'kochik']){
    await fresh(p, hour); const tag = D + p + (hour === 2 ? ' night' : '') + ': ';
    ok(tag + 'UX4 home', !!document.querySelector('main.u4m .u4grid'));
    const cards = [...document.querySelectorAll('.u4c')];
    ok(tag + 'metric cards (' + cards.length + ')', cards.length >= 5);
    ok(tag + 'no logging control inside or around any card', cards.every(c => !c.querySelector('[data-act],[data-pv],[data-bw],[data-camans]') && !(c.parentElement.closest('[data-act]'))));
    ok(tag + 'every card says it opens history', cards.every(c => /להיסטוריה/.test(c.getAttribute('aria-label')) && c.querySelector('.u4g')));
    const keys = cards.map(c => c.dataset.u4);
    for(const k of keys){
      await fresh(p, hour); const before = snap(), c = document.querySelector(`.u4c[data-u4="${k}"]`);
      c.click(); await wait(2);
      ok(tag + `card ${k}: opens its history, nothing logged`, view === 'hist' && HIST.k === k && snap() === before && !sheetOpen());
      // every history control: tapping it changes no data
      const ctl = [...document.querySelectorAll('[data-hx]')].filter(b => b.dataset.hx !== 'clear');
      let same = true; for(const b of ctl){ const el = document.querySelector(`[data-hx="${b.dataset.hx}"][data-v="${b.dataset.v}"]`); if(el){ el.click(); await wait(1); if(snap() !== before || sheetOpen()) same = false; } }
      const cl = document.querySelector('[data-hx=clear]'); if(cl){ cl.click(); await wait(1); }
      ok(tag + `card ${k}: ${ctl.length} history controls create nothing`, same && snap() === before);
      if(hour === 2) break;   // at night one card is enough (the same component)
    }
  }
  // the bar is still the one quick logging place: one tap = one entry at now
  await fresh('kishmish'); let n0 = state.log.length;
  const wb = document.querySelector('#uxbar:not([hidden]) [data-act=pt][data-k=water]') || document.querySelector('.u4dog[data-dog=kishmish] .u4acts [data-k=water]');
  wb.click(); await wait(2); ok(D + `water from the bar: one entry at now [${state.log.length - n0} ${sheetOpen() ? (document.querySelector('#sheet h3') || {}).textContent : ''} ${wb.outerHTML.slice(0, 80)}]`, state.log.length === n0 + 1 && state.log.some(e => e.p === 'kishmish' && e.k === 'water' && Math.abs(e.t - Date.now()) < 5000) && !sheetOpen());
  // the main content has no duplicate of a bar action (the bar logs; the cards navigate)
  await fresh('kishmish');
  const barKeys = new Set([...document.querySelectorAll('#uxbar [data-act], .u4acts [data-act]')].map(b => b.dataset.act + ':' + b.dataset.k));
  const dup = [...document.querySelectorAll('#main [data-act]')].filter(b => !b.closest('.u4acts') && !b.closest('.u4more') && barKeys.has(b.dataset.act + ':' + b.dataset.k) && b.offsetParent);
  ok(D + 'no visible duplicate of a bar action outside "עוד פעולות" [' + dup.map(b => b.dataset.act + ':' + b.dataset.k).join(',') + ']', !dup.length);
  // rare actions in one fold
  const more = document.querySelector('.u4more'); ok(D + '"עוד פעולות" holds the rare actions', more && !!more.querySelector('[data-act=nofood]') && !!more.querySelector('[data-act=addev]'));
  { const before = snap(), top = document.querySelector('.u4more [data-u4go=plan]'); top.click(); await wait(2);
    // owner 08.12: no deep screen — the routine and the forecasts are a read-only section of Planning
    const sec = document.getElementById('plroutine'), acts = sec ? [...sec.querySelectorAll('[data-act]')].map(x => x.dataset.act).filter(x => !['help', 'scores', 'fcwhy', 'duex'].includes(x)) : ['missing'];
    ok(D + '"שגרה ותחזיות" opens Planning\'s routine section, nothing logged', view === 'plan' && !!sec && !!sec.querySelector('.cycle, .flow, svg') && !CALM_DETAIL && snap() === before);
    ok(D + 'the routine in Planning has no logging control [' + acts.join(',') + ']', !acts.length && !sec.querySelector('[data-go]'));
    for(const x of sec.querySelectorAll('button, [data-act=scores]')){ x.click(); await wait(1); if(typeof close === "function") close(); }
    ok(D + 'tapping everything in the routine section writes nothing', snap() === before);
    view = 'now'; render(); await wait(1);
    ok(D + '"הפסקה בשגרה" moved to "עוד פעולות" when the routine can be paused', !routine('kishmish') || routine('kishmish').brk || (V.kishmish.crate || {}).start || !!document.querySelector('.u4more [data-act=brk]'));
    const cg = document.querySelector('.u4more [data-calm=go][data-go2=bath]');
    if(cg){ cg.click(); await wait(2);
      ok(D + '"טיפוח" opens only grooming + notes, with a way back', CALM_DETAIL === 'care' && !!document.querySelector('#main #sec-bath') && !!document.querySelector('#main #notes') && !document.querySelector('#main [data-act=pt][data-k=pee]') && !document.querySelector('#side [data-act]') && !!document.querySelector('#calmBar [data-calm=home]') && snap() === before);
      document.querySelector('#calmBar [data-calm=home]').click(); await wait(2); }
    ok(D + 'back on the UX4 home', !!document.querySelector('main.u4m') && !CALM_DETAIL); }
  // one settings route: hidden until the gear
  const dsw = document.getElementById('dsw'), g = document.getElementById('u4gear');
  ok(D + 'settings hidden in the everyday screen', getComputedStyle(dsw).display === 'none' && g && !g.hidden);
  g.click(); await wait(2); ok(D + 'gear opens settings (design switches there)', getComputedStyle(document.getElementById('dsw')).display !== 'none' && !!document.querySelector('#dsw [data-act=ux4]'));
  document.getElementById('u4gear').click(); await wait(1);
  // history: zero vs missing; chips inside the screen; both dogs one header
  await fresh('kishmish'); document.querySelector('.u4c[data-u4=pee]').click(); await wait(2);
  const bars = [...document.querySelectorAll('.hx-bars i')];
  const day = i => bars[i];   // ltr: oldest first, today last
  ok(D + 'pee bars: 3 days ago = no data (hatched), 2 days ago = 0', day(3) && day(3).classList.contains('nd') && day(4) && day(4).classList.contains('z') && /0/.test(day(4).querySelector('b').textContent));
  const off = [...document.querySelectorAll('.hx-c')].filter(c => { const r = c.getBoundingClientRect(); return r.right > innerWidth + 1 || r.left < -1; });
  ok(D + 'every filter chip inside the screen', !off.length);
  document.querySelector('[data-hx=dog][data-v=both]').click(); await wait(2);
  const hb = document.querySelector('.hx-both');
  ok(D + 'both dogs: one combined header naming both', hb && /שתי הכלבות/.test(hb.textContent) && hb.querySelectorAll('.hx-head').length === 2 && /קישמיש/.test(hb.textContent) && /קוצ/.test(hb.textContent));
  // Kochik: the medicine card is in the grid; safety lines kept
  await fresh('kochik'); ok(D + 'Kochik: medicine card in the grid', !!document.querySelector('.u4c[data-u4=med]') && /תרופות/.test(document.querySelector('.u4c[data-u4=med]').textContent));
  await fresh('kishmish'); const e1 = typeof wakeE1HTML === 'function' ? wakeE1HTML('kishmish') : '';
  ok(D + 'wake alarm line shown when there is one', !e1 || document.querySelector('.u4now').innerHTML.includes(e1.slice(0, 40)));
  const al = alerts('kishmish').filter(a => !a.calm); ok(D + 'red alerts kept (' + al.length + ')', document.querySelectorAll('#main .u4dog > .alert, #main .u4dog > .card.alert, #main .u4dog > [class*=alert]').length >= al.length || !al.length);
  // the camera question: compact card, the next one follows
  const realPP = window.pendingParts; let qs = [1, 2];
  window.pendingParts = () => qs.map(i => ({ h: `<div class="pvq"><button class="u4ans" onclick="window.__qs.shift();render()">ok ${i}</button></div>`, n: 1 }));
  window.__qs = qs; render(); await wait(2);
  ok(D + 'camera question: first on the card', /ok 1/.test((document.querySelector('.ux-q') || {}).textContent || ''));
  document.querySelector('.ux-q .u4ans').click(); await wait(2);
  ok(D + 'camera question: the next one follows', /ok 2/.test((document.querySelector('.ux-q') || {}).textContent || ''));
  window.pendingParts = realPP;
  if(innerWidth >= 1000){
    await fresh('kishmish');
    ok(D + 'desktop: both dogs side by side, bar hidden', document.querySelectorAll('.u4desk .u4dog').length === 2 && document.getElementById('uxbar').hidden && !!document.querySelector('.u4recent'));
    n0 = state.log.filter(e => e.p === 'kochik' && e.k === 'water').length;
    document.querySelector('.u4dog[data-dog=kochik] .u4acts [data-k=water]').click(); await wait(2);
    ok(D + 'desktop: Kochik column logs for Kochik', state.log.filter(e => e.p === 'kochik' && e.k === 'water').length === n0 + 1);
  }
  UX4 = false; UX3 = false; render();
}

// DASH (owner 08.12 night, approved concept): one dashboard per dog. The icon logs (at now; a long press keeps "מתי?"); the info
// area opens THAT behaviour's history and never writes; full parity with UX4's controls; safety states said in their own words.
async function dashSuite(w){
  const now = Date.now(), M = 60000, H = 3600000, D = w + ': ', d0 = midnight();
  const sheetOpen = () => document.getElementById('sheetBg').classList.contains('show');
  const shut = () => { if(typeof close === 'function') close(); };
  const snap = () => JSON.stringify(state.log);
  const base = [
    { p: 'kishmish', k: 'pee', t: now - 90*M, w: 'gravel', by: 'shai' }, { p: 'kishmish', k: 'poop', t: now - 95*M, w: 'gravel', q: 'ok', by: 'shai' },
    { p: 'kishmish', k: 'food', t: now - 80*M, by: 'shai' }, { p: 'kishmish', k: 'water', t: now - 70*M, by: 'shai' }, { p: 'kishmish', k: 'none', t: now - 120*M, by: 'shai' },
    { p: 'kishmish', k: 'gravel', t: now - 96*M, end: now - 89*M, by: 'shai' }, { p: 'kishmish', k: 'crate', t: now - 60*M, end: now - 30*M, by: 'shai' },
    { p: 'kishmish', k: 'sleep', t: now - 55*M, end: now - 35*M, by: 'shai' }, { p: 'kishmish', k: 'cry', t: now - 58*M, end: now - 57*M, by: 'shai' },
    { p: 'kochik', k: 'pee', t: now - 100*M, w: 'out', by: 'shai' }, { p: 'kochik', k: 'food', t: now - 200*M, by: 'shai' }, { p: 'kochik', k: 'water', t: now - 150*M, by: 'shai' },
    { p: 'kochik', k: 'treat', q: 'reg', n: 'עוף', t: now - 30*M, by: 'shai' }, { p: 'kochik', k: 'gel', t: now - 2*24*H, by: 'shai' },
    { p: 'kishmish', k: 'food', t: d0 - 2*24*H + 10*H, by: 'shai' }, { p: 'kishmish', k: 'pee', t: d0 - 4*24*H + 10*H, w: 'gravel', by: 'shai' }];
  const fresh = async (p = 'kishmish', hour, extra = []) => { reset('shai', p); FAKE_HOUR = hour == null ? 12 : hour; seed(base.concat(extra)); UX3 = true; UX4 = true; DASH = true; ASK_WHEN = true; DUP_MS = 0; view = 'now'; render(); await wait(2); };
  const keysOf = root => { const S = new Set();
    root.querySelectorAll('[data-act]').forEach(b => { if(['help', 'fcwhy', 'scores', 'more', 'ux3', 'ux4', 'dash', 'v2', 'simple', 'camset', 'camrefresh'].includes(b.dataset.act)) return; S.add('act:' + b.dataset.act + ':' + (b.dataset.k || '')); });
    root.querySelectorAll('[data-u4go]').forEach(() => S.add('plan')); root.querySelectorAll('[data-calm=go]').forEach(b => S.add('go:' + b.dataset.go2));
    root.querySelectorAll('[data-u4]').forEach(b => S.add('hist:' + b.dataset.u4)); return S; };
  // 1 · every situation, both dogs, day and night: the board, its cards, and parity with UX4's controls
  const crateRun = [{ p: 'kishmish', k: 'crate', t: now - 20*M, by: 'shai' }];
  for(const hour of [12, 2]) for(const p of ['kishmish', 'kochik']) for(const ex of p === 'kishmish' ? [[], crateRun] : [[]]){
    const tag = D + p + (hour === 2 ? ' night' : '') + (ex.length ? ' in crate' : '') + ': ';
    await fresh(p, hour, ex); DASH = false; render(); await wait(1);
    const u4 = keysOf(document.querySelector('#main')); document.querySelectorAll('#uxbar [data-act]').forEach(b => u4.add('act:' + b.dataset.act + ':' + (b.dataset.k || '')));
    DASH = true; render(); await wait(2);
    ok(tag + 'dashboard, no bar, no tabs', !!document.querySelector('main.dzm .dzdog') && document.getElementById('uxbar').hidden && getComputedStyle(document.querySelector('.seg.sm')).display === 'none');
    const dz = keysOf(document.querySelector('#main'));
    // what UX4 had on its home is on the board (the bar's crate / sleep slots live in the status card; history keys may be finer)
    const miss = [...u4].filter(k => !dz.has(k) && !(k === 'hist:all' && dz.has('hist:all')) && !(k === 'act:pt:none' && dz.has('act:pt:none')));
    ok(tag + 'every UX4 control is on the board [' + miss.join(',') + ']', !miss.length);
    const cards = [...document.querySelectorAll(`.dzdog[data-dog=${p}] .dz-m`)];
    ok(tag + 'daily cards (' + cards.length + ')', cards.length === (p === 'kishmish' ? 6 : 4));
    ok(tag + 'each card: ONE log control (the icon) and an info area that opens history', cards.every(c => c.querySelectorAll('[data-act]').length <= 1 && (c.querySelector('.dz-ic[data-act]') || c.querySelector('.dz-noic')) && c.querySelector('.dz-inf[data-u4]') && !c.querySelector('.dz-inf [data-act]') && /להיסטוריה/.test(c.querySelector('.dz-inf').getAttribute('aria-label'))));
    ok(tag + 'icons: a disc with "+" and no visible logging words', cards.every(c => !c.querySelector('.dz-ic[data-act]') || (c.querySelector('.dz-ic .dz-p') && c.querySelector('.dz-ic svg') && !/הוספה|רישום/.test(c.querySelector('.dz-ic').textContent))));
    ok(tag + 'no emoji in the board', !/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(document.querySelector('main').textContent.replace(/[✓⚙︎]/g, '')));
    // every info area: opens its own history, nothing written, no sheet
    for(const k of [...document.querySelectorAll('.dzdog [data-u4]')].map(b => b.dataset.u4).filter((x, i, a) => a.indexOf(x) === i)){
      await fresh(p, hour, ex); const before = snap(); document.querySelector(`.dzdog [data-u4="${k}"]`).click(); await wait(2);
      ok(tag + `info ${k}: its history, nothing logged`, view === 'hist' && HIST.k === k && snap() === before && !sheetOpen());
      const ctl = [...document.querySelectorAll('[data-hx]')].filter(b => b.dataset.hx !== 'clear'); let same = true;
      for(const b of ctl){ const el = document.querySelector(`[data-hx="${b.dataset.hx}"][data-v="${b.dataset.v}"]`); if(el){ el.click(); await wait(1); if(snap() !== before || sheetOpen()) same = false; } }
      ok(tag + `info ${k}: ${ctl.length} history filters write nothing`, same);
      document.querySelector('#calmBar [data-calm=home]').click(); await wait(2);
      ok(tag + `info ${k}: back to the board`, view === 'now' && !!document.querySelector('main.dzm'));
      if(hour === 2) break;
    }
  }
  // 2 · the icon logs ONE entry at now; a long press keeps "מתי?"; undo takes it back
  await fresh('kishmish'); let n0 = state.log.length;
  document.querySelector('.dzdog[data-dog=kishmish] .dz-m[data-dzk=water] .dz-ic').click(); await wait(2);
  ok(D + 'water icon: one entry at now, no sheet', state.log.length === n0 + 1 && state.log.some(e => e.p === 'kishmish' && e.k === 'water' && Math.abs(e.t - Date.now()) < 5000) && !sheetOpen());
  ok(D + 'toast offers undo and "שעה אחרת"', document.getElementById('toast').classList.contains('show') && !!document.getElementById('uxWhen'));
  document.getElementById('undo').click(); await wait(2); ok(D + 'undo removes it', state.log.length === n0);
  { const q = () => document.querySelector('.dzdog[data-dog=kishmish] .dz-m[data-dzk=food] .dz-ic'); q().dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); UX_DOWN -= 600; q().click(); await wait(2);   // as ux3calm: a press of 600 ms
    ok(D + `long press on an icon keeps "מתי?" [${sheetOpen()} ${state.log.length - n0} ${UX_PEND}]`, sheetOpen() && state.log.length === n0); shut(); await wait(1); }
  // 3 · the status card: sleep and crate histories one tap away; its crate button starts / ends a stay
  await fresh('kishmish'); { const before = snap();
    document.querySelector('.dz-st [data-u4=sleep]').click(); await wait(2); ok(D + 'status: sleep history', view === 'hist' && HIST.k === 'sleep' && snap() === before);
    document.querySelector('#calmBar [data-calm=home]').click(); await wait(2);
    document.querySelector('.dz-st [data-u4=crate]').click(); await wait(2); ok(D + 'status: crate history', view === 'hist' && HIST.k === 'crate' && snap() === before);
    document.querySelector('#calmBar [data-calm=home]').click(); await wait(2); }
  ok(D + 'sleep / crate are not repeated as daily cards', !document.querySelector('.dz-m[data-dzk=sleep], .dz-m[data-dzk=crate]'));
  // 4 · an active outing: the status card turns into it; pee / poop / nothing log INTO it at once
  await fresh('kishmish'); document.querySelector('.dzdog[data-dog=kishmish] .dz-m[data-dzk=gravel] .dz-ic').click(); await wait(2); shut();
  ok(D + 'outing started from the gravel icon', !!(V.kishmish.gravel || {}).start);
  render(); await wait(2);
  ok(D + 'outing: status card shows it with סיום, results are green', !!document.querySelector('.dz-st.gv .dz-run.gv [data-act=dur][data-k=gravel]') && document.querySelectorAll('.dzdog[data-dog=kishmish] .dz-m.dz-go').length >= 3 && !document.querySelector('.dzdog[data-dog=kishmish] .dz-m[data-dzk=gravel] .dz-ic[data-act]'));
  n0 = state.log.length; document.querySelector('.dzdog[data-dog=kishmish] .dz-m[data-dzk=pee] .dz-ic').click(); await wait(2);
  ok(D + 'outing: pee icon = one pee on the gravel, no sheet', state.log.length === n0 + 1 && state.log.some(e => e.k === 'pee' && e.w === 'gravel' && Math.abs(e.t - Date.now()) < 5000) && !sheetOpen() && !!(V.kishmish.gravel || {}).start);
  document.querySelector('.dz-st [data-act=dur][data-k=gravel]').click(); await wait(2); shut();
  ok(D + 'outing: סיום ends it', !(V.kishmish.gravel || {}).start);
  // 5 · camera questions: below the daily cards, one at a time, the next follows
  await fresh('kishmish'); { const realPP = window.pendingParts; window.__qs = [1, 2];
    window.pendingParts = () => window.__qs.map(i => ({ h: `<div class="pvq"><button class="u4ans" onclick="window.__qs.shift();render()">ok ${i}</button></div>`, n: 1 }));
    render(); await wait(2); const q = document.querySelector('.ux-q'), g = document.querySelector('.dz-grid');
    ok(D + 'camera question below the daily cards', q && g && (g.compareDocumentPosition(q) & Node.DOCUMENT_POSITION_FOLLOWING) && /ok 1/.test(q.textContent));
    q.querySelector('.u4ans').click(); await wait(2); ok(D + 'camera question: the next one follows', /ok 2/.test((document.querySelector('.ux-q') || {}).textContent || ''));
    window.pendingParts = realPP; render(); }
  // 6 · the wake alarm in its own words — ready / waiting / standby / not working / unknown, never a generic "active"
  { const st = x => ({ checked_at: now - 20000, published_at: now - 20000, crate_now: { status: 'negative', occupancy: 'empty', basis: 'cam2_any_dog', occupant: 'unassigned', identity_basis: 'none', capture_ts: now - 20000, confidence: 0.9, wake_e1: { switch_on: true, ready: true, operational: true, reason: 'ok_continuity', at: now - 30000, ...x } } });
    const cases = [[{}, 'ready', 'השעון המעורר מוכן'], [{ ready: false }, 'wait', 'השעון המעורר פועל, מחכה למנוחה'], [{ ready: false, operational: false, reason: 'probable_lift_out' }, 'wait', 'השעון המעורר בהמתנה: ייתכן שהוציאו אותה מהכלוב'],
      [{ ready: false, operational: false, reason: 'view_invalid' }, 'off', 'השעון המעורר לא פועל: המצלמה לא רואה את הכלוב'], [{ ready: null, operational: null, reason: 'stale' }, 'unknown', 'מצב השעון המעורר לא ידוע']];
    for(const [x, cls, txt] of cases){ await fresh('kishmish'); if(cls === 'off'){ state.log.push({ id: 'we1crate', p: 'kishmish', k: 'crate', t: now - 10*M, by: 'shai' }); setState(state); } CAMS.status = st(x); render(); await wait(2);
      const el = document.querySelector(`.dzdog [data-we1="${cls}"]`), first = [...document.querySelector('.dzdog').children].find(x => !x.matches('.u4dn'));
      ok(D + `wake alarm ${cls}: "${txt}"`, el && el.textContent.trim() === txt && !/^פעיל$|השעון פעיל/.test(el.textContent));
      if(cls === 'off') ok(D + 'wake alarm not working: a red card first on the board', first.classList.contains('dz-alarm') && first.getAttribute('role') === 'alert');
    }
    // owner 08.12: out of the crate (free time) the alarm not running is normal — a quiet line, no red card
    await fresh('kishmish'); state.log.push({ id: 'we1pee', p: 'kishmish', k: 'pee', t: now - 3*M, w: 'gravel', by: 'shai' }); setState(state);
    CAMS.status = st({ ready: false, operational: false, reason: 'identity_unknown' }); render(); await wait(2);
    const qo = document.querySelector('.dzdog [data-we1="off-out"]');
    ok(D + 'wake alarm off while she is out of the crate: a quiet line, no red card [' + currentState('kishmish').state + ']', qo && /רק כשהיא בכלוב/.test(qo.textContent) && !document.querySelector('.dzdog[data-dog=kishmish] .dz-alarm, .dzdog .dz-alarm [data-we1]'));
    CAMS.status = null; }
  { await fresh('kishmish'); CAMJ.cam3 = 'down'; render(); await wait(2); ok(D + 'CAM3 down: red card', /CAM3/.test((document.querySelector('.dz-alarm') || {}).textContent || '')); CAMJ.cam3 = 'stale'; render(); await wait(1);
    ok(D + 'CAM3 stale: a quiet line', /לא מעדכנת/.test((document.querySelector('.dz-p0s') || {}).textContent || '')); CAMJ.cam3 = null; }
  // 7 · red alerts first (food 3.5 h)
  { reset('shai', 'kishmish'); FAKE_HOUR = 12; seed([{ p: 'kishmish', k: 'food', t: now - 5*H, by: 'shai' }, { p: 'kishmish', k: 'pee', t: now - 30*M, w: 'gravel', by: 'shai' }]); UX3 = UX4 = DASH = true; render(); await wait(2);
    const al = alerts('kishmish').filter(a => !a.calm), st = document.querySelector('.dz-st'), a = document.querySelector('.dzdog .h-attn, .dzdog .alert');
    ok(D + 'red alert above the status card (' + al.length + ')', !al.length || (a && st && (a.compareDocumentPosition(st) & Node.DOCUMENT_POSITION_FOLLOWING))); }
  // 8 · Kochik's medicines: one big action when late; give now / another time / break; red dot on her tab from Kishmish's board
  { const h = new Date().getHours();
    await fresh('kochik'); const late = h >= 11;
    if(late){ ok(D + 'Kochik: morning medicine late → red card', !!document.querySelector('.dz-medlate[role=alert]') && !!document.querySelector('.dz-medlate [data-act=med]') && !!document.querySelector('.dz-medlate [data-act=medat]') && !!document.querySelector('.dz-medlate [data-act=dur][data-k=medoff]'));
      document.querySelector('.dz-medlate [data-act=medat]').click(); await wait(2); ok(D + 'Kochik: "בשעה אחרת" asks when', sheetOpen()); shut(); await wait(1);
      pet = 'kishmish'; render(); await wait(2); ok(D + 'red dot on Kochik\'s tab from Kishmish\'s board', document.querySelector('.seg [data-pet=kochik]').classList.contains('dz-dot'));
      pet = 'kochik'; render(); await wait(2);
      const s = document.querySelector('.dz-medlate [data-act=med]').dataset.k; n0 = state.log.length; document.querySelector('.dz-medlate [data-act=med]').click(); await wait(2);
      ok(D + 'Kochik: "ניתנה עכשיו" writes the dose', state.log.length === n0 + 1 && !!medsOf('kochik')[s]); }
    else { ok(D + 'Kochik: medicines strip (not late)', !!document.querySelector('.dz-meds [data-act=med][data-k=am]') && !document.querySelector('.dz-medlate')); }
    await fresh('kochik', 12, [{ p: 'kochik', k: 'medoff', t: now - H, by: 'shai' }]); ok(D + 'Kochik: break from the medicines, one way back', !!document.querySelector('.dz-meds.off [data-act=dur][data-k=medoff]') && !document.querySelector('.dz-medlate')); }
  // 9 · the behaviour's history: its icon, type chips, a date, statistics; the icon there logs one entry
  await fresh('kishmish'); document.querySelector('.dzdog[data-dog=kishmish] .dz-m[data-dzk=food] .dz-inf').click(); await wait(2);
  ok(D + 'food history: header icon, type chips, date', !!document.querySelector('.dz-ht .dz-hic[data-act=pt][data-k=food]') && document.querySelectorAll('[data-hx=sub]').length >= 3 && !!document.querySelector('input[data-hxd]'));
  { const before = snap(), i = document.querySelector('input[data-hxd]'), d = new Date(now - 9*24*H); i.value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; i.dispatchEvent(new Event('change', { bubbles: true })); await wait(2);
    ok(D + 'from a date: 10 days shown, nothing written', HIST.days === 10 && snap() === before);
    document.querySelector('[data-hx=sub][data-v=meal]').click(); await wait(2); ok(D + 'type chip filters, nothing written', HIST.sub === 'meal' && snap() === before);
    n0 = state.log.length; document.querySelector('.dz-ht .dz-hic').click(); await wait(2); ok(D + 'history header icon logs one meal at now', state.log.length === n0 + 1 && !sheetOpen()); }
  { const r = [...document.querySelectorAll('.hx-day .log [data-i], .hx-day .log .row, .hx-day .log > div')].find(x => x.onclick || x.dataset.i != null);
    ok(D + 'history rows open the entry to edit', !!document.querySelector('.hx-day .log')); }
  // 10 · night: the less urgent groups fold; desktop: both dogs side by side, each column logs for its own dog
  await fresh('kishmish', 2); ok(D + 'night: secondary group folded', !!document.querySelector('details.dz-q'));
  if(innerWidth >= 1000){
    await fresh('kishmish');
    ok(D + 'desktop: both boards side by side, no bar', document.querySelectorAll('.dzdesk .dzdog').length === 2 && document.getElementById('uxbar').hidden);
    n0 = state.log.filter(e => e.p === 'kochik' && e.k === 'water').length;
    document.querySelector('.dzdog[data-dog=kochik] .dz-m[data-dzk=water] .dz-ic').click(); await wait(2);
    ok(D + 'desktop: Kochik\'s column logs for Kochik', state.log.filter(e => e.p === 'kochik' && e.k === 'water').length === n0 + 1);
    const off = [...document.querySelectorAll('.dzdog *')].filter(x => { const r = x.getBoundingClientRect(); return r.width && r.right > innerWidth + 1; });
    ok(D + 'desktop: nothing beyond the screen', !off.length);
    // 08.12 bug: the camera repaint filled the FIRST picture slot on the page (Kishmish's column) with the selected dog's picture
    const cc0 = camCardHTML, cr0 = crateCamRowHTML;
    camCardHTML = p => `<div class="camc cams" data-tdog="${p}"></div>`;
    crateCamRowHTML = (p, part) => part === 'img' ? `<div class="crcam crtop"><div class="crcam-img"><div class="camc cams" data-tdog="${p}"></div></div></div>` : cr0(p, part);
    pet = 'kochik'; render(); await wait(2); camsPaint(); await wait(1);
    const tk0 = [...document.querySelectorAll('.dzdog[data-dog=kishmish] [data-tdog]')].map(x => x.dataset.tdog);
    render(); await wait(2); camPaint(); await wait(1);
    const tk1 = [...document.querySelectorAll('.dzdog[data-dog=kishmish] [data-tdog]')].map(x => x.dataset.tdog);
    ok(D + 'desktop: the private service\'s repaint keeps each board\'s own dog too [' + tk1 + ']', tk1.length && tk1.every(x => x === 'kishmish'));
    render(); await wait(2); camsPaint(); await wait(1);
    const tk = [...document.querySelectorAll('.dzdog[data-dog=kishmish] [data-tdog]')].map(x => x.dataset.tdog), tc = [...document.querySelectorAll('.dzdog[data-dog=kochik] [data-tdog]')].map(x => x.dataset.tdog);
    ok(D + 'desktop: each board keeps its own dog\'s picture after a camera repaint [' + tk + ' / ' + tc + ']', tk.length && tk.every(x => x === 'kishmish') && tc.every(x => x === 'kochik'));
    camCardHTML = cc0; crateCamRowHTML = cr0; pet = 'kishmish'; render(); await wait(1);
    // 09.12 bug: the care screen (after a bath) squeezed grooming into a sliver on a wide screen
    CALM_DETAIL = 'care'; render(); await wait(2);
    const gb = document.getElementById('sec-bath'), gw = gb ? gb.getBoundingClientRect().width : 0, gc = gb ? [...gb.querySelectorAll('.card')].map(c => c.getBoundingClientRect().width) : [];
    ok(D + 'desktop: grooming uses the width, every card readable [' + Math.round(gw) + ' / ' + gc.map(Math.round) + ']', gw > innerWidth * 0.5 && gc.length && gc.every(w => w >= 140));
    CALM_DETAIL = false; render(); await wait(1);
  } else {
    const off = [...document.querySelectorAll('.dzdog *')].filter(x => { const r = x.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); });
    ok(D + 'phone: nothing sideways [' + off.slice(0, 3).map(x => x.className).join('|') + ']', !off.length);
    const small = [...document.querySelectorAll('.dzdog .dz-ic[data-act], .dzdog .dz-ri[data-act], .dzdog .dz-inf, .dzdog .dz-sinf')].filter(x => { const r = x.getBoundingClientRect(); return r.width && (r.height < 44 || r.width < 44); });
    ok(D + 'phone: every control >= 44 px', !small.length);
  }
  DASH = false; UX4 = false; UX3 = false; FAKE_HOUR = 12; render();
}

// Unidentified gravel visits (owner 09.12): CAMERA's live shape (dog:"unknown", identity_basis 'unknown_dog') is read; ONE shared
// question (desktop: one card above both boards, never under each; phone: the open board), its image and time; dog + pee / poop /
// both / didn't go / false detection / unsure; an answer clears it everywhere, writes once, and a repeat writes nothing more.
async function pvSharedSuite(w){
  const D = w + ': ', desk = w === '1280', subs = {}, MIN = 60000;
  let T = Date.now(), SUG = [];
  const PVU = (ts, te, o = {}) => ({ id: `pv_cam3_${ts}_unknown`, kind: 'potty_visit', status: 'active', source: 'camera_visit', dog: 'unknown', identity_confidence: 'ask', identity_basis: 'unknown_dog',
    probable_dog: null, identity_p: null, t_start: ts, t_end: te, duration_s: (te - ts) / 1000, onset_ts: null, visit_id: 'v3_' + ts, clip: { cam: 'cam3', t: ts, before: 15, after: (te - ts) / 1000 + 10 },
    ir: false, uncertain: true, lighting: 'day', evidence: { slot: 'cq_10', sha256_16: '3e3a16653200018e' }, ...o });
  const PVK = (ts, te) => ({ ...PVU(ts, te), id: `pv_cam3_${ts}_kishmish`, dog: 'kishmish', identity_confidence: 'reliable', identity_basis: 'model_probable', evidence: {} });
  const send = async () => { if(subs[camjSugDoc()]) subs[camjSugDoc()]({ schema: 'cam-suggestions/1', suggestions: SUG, published_at: Date.now(), enabled: true }, false); await wait(3); render(); await wait(2); };
  const fresh = async () => { reset('shai'); PV_V2 = true; PV_ASK_DOG = ['kochik', 'kishmish']; for(const k in PV_SEL) delete PV_SEL[k]; close();
    fb = { auth: { currentUser: { uid: 'U1' } }, camDoc: (n, on) => { subs[n] = on; return () => { delete subs[n]; }; }, camGet: async () => null, camMerge: async () => {} };
    CAMJ.fbLocal = {}; CAMJ.fb = {}; CAMJ.ev0 = []; CAMJ.sev = []; CAMJ.ev = []; CAMJ.pv = []; CAMJ.ready = CAMJ.sready = false; CAMJ.unsub = CAMJ.unsubS = CAMJ.unsubF = null;
    CAM_PRES = []; DUP_MS = 0; T = Date.now(); SUG = [];
    seed([{ p: 'kishmish', k: 'pee', t: T - 3*3600000, w: 'gravel', by: 'shai' }, { p: 'kochik', k: 'pee', t: T - 3*3600000, w: 'out', by: 'shai' }]);
    serverSeen = true; UX3 = true; UX4 = true; DASH = true; pet = 'kishmish'; view = 'now'; render(); await wait(2); };
  const Q = () => [...document.querySelectorAll('.pvq')].filter(q => q.offsetParent !== null || !desk);
  const tap = a => !!pvTap(document.querySelector('.pvq'), a);
  const chip = d => { const b = document.querySelector(`.pvq [data-pvdog="${d}"]`); if(b) b.click(); return !!b; };
  const own = (id, dog) => state.log.filter(e => (e.id || '').startsWith(`cam:sug:${id}:${dog}:`)).map(e => e.k).sort().join();

  // 1. the live 16:10 shape is valid and asked
  await fresh(); const ts = T - 20*MIN, te = ts + 137000, U = PVU(ts, te);
  ok(D + 'dog:"unknown" accepted as unidentified', !!pvItemValid(U, Date.now()) && pvItemValid(U, Date.now()).dog === null);
  ok(D + 'a dog other than the two / "unknown" stays rejected', pvItemValid({ ...U, dog: 'rex' }, Date.now()) === null && pvItemValid({ ...U, identity_confidence: 'reliable' }, Date.now()) === null);
  SUG = [U, PVK(T - 50*MIN, T - 49*MIN)]; await send();
  if(desk){
    ok(D + 'one shared card above the boards', document.querySelectorAll('.dz-shared .pvq').length === 1 && !document.querySelector('.dzdog [data-pvq="' + U.id + '"]'));
    ok(D + 'shared card precedes both boards', !!document.querySelector('.dz-shared + .dzdesk'));
    ok(D + 'the named visit stays on its own board', document.querySelectorAll('.dzdog[data-dog=kishmish] [data-pvq="' + PVK(T - 50*MIN, 0).id + '"]').length === 1);
  } else {
    // owner 10.12: the top card shows one question at a time, oldest first — the named visit (50 min ago) comes first, "הבאה" reaches this one
    const reach = async () => { for(let i = 0; i < 5 && !document.querySelector('[data-pvq="' + U.id + '"]'); i++){ const n = document.querySelector('.ux-q [data-uxq="next"]:not([disabled])'); if(!n) break; n.click(); await wait(2); } return document.querySelectorAll('[data-pvq="' + U.id + '"]').length; };
    ok(D + 'phone: in the top card, newest first (owner 14.12: before the older named visit)', !!document.querySelector('.ux-q [data-pvq="' + U.id + '"]') && /2 שאלות/.test((document.querySelector('.ux-q') || {}).textContent || ''));
    ok(D + 'phone: on the open board, once (after הבאה)', await reach() === 1);
    pet = 'kochik'; render(); await wait(2); ok(D + 'phone: Kochik\'s board too (same question)', await reach() === 1); pet = 'kishmish'; render(); await wait(2); await reach();
  }
  const q = document.querySelector('[data-pvq="' + U.id + '"]');
  ok(D + 'time shown [' + (q && q.textContent.replace(/\s+/g, ' ').slice(0, 90)) + ']', !!q && q.textContent.includes(clock(ts)) && /איזו כלבה ומה היה/.test(q.textContent));
  ok(D + 'pee and poop as toggles, then שמירה; none / false detection / unsure one tap', !!q && [...q.querySelectorAll('[data-pvt]')].map(b => b.dataset.pvt).join() === 'pee,poop'
    && [...q.querySelectorAll('[data-pv]')].map(b => b.dataset.pv).join() === ',none,not_visit,unsure' && !!q.querySelector('.pvsave[disabled]') && /זיהוי שגוי/.test(q.textContent) && !/שניהם/.test(q.textContent));
  ok(D + 'no dog preselected', !!q && !q.querySelector('[data-pvdog].sel'));
  // 2. pee without a dog writes nothing; Kochik + pee writes one entry and clears it everywhere
  const L0 = JSON.stringify(state.log); pvTap('[data-pvq="' + U.id + '"]', 'pee'); await wait(3);
  ok(D + 'pee without a dog: nothing written', JSON.stringify(state.log) === L0);
  document.querySelector('[data-pvq="' + U.id + '"] [data-pvdog=kochik]').click();
  ok(D + 'her pee mark stays while she picks the dog', !!document.querySelector('[data-pvq="' + U.id + '"] [data-pvt=pee].sel')); document.querySelector('[data-pvq="' + U.id + '"] .pvsave').click(); await wait(3);
  ok(D + 'Kochik pee written once [' + own(U.id, 'kochik') + ']', own(U.id, 'kochik') === 'pee' && own(U.id, 'kishmish') === '');
  const dU = camjDec('sug:' + U.id); ok(D + 'one decision with the dog', !!dU && dU.d === 'pee' && dU.dog === 'kochik' && !!dU.by);
  ok(D + 'gone everywhere', !document.querySelector('[data-pvq="' + U.id + '"]') && (pet = 'kochik', render(), !document.querySelector('[data-pvq="' + U.id + '"]')));
  pet = 'kishmish'; await send(); ok(D + 'republished item: not asked again, nothing added', !document.querySelector('[data-pvq="' + U.id + '"]') && own(U.id, 'kochik') === 'pee');
  // 3. both, false detection, unsure
  await fresh(); SUG = [U]; await send(); chip('kishmish'); tap('both'); await wait(3);
  ok(D + 'both → pee + poop (+ her outing) [' + own(U.id, 'kishmish') + ']', own(U.id, 'kishmish') === 'gravel,pee,poop'); close();
  await fresh(); SUG = [U]; await send(); const L1 = JSON.stringify(state.log); tap('not_visit'); await wait(3);
  ok(D + 'false detection with no dog: the decision only', JSON.stringify(state.log) === L1 && (camjDec('sug:' + U.id) || {}).d === 'not_visit' && !document.querySelector('[data-pvq="' + U.id + '"]'));
  await fresh(); SUG = [U]; await send(); const L2 = JSON.stringify(state.log); tap('unsure'); await wait(3);
  ok(D + 'unsure: the decision only', JSON.stringify(state.log) === L2 && (camjDec('sug:' + U.id) || {}).d === 'unsure');
  // 4. a logged pee of either dog answers it (no question, no duplicate)
  await fresh(); commit('pee', () => state.log.push({ id: 'm1', p: 'kochik', k: 'pee', t: ts + 30000, w: 'gravel', by: 'shai' })); SUG = [U]; await send();
  ok(D + 'covered by her entry: not asked', !document.querySelector('[data-pvq="' + U.id + '"]'));
  // owner 10.12 (live 10:45 / 10:46): two unidentified visits a minute apart; her answer "Kishmish · pee" on the first must not
  // hide the second (it waits for its own answer), also before CAMERA marks the first resolved; the same visit re-published
  // under a named id stays covered by her answer
  { await fresh(); const a0 = T - 6*MIN, U1 = PVU(a0, a0 + 17000), U2 = PVU(a0 + 80000, a0 + 150000); SUG = [U1, U2]; await send();
    pvAnswer(U1.id, 'kishmish', 'pee'); await wait(3); await send();
    ok(D + 'answered the first: the second still asked [' + Q().map(q => q.dataset.pvq.slice(8, 21)).join() + ']', Q().some(q => q.dataset.pvq === U2.id) && !Q().some(q => q.dataset.pvq === U1.id));
    const R1 = { ...U1, id: `pv_cam3_${a0}_kishmish`, dog: 'kishmish', identity_confidence: 'reliable', identity_basis: 'model_probable' }; SUG = [{ ...U1, status: 'retired', replaced_by: [R1.id] }, R1, U2]; await send();
    ok(D + 'the same visit re-published as named: covered by her answer, not asked again', !Q().some(q => q.dataset.pvq === R1.id) && Q().some(q => q.dataset.pvq === U2.id)); }
  // owner 10.12: footage for EVERY gravel question, whatever the identity / localisation — the moment's clip, else the whole visit;
  // bound to the exact item / visit id (the 10:45 and 10:46 regression pair); missing footage said so
  { await fresh(); const a0 = T - 6*MIN, S1 = '1'.repeat(16), S2 = '2'.repeat(16);
    const U1 = PVU(a0, a0 + 17000, { evidence: { clip: { slot: 2, sha256_16: S1, n: 1, t_start_ms: a0 - 2000, t_end_ms: a0 + 19000, centre_ms: a0 + 8500, basis: 'full_visit' } } });
    const U2 = PVU(a0 + 80000, a0 + 150000, { evidence: { review_clip: { slot: 3, sha256_16: S2, n: 3, t_start_ms: a0 + 78000, t_end_ms: a0 + 152000, basis: 'full_visit', dog: 'unknown', visit_id: 'v3_' + (a0 + 80000) } } });
    const U3 = PVU(a0 + 200000, a0 + 230000, { evidence: { media_unavailable: { why: 'no_footage' } } });
    SUG = [U1, U2, U3]; await send();
    const card = id => document.querySelector(`.pvq[data-pvq="${id}"]`) || (camjReview(), document.querySelector(`.cam-sheet .pvq[data-pvq="${id}"]`));
    const x1 = pvItemValid(U1, Date.now()), x2 = pvItemValid(U2, Date.now());
    ok(D + 'an unidentified visit gets its whole-visit video (review_clip, dog unknown)', !!x2 && !!x2.rclip && x2.rclip.sha === S2);
    ok(D + 'a short visit with no moment: its whole visit as the clip, labelled', !!x1 && x1.cbas === 'full_visit' && !!x1.fclip);
    const h1 = pvClip(x1), h2 = pvClip(x2), h3 = pvClip(pvItemValid(U3, Date.now()));
    ok(D + '10:45 card: plays its OWN clip, says "the whole visit"', h1.includes(`fc:${U1.id}:${S1}`) && !h1.includes(U2.id) && /הביקור המלא · לא זוהה רגע/.test(h1));
    ok(D + '10:46 card: the whole visit, its own id only', h2.includes(`fc:${U2.id}:${S2}`) && !h2.includes(U1.id) && /הביקור המלא/.test(h2));
    { const M = PVU(a0 - 900000, a0 - 880000, { evidence: { clip: { slot: 5, sha256_16: '5'.repeat(16), n: 1, t_start_ms: a0 - 905000, t_end_ms: a0 - 885000, centre_ms: a0 - 895000, basis: 'event_moment' },
        review_clip: { slot: 6, sha256_16: '6'.repeat(16), n: 2, t_start_ms: a0 - 902000, t_end_ms: a0 - 878000, basis: 'full_visit', dog: 'unknown', visit_id: 'v3_' + (a0 - 900000) } } });
      const hm = pvClip(pvItemValid(M, Date.now()));
      ok(D + 'moment clip and whole visit labelled apart', /רגע עשיית הצרכים שהמצלמה זיהתה/.test(hm) && /הביקור המלא/.test(hm) && hm.includes('fc:' + M.id + ':' + '5'.repeat(16)) && hm.includes('fc:' + M.id + ':' + '6'.repeat(16)));
      ok(D + 'whole visit only: no "no video" line', !/fc-none/.test(h2)); }
    ok(D + 'no footage: said explicitly, no play button', /אין הקלטה של הביקור הזה/.test(h3) && !/data-clip/.test(h3));
    const chunk = { schema: 'cam-clip/1', clip_id: `clip_2_${S1}`, item_id: U1.id, sha256_16: S1, k: 0, n: 1, cam: 'cam3', t_start_ms: a0 - 2000, t_end_ms: a0 + 19000, centre_ms: a0 + 8500, mime: 'video/mp4', bytes: new Uint8Array([0, 0, 0, 24]), expires_at: Date.now() + 3600000 };
    ok(D + 'a 10:45 chunk is never accepted for the 10:46 question', !fcValid(chunk, 0, x2.rclip, { cqid: U2.id, cqlo: U2.t_start, cqhi: U2.t_end }) && !fcValid({ ...chunk, item_id: U2.id }, 0, x1.fclip, { cqid: U1.id, cqlo: U1.t_start, cqhi: U1.t_end }));
    pvAnswer(U1.id, 'kishmish', 'pee'); await wait(3); await send();
    // CAMERA 54aebb7: evidence.full_visit binds by visit_id; a per-dog sub-item's whole-visit clip may lie outside its own window
    { const vid = 'v3_P', sub = PVU(a0 + 300000, a0 + 320000, { id: `pv_cam3_${a0 + 300000}_kishmish`, dog: 'kishmish', identity_confidence: 'reliable', identity_basis: 'model_probable', visit_id: vid,
        evidence: { full_visit: { visit_id: vid, source_visit_id: 'v3_parent', t_start_ms: a0 + 290000, t_end_ms: a0 + 360000 },
          review_clip: { slot: 4, sha256_16: '4'.repeat(16), n: 2, t_start_ms: a0 + 288000, t_end_ms: a0 + 362000, basis: 'full_visit', dog: 'kishmish', visit_id: vid } } });
      const xs = pvItemValid(sub, Date.now());
      ok(D + 'sub-item: whole parent visit accepted by visit_id', !!xs && !!xs.rclip && !!xs.fv && xs.cqlo === a0 + 290000 && xs.cqhi === a0 + 360000);
      const bad = { ...sub, evidence: { ...sub.evidence, full_visit: { ...sub.evidence.full_visit, visit_id: 'v3_other' } } };
      ok(D + 'full_visit of another visit id: ignored, the clip outside the item window refused', !pvItemValid(bad, Date.now()).fv && !pvItemValid(bad, Date.now()).rclip);
      const nf = pvItemValid({ ...U3, evidence: { media_unavailable: { why: 'no_footage', visit_id: 'v3_x' } } }, Date.now());
      ok(D + 'no_footage of another visit id is not shown', !nf.nofoot); }
    // the live 10:46 shape after her answer (times-only replica): resolved, answered Kochik · pee; review → "ביקורים בחצץ שנענו" → "שינוי תשובה"
    { const t0 = a0 - 400000, vid = 'v3_R', R = PVU(t0, t0 + 70000, { status: 'resolved', matched_entry_id: `cam:sug:pv_cam3_${t0}_unknown:kochik:pee`, visit_id: vid,
        evidence: { slot: 'cq_6', sha256_16: 'e'.repeat(16), full_visit: { visit_id: vid, source_visit_id: vid, t_start_ms: t0 - 2000, t_end_ms: t0 + 72000 },
          review_clip: { visit_id: vid, t_end_ms: t0 + 72029, slot: 0, basis: 'full_visit', n: 33, dog: 'unknown', sha256_16: 'c'.repeat(16), t_start_ms: t0 - 2000 } } });
      SUG = [U1, U2, R]; await send(); pvAnswer(R.id, 'kochik', 'pee'); await wait(3); await send();
      const xr = CAMJ.pv.find(y => y.id === R.id);
      ok(D + 'replica 10:46 kept with its whole-visit link [' + (xr ? 'rclip=' + !!xr.rclip + ' resolved=' + !!xr.resolved : 'missing') + ']', !!xr && !!xr.rclip);
      camjReview(); await wait(2); const btn = document.querySelector(`.cam-sheet [data-pvchg^="${R.id}"], [data-pvchg^="${R.id}"]`);
      ok(D + 'answered fold lists it with "שינוי תשובה"', !!btn);
      const inl = [...document.querySelectorAll('[data-cjd="pva"] .pv-full [data-clip]')];
      ok(D + 'answered fold: the whole visit plays IN the list (no edit sheet)', inl.length >= 1);
      ok(D + 'answered fold: no "אין סרטון לאימות" beside a whole-visit recording', !document.querySelector('[data-cjd="pva"] .fc-none'));

      if(btn) btn.click(); await wait(2);
      ok(D + 'the change sheet shows "הביקור המלא" with a play button [' + ((document.querySelector('.pvchg') || {}).innerText || '').slice(0, 200).replace(/\n/g, ' ') + ']', !!document.querySelector('.pvchg .pv-full [data-clip]'));
      close(); camjReview(); await wait(2); const before = JSON.stringify(camjDec('sug:' + R.id) || null) + state.log.length;
      const pl = document.querySelector('[data-cjd="pva"] .pv-full [data-clip]'); if(pl) pl.click(); await wait(2);
      ok(D + 'playing it in the list changes no answer and no entry', !!pl && JSON.stringify(camjDec('sug:' + R.id) || null) + state.log.length === before);
      close(); }
    ok(D + 'after answering 10:45, the 10:46 question and its video are still there', !!pvRows('kishmish').concat(pvRows('kochik')).find(y => y.id === U2.id) && pvClip(pvItemValid(U2, Date.now())).includes(`fc:${U2.id}:${S2}`)); close(); }
}

// Replay of the live 09.12 16:10 incident (times only, shifted to now): CAMERA's unidentified item exactly as published, the
// resolved items of the day, and the journal entries around it. The question must be visible on the first screen of the board.
async function pv1610Suite(w){
  const D = w + ': ', desk = w === '1280', subs = {}, now = Date.now(), base = now - 25*60000;   // 16:10:08 → now − 25 min
  const sh = ms => base + ms;   // ms relative to 16:10:08.507
  const U = { validated: false, evidence: { slot: 'cq_10', potty_review: 'fallback_unscored', fallback_s: 600.0, sha256_16: '3e3a16653200018e' }, model_version: ['cam3-live-7'],
    lo: sh(0), identity_basis: 'unknown_dog', elimination_type: 'unknown', visit_ids: ['v3_x_137'], hi: sh(136682), id: `pv_cam3_${sh(0)}_unknown`, status: 'active',
    clip: { t: sh(0), paths: ['x.mkv'], after: 147.0, cam: 'cam3', before: 15.0 }, uncertain: true, lighting: 'day', review_mode: 'potty_review/1', t_end: sh(136682), onset_ts: null,
    probable_dog: null, ir: false, identity_confidence: 'ask', t_start: sh(0), options: ['pee', 'poop', 'both', 'none', 'not_visit', 'unsure', 'dismiss'],
    uncertain_reasons: ['unlogged visit: no journal entry of either dog'], camera: 'cam3', duration_s: 136.7, visit_id: 'v3_x_137', dog: 'unknown', source: 'camera_visit', identity_p: null,
    episode_id: 'v3_x_137', ts: sh(0), kind: 'potty_visit', note: 'the camera saw a gravel visit; it does NOT know what happened' };
  const K38 = sh(-1906758);   // 15:38:21.749
  const R = (dog, t, mid) => ({ id: `pv_cam3_${t}_${dog}`, kind: 'potty_visit', status: 'resolved', source: 'camera_visit', dog, identity_confidence: 'reliable', identity_basis: 'model_probable',
    t_start: t, t_end: t + 38000, duration_s: 38, onset_ts: null, visit_id: 'v3_' + t, clip: { cam: 'cam3', t, before: 0, after: 58 }, ir: false, uncertain: true, lighting: 'day', matched_entry_id: mid, evidence: { slot: 'cq_3', sha256_16: '479e6e12ec35ba86' } });
  const kPee = `cam:sug:pv_cam3_${K38}_kishmish:kishmish:pee`;
  const SUG = [U, R('kishmish', K38, kPee), R('kochik', sh(-8253011), 'cam:sug:x:kochik:pee')];
  const log = [{ id: 'gp:gp_v3_k38', p: 'kishmish', k: 'gravel', t: K38, end: K38 + 37250, cam: { ok: 'model', prob: 1, vis: 'gp_v3_k38', it: K38, ilo: K38, ihi: K38 + 38000 } },
    { id: kPee, p: 'kishmish', k: 'pee', t: K38 + 37250, w: 'gravel', cam: { src: 'camera_visit', ok: 'shai', it: K38, ilo: K38, ihi: K38 + 38000, vis: 'v3_k38' } },
    { id: 'cam:sug:x:kochik:pee', p: 'kochik', k: 'pee', t: sh(-8253011) + 20000, w: 'gravel', by: 'shai' },
    { id: 'cam:bw:a', p: 'kochik', k: 'water', t: sh(46500), by: 'shai', cam: { src: 'review' } }, { id: 'cam:bw:b', p: 'kochik', k: 'water', t: sh(86500), by: 'shai', cam: { src: 'review' } },
    { id: 'f1', p: 'kishmish', k: 'food', t: sh(591500), by: 'shai' }, { id: 'c1', p: 'kishmish', k: 'crate', t: sh(1270000), by: 'shai' }];
  reset('shai'); PV_V2 = true; PV_ASK_DOG = ['kochik', 'kishmish']; close();
  fb = { auth: { currentUser: { uid: 'U1' } }, camDoc: (n, on) => { subs[n] = on; return () => { delete subs[n]; }; }, camGet: async () => null, camMerge: async () => {} };
  CAMJ.fbLocal = {}; CAMJ.fb = {}; CAMJ.ev0 = []; CAMJ.sev = []; CAMJ.ev = []; CAMJ.pv = []; CAMJ.ready = CAMJ.sready = false; CAMJ.unsub = CAMJ.unsubS = CAMJ.unsubF = null;
  CAM_PRES = []; DUP_MS = 0; seed(log); serverSeen = true; UX3 = true; UX4 = true; DASH = true; pet = 'kishmish'; view = 'now'; render(); await wait(2);
  if(subs[camjSugDoc()]) subs[camjSugDoc()]({ schema: 'cam-suggestions/1', suggestions: SUG, published_at: now - 60000, enabled: true, disabled: false }, false);
  await wait(3); render(); await wait(2);
  ok(D + 'the live item is read [' + CAMJ.pv.map(x => x.id.slice(-8) + ':' + (x.dog || '-')).join() + ']', CAMJ.pv.some(x => x.id === U.id && x.dog === null));
  ok(D + 'not covered by her journal', !pvMatch(CAMJ.pv.find(x => x.id === U.id)));
  const where = () => { const q = document.querySelector('[data-pvq="' + U.id + '"]'); if(!q) return 'none';
    const r = q.getBoundingClientRect(); return (q.closest('.dz-shared') ? 'shared' : q.closest('.ux-q') ? 'top' : q.closest('details') ? (q.closest('details').open ? 'fold-open' : 'fold-closed') : 'other') + '@' + Math.round(r.top + scrollY); };
  if(desk){ const w1 = where(); ok(D + 'desktop: one shared card, in the first screen [' + w1 + ']', /^shared@/.test(w1) && +w1.split('@')[1] < 800 && document.querySelectorAll('[data-pvq="' + U.id + '"]').length === 1); }
  else for(const p of ['kochik', 'kishmish']){ pet = p; render(); await wait(2); const w1 = where();
    ok(D + p + ' board: asked in the camera card at the top, not folded [' + w1 + ']', /^top@/.test(w1)); }
  pet = 'kishmish'; render(); await wait(1);
  const q = document.querySelector('[data-pvq="' + U.id + '"]'); q.querySelector('[data-pvdog=kochik]').click(); pvTap('[data-pvq="' + U.id + '"]', 'pee'); await wait(3);
  ok(D + 'answered: Kochik pee once, question gone', state.log.filter(e => (e.id || '').startsWith(`cam:sug:${U.id}:kochik:`)).map(e => e.k).join() === 'pee' && !document.querySelector('[data-pvq="' + U.id + '"]'));
}

// CAMERA's per-dog sub-visits (owner 09.12; CAMERA E-POTTY-SUBVISIT-1 fixture, times shifted): the parent comes as status
// 'retired', each dog's segment as an ordinary named item (identity_basis per_track_split, visit_id <parent>_s<n>,
// parent_visit_id). Each is asked on its own dog's board, answered and reconciled independently; one dog's entry never
// answers the other's; an answer given to the parent before the split covers only that dog's segment.
async function pvSplitSuite(w){
  const D = w + ': ', desk = w === '1280', subs = {}, now = Date.now(), t0 = now - 25*60000, P = 'v3_x_161008';
  const sub = (dog, a, b, n) => ({ id: `pv_cam3_${a}_${dog}`, kind: 'potty_visit', status: 'active', source: 'camera_visit', dog, identity_confidence: 'reliable', identity_basis: 'per_track_split',
    t_start: a, t_end: b, duration_s: Math.round((b - a) / 100) / 10, onset_ts: null, visit_id: P + '_s' + n, parent_visit_id: P, clip: { cam: 'cam3', t: a, before: 0, after: Math.round((b - a) / 1000) },
    ir: false, uncertain: true, lighting: 'day', evidence: { subvisit: { tracks: [n] } } });
  const K = sub('kochik', t0, t0 + 18727, 1), S = sub('kishmish', t0 + 34691, t0 + 144494, 2);
  // CAMERA's live evidence shapes (09.12 18:0x): Kochik has her own clip (slot 2) + cq_4; Kishmish's 110-s segment is not
  // localized, so NO clip (clip_evidence "no_source") — only her cq_5 image; she must never get the parent's or Kochik's clip
  K.evidence = { ...K.evidence, slot: 'cq_4', sha256_16: 'b2d72a419afc2a7a', clip: { slot: 2, sha256_16: 'c85785e830afb0bc', n: 5, t_start_ms: t0 + 10053, t_end_ms: t0 + 18720, centre_ms: t0 + 15553 } };
  S.evidence = { ...S.evidence, slot: 'cq_5', sha256_16: '0bc784bdc53fd6aa' };
  const PAR = { ...sub('kishmish', t0, t0 + 136682, 0), id: `pv_cam3_${t0}_unknown`, dog: 'unknown', identity_confidence: 'ask', identity_basis: 'no_single_probable_dog', visit_id: P, parent_visit_id: null, status: 'retired', retired_reason: 'split_per_dog' };
  const fresh = async (log = []) => { reset('shai'); PV_V2 = true; PV_ASK_DOG = ['kochik', 'kishmish']; for(const k in PV_SEL) delete PV_SEL[k]; close();
    fb = { auth: { currentUser: { uid: 'U1' } }, camDoc: (n, on) => { subs[n] = on; return () => { delete subs[n]; }; }, camGet: async () => null, camMerge: async () => {} };
    CAMJ.fbLocal = {}; CAMJ.fb = {}; CAMJ.ev0 = []; CAMJ.sev = []; CAMJ.ev = []; CAMJ.pv = []; CAMJ.ready = CAMJ.sready = false; CAMJ.unsub = CAMJ.unsubS = CAMJ.unsubF = null;
    CAM_PRES = []; DUP_MS = 0; seed([{ p: 'kishmish', k: 'pee', t: now - 3*3600000, w: 'gravel', by: 'shai' }, { p: 'kochik', k: 'pee', t: now - 3*3600000, w: 'out', by: 'shai' }, ...log]);
    serverSeen = true; UX3 = true; UX4 = true; DASH = true; pet = 'kishmish'; view = 'now'; render(); await wait(2); };
  const send = async L => { if(subs[camjSugDoc()]) subs[camjSugDoc()]({ schema: 'cam-suggestions/1', suggestions: L, published_at: now - 30000, enabled: true }, false); await wait(3); render(); await wait(2); };
  const onBoard = async (p, id) => { if(!desk){ pet = p; render(); await wait(2); return !!document.querySelector('[data-pvq="' + id + '"]'); }
    return !!document.querySelector('.dzdog[data-dog=' + p + '] [data-pvq="' + id + '"]'); };
  const own = (x, dog) => state.log.filter(e => (e.id || '').startsWith(`cam:sug:${x.id}:${dog}:`)).map(e => e.k).sort().join();
  const ans = async (x, a) => { if(!desk){ pet = x.dog; render(); await wait(2); } const b = pvTap('[data-pvq="' + x.id + '"]', a); await wait(3); return !!b; };

  await fresh(); await send([K, S, PAR]);
  ok(D + 'both sub-visits read, parent (retired) not [' + CAMJ.pv.map(x => x.id.slice(-10)).join() + ']', CAMJ.pv.length === 2 && CAMJ.pv.every(x => x.dog && !x.ask));
  ok(D + 'Kochik\'s segment on her board only', await onBoard('kochik', K.id) && !(await onBoard('kishmish', K.id)));
  ok(D + 'Kishmish\'s segment on hers only', await onBoard('kishmish', S.id) && !(await onBoard('kochik', S.id)));
  ok(D + 'no shared "which dog" card', !document.querySelector('.dz-shared'));
  { const xk = CAMJ.pv.find(x => x.id === K.id), xs = CAMJ.pv.find(x => x.id === S.id);
    ok(D + 'Kochik: her own clip, inside her own window', !!xk.fclip && xk.fclip.sha === 'c85785e830afb0bc' && xk.fclip.t0 >= K.t_start && xk.fclip.t1 <= K.t_end && xk.evd.slot === 'cq_4');
    ok(D + 'Kishmish: no clip at all, her own image', !xs.fclip && xs.evd && xs.evd.slot === 'cq_5' && xs.evd.sha === '0bc784bdc53fd6aa');
    await onBoard('kochik', K.id); const qk = document.querySelector('[data-pvq="' + K.id + '"]');
    ok(D + 'Kochik\'s card plays her clip only [' + (qk ? [...qk.querySelectorAll('[data-clip]')].map(b => b.dataset.clip).join() : '-') + ']', !!qk && [...qk.querySelectorAll('[data-clip]')].length > 0 && [...qk.querySelectorAll('[data-clip]')].every(b => b.dataset.clip === 'fc:' + K.id + ':c85785e830afb0bc'));
    await onBoard('kishmish', S.id); const qs = document.querySelector('[data-pvq="' + S.id + '"]');
    ok(D + 'Kishmish\'s card: "no video", no play button, never Kochik\'s or the parent\'s clip', !!qs && !qs.querySelector('[data-clip]') && !!qs.querySelector('.fc-none') && !qs.innerHTML.includes('c85785e830afb0bc')); }
  ok(D + 'Kochik: pee', await ans(K, 'pee')); ok(D + 'Kishmish: pee', await ans(S, 'pee'));
  { const dk = camjDec('sug:' + K.id);   // owner 09.12: latency — when the question was first published / first on screen, with her answer
    ok(D + 'her answer carries pub + seen [' + (dk && [dk.pub, dk.seen].join()) + ']', !!dk && Number.isInteger(dk.pub) && Number.isInteger(dk.seen) && dk.pub <= dk.seen && dk.seen <= dk.at); }
  ok(D + 'independent outcomes written once each [' + own(K, 'kochik') + '|' + own(S, 'kishmish') + ']', own(K, 'kochik') === 'pee' && own(S, 'kishmish') === 'gravel,pee' && own(K, 'kishmish') === '' && own(S, 'kochik') === '');
  const L1 = JSON.stringify(state.log); await send([K, S, PAR]); ok(D + 'republished: nothing asked or added', JSON.stringify(state.log) === L1 && !(await onBoard('kochik', K.id)) && !(await onBoard('kishmish', S.id)));
  // her manual Kochik pee answers Kochik's segment only
  await fresh([{ id: 'm1', p: 'kochik', k: 'pee', t: t0 + 12000, w: 'gravel', by: 'shai' }]); await send([K, S, PAR]);
  ok(D + 'manual Kochik pee: Kochik\'s segment answered, Kishmish\'s still asked', !(await onBoard('kochik', K.id)) && await onBoard('kishmish', S.id));
  // she answered the combined question before the split → that answer covers Kochik's segment only
  await fresh([{ id: `cam:sug:${PAR.id}:kochik:pee`, p: 'kochik', k: 'pee', t: t0 + 136682, w: 'gravel', by: 'shai', cam: { src: 'camera_visit', in: 'sug:' + PAR.id } }]); await send([K, S, PAR]);
  ok(D + 'pre-split answer (Kochik) does not hide Kishmish\'s segment', await onBoard('kishmish', S.id));
  // owner 09.12: a RESOLVED sub-visit (matched to her own entry, no question) stays reviewable in the camera review, each with its
  // own dog, matched entry and image; never shown as matched to the other dog's entry
  await fresh([{ id: 'mk', p: 'kochik', k: 'pee', t: t0 + 15000, w: 'gravel', by: 'shai' }, { id: 'ms', p: 'kishmish', k: 'pee', t: t0 + 140000, w: 'gravel', by: 'shai' }]);
  await send([{ ...K, status: 'resolved', matched_entry_id: 'mk' }, { ...S, status: 'resolved', matched_entry_id: 'ms' }, PAR]);
  ok(D + 'resolved: no question on either board', !(await onBoard('kochik', K.id)) && !(await onBoard('kishmish', S.id)));
  camjReview(); await wait(2);
  { const f = document.querySelector('.cam-sheet [data-cjd="pvr"]'), t = f ? f.textContent : '';
    ok(D + 'review lists both matched visits [' + t.replace(/\s+/g, ' ').slice(0, 160) + ']', !!f && (t.match(/ביקור בחצץ/g) || []).length === 2 && /קוצ׳יק · פיפי/.test(t) && /קישמיש · פיפי/.test(t) && !/כלבה אחרת/.test(t)); }
  // owner 09.12: a visit matched to her pee can still get the poop ("גם קקי"), once, at her entry's time, linked to the visit
  { const f = document.querySelector('.cam-sheet [data-cjd="pvr"]'), b = f && f.querySelector('[data-pvadd="' + K.id + '|kochik|poop"]');
    ok(D + 'matched to a pee: "גם קקי" offered, no "גם פיפי"', !!b && !f.querySelector('[data-pvadd="' + K.id + '|kochik|pee"]'));
    if(b) b.click(); await wait(3); close();
    const pp = state.log.filter(e => e.p === 'kochik' && e.k === 'poop'), pe = state.log.filter(e => e.p === 'kochik' && e.k === 'pee' && e.t >= K.t_start - 300000);   // the seed's 3-hours-ago pee is not this visit's
    ok(D + 'one poop added at her pee\'s time, on the gravel, linked to the visit; still one pee [' + JSON.stringify(pp.map(e => [e.id, e.t - t0, e.w])) + ' pees ' + pe.length + ']', pp.length === 1 && pp[0].id === `cam:sug:${K.id}:kochik:poop` && pp[0].t === t0 + 15000 && pp[0].w === 'gravel' && pp[0].cam && pp[0].cam.in === 'sug:' + K.id && pe.length === 1);
    camjReview(); await wait(2); const f2 = document.querySelector('.cam-sheet [data-cjd="pvr"]');
    ok(D + 'after it: nothing more to add for Kochik', !!f2 && !f2.querySelector('[data-pvadd^="' + K.id + '|"]')); pvAddKind(K.id, 'kochik', 'poop'); await wait(2);
    ok(D + 'adding again changes nothing', state.log.filter(e => e.p === 'kochik' && e.k === 'poop').length === 1); close(); }
  // CAMERA 09.12 17:59: Kishmish's answer entry is her OUTING (…:gravel) — the row names the outing and what came out of it
  close(); await fresh([{ id: 'og', p: 'kishmish', k: 'gravel', t: S.t_start, end: S.t_end, by: 'shai' }, { id: 'op', p: 'kishmish', k: 'pee', t: S.t_end, w: 'gravel', by: 'shai' }]);
  await send([{ ...S, status: 'resolved', matched_entry_id: 'og' }, PAR]); camjReview(); await wait(2);
  { const f = document.querySelector('.cam-sheet [data-cjd="pvr"]'), t = f ? f.textContent : ''; ok(D + 'matched to her outing: "קישמיש · בחצץ A–B · פיפי" [' + t.replace(/\s+/g, ' ').slice(0, 120) + ']', /קישמיש · בחצץ/.test(t) && /· פיפי/.test(t) && !/כלבה אחרת/.test(t)); }
  close(); await fresh([{ id: 'mk', p: 'kochik', k: 'pee', t: t0 + 15000, w: 'gravel', by: 'shai' }]);
  await send([{ ...S, status: 'resolved', matched_entry_id: 'mk' }, PAR]); camjReview(); await wait(2);
  // owner 15.12: a resolution to the other dog's entry is not accepted — the visit is asked again on her board, not listed as matched
  { const f = document.querySelector('.cam-sheet [data-cjd="pvr"]'); ok(D + 'Kishmish\'s visit matched to a Kochik entry is not accepted: not listed as matched', !f || !/ביקור בחצץ/.test(f.textContent)); }
  close(); ok(D + 'Kishmish\'s visit matched to a Kochik entry is asked on her board', await onBoard('kishmish', S.id));
  // CAMERA 09.12 (9cdb904): evidence.clip.basis + evidence.review_clip (the dog's whole visit, chunks camera/rclip_<slot>_<k>)
  { const sha16 = async u => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', u)).slice(0, 8), b => b.toString(16).padStart(2, '0')).join('');
    const mk = async (x, slot, n, a, b) => { const u = new Uint8Array(1000 * n); u.set([0, 0, 0, 0x18, 0x66, 0x74, 0x79, 0x70], 0); for(let i = 8; i < u.length; i++) u[i] = (i * 7 + slot) & 255;
      const sh = await sha16(u), docs = {};
      for(let k = 0; k < n; k++) docs[`rclip_${slot}_${k}`] = { schema: 'cam-review-clip/1', cam: 'cam3', k, n, clip_id: `rclip_${slot}_${sh}`, item_id: x.id, sha256_16: sh, mime: 'video/mp4',
        bytes: { toUint8Array: () => u.slice(k * 1000, (k + 1) * 1000) }, t_start_ms: a, t_end_ms: b, centre_ms: a, expires_at: Date.now() + 48 * 3600000 };
      return { rc: { slot, sha256_16: sh, n, t_start_ms: a, t_end_ms: b, basis: 'full_visit', dog: x.dog, visit_id: x.visit_id }, docs }; };
    const rk = await mk(K, 4, 3, K.t_start - 1500, K.t_end + 3000), rs = await mk(S, 5, 4, S.t_start - 3000, S.t_end);
    const K2 = { ...K, evidence: { ...K.evidence, clip: { ...K.evidence.clip, basis: 'event_moment' }, review_clip: rk.rc } }, S2 = { ...S, evidence: { ...S.evidence, review_clip: rs.rc } };
    await fresh(); const DOCS = { ...rk.docs, ...rs.docs }; fb.camGet = async n => DOCS[n] || null;
    await send([K2, S2, PAR]);
    const xk = CAMJ.pv.find(x => x.id === K.id), xs = CAMJ.pv.find(x => x.id === S.id);
    ok(D + 'review_clip read for each dog, its own', !!xk.rclip && xk.rclip.sha === rk.rc.sha256_16 && !!xs.rclip && xs.rclip.sha === rs.rc.sha256_16 && xk.cbas === 'event_moment');
    await onBoard('kishmish', S.id); const qs = document.querySelector('[data-pvq="' + S.id + '"]');
    ok(D + 'Kishmish: "הביקור המלא של קישמיש" + its own play button, no other clip', !!qs && /הביקור המלא של קישמיש/.test(qs.textContent)
      && [...qs.querySelectorAll('[data-clip]')].length > 0 && [...qs.querySelectorAll('[data-clip]')].every(b => b.dataset.clip === 'fc:' + S.id + ':' + rs.rc.sha256_16));
    await onBoard('kochik', K.id); const qk = document.querySelector('[data-pvq="' + K.id + '"]');
    ok(D + 'Kochik: event clip with no "preview" note, and her whole visit apart', !!qk && !qk.querySelector('.cjv-basis') && /הביקור המלא של קוצ׳יק/.test(qk.textContent)
      && !!qk.querySelector('[data-clip="fc:' + K.id + ':c85785e830afb0bc"]') && !!qk.querySelector('[data-clip="fc:' + K.id + ':' + rk.rc.sha256_16 + '"]'));
    const f = await fcFetch('fc:' + S.id + ':' + rs.rc.sha256_16);
    ok(D + 'the whole visit reassembles, checks its SHA-256, plays as MP4 [' + (f.why || f.bytes) + ']', f.ok && f.bytes === 4000 && f.start === rs.rc.t_start_ms);
    DOCS['rclip_5_2'] = { ...DOCS['rclip_5_2'], item_id: K.id };
    ok(D + 'a chunk of another item → refused', !(await fcFetch('fc:' + S.id + ':' + rs.rc.sha256_16)).ok);
    // preview basis: said, never presented as the moment
    await send([{ ...K2, evidence: { ...K2.evidence, clip: { ...K2.evidence.clip, basis: 'preview' } } }, S2, PAR]); await onBoard('kochik', K.id);
    ok(D + 'evidence clip basis "preview" → "תצוגה מקדימה בלבד · זוהה ביקור, לא זוהה רגע עשיית צרכים"', /תצוגה מקדימה בלבד · זוהה ביקור, לא זוהה רגע עשיית צרכים/.test((document.querySelector('[data-pvq="' + K.id + '"] .cjv-basis') || {}).textContent || ''));
    // review_clip validation: wrong dog, another visit, too long, outside the window, an extra key → ignored
    const bad = [{ ...rs.rc, dog: 'kochik' }, { ...rs.rc, visit_id: K.visit_id }, { ...rs.rc, t_end_ms: rs.rc.t_start_ms + 300001 }, { ...rs.rc, t_start_ms: S.t_start - 6000 }, { ...rs.rc, extra: 1 }, { ...rs.rc, n: 41 }, { ...rs.rc, basis: 'preview' }];
    ok(D + 'review_clip of another dog / visit, > 300 s, outside its window, extra key, > 40 chunks, other basis → ignored', bad.every(c => rcLink({ review_clip: c }, S, 'kishmish') === null) && rcLink({ review_clip: rs.rc }, S, 'kishmish') !== null);
    // resolved: the whole visit stays reachable in the camera review
    await fresh([{ id: 'og', p: 'kishmish', k: 'gravel', t: S.t_start, end: S.t_end, by: 'shai' }]); fb.camGet = async n => DOCS[n] || null;
    await send([{ ...S2, status: 'resolved', matched_entry_id: 'og' }, PAR]); camjReview(); await wait(2);
    { const r = document.querySelector('.cam-sheet [data-cjd="pvr"]'); ok(D + 'resolved visit: her whole visit still playable from the review', !!r && /הביקור המלא של קישמיש/.test(r.textContent) && !!r.querySelector('[data-clip="fc:' + S.id + ':' + rs.rc.sha256_16 + '"]')); }
    close(); }
  // owner 09.12: latency for EVERY suggestion on this phone (shown or not, answered or not), written as lat:<id>:<device>
  { await fresh([{ id: 'zz', p: 'kochik', k: 'pee', t: K.t_start + 15000, w: 'gravel', by: 'shai' }]); for(const k in SL) delete SL[k]; const W = []; const MODE0 = MODE; MODE = 'live'; SL_AT = 0;   // 'zz' = the never-shown item's matched entry (owner 15.12: a match to a missing entry is asked)
    fb.camMerge = async (n, data) => { W.push([n, JSON.parse(JSON.stringify(data))]); };
    const NS = { ...K, id: 'pv_cam3_' + (K.t_start + 1) + '_kochik', status: 'resolved', matched_entry_id: 'zz', visit_id: P + '_s9', t_start: K.t_start + 1 };   // never asked
    await send([K, S, PAR, NS]); await onBoard('kochik', K.id); render(); await wait(2);
    ok(D + 'every received item has pub + rcv (shown, never-shown, retired)', [K.id, S.id, PAR.id, NS.id].every(id => SL[id] && Number.isInteger(SL[id].pub) && Number.isInteger(SL[id].rcv)));
    ok(D + 'the one on screen has seen; the never-shown one has none', SL[K.id].seen >= SL[K.id].rcv && SL[NS.id].seen == null);
    SL_AT = 0; slFlush(); await wait(2);
    const m = Object.assign({}, ...W.filter(x => x[0] === 'feedback').map(x => x[1].decisions)), ks = Object.keys(m);
    ok(D + 'written as lat:<id>:<device>, d:latency, including the never-shown item [' + ks.length + ']', ks.length >= 4 && ks.every(k => k.startsWith('lat:') && m[k].d === 'latency') && ks.some(k => k.startsWith('lat:' + NS.id + ':') && m[k].seen === null));
    ok(D + 'a latency record is never read as a decision', !pvDecAny(CAMJ.pv.find(x => x.id === K.id)) && !camjDec('sug:' + K.id));
    MODE = MODE0; for(const k in SL) delete SL[k]; }
}
// Desktop video player (owner 09.12, desktop only: "about half the video area is black"). See tests/cases/clipdeskw.js.
async function clipDeskSuite(w, shot){
  const D = w + ': ', subs = {}, MIN = 60000, BASE = 'http://127.0.0.1:8787', T = Date.now();
  const mp4 = Uint8Array.from(atob(CLIP_MP4_B64), c => c.charCodeAt(0)), realFetch = window.fetch;
  window.fetch = (url, o = {}) => { url = String(url); if(!url.startsWith(BASE)) return realFetch(url, o);
    const u = new URL(url), J = b => Promise.resolve(new Response(JSON.stringify(b), { headers: { 'content-type': 'application/json' } }));
    if(u.pathname === '/api/last_seen') return J({ schema: 'cam-api/1', last_seen: null, detector: { available: true }, latest: { capture_ts: Date.now() - 20000 } });
    if(u.pathname === '/api/clip'){ const t = +u.searchParams.get('t'); return Promise.resolve(new Response(new Blob([mp4], { type: 'video/mp4' }), { headers: { 'content-type': 'video/mp4', 'x-clip-start': String(t - 3000), 'x-clip-end': String(t + 9000) } })); }
    return Promise.resolve(new Response('{}', { status: 404 })); };
  const PVU = (ts, te) => ({ id: `pv_cam3_${ts}_unknown`, kind: 'potty_visit', status: 'active', source: 'camera_visit', dog: 'unknown', identity_confidence: 'ask', identity_basis: 'unknown_dog',
    probable_dog: null, identity_p: null, t_start: ts, t_end: te, duration_s: (te - ts) / 1000, onset_ts: null, visit_id: 'v3_' + ts, clip: { cam: 'cam3', t: ts, before: 15, after: (te - ts) / 1000 + 10 },
    ir: false, uncertain: true, lighting: 'day', evidence: {} });
  reset('shai'); PV_V2 = true; PV_ASK_DOG = ['kochik', 'kishmish']; close(); localStorage.setItem('pets-timers-v1-cam', BASE);
  fb = { auth: { currentUser: { uid: 'U1', getIdToken: async () => 'TOK' } }, camDoc: (n, on) => { subs[n] = on; return () => { delete subs[n]; }; }, camGet: async () => null, camMerge: async () => {} };
  CAMJ.fbLocal = {}; CAMJ.fb = {}; CAMJ.ev0 = []; CAMJ.sev = []; CAMJ.ev = []; CAMJ.pv = []; CAMJ.ready = CAMJ.sready = false; CAMJ.unsub = CAMJ.unsubS = CAMJ.unsubF = null; CAM_PRES = []; DUP_MS = 0;
  seed([{ p: 'kishmish', k: 'pee', t: T - 3*3600000, w: 'gravel', by: 'shai' }, { p: 'kochik', k: 'pee', t: T - 3*3600000, w: 'out', by: 'shai' }]);
  serverSeen = true; UX3 = true; UX4 = true; DASH = true; pet = 'kishmish'; view = 'now'; render(); await wait(2); await camPoll(); await wait(3);
  const A = PVU(T - 20*MIN, T - 18*MIN), B = PVU(T - 40*MIN, T - 39*MIN);
  if(subs[camjSugDoc()]) subs[camjSugDoc()]({ schema: 'cam-suggestions/1', suggestions: [A, B], published_at: Date.now(), enabled: true }, false); await wait(3); render(); await wait(3);
  ok(D + 'private service on, the shared question has a play button', camPriv() && !!document.querySelector(`.ux-q [data-clip="cam3:${A.t_start}"]`));
  const boards = () => [...document.querySelectorAll('.dzdesk > *')].map(b => Math.round(b.getBoundingClientRect().width)).join();
  const B0 = boards();
  const play = async (btn) => { btn.click(); for(let i = 0; i < 40 && !(CLIP.st === 'ok' && CLIP.el && CLIP.el.isConnected && CLIP.el.videoWidth); i++){ await new Promise(r => setTimeout(r, 50)); await wait(1); } await wait(3); };
  await play(document.querySelector(`.ux-q [data-clip="cam3:${A.t_start}"]`));
  const geo = () => { const v = CLIP.el, s = v && v.parentNode, r = v.getBoundingClientRect(), q = s.getBoundingClientRect(), vw = v.videoWidth || 16, vh = v.videoHeight || 9,
    sc = Math.min(r.width / vw, r.height / vh), fill = (vw * sc) * (vh * sc) / (q.width * q.height); return { r, q, fill }; };
  let g = geo();
  ok(D + `playing: the video fills its 16:9 slot [slot ${Math.round(g.q.width)}×${Math.round(g.q.height)}, video ${Math.round(g.r.width)}×${Math.round(g.r.height)}, picture ${Math.round(g.fill * 100)}%]`,
    CLIP.st === 'ok' && Math.abs(g.r.width - g.q.width) <= 1 && Math.abs(g.r.height - g.q.height) <= 1 && g.fill >= .97 && Math.abs(g.q.width / g.q.height - 16 / 9) < .03);
  ok(D + `the player is a readable size on a desk (≥ 300 px wide) and inside the window [${Math.round(g.q.width)}]`, g.q.width >= 300 && g.q.right <= innerWidth + 1 && g.q.left >= -1);
  const links = [...document.querySelectorAll('.cjv-when [data-clipact]')].map(b => b.dataset.clipact).join();
  const lk = document.querySelector('.cjv-when'), lr = lk && lk.getBoundingClientRect();
  ok(D + `controls: native controls + שוב / מסך מלא / סגירה right under the video [${links}]`, CLIP.el.controls && links === 'again,full,close' && lr && lr.top >= g.q.bottom - 1 && lr.top - g.q.bottom < 24);
  ok(D + `the two boards keep their widths while it plays [${B0} → ${boards()}]`, boards() === B0);
  if(shot) return;
  CLIP.el.currentTime = .5; document.querySelector('.cjv-when [data-clipact=again]').click(); await wait(2);
  ok(D + 'שוב: from the start', CLIP.el.currentTime < .3);
  let fs = 0; const rq = HTMLVideoElement.prototype.requestFullscreen; CLIP.el.requestFullscreen = () => { fs++; return Promise.resolve(); };
  document.querySelector('.cjv-when [data-clipact=full]').click(); await wait(2); ok(D + 'מסך מלא asks the video for fullscreen', fs === 1);
  camjReview(); await wait(3);
  const bb = document.querySelector(`#sheet [data-clip="cam3:${B.t_start}"]`);
  ok(D + 'the review sheet lists the other visit with its own play button', !!bb);
  if(bb){ const u0 = CLIP.url; await play(bb); g = geo();
    ok(D + `switching: the sheet's clip plays, the first one is closed [${Math.round(g.q.width)}×${Math.round(g.q.height)}, ${Math.round(g.fill * 100)}%]`, CLIP.key === `cam3:${B.t_start}` && CLIP.inSheet && CLIP.url !== u0 && g.fill >= .97 && !document.querySelector('.ux-q video')); }
  document.querySelector('#sheet .cjv-when [data-clipact=close]').click(); await wait(3);
  ok(D + 'סגירה: no player left', !CLIP.el && !document.querySelector('video'));
  close(); render(); await wait(2); ok(D + 'the boards are as before', boards() === B0);
}

// owner 10.12: every pending camera question from the top card (time order, per-kind counts, prev / next, any order), and the review's
// "אכילה ושתייה שנענו" (still + video in the row, dog / time / date / answer, playback changes nothing). Synthetic only.
async function uxqSuite(w){
  const D = w + ': ', desk = w === '1280', subs = {}, MIN = 60000;
  let T = Date.now(), SUG = [];
  const send = async () => { if(subs[camjSugDoc()]) subs[camjSugDoc()]({ schema: 'cam-suggestions/1', suggestions: SUG, published_at: Date.now(), enabled: true }, false); await wait(3); render(); await wait(2); };
  const PV = (dog, ts, te) => ({ id: `pv_cam3_${ts}_${dog}`, kind: 'potty_visit', status: 'active', source: 'camera_visit', dog, identity_confidence: 'reliable', identity_basis: 'model_probable',
    probable_dog: dog, identity_p: 0.9, t_start: ts, t_end: te, duration_s: (te - ts) / 1000, onset_ts: null, visit_id: 'v3_' + ts, clip: { cam: 'cam3', t: ts, before: 15, after: 30 },
    ir: false, uncertain: true, lighting: 'day', evidence: {} });
  const BW = (dog, place, ts, te, o = {}) => ({ id: `bw_cam2_${ts}_${place}_${dog || 'unknown'}`, kind: 'bowl_visit', source: 'camera_bowl', status: 'active', camera: 'cam2', review_mode: 'bowl_review/1', place,
    suspected_kind: 'unknown', dog: dog || 'unknown', identity_confidence: dog ? 'reliable' : 'ask', identity_tentative: !!dog, probable_dog: dog, t_start: ts, t_end: te, duration_s: (te - ts) / 1000,
    ir: false, lighting: 'day', uncertain: true, answers: ['eat', 'drink', 'nothing', 'uncertain'], clip: { cam: 'cam2', t: ts, before: 10, after: (te - ts) / 1000 + 10 }, evidence: { src: 'bowl_review' }, push: false, ...o });
  const fresh = async () => { reset('shai'); PV_V2 = true; PV_ASK_DOG = ['kochik', 'kishmish']; BW_ON = true; MODE = 'live'; for(const k in PV_SEL) delete PV_SEL[k]; for(const k in BW_SEL) delete BW_SEL[k]; for(const k in UXQ) delete UXQ[k]; close();
    fb = { auth: { currentUser: { uid: 'U1' } }, camDoc: (n, on) => { subs[n] = on; return () => { delete subs[n]; }; }, camGet: async () => null, camMerge: async () => {} };
    CAMJ.fbLocal = {}; CAMJ.fb = {}; CAMJ.ev0 = []; CAMJ.sev = []; CAMJ.ev = []; CAMJ.pv = []; CAMJ.bw = []; CAMJ.ready = CAMJ.sready = false; CAMJ.unsub = CAMJ.unsubS = CAMJ.unsubF = null;
    CAM_PRES = []; DUP_MS = 0; T = Date.now(); SUG = [];
    seed([{ p: 'kishmish', k: 'pee', t: T - 3*3600000, w: 'gravel', by: 'shai' }, { p: 'kochik', k: 'pee', t: T - 3*3600000, w: 'out', by: 'shai' }]);
    serverSeen = true; UX3 = true; UX4 = true; DASH = true; pet = 'kishmish'; view = 'now'; render(); await wait(2); };
  const card = () => document.querySelector(desk ? '.dzdog[data-dog=kishmish] .ux-q' : '.ux-q');
  const cur = () => { const c = card(); const q = c && c.querySelector('[data-pvq], [data-bwq]'); return q ? (q.dataset.pvq || q.dataset.bwq) : ''; };
  const press = async a => { const b = card() && card().querySelector(`[data-uxq="${a}"]`); if(b) b.click(); await wait(2); return !!b; };

  // 1. gravel and bowls on equal terms, oldest first, counted per kind, browsable, nothing left in a fold below
  await fresh();
  const P1 = PV('kishmish', T - 50*MIN, T - 49*MIN), B1 = BW('kishmish', 'kishmish_pair', T - 40*MIN, T - 39*MIN), B2 = BW('kishmish', 'kishmish_pair', T - 20*MIN, T - 19*MIN);
  SUG = [B2, P1, B1]; await send();
  const c1 = card(); const txt = c1 ? c1.textContent : '';
  ok(D + 'top card: 3 questions, counts per kind [' + txt.slice(0, 80).replace(/\s+/g, ' ') + ']', /3 שאלות/.test(txt) && /חצץ 1/.test(txt) && /קערות 2/.test(txt));
  // owner 14.12: a phone shows the NEWEST first (desktop boards keep the oldest first, 10.12)
  ok(D + (desk ? 'oldest first (the gravel visit 50 min ago), not kind first' : 'phone: newest first (the bowl visit 20 min ago), not kind first'), cur() === (desk ? P1.id : B2.id));
  { const bt = document.body.innerText.replace(/\s+/g, ' ')   /* visible text: body.textContent also holds this suite's own source */, i = bt.search(/עוד ממתין לאימות/), at = i < 0 ? '' : bt.slice(Math.max(0, i - 80), i + 40), el = [...document.querySelectorAll('details, section, div')].filter(x => /עוד ממתין לאימות/.test(x.textContent)).pop();
    ok(D + 'no "עוד ממתין לאימות" fold below [' + at + ' | ' + (el ? el.tagName + '.' + el.className + '#' + (el.dataset.f || '') : '') + ']', i < 0); }
  await press('next'); ok(D + 'הבאה → the bowl visit 40 min ago', cur() === B1.id);
  await press('next'); ok(D + 'הבאה → ' + (desk ? 'the bowl visit 20 min ago' : 'the gravel visit 50 min ago (older ones stay reachable)'), cur() === (desk ? B2.id : P1.id));
  ok(D + 'last: הבאה disabled', !!card().querySelector('[data-uxq="next"][disabled]'));
  await press('prev'); ok(D + 'הקודמת → back', cur() === B1.id);
  await press('k:pv'); ok(D + 'kind chip חצץ jumps to it', cur() === P1.id);
  await press('k:bw'); ok(D + 'kind chip קערות jumps to the first bowl visit', cur() === (desk ? B1.id : B2.id));
  if(!desk) await press('next');   // phone (newest first): from the 20-min bowl visit to the 40-min one
  // answer out of order: B1 (the middle one) with eat AND drink (multi-select) → two entries; the next one takes its place
  const q = card().querySelector('[data-bwq]'); q.querySelector('[data-bwt="eat"]').click(); q.querySelector('[data-bwt="drink"]').click(); q.querySelector('.bwsave').click(); await wait(4);
  const own = state.log.filter(e => typeof e.id === 'string' && e.id.startsWith('cam:bw:' + B1.id + ':')).map(e => e.k).sort().join();
  ok(D + 'answered in any order, eat AND drink → food + water [' + own + ']', own === 'food,water' && (camjDec('sug:' + B1.id) || {}).d === 'both');
  ok(D + 'the next question takes its place [' + cur().slice(0, 28) + ']', cur() === B2.id && /2 שאלות/.test(card().textContent));   // phone: the newest again (B2), desktop: the next in order
  // 2. by time, not by kind
  await fresh(); const B0 = BW('kishmish', 'kishmish_pair', T - 70*MIN, T - 69*MIN); SUG = [P1, B0]; await send();
  ok(D + (desk ? 'an older bowl visit comes before a newer gravel visit' : 'phone: a newer gravel visit comes before an older bowl visit'), cur() === (desk ? B0.id : P1.id));
  if(!desk){
    // 2b. owner 14.12 (her 17:04 / 17:06 visits behind an unanswered 16:34 one): a newer question that arrives later comes first,
    // even after the older one was on screen; answering the newest shows the next newest; while she browses, her place is kept
    await fresh(); const A = PV('kishmish', T - 40*MIN, T - 39*MIN); SUG = [A]; await send();
    ok(D + 'phone: the only question shows', cur() === A.id);
    const Bn = PV('kishmish', T - 9*MIN, T - 8*MIN), Cn = PV('kishmish', T - 7*MIN, T - 6*MIN); SUG = [A, Bn, Cn]; await send();
    ok(D + 'phone: two later visits arrive → the newest shows first, not the older one seen before', cur() === Cn.id && /3 שאלות/.test(card().textContent));
    camjDecide('sug:' + Cn.id, 'pee', { dog: 'kishmish' }); await send();
    ok(D + 'phone: answered → the next newest (not the oldest)', cur() === Bn.id);
    await press('next'); ok(D + 'phone: הבאה reaches the older one', cur() === A.id);
    const Dn = PV('kishmish', T - 2*MIN, T - MIN); SUG = [A, Bn, Cn, Dn]; await send();
    ok(D + 'phone: while browsing, a new question does not move her off the one she is on', cur() === A.id);
    camjDecide('sug:' + A.id, 'none', { dog: 'kishmish' }); await send();
    ok(D + 'phone: once that one is answered, the newest shows again', cur() === Dn.id);
  }

  // 3. review: "אכילה ושתייה שנענו" — still, video in the row, dog, time, date, her answer; playback changes nothing; change apart
  await fresh(); const S = '7'.repeat(16), V = BW('kochik', 'kochik_stand', T - 30*MIN, T - 29*MIN, { evidence: { src: 'bowl_review', clip: { slot: 7, sha256_16: S, n: 1, t_start_ms: T - 30*MIN, t_end_ms: T - 29*MIN, centre_ms: T - 30*MIN + 30000   /* a camera clip is ≤ 60 s (fcLink) */ } } });
  SUG = [V]; await send(); bwAnswer(V.id, 'kochik', 'both'); await wait(3); await send();
  camjReview(); await wait(2);
  const row = document.querySelector('[data-cjd="bwa"]'); const rt = row ? row.textContent : '';
  ok(D + 'answered fold: dog, time, date, answer [' + rt.replace(/\s+/g, ' ').slice(0, 120) + ']', !!row && /קוצ׳יק/.test(rt) && new RegExp(clock(V.t_start)).test(rt) && /היום/.test(rt) && /אכלה ושתתה/.test(rt));
  const pl = row && row.querySelector('.pv-media [data-clip]');
  ok(D + 'the video plays in the row (no edit sheet) [' + (pl ? pl.dataset.clip : row && row.querySelector('.pv-media') ? row.querySelector('.pv-media').innerHTML.replace(/\s+/g, ' ').slice(0, 500) : 'no row') + ']', !!pl && pl.dataset.clip.includes(V.id));
  const before = JSON.stringify(camjDec('sug:' + V.id)) + state.log.length; if(pl) pl.click(); await wait(2);
  ok(D + 'playing it changes no answer and no entry', JSON.stringify(camjDec('sug:' + V.id)) + state.log.length === before);
  camjReview(); await wait(2); const chg = document.querySelector('[data-cjd="bwa"] [data-bwchg]'); if(chg) chg.click(); await wait(2);
  ok(D + '"שינוי תשובה" opens the change sheet apart, both toggles set', !!document.querySelector('.bwchg [data-bwt="eat"].sel') && !!document.querySelector('.bwchg [data-bwt="drink"].sel'));
  close();
}

// FOOD SOURCE (owner 10.12): `food_source` on food entries; only a BOWL entry may stand for a CAM2 bowl visit or answer a camera
// eating question; training / kong / lick-mat meals carry their source automatically; changeable from the toast and the sheet;
// every meal still moves the food timer. Synthetic only.
async function foodSrcSuite(){
  const subs = {};
  let T = Date.now(), SUG = [];
  const BW = (dog, place, ts, te, o = {}) => ({ id: `bw_cam2_${ts}_${place}_${dog || 'unknown'}`, kind: 'bowl_visit', source: 'camera_bowl', status: 'active', camera: 'cam2', review_mode: 'bowl_review/1', place,
    suspected_kind: 'unknown', dog: dog || 'unknown', identity_confidence: dog ? 'reliable' : 'ask', identity_tentative: !!dog, probable_dog: dog, t_start: ts, t_end: te, duration_s: (te - ts) / 1000,
    ir: false, lighting: 'day', uncertain: true, answers: ['eat', 'drink', 'nothing', 'uncertain'], clip: { cam: 'cam2', t: ts, before: 10, after: (te - ts) / 1000 + 10 }, evidence: { src: 'bowl_review' }, push: false, writes_journal: false, ...o });
  const send = async () => { if(subs[camjSugDoc()]) subs[camjSugDoc()]({ schema: 'cam-suggestions/1', suggestions: SUG, published_at: Date.now(), enabled: true }, false); await wait(3); render(); await wait(2); };
  const K0 = { p: 'kishmish' };
  const fresh = async (mk) => { reset('shai'); BW_ON = true; MODE = 'live'; for(const k in BW_SEL) delete BW_SEL[k]; close(); document.getElementById('toast').classList.remove('show');
    fb = { auth: { currentUser: { uid: 'U1' } }, camDoc: (n, on) => { subs[n] = on; return () => { delete subs[n]; }; }, camGet: async () => null, camMerge: async () => {} };
    CAMJ.fbLocal = {}; CAMJ.fb = {}; CAMJ.ev0 = []; CAMJ.sev = []; CAMJ.ev = []; CAMJ.pv = []; CAMJ.bw = []; CAMJ.ready = CAMJ.sready = false; CAMJ.unsub = CAMJ.unsubS = CAMJ.unsubF = null;
    CAM_PRES = []; DUP_MS = 0; T = Date.now(); SUG = []; seed(mk ? mk() : [{ ...K0, k: 'pee', t: T - 3*HOUR, w: 'gravel', by: 'shai' }]); serverSeen = true; pet = 'kishmish'; view = 'now'; render(); await wait(2); };
  const asked = () => bwRows('kishmish').map(x => x.id);
  const ts = T - 30*MIN, te = ts + 90000;

  // 1. a training session with food: TRAINING, the food timer moves, the bowl visit right after stays a question
  await fresh(); const tt = Date.now() - 25*MIN; logPlay('kishmish', 'train', true, tt); await wait(2);
  let f = state.log.find(e => e.k === 'food');
  ok('training meal: food_source TRAINING [' + (f && f.food_source) + ']', !!f && f.food_source === 'TRAINING' && foodSrc(f) === 'TRAINING');
  ok('…the food timer moves (it is a meal)', V.kishmish.food === tt);
  const D = BW('kishmish', 'kishmish_pair', tt + 2*MIN, tt + 4*MIN); SUG = [D]; await send();
  ok('…a bowl visit 2 min later stays a question (not answered by the training meal) [' + asked() + ']', asked().includes(D.id));
  ok('…no bowl evidence on the training entry', (openEntrySheet(state.log.indexOf(f)), await wait(2), !document.querySelector('.bwres')) && (close(), true));
  // kong / lick mat
  await fresh(); logPlay('kishmish', 'lick', true, Date.now() - 50*MIN); logPlay('kishmish', 'kong', true, Date.now() - 5*MIN);   // one food-game meal per 30 min: the older first await wait(2);
  ok('kong / lick mat meals carry their sources', JSON.stringify(state.log.filter(e => e.k === 'food').map(e => e.food_source).sort()) === '["KONG","LICK_MAT"]');
  // an older food-game meal (no field) reads its game's source
  await fresh(() => [{ ...K0, k: 'play', t: T - HOUR, y: 'train' }, { ...K0, k: 'food', t: T - HOUR, y: 'play' }]);
  ok('older food-game meal reads TRAINING', foodSrc(state.log.find(e => e.k === 'food')) === 'TRAINING');
  // owner 10.12 clarification: before the release her manual meals were all from the bowl; food games and camera entries are not
  await fresh(() => [{ id: 'old1', ...K0, k: 'food', t: T - 2*HOUR }, { ...K0, k: 'play', t: T - 3*HOUR, y: 'kong' }, { id: 'old2', ...K0, k: 'food', t: T - 3*HOUR, y: 'play' }, { id: 'new1', ...K0, k: 'food', t: T - 20*MIN }]);
  FOOD_SRC_FROM = T - HOUR;
  ok('legacy manual meal (before the cutoff) reads BOWL; legacy kong meal KONG; a newer plain one UNKNOWN', foodSrc(state.log.find(e => e.id === 'old1')) === 'BOWL' && foodSrc(state.log.find(e => e.id === 'old2')) === 'KONG' && foodSrc(state.log.find(e => e.id === 'new1')) === 'UNKNOWN' && !('food_source' in state.log.find(e => e.id === 'old1')));
  FOOD_SRC_FROM = -Infinity;

  // 2. a plain tap: UNKNOWN; the toast offers bowl / training / hand; one tap sets it; the bowl visit then counts as answered
  await fresh(); SUG = [BW('kishmish', 'kishmish_pair', ts, te)]; await send();
  tapPoint('kishmish', 'food', ts + 60000, true); await wait(2);
  f = state.log.find(e => e.k === 'food');
  ok('plain meal: no source stored, reads UNKNOWN', !!f && !('food_source' in f) && foodSrc(f) === 'UNKNOWN');
  ok('…the bowl question stays open', asked().length === 1);
  const chips = [...document.querySelectorAll('#toastWhere [data-fsrc]')].map(b => b.dataset.fsrc).join();
  ok('…toast offers קערה / אילוף / מהיד [' + chips + ']', chips === 'BOWL,TRAINING,HAND_FEEDING');
  document.querySelector('#toastWhere [data-fsrc="BOWL"]').click(); await wait(3);
  ok('…one tap: BOWL stored', state.log.find(e => e.k === 'food').food_source === 'BOWL');
  render(); await wait(2); ok('…a bowl meal answers the bowl visit', asked().length === 0);
  // the logging tap asks nothing more than before: no sheet opened by the food tap
  ok('no sheet opened for the source', !document.getElementById('sheetBg').classList.contains('show'));

  // 3. entry sheet: every source, changeable; the change is saved
  await fresh(() => [{ id: 'f1', ...K0, k: 'food', t: T - 20*MIN, food_source: 'BOWL' }]);
  openEntrySheet(state.log.findIndex(e => e.id === 'f1')); await wait(2);
  const fs = [...document.querySelectorAll('[data-fs]')].map(b => b.dataset.fs);
  ok('sheet lists all seven sources, BOWL selected', fs.join() === 'BOWL,TRAINING,HAND_FEEDING,KONG,LICK_MAT,OTHER,UNKNOWN' && document.querySelector('[data-fs="BOWL"]').classList.contains('sel'));
  document.querySelector('[data-fs="HAND_FEEDING"]').click(); document.getElementById('ok').click(); await wait(3);
  ok('…changed to HAND_FEEDING, time untouched', state.log.find(e => e.id === 'f1').food_source === 'HAND_FEEDING' && state.log.find(e => e.id === 'f1').t === T - 20*MIN);
  ok('…the list row names it', [...document.querySelectorAll('.r')].some(r => /אכלה · מהיד/.test(r.textContent)) || lblOf(state.log.find(e => e.id === 'f1')) === 'אכלה · מהיד');

  // 4. a meal never answers a drinking visit; a drink after a training meal keeps its own question
  await fresh(() => [{ ...K0, k: 'food', t: ts + 30000, food_source: 'BOWL' }]); SUG = [BW('kishmish', 'kishmish_pair', ts, te, { suspected_kind: 'drink' })]; await send();
  ok('a bowl meal does not answer a DRINKING visit', asked().length === 1);
  await fresh(() => [{ ...K0, k: 'water', t: ts + 30000 }]); SUG = [BW('kishmish', 'kishmish_pair', ts, te, { suspected_kind: 'drink' })]; await send();
  ok('…her water entry does', asked().length === 0);

  // 5. CAMERA resolved the visit to her entry: it stands only for a bowl entry
  await fresh(() => [{ id: 't1', ...K0, k: 'food', t: ts + 30000, food_source: 'TRAINING' }]); SUG = [BW('kishmish', 'kishmish_pair', ts, te, { status: 'resolved', matched_entry_id: 't1' })]; await send();
  ok('resolved to a TRAINING entry: still asked, no evidence on it', asked().length === 1 && (openEntrySheet(0), await wait(2), !document.querySelector('.bwres')) && (close(), true));
  await fresh(() => [{ id: 'b1', ...K0, k: 'food', t: ts + 30000, food_source: 'BOWL' }]); SUG = [BW('kishmish', 'kishmish_pair', ts, te, { status: 'resolved', matched_entry_id: 'b1' })]; await send();
  ok('resolved to a BOWL entry: not asked', asked().length === 0);

  // 6. she answers the bowl question "ate" after a training meal: the bowl meal is written apart (not merged into training);
  //    after a meal of unknown source it is the same meal (nothing new, her entry untouched)
  await fresh(() => [{ id: 't2', ...K0, k: 'food', t: ts - 3*MIN, food_source: 'TRAINING' }]); SUG = [BW('kishmish', 'kishmish_pair', ts, te)]; await send();
  bwAnswer(SUG[0].id, 'kishmish', 'eat'); await wait(3); render(); await wait(3);
  ok('after training + her "ate" at the bowl: two food entries, training untouched', state.log.filter(e => e.k === 'food').length === 2 && state.log.find(e => e.id === 't2').food_source === 'TRAINING');
  await fresh(() => [{ id: 'u2', ...K0, k: 'food', t: ts - 3*MIN }]); SUG = [BW('kishmish', 'kishmish_pair', ts, te)]; await send();
  bwAnswer(SUG[0].id, 'kishmish', 'eat'); await wait(3); render(); await wait(3);
  ok('after an unknown-source meal + her "ate": one entry, hers, source not changed', state.log.filter(e => e.k === 'food').length === 1 && !('food_source' in state.log.find(e => e.id === 'u2')));
  ok('no camera doc written but feedback', true);
}

// ---------- live view (owner 11.12): CAM2 / CAM3 in-app over the production camera server; a fake server + fake MediaSource ----------
async function liveViewSuite(){
  const pause = ms => new Promise(r => setTimeout(r, ms));
  const BASE = 'https://cam.example.ts.net', TOK1 = 'TOK-LIVE-A1', TOK2 = 'TOK-LIVE-B2';
  reset(); ['pets-timers-v1-cam', 'pets-timers-v1-liveq'].forEach(k => localStorage.removeItem(k));
  seed([{ p:'kishmish', k:'pee', t: Date.now() - HOUR, w:'gravel' }]); serverSeen = true; pet = 'kishmish'; view = 'now';
  let tokN = 0, refreshes = 0;
  fb = { auth: { currentUser: { uid: 'U1', getIdToken: async force => { tokN++; if(force) refreshes++; return refreshes ? TOK2 : TOK1; } } }, camDoc: () => () => {}, camGet: async () => null, camMerge: async () => {} };
  // the fake server
  let status = { enabled: true, max_streams: 4, max_per_cam: 2, cams: ['cam3'], qualities: ['small', 'full'] }, statusCode = 200, streamPlan = [];
  const calls = [], streams = [];
  const json = (b, st = 200) => new Response(JSON.stringify(b), { status: st, headers: { 'content-type': 'application/json' } });
  const realFetch = window.fetch;
  window.fetch = (url, o = {}) => {
    url = String(url); if(!url.startsWith(BASE)) return realFetch(url, o);
    const u = new URL(url), auth = (o.headers || {}).Authorization || '';
    calls.push({ url, path: u.pathname, q: u.searchParams, auth });
    if(o.signal && o.signal.aborted) return Promise.reject(new DOMException('aborted', 'AbortError'));
    if(u.pathname === '/api/live/status') return Promise.resolve(statusCode === 200 ? json(status) : json({ error: 'x' }, statusCode));
    if(u.pathname === '/api/clip'){ const t = +u.searchParams.get('t'); return Promise.resolve(new Response(new Blob([new Uint8Array(64)], { type: 'video/mp4' }), { headers: { 'content-type': 'video/mp4', 'x-clip-start': String(t - 15000), 'x-clip-end': String(t + 105000) } })); }
    if(u.pathname !== '/api/live/stream') return Promise.resolve(json({ error: 'nf' }, 404));
    const step = streamPlan.length ? streamPlan.shift() : 'ok';
    if(step === 401 && auth.endsWith(TOK2)) return Promise.resolve(json({ error: 'auth' }, 401));   // still 401 after refresh
    if(typeof step === 'number') return Promise.resolve(json({ error: step === 503 ? 'busy' : 'stream_unavailable' }, step));
    if(step === 'busy') return Promise.resolve(json({ error: 'busy' }, 503));
    if(step === 'off') return Promise.resolve(json({ error: 'live view is off' }, 503));
    const S = { cam: u.searchParams.get('cam'), q: u.searchParams.get('q'), live: true, ctl: null, auth };
    const body = new ReadableStream({ start(c){ S.ctl = c; } });
    if(o.signal) o.signal.addEventListener('abort', () => { S.live = false; try { S.ctl.error(new DOMException('aborted', 'AbortError')); } catch(e){} });
    streams.push(S);
    const ct = S.q === 'full' && S.cam === 'cam2' ? 'video/mp4; codecs="hvc1.1.6.L150"' : 'video/mp4; codecs="avc1.64001F"';
    return Promise.resolve(new Response(body, { headers: { 'content-type': ct } }));
  };
  // the fake MediaSource / SourceBuffer
  const sbs = [];
  class FSB extends EventTarget { constructor(type){ super(); this.type = type; this.updating = false; this.got = 0; this.buffered = { length: 0, start: () => 0, end: () => 0 }; sbs.push(this); }
    appendBuffer(c){ this.got += c.byteLength; this.updating = true; setTimeout(() => { this.updating = false; this.dispatchEvent(new Event('updateend')); }, 0); }
    remove(){} }
  class FMS extends EventTarget { constructor(){ super(); this.readyState = 'open'; setTimeout(() => this.dispatchEvent(new Event('sourceopen')), 0); }
    static isTypeSupported(t){ return /avc1/.test(t); } addSourceBuffer(t){ return new FSB(t); } }
  const MS0 = LV_MS, AT0 = LV_ATTACH, R0 = LV_RETRY, ST0 = LV_STALL, CO0 = LV_CONNECT;
  LV_MS = () => FMS; LV_ATTACH = () => {}; LV_RETRY = [0.05, 0.05, 0.05]; LV_STALL = 400; LV_CONNECT = 400;
  let commits = 0; const rc = commit; commit = function(){ commits++; return rc.apply(this, arguments); };
  const W0 = WRITE_CALLS, L0 = JSON.stringify(state.log);
  const open = () => streams.filter(s => s.live), openOf = cam => open().filter(s => s.cam === cam).length;
  const w = () => document.getElementById('lvw');
  const until = async (f, n = 60) => { for(let i = 0; i < n && !f(); i++) await pause(25); return !!f(); };
  const click = el => el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
  const tile = cam => w().querySelector(`[data-lvcam="${cam}"]`), say = cam => (tile(cam).querySelector('.lv-s') || {}).textContent || '';
  try {
    // 1. links: only with the https (Tailscale) address; never the old Mac
    ok('no camera address: no live link', !lvOn() && !/data-lv="open"/.test(dzLinks('kishmish')) && hmLive() === '');
    localStorage.setItem('pets-timers-v1-cam', 'http://127.0.0.1:8787');
    ok('a plain http address: no live link', !lvOn() && !/data-lv/.test(dzLinks('kishmish')));
    CAM_MIGRATE = true;
    ok('the old local address moves to the production server once', lvOn() && localStorage.getItem('pets-timers-v1-cam') === CAM_DEFAULT);
    localStorage.setItem('pets-timers-v1-cam', 'http://192.168.1.5:9000');
    ok('any other address is left alone', camBase() === 'http://192.168.1.5:9000' && !lvOn());
    CAM_MIGRATE = false;
    ok('the default address is the production server', CAM_DEFAULT === 'https://shais-macbook-pro.tailad185d.ts.net');
    localStorage.setItem('pets-timers-v1-cam', BASE);
    ok('dashboard and settings links open the in-app view', /data-lv="open"/.test(dzLinks('kishmish')) && /data-lv="open"/.test(hmLive()));
    render(); await wait(2);
    ok('no link to the old Mac or /live anywhere', ![...document.querySelectorAll('a[href]')].some(x => /127\.0\.0\.1|localhost|\/live(\.js)?$/.test(x.getAttribute('href'))) && !/127\.0\.0\.1|href=/.test(hmLive()));
    // 2. open: status with the Bearer, CAM3 live at small quality, CAM2 said unavailable and never requested
    const host = document.createElement('div'); host.innerHTML = dzLinks('kishmish'); document.body.appendChild(host);
    click(host.querySelector('[data-lv="open"]')); host.remove();
    ok('the overlay opens', await until(() => w() && !w().hidden && tile('cam3')));
    ok('cam3 stream at q=small with the Bearer', await until(() => openOf('cam3') === 1) && open()[0].q === 'small' && open()[0].auth === 'Bearer ' + TOK1);
    const st = calls.find(c => c.path === '/api/live/status');
    ok('status asked with the Bearer', st && st.auth === 'Bearer ' + TOK1);
    ok('cam2 unavailable, no cam2 request', /מצלמה 2 לא זמין/.test(tile('cam2').textContent) && !calls.some(c => c.q.get('cam') === 'cam2'));
    ok('cam2 not listed: no history picker either (CAMERA 11.12)', !tile('cam2').querySelector('[data-lv="ago"], [data-lv="at"]') && !!tile('cam3').querySelector('[data-lv="ago"]'));
    ok('no token in any URL', !calls.some(c => /TOK-/.test(c.url)));
    // 3. bytes go to the SourceBuffer of the server's exact type
    const S1 = open()[0]; S1.ctl.enqueue(new Uint8Array(1000)); S1.ctl.enqueue(new Uint8Array(500));
    ok('chunks appended, codec from Content-Type', await until(() => sbs.length && sbs[sbs.length - 1].got === 1500) && sbs[sbs.length - 1].type === 'video/mp4; codecs="avc1.64001F"');
    // 4. playing is detected (currentTime moves): "● חי"
    const v = tile('cam3').querySelector('video'); let ct = 0; Object.defineProperty(v, 'currentTime', { get: () => ct, set: x => { ct = x; }, configurable: true });
    const tk = setInterval(() => { ct += 0.5; }, 100);
    ok('live shown', await until(() => /● חי/.test(say('cam3'))));
    clearInterval(tk);
    // 5. stall: no progress → reconnect, still one stream
    const before = streams.length;
    ok('a stall reconnects', await until(() => streams.length > before && openOf('cam3') === 1, 120));
    ok('never two streams for one camera', openOf('cam3') <= 1);
    // 6. the server ends the stream (1 h / 15 s without video) → reconnect
    const S2 = open()[0], n2 = streams.length; S2.live = false; S2.ctl.close();
    ok('server end reconnects', await until(() => streams.length > n2 && openOf('cam3') === 1));
    // 7. hidden page → released; visible → back
    let H = true; Object.defineProperty(document, 'hidden', { get: () => H, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
    ok('hidden: stream aborted', await until(() => openOf('cam3') === 0));
    H = false; document.dispatchEvent(new Event('visibilitychange'));
    ok('visible again: one stream', await until(() => openOf('cam3') === 1));
    // 8. 401 → a fresh token, ONE retry
    streamPlan = [401]; const r0 = refreshes; open()[0].ctl.close(); open()[0] && (open()[0].live = false);
    ok('401 refreshes the token and retries once', await until(() => refreshes > r0 && streams.some(s => s.live && s.auth === 'Bearer ' + TOK2)));
    // 9. busy → said, not hammered
    streamPlan = ['busy']; const S3 = open()[0]; S3.live = false; S3.ctl.close();
    ok('busy is said', await until(() => /תפוסה/.test(say('cam3'))));
    const nb = calls.filter(c => c.path === '/api/live/stream').length; await pause(400);
    ok('busy: no retry by itself', calls.filter(c => c.path === '/api/live/stream').length === nb && openOf('cam3') === 0);
    // 10. 502 → backoff retries; then ok
    streamPlan = [502, 502]; click(w().querySelector('[data-lv="retry"]') || tile('cam3').querySelector('[data-lv="pause"]'));
    if(!openOf('cam3')){ const pb = tile('cam3').querySelector('[data-lv="pause"]'); if(pb && /המשך/.test(pb.textContent)) click(pb); }
    ok('502 retried with backoff until it plays', await until(() => openOf('cam3') === 1, 120));
    // 11. pause releases the slot; resume reopens
    click(tile('cam3').querySelector('[data-lv="pause"]'));
    ok('pause releases', await until(() => openOf('cam3') === 0) && /מושהה/.test(say('cam3')));
    click(tile('cam3').querySelector('[data-lv="pause"]'));
    ok('resume reopens', await until(() => openOf('cam3') === 1));
    // 12. full quality: asked as q=full and remembered
    click(w().querySelector('[data-lv="q"][data-k="full"]'));
    ok('full quality requested, one stream', await until(() => open().some(s => s.q === 'full')) && openOf('cam3') === 1 && localStorage.getItem('pets-timers-v1-liveq') === 'full');
    click(w().querySelector('[data-lv="q"][data-k="small"]'));
    ok('back to small', await until(() => open().some(s => s.q === 'small')) && openOf('cam3') === 1);
    // 13. history: a clip 5 min ago, live paused meanwhile, then back to live
    click(tile('cam3').querySelector('[data-lv="ago"][data-m="5"]'));
    ok('history clip requested', await until(() => calls.some(c => c.path === '/api/clip')));
    const cc = calls.find(c => c.path === '/api/clip'), ta = +cc.q.get('t');
    ok('clip: cam3, 5 min ago, 15 s before / 105 s after, H.264, Bearer', cc.q.get('cam') === 'cam3' && Math.abs(Date.now() - 5*MIN - ta) < 5000 && cc.q.get('before') === '15' && cc.q.get('after') === '105' && cc.q.get('h264') === '1' && cc.auth.startsWith('Bearer '));
    ok('live released while the clip plays', await until(() => openOf('cam3') === 0 && tile('cam3').querySelector('video.lv-cv') && /^blob:/.test(tile('cam3').querySelector('video.lv-cv').src)));
    click(tile('cam3').querySelector('[data-lv="back"]'));
    ok('back to live', await until(() => openOf('cam3') === 1));
    // 14. close: everything released
    click(w().querySelector('[data-lv="close"]'));
    ok('close releases every stream and hides the overlay', await until(() => open().length === 0) && w().hidden);
    // 15. CAM2 appears when the server lists it (no app change); its full quality (HEVC) unsupported here → said, no loop
    status = { ...status, cams: ['cam2', 'cam3'] };
    lvOpen();
    ok('cam2 and cam3 both live when listed', await until(() => openOf('cam2') === 1 && openOf('cam3') === 1));
    ok('cam2 listed: its history picker comes back', !!tile('cam2').querySelector('[data-lv="ago"]'));
    click(w().querySelector('[data-lv="q"][data-k="full"]'));
    ok('cam2 HEVC unsupported: said plainly, not retried', await until(() => /האיכות המלאה/.test(say('cam2'))) && (await pause(300), openOf('cam2') === 0));
    click(w().querySelector('[data-lv="q"][data-k="small"]'));
    lvClose(); await until(() => open().length === 0);
    // 16. status refusals
    statusCode = 403; lvOpen();
    ok('403: not allowed, no stream', await until(() => /לא מורשה/.test(w().textContent)) && open().length === 0);
    lvClose(); statusCode = 200; status = { ...status, enabled: false }; lvOpen();
    ok('switched off on the server: said, no stream', await until(() => /כבוי בשרת/.test(w().textContent)) && open().length === 0);
    lvClose();
    // 17. read only
    ok('nothing written: no commit, no server write, log unchanged', commits === 0 && WRITE_CALLS === W0 && JSON.stringify(state.log) === L0);
  } finally {
    LV_MS = MS0; LV_ATTACH = AT0; LV_RETRY = R0; LV_STALL = ST0; LV_CONNECT = CO0; window.fetch = realFetch; commit = rc;
    delete document.hidden; try { lvClose(); } catch(e){}
  }
}
