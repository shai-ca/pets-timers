// @calm
// @window 390,844
// @phone true
// Owner 05.12, her 01:50 screen (Kishmish in the closed crate; the app said "כנראה בכלוב" and right under it "מיקום לא ידוע",
// "לילה: חזרה לכלוב", a finished gravel outing that still looked running, and "7:42:50–10:44:50" for a poop at an unknown time).
// Presentation and reconciliation only: one consistent place, no "back to the crate" when she is probably in, a finished outing
// reads finished with its approximate exit, an unknown-time range in hours without seconds. Nothing written. Synthetic replica.
(async function(){
  try {
    const p = 'kishmish', K0 = { p }, now = Date.now(), T = m => now - m*MIN;
    const E = (id, kind, ts, o = {}) => ({ event_id: id, kind, ts, lo: ts - 30000, hi: ts, source: 'live_model', confidence: 0.99, status: 'active', model_version: 't', ...o });
    const IR = T(18), LO = IR - 137000;
    const camSet = loc => {
      const v = camjValid({ schema: 'cam-events/1', events: [E('ce_x', 'crate_exit', T(22.5), { basis: 'cam2', confidence: 0.9 }), E('ce_ir', 'crate_entry', IR, { lo: LO, basis: 'cam1_ir', ir: true, uncertain: true })], coverage: [{ from: now - 30*HOUR, to: Date.now() }], door_spans: [] });
      CAMJ.ev0 = v.ev; CAMJ.cov = v.cov; CAMJ.doors = v.doors; CAMJ.ready = true; CAM_CPRES = v.cpres || []; CAM_DOORNOW = v.door || null; CAM_SLEEPW = v.sleepw || []; CAM_PEN = v.pen || []; CAMJ.fb = {}; CAMJ.fbLocal = {}; CAMJ.sev = []; CAMJ.sready = false; camjMerge();
      CAMS.status = { checked_at: Date.now() - 20000, crate_now: { status: 'uncertain', capture_ts: Date.now() - 30000 } };
      LREC.rec = loc ? locValid({ schema: 'dog-location/1', dog: 'kishmish', loc: 'crate', cam: 'cam1', src: 'crate_state', identity_basis: 'camera_access', identity_confidence: 0.95, location_confidence: 0.9, observed_at: loc, published_at: loc + 90000 }) : null;
      setState(state); render(); };
    // her night: a closed gravel outing 22–21 min ago (camera close, exit between −21 and −17), a gravel pee in it, a poop found
    // 7:40 ago at an unknown time, the last known poop yesterday
    const OUT = { ...K0, k: 'gravel', t: T(22), end: T(21), xu: [T(21), T(17)], xs: 'cam3' };
    const LOG = [{ ...K0, k: 'crate', t: T(260), end: T(240) }, { ...K0, k: 'poop', t: T(20*60), w: 'gravel' }, { ...K0, k: 'poop', t: T(460), tu: [T(640), T(460)] }, OUT, { ...K0, k: 'pee', t: T(21.2), w: 'gravel' }];
    reset('shai', p); FAKE_HOUR = 1; nightFull = true; seed(LOG); pet = p; view = 'now'; camSet(IR); await wait(3);
    const n0 = JSON.stringify(state.log), txt = () => (document.getElementById('shell') || document.body).innerText.replace(/\s+/g, ' ');
    const now0 = $q('.h-now'), nowT = now0 ? now0.innerText.replace(/\s+/g, ' ') : '';
    ok('state: probably in the crate (camera window) ' + JSON.stringify(currentState(p).state), currentState(p).state === 'in_crate' && !!crateHere(p));
    ok('1. the "now" block says one place: no "מיקום לא ידוע" under "כנראה בכלוב": ' + nowT.slice(0, 200), /כנראה בכלוב/.test(nowT) && !/מיקום לא ידוע/.test(nowT));
    ok('…the location line itself agrees (in the crate, last seen, no exit since): ' + dogLocParts(p).main.replace(/<[^>]+>/g, ''), /^<b>בכלוב<\/b>/.test(dogLocParts(p).main) && /לא נראתה יוצאת/.test(dogLocParts(p).main) && dogLoc(p).status === 'stale');
    const dbg = () => JSON.stringify({ r: routine(p), g: guidance(p).mode, ctx: (txt().match(/.{0,40}לכלוב.{0,20}/g) || []).slice(0, 6) });
    ok('2. night routine: no "חזרה לכלוב" while she is probably in, nothing tagged ' + dbg(), !/חזרה לכלוב/.test(txt()) && /בכלוב/.test(nowT) && routineTap(p).length === 0);   // owner 05.12: the state says it; no routine sentence
    { const g = $q('.h-row[data-row=gravel]'), gt = g ? g.innerText.replace(/\s+/g, ' ') : '';
      ok('3. the finished outing reads finished, with the result and the approximate exit: ' + gt.slice(0, 160), /הסתיימה/.test(gt) && /בערך/.test(gt) && /פיפי/.test(gt) && !/יציאה לחצץ מ־/.test(gt)); }
    { const r = $q('.h-row[data-row=poop]'), rt = r ? r.innerText.replace(/\s+/g, ' ') : '';
      ok('4. unknown-time poop: a range in words, no seconds: ' + rt.slice(0, 120), /זמן לא ידוע/.test(rt) && /לפני .* עד /.test(rt) && !/\d+:\d\d:\d\d/.test(rt)); }
    ok('nothing written', JSON.stringify(state.log) === n0);
    // without the camera's location record the old honest wording stays (no "no exit seen" claim)
    camSet(null); await wait(2);
    ok('no location record: no reconciled "בכלוב" line', !/לא נראתה יוצאת/.test(txt()));
    // a clear night without camera occupancy: "לילה: חזרה לכלוב" as before
    CAMS.status = { checked_at: Date.now() - 20000, crate_now: { status: 'negative', capture_ts: Date.now() - 30000 } }; LREC.rec = null; setState(state); render(); await wait(2);
    // owner 05.12 (supersedes): the home carries no routine advice — the night routine is still computed (the crate is its next step)
    ok('not in the crate by any camera: the night routine is computed, its instruction is not on the home ' + dbg(), !crateHere(p) && !/חזרה לכלוב/.test(txt()) && routineTap(p).includes('crate'));
    FAKE_HOUR = 12; done();
  } catch(e){ crashed(e); }
})();
