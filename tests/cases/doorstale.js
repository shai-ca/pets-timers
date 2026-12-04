// @window 390,844
// @phone true
// LOGIC 26 (owner 01.12, regression): a manual door answer / setting (cset) belongs to ITS crate stay. In production a
// single "door" setting from 30.11 13:21 decided every later crate entry, so the door question never came back.
// Checks: same stay → not asked again; exit + new entry → asked again; the camera observing the door now → not asked;
// unknown → never closed; an old answer stays visible only as the last-known state, never as a current confirmation.
(async function(){
  try {
    const K0 = { p: 'kishmish' }, now = Date.now();
    const EV = (id, kind, ts) => ({ event_id: id, kind, ts, status: 'active', source: 'live_model' });
    const fresh = L => { reset('shai', 'kishmish'); CAMJ.fb = {}; CAMJ.fbLocal = {}; CAMJ.doors = []; CAMJ.ev = []; DOORS.doc = null; seed(L); serverSeen = true; pet = 'kishmish'; view = 'now'; };
    const door = x => camjLiveDoor(x, Date.now());
    const D = V2 ? 'v2: ' : 'v1: ';

    // 1. same stay: one answer covers the whole stay
    fresh([{ ...K0, k: 'crate', t: now - 5*HOUR, end: now - 4*HOUR }, { ...K0, k: 'cset', t: now - 295*MIN, door: 'closed' }]);
    const E1 = EV('e1', 'crate_entry', now - 298*MIN), E1b = EV('e1b', 'crate_entry', now - 270*MIN), X1 = EV('x1', 'crate_exit', now - 4*HOUR), E2 = EV('e2', 'crate_entry', now - 2*HOUR);
    CAMJ.ev = [E1, E1b, X1, E2];
    ok(D + 'same stay: closed during it → its entries read closed (no repeated question)', door(E1) === 'closed' && door(E1b) === 'closed');
    // 2. exit and a new entry: the old answer does not reach it
    ok(D + 'exit, then a new crate entry: the earlier answer does not decide it (unknown → asked)', door(E2) === 'unknown');
    ok(D + '…the new entry is a pending question, not a silent visit', camjPlan(state.log, Date.now()).rv.pending.some(e => e.event_id === 'e2') && !camjPlan(state.log, Date.now()).rv.visits.some(v => v.s.e.event_id === 'e2'));
    // "door open" set while she is out: covers her next visit only
    fresh([{ ...K0, k: 'cset', t: now - 3*HOUR, door: 'open' }]);
    const E3 = EV('e3', 'crate_entry', now - 170*MIN), X2 = EV('x2', 'crate_exit', now - 160*MIN), E4 = EV('e4', 'crate_entry', now - HOUR);
    CAMJ.ev = [E3, X2, E4];
    ok(D + '"door open" while she is out: her next visit is open-door', door(E3) === 'open');
    ok(D + '…after the camera saw her leave, the next entry is unknown again', door(E4) === 'unknown');
    // production replica: one "door open" the day before, today's entries
    fresh([{ ...K0, k: 'crate', t: now - 27*HOUR, end: now - 25*HOUR }, { ...K0, k: 'cset', t: now - 26*HOUR, door: 'open' }, { ...K0, k: 'crate', t: now - 5*HOUR, end: now - 4*HOUR }]);
    const T1 = EV('t1', 'crate_entry', now - 90*MIN), TX = EV('tx', 'crate_exit', now - 80*MIN), T2 = EV('t2', 'crate_entry', now - 20*MIN);
    CAMJ.ev = [EV('y1', 'crate_entry', now - 25.5*HOUR), EV('yx', 'crate_exit', now - 25.2*HOUR), T1, TX, T2];
    ok(D + 'production replica: yesterday\'s setting decides none of today\'s entries', door(T1) === 'unknown' && door(T2) === 'unknown');
    // LOGIC 35 (owner 02.12): the door display is MODEL-ONLY (camera/events door_now) and there is no door question. Was
    // (Logic 26): asked per stay, her answer shown as current in its stay and as last-known after it.
    const rs = camjStays, ro = camjOccNow; let stay = { e: { event_id: 'L1', ts: now - 40*MIN }, from: now - 40*MIN, to: null, verified: true };
    camjStays = () => [stay]; camjOccNow = () => true;
    const DN = (st, ago, last) => ({ state: st, t: Date.now() - ago, conf: st === 'unknown' ? null : 0.95, ir: false, last: last || null });
    try {
      fresh([]); CAMJ.ready = true; CAM_DOORNOW = null;
      ok(D + 'unknown door, she is in: never asked, state unknown (never closed)', camjDoorAsk('kishmish') === null && doorRead('kishmish', 'crate_door').kind === 'unknown' && camjLiveDoor(EV('u', 'crate_entry', now - 40*MIN), Date.now()) === 'unknown');
      fresh([{ ...K0, k: 'cset', t: now - 38*MIN, door: 'closed' }]); CAMJ.ready = true;
      ok(D + 'her answer in this stay: kept in the list, never the door display', doorRead('kishmish', 'crate_door').kind === 'unknown' && state.log.some(e => e.k === 'cset' && e.door === 'closed'));
      CAMJ.ev = [EV('lx', 'crate_exit', now - 30*MIN)]; stay = { e: { event_id: 'L2', ts: now - 10*MIN }, from: now - 10*MIN, to: null, verified: true };
      ok(D + 'she left and went in again: still no question', camjDoorAsk('kishmish') === null);
      fb = { auth: { currentUser: { uid: 'U1' } }, camDoc: () => () => {}, camGet: async () => null };
      render(); const ds = ($q('.dstate') || {}).textContent || '';
      ok(D + 'no manual door state anywhere (' + ds + ')', !ds.includes('דלת הכלוב'));
      CAM_DOORNOW = DN('closed', MIN);
      ok(D + 'door incident 04.12: without verified CAM1 monitoring (no camera/status) the door is not current', doorRead('kishmish', 'crate_door').kind === 'unknown');
      const st0 = CAMS.status, pub0 = CAMJ.evAt; CAMJ.evAt = Date.now() - MIN; CAMS.status = { checked_at: Date.now() - 20000, crate_now: { status: 'uncertain', capture_ts: Date.now() - 30000 } };
      ok(D + 'the camera observes the door now: closed, at its own time', doorRead('kishmish', 'crate_door').kind === 'observed' && doorRead('kishmish', 'crate_door').state === 'closed' && camjDoorAsk('kishmish') === null);
      CAM_DOORNOW = DN('unknown', 30000, { state: 'closed', t: Date.now() - 20*MIN });
      ok(D + 'the camera says unknown, its last call is old: unknown, no question, her answer not used', doorRead('kishmish', 'crate_door').kind === 'unknown' && camjDoorAsk('kishmish') === null);
      CAMS.status = st0; CAMJ.evAt = pub0;
    } finally { camjStays = rs; camjOccNow = ro; CAMJ.ready = false; CAM_DOORNOW = null; fb = null; }
    done();
  } catch(e){ crashed(e); }
})();
