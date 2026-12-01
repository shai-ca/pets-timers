// @calm
// @window 520,1000
// The calm-home copy of camsleep.js: the same line on the simplified home.
// The camera's IR sleep state (owner-approved 01.12, logic 19): camera/status crate_now.sleep is ONE read-only line on
// Kishmish's screen, "<state> · זוהה במצלמה · לא מאומת". Asleep / awake / stale → unknown / missing → unknown; never on Kochik's
// screen; never written to her list, never a timer, a manual sleep, the derived sleep state or an alert. Invented values.
(async function(){
  try {
    const now = Date.now(), K0 = { p:'kishmish' };
    reset(); ['pets-timers-v1-cam', 'pets-timers-v1-camb', 'pets-timers-v1-camr'].forEach(k => localStorage.removeItem(k));
    const L0 = [{ ...K0, k:'crate', t: now - 3*HOUR, c:'mesh' }, { ...K0, k:'sleep', t: now - 150*MIN, end: now - 100*MIN }, { ...K0, k:'pee', t: now - 3*HOUR - 5*MIN, w:'gravel' }];
    seed(L0);
    const IMG = '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/yQALCAABAAEBAREA/8wABgAQEAX/2gAIAQEAAD8A0s8g/9k=', NB = 125;
    const BYTES = s => ({ toBase64: () => s, toUint8Array: () => ({ length: NB }) });
    const SNAP = () => ({ schema:'cam-snapshot/1', image: BYTES(IMG), image_type:'image/jpeg', view:'full', w: 800, h: 450, bytes: NB, capture_ts: Date.now() - MIN, published_at: Date.now() - MIN + 1000, ir: true, trigger:'periodic', request_ts: 0, sha256_16:'0123456789abcdef', camera:'cam1' });
    const subs = {};
    fb = { auth:{ currentUser:{ uid:'U1', getIdToken: async () => 'T' } }, camDoc: (n, on) => { subs[n] = on; return () => {}; }, camGet: async () => null, camReq: async () => {} };
    pet = 'kishmish'; view = 'now'; render(); await wait(3);
    subs.snapshot && subs.snapshot(SNAP(), false);
    const ST = sl => ({ checked_at: Date.now() - 20000, service:'ok', crate_now:{ status:'uncertain', capture_ts: Date.now() - 30000, ...(sl === undefined ? {} : { sleep: sl }) } });
    const S = (o = {}) => ({ state:'asleep', since_ms: now - 40*MIN, light:'ir', rule:'R-STILL-EARLY/1', basis:'camera_unconfirmed', scored_at: Date.now() - 60000, ...o });
    const line = () => { const e = $q('#side .camsl, #main .camsl'); return e ? e.textContent.replace(/\s+/g, ' ').trim() : null; };
    const snapState = () => JSON.stringify({ log: state.log, sp: V.kishmish.spans, sl: V.kishmish.sleep, cr: V.kishmish.crate, al: alerts('kishmish').map(a => a.k) });
    const give = async st => { subs.status(st, false); await wait(2); render(); await wait(3); };
    await give(ST(undefined)); const base = snapState();
    ok('field absent: no sleep line at all', line() === null && !document.querySelector('.camsl'));
    await give(ST(S()));
    ok('asleep: "ישנה מ־HH:MM"', line() === 'שינה לפי המצלמה: ישנה מ־' + clock(now - 40*MIN) + ' · זוהה במצלמה · לא מאומת');
    ok('…and nothing else moves: the list, her sleep spans, the sleep timer, the crate timer, the alerts', snapState() === base);
    await give(ST(S({ state:'awake', since_ms: now - 5*MIN })));
    ok('awake: "ערה מ־HH:MM"', line() === 'שינה לפי המצלמה: ערה מ־' + clock(now - 5*MIN) + ' · זוהה במצלמה · לא מאומת' && snapState() === base);
    await give(ST(S({ scored_at: Date.now() - 6*MIN })));
    ok('scored more than 5 minutes ago: unknown', line() === 'שינה לפי המצלמה: לא ידוע · זוהה במצלמה · לא מאומת');
    await give(ST(S({ state:'unknown', since_ms: undefined, light:'ir' })));
    ok('the camera\'s own unknown (colour minutes come as unknown): unknown, nothing more', line() === 'שינה לפי המצלמה: לא ידוע · זוהה במצלמה · לא מאומת');
    await give(ST(S({ basis: 'owner_confirmed' })));
    ok('anything but camera_unconfirmed is never shown as a state', line() === 'שינה לפי המצלמה: לא ידוע · זוהה במצלמה · לא מאומת');
    await give(ST(S()));
    ok('no score, rule name or model word on screen', !/R-STILL|score|ציון|מודל|%/.test(($q('#side') || {}).textContent + ($q('#main') || {}).textContent));
    ok('no alert, notification or toast from it', !$q('#toast.show') && snapState() === base);
    pet = 'kochik'; render(); await wait(3);
    ok('Kochik\'s screen: no line', line() === null);
    pet = 'kishmish'; render(); await wait(2);
    CAM_FEATURES.cameraSleepState = false; render(); await wait(2);
    ok('flag off (rollback): no line', line() === null);
    CAM_FEATURES.cameraSleepState = true; render(); await wait(2);
    ok('flag on again: back', line() !== null);
    { const had = line(); const keep = [CAMS.snap, CAMS.doc]; CAMS.snap = null; CAMS.doc = null; obsReset(); render(); await wait(2);
      ok('no picture at all: the sleep line (the state\'s) still shows: ' + line(), had !== null && line() === had && !document.querySelector('#side .crcam img'));
      CAMS.snap = keep[0]; CAMS.doc = keep[1]; render(); await wait(2); }
    ok('her manual sleep entry untouched', JSON.stringify(state.log.filter(e => e.k === 'sleep')) === JSON.stringify(L0.filter(e => e.k === 'sleep').map(e => state.log.find(x => x.t === e.t && x.k === 'sleep'))) && state.log.filter(e => e.k === 'sleep').length === 1 && state.log.find(e => e.k === 'sleep').end === now - 100*MIN);
    CAMS.snap = null; CAMS.doc = null; CAMS.status = null; camsUnsub(); fb = null;
    done();
  } catch(e){ crashed(e); }
})();
