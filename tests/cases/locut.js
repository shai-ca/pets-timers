// @calm
// @window 390,844
// @phone true
// Owner 05.12 (decision 3, approved in principle; the rules change needs her own OK): CAMERA may add ONE optional key to
// camera/loc_kishmish, unchanged_through = its latest CAM1 check with the stay still open (no exit detected). It is not a
// sighting: observed_at / t never move, the reader still accepts the record without it, a bad value is ignored (never the
// whole record), any OTHER extra key still rejects the record. Shown only as "still watching, no exit seen through HH:MM",
// never as "seen now". Synthetic replica of the 05.12 night.
(async function(){
  try {
    const p = 'kishmish', K0 = { p }, now = Date.now(), T = m => now - m*MIN;
    const E = (id, kind, ts, o = {}) => ({ event_id: id, kind, ts, lo: ts - 30000, hi: ts, source: 'live_model', confidence: 0.99, status: 'active', model_version: 't', ...o });
    const IR = T(40), SEEN = T(38);
    const L = o => ({ schema: 'dog-location/1', dog: 'kishmish', loc: 'crate', cam: 'cam1', src: 'crate_state', identity_basis: 'camera_access', identity_confidence: 0.95, location_confidence: 0.9, observed_at: SEEN, published_at: SEEN + 90000, ...o });
    const camSet = d => {
      const v = camjValid({ schema: 'cam-events/1', events: [E('ce_x', 'crate_exit', T(45), { basis: 'cam2', confidence: 0.9 }), E('ce_ir', 'crate_entry', IR, { lo: IR - 120000, basis: 'cam1_ir', ir: true, uncertain: true })], coverage: [{ from: now - 30*HOUR, to: Date.now() }], door_spans: [] });
      CAMJ.ev0 = v.ev; CAMJ.cov = v.cov; CAMJ.doors = v.doors; CAMJ.ready = true; CAM_CPRES = v.cpres || []; CAM_DOORNOW = v.door || null; CAM_SLEEPW = v.sleepw || []; CAM_PEN = v.pen || []; CAMJ.fb = {}; CAMJ.fbLocal = {}; CAMJ.sev = []; CAMJ.sready = false; camjMerge();
      CAMS.status = { checked_at: Date.now() - 20000, crate_now: { status: 'uncertain', capture_ts: Date.now() - 30000 } };
      LREC.rec = d ? locValid(d) : null; setState(state); render(); };
    reset('shai', p); FAKE_HOUR = 1; nightFull = true; seed([{ ...K0, k: 'crate', t: T(300), end: T(280) }, { ...K0, k: 'gravel', t: T(47), end: T(45) }, { ...K0, k: 'pee', t: T(46), w: 'gravel' }]); pet = p; view = 'now';
    const n0 = JSON.stringify(state.log), line = () => dogLocParts(p).main.replace(/<[^>]+>/g, '');
    ok('reader: the record without the key is read as before', !!locValid(L()) && locValid(L()).t === SEEN && !('ut' in locValid(L())));
    const UT = T(2), r1 = locValid(L({ unchanged_through: UT }));
    ok('reader: the key is accepted, t stays observed_at ' + JSON.stringify(r1 && { t: r1.t === SEEN, ut: r1.ut === UT }), !!r1 && r1.t === SEEN && r1.ut === UT);
    ok('reader: a bad value is ignored, the record stays', ['x', UT + 0.5, SEEN - 1, Date.now() + 5*MIN].every(v => { const r = locValid(L({ unchanged_through: v })); return !!r && !('ut' in r) && r.t === SEEN; }));
    ok('reader: not on cam2 / cam3', (() => { const r = locValid(L({ cam: 'cam2', loc: 'puppy_pen', src: 'cam2_presence', unchanged_through: UT })); return !!r && !('ut' in r); })());
    ok('reader: any other extra key still rejects the record', locValid(L({ foo: 1 })) === null && locValid(L({ unchanged_through: UT, foo: 1 })) === null);
    camSet(L()); await wait(2);
    ok('without the key: the line is as before: ' + line(), /^בכלוב · נצפתה לאחרונה ב־\S+, לא נראתה יוצאת מאז$/.test(line()));
    camSet(L({ unchanged_through: UT })); await wait(2);
    ok('with a fresh check: "still watching, no exit seen through" + the check time, the sighting time unchanged: ' + line(), new RegExp('^בכלוב · נצפתה לאחרונה ב־' + clock(SEEN) + ' · המצלמה ממשיכה לצפות, לא נראתה יציאה עד ' + clock(UT) + '$').test(line()));
    ok('…never "seen now", the sighting stays stale, the state unchanged', !/עכשיו/.test(line()) && dogLoc(p).status === 'stale' && dogLoc(p).t === SEEN && currentState(p).state === 'in_crate');
    camSet(L({ unchanged_through: T(25) })); await wait(2);
    ok('an old check (25 min): the plain line, no "watching" claim: ' + line(), /לא נראתה יוצאת מאז$/.test(line()) && !/ממשיכה לצפות/.test(line()));
    ok('nothing written', JSON.stringify(state.log) === n0);
    FAKE_HOUR = 12; LREC.rec = null; done();
  } catch(e){ crashed(e); }
})();
