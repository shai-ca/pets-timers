// @calm
// @window 520,900
// @phone true
// AUDIT H-1 / H-2 (04.12): the CURRENT state must not rest on a crate entry whose exit is missing — truncated from
// camera/events by its size cap (D-02), never labelled, or never emitted. H-1: an exit-less owner-label stay is bounded
// (CAMJ_LAB_MAX) and a fresh empty reading after it makes the state UNKNOWN with both readings, never "in the crate ·
// confirmed"; the advice reads the one decider. H-2: an unanswered live entry stops being "now" when the camera's own
// CERTAIN crate presence after it has ended — the absence of an exit alone changes nothing. Nothing is written. Synthetic only.
(async function(){
  try {
    const p = 'kishmish', K0 = { p }, now = Date.now();
    const E = (id, kind, ts, o = {}) => ({ event_id: id, kind, ts, lo: ts - 30000, hi: ts + 30000, source: 'live_model', confidence: 0.94, status: 'active', model_version: 't', ...o });
    const CP = (id, lo, hi, open, o = {}) => ({ event_id: id, kind: 'crate_presence', lo, hi, open, dog: 'kishmish', conf: 'high', status: 'active', source: 'live_model', ...o });
    const camSet = (events, cn, cnT) => {
      const v = camjValid(events ? { schema: 'cam-events/1', events, coverage: [{ from: now - 30*HOUR, to: Date.now() }], door_spans: [] } : null);
      CAMJ.ev0 = v.ev; CAMJ.cov = v.cov; CAMJ.doors = v.doors; CAMJ.hist = v.hist || null; CAMJ.ready = !!events; CAM_CPRES = v.cpres || []; CAM_DOORNOW = v.door || null; CAM_SLEEPW = v.sleepw || []; CAM_PEN = v.pen || []; CAMJ.fb = {}; CAMJ.fbLocal = {}; CAMJ.sev = []; CAMJ.sready = false; camjMerge();
      CAMS.status = cn ? { checked_at: Date.now() - 20000, crate_now: { status: cn, capture_ts: cnT || Date.now() - 30000 } } : null; setState(state); render(); };
    const LOG = [{ ...K0, k: 'pee', t: now - 18*HOUR, w: 'gravel' }, { ...K0, k: 'food', t: now - 170*MIN, m: 'meal' }];
    const LAB = (t) => E('ce_lab', 'crate_entry', t, { source: 'owner_label', confidence: null, created_at: now });

    // H-1: her label stay, no exit
    reset('shai', p); seed(LOG); pet = p; view = 'now'; camSet([LAB(now - 40*MIN)], null); await wait(2);
    const n0 = JSON.stringify(state.log);
    { const c = currentState(p); ok('(an exit-less label stay with no reading: in the crate by her label ' + JSON.stringify(c).slice(0, 120) + ')', c.state === 'in_crate' && c.src === 'label'); }
    camSet([LAB(now - 40*MIN)], 'negative', now - 50*MIN); await wait(2);
    ok('…an empty reading OLDER than the label stay changes nothing: in the crate by her label', currentState(p).state === 'in_crate' && currentState(p).src === 'label');
    camSet([LAB(now - 17*HOUR)], null); await wait(2);
    ok('H-1: a label stay with no exit for over 16 h is not "now" any more', currentState(p).src !== 'label' && currentState(p).state !== 'in_crate');
    camSet([LAB(now - 15*HOUR)], null); await wait(2);
    ok('…under 16 h (a night) it still is', currentState(p).state === 'in_crate' && currentState(p).src === 'label');

    // H-2: an unanswered live entry, its exit missing
    const ENT = now - 70*MIN;
    camSet([E('ce_live', 'crate_entry', ENT)], null); await wait(2);
    { const c = currentState(p); ok('(an unanswered live entry, no exit, no other evidence: probably in the crate, as before ' + c.state + '/' + c.src + ')', c.state === 'in_crate' && c.src === 'live'); }
    camSet([E('ce_live', 'crate_entry', ENT), CP('cp1', ENT - 20000, now - 30*MIN, false)], null); await wait(2);
    { const c = currentState(p); ok('H-2: the camera\'s CERTAIN crate presence from the entry ENDED → the entry is not "now" (exit missing from the history) ' + c.state + '/' + (c.src || ''), !(c.state === 'in_crate' && c.src === 'live')); }
    camSet([E('ce_live', 'crate_entry', ENT), CP('cp1', ENT - 20000, now - 30*MIN, false, { conf: 'low' })], null); await wait(2);
    ok('…an UNCERTAIN presence that ended proves nothing: still probably in the crate', currentState(p).state === 'in_crate' && currentState(p).src === 'live');
    camSet([E('ce_live', 'crate_entry', ENT), CP('cp1', ENT - 20000, now - 30*MIN, false), CP('cp2', now - 20*MIN, now - 60000, true)], null); await wait(2);
    ok('…a certain presence that ended and a NEWER open one: she is in (the entry still counts)', currentState(p).state === 'in_crate');
    // D-02: the history_status item (CAMERA's pair-safe truncation) and late transitions
    const HS = (before) => ({ event_id: 'history_status', kind: 'history_status', status: 'active', open: false, view: null, ts: now, lo: now, hi: now, truncated_before: before, dropped: { crate_pairs: 2, coverage_old: 0, tombstones: 3, other: 0 }, side_truncated_before: { bowl_events_recent: now - 2*HOUR } });
    camSet([E('ce_live', 'crate_entry', ENT), HS(now - 3*HOUR)], null); await wait(2);
    ok('D-02: history_status is read (truncation point and the side lists)', CAMJ.hist && CAMJ.hist.before === now - 3*HOUR && CAMJ.hist.side.bowl_events_recent === now - 2*HOUR);
    ok('…an entry AFTER the truncation point still counts as now', currentState(p).state === 'in_crate' && currentState(p).src === 'live');
    camSet([E('ce_live', 'crate_entry', ENT), HS(now - 60*MIN)], null); await wait(2);
    ok('D-02: an unanswered entry from BEFORE the truncation point is never "now" (its exit may be gone)', !(currentState(p).state === 'in_crate' && currentState(p).src === 'live'));
    camSet([E('ce_late', 'crate_entry', ENT, { late: true })], null); await wait(2);
    ok('D-02: a transition published LATE is never asked about', camjNoAsk(CAMJ.ev.find(e => e.event_id === 'ce_late')) && !document.querySelector('[data-camans][data-ev=ce_late]'));
    // the fresh empty reading LAST: the app keeps the newest reading it saw (an older one never replaces it)
    camSet([LAB(now - 40*MIN)], null); await wait(2);
    camSet([LAB(now - 40*MIN)], 'negative'); await wait(2);
    { const c = currentState(p); ok('H-1: a fresh EMPTY reading after the label stay → unknown with both readings, never "in the crate · confirmed" ' + JSON.stringify(c).slice(0, 160), c.state === 'unknown' && c.occ === 'out' && c.conflicts.length === 2 && c.conflicts.some(x => x.state === 'in_crate') && c.conflicts.some(x => x.state === 'out') && /לפי התיוג שלך בכלוב/.test(actualText(c))); }
    ok('…the recommendation does not say "in the crate by your label" / offer "נרדמה" for it', !/בכלוב לפי התיוג שלך/.test(JSON.stringify(nowWhat(p) || {})));
    ok('nothing written by any of this', JSON.stringify(state.log) === n0);
  } catch(e){ ok('no exception: ' + (e && e.stack || e), false); }
  done();
})();
