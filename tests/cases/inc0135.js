// @calm
// @window 520,900
// @phone true
// INCIDENT 05.12 01:35 (owner): Kishmish was in the CLOSED crate; the screen said "ערה, מחוץ לכלוב" and the crate row "exited
// 3:52 ago" beside "כנראה בכלוב · לפי CAM1". At night CAM1's entry is IR (CAMERA marks every IR return uncertain), so it was
// context only and the newest ADMITTED transition was a CAM2 exit 5 min earlier; CAMERA's own location record (camera access)
// had her in the crate. Now: that IR entry, newest of all, confirmed by the reliable record, is occupancy — display only, the
// entry as a WINDOW (never an exact time), nothing written, sleep / alerts / routine untouched. Times-only replica, synthetic.
(async function(){
  try {
    const p = 'kishmish', K0 = { p }, now = Date.now();
    const E = (id, kind, ts, o = {}) => ({ event_id: id, kind, ts, lo: ts - 30000, hi: ts, source: 'live_model', confidence: 0.99, status: 'active', model_version: 't', ...o });
    const camSet = (events, cn, loc) => {
      const v = camjValid({ schema: 'cam-events/1', events, coverage: [{ from: now - 30*HOUR, to: Date.now() }], door_spans: [] });
      CAMJ.ev0 = v.ev; CAMJ.cov = v.cov; CAMJ.doors = v.doors; CAMJ.ready = true; CAM_CPRES = v.cpres || []; CAM_DOORNOW = v.door || null; CAM_SLEEPW = v.sleepw || []; CAM_PEN = v.pen || []; CAMJ.fb = {}; CAMJ.fbLocal = {}; CAMJ.sev = []; CAMJ.sready = false; camjMerge();
      CAMS.status = { checked_at: Date.now() - 20000, crate_now: { status: cn, capture_ts: Date.now() - 30000 } };
      LREC.rec = loc ? locValid({ schema: 'dog-location/1', dog: 'kishmish', loc: 'crate', cam: 'cam1', src: 'crate_state', identity_basis: 'camera_access', identity_confidence: 0.95, location_confidence: 0.9, observed_at: loc, published_at: loc + 90000 }) : null;
      setState(state); render(); };
    // 21:22 stay to 21:43, gravel + pee 21:43; 21:45 entry answered "visit"; 01:28 CAM2 exit, pen 2 min; 01:32:52 IR entry (lo 01:30:35)
    const T = m => now - m*MIN;
    const LOG = [{ ...K0, k: 'crate', t: T(253), end: T(232) }, { ...K0, k: 'gravel', t: T(232), end: T(230) }, { ...K0, k: 'pee', t: T(232), w: 'gravel' }];
    const IR = T(2.5), LO = IR - 137000;
    const EV = [E('ce_a', 'crate_entry', T(230)), E('ce_x', 'crate_exit', T(7.3), { basis: 'cam2', confidence: 0.9 }),
      E('ce_ir', 'crate_entry', IR, { lo: LO, basis: 'cam1_ir', ir: true, uncertain: true })];
    const crateText = () => { const r = $q('.h-row[data-row=crate]'); return r ? r.textContent.replace(/\s+/g, ' ') : ''; };
    const snap = () => JSON.stringify({ wb: wakeBy(p), al: alerts(p).map(a => a.k), sl: V[p].sleep && V[p].sleep.start, rt: routine(p) });

    reset('shai', p); seed(LOG); pet = p; view = 'now';
    camSet(EV, 'uncertain', null); CAMJ.fbLocal = { ce_a: { d: 'visit', by: 'shai', at: T(226) } }; camjMerge(); setState(state); render(); await wait(2);
    const n0 = JSON.stringify(state.log), base = snap();
    ok('without the location record: the IR entry stays context only (as before)', !camCrateNow(p) && currentState(p).state !== 'in_crate');

    camSet(EV, 'uncertain', IR); CAMJ.fbLocal = { ce_a: { d: 'visit', by: 'shai', at: T(226) } }; camjMerge(); setState(state); render(); await wait(2);
    const h = camCrateNow(p), cs = currentState(p);
    ok('IR entry newest of all + CAMERA location crate (camera access): probably in the crate ' + JSON.stringify(h), !!h && h.win && h.since === LO && h.hi === IR && h.fresh === false);
    ok('…one state: in the crate, camera-unconfirmed, awake not claimed ' + JSON.stringify({ s: cs.state, b: cs.basis, a: cs.awake }), cs.state === 'in_crate' && cs.basis === 'camera-unconfirmed' && cs.occ === 'in' && cs.awake !== true);
    ok('…"בפועל" says a window, never "ערה, מחוץ לכלוב": ' + actualText(cs), actualText(cs).includes(clock(LO)) && actualText(cs).includes(clock(IR)) && !/מחוץ לכלוב/.test(actualText(cs)));
    if(!isNight()){ const t = crateText(); ok('…the crate row: "נכנסה בין A ל־B", not "exited 3:52 ago": ' + t.slice(0, 160), /כנראה בכלוב/.test(t) && /נכנסה בין/.test(t) && !/^\s*כלוב\s*יצאה/.test(t)); }
    ok('…nothing written', JSON.stringify(state.log) === n0);
    ok('…sleep, wake-by, alerts and the routine unchanged', snap() === base);

    camSet(EV, 'negative', IR); await wait(2);
    ok('a fresh EMPTY reading wins: not in the crate', !camCrateNow(p));
    camSet(EV, 'uncertain', IR - 10*MIN); await wait(2);
    ok('a location record older than the IR entry does not confirm it', !camCrateNow(p));
    camSet([...EV, E('ce_x2', 'crate_exit', IR + 30000, { basis: 'cam1_ir', ir: true, uncertain: true })], 'uncertain', IR); await wait(2);
    ok('a later (even IR) exit: the entry is not the newest transition, not shown', !camCrateNow(p));
    camSet(EV, 'uncertain', IR); CAMJ.fbLocal = { ce_ir: { d: 'rejected', by: 'shai', at: now } }; camjMerge(); setState(state); render(); await wait(2);
    ok('she answered "not in the crate": not shown', !camCrateNow(p));
    seed([...LOG, { ...K0, k: 'pee', t: T(1), w: 'gravel' }]); camSet(EV, 'uncertain', IR); await wait(2);
    ok('a pee logged after the entry (she was out): not shown', !camCrateNow(p));
    ok('nothing written in any case', state.log.length === LOG.length + 1);
    done();
  } catch(e){ crashed(e); }
})();
