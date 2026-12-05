// Owner 05.12 07:33–07:48 (provenance invariant, rules 2 / 3 / 4): she was in the crate 07:33:15–~07:39:16, out ~7 min, back
// 07:46:46; at 07:42:18 she answered "הייתה בכלוב" about the 07:33 picture and the app wrote a RUNNING stay from it (V3). Her answer
// is timestamp-specific supervision: it validates only that event / interval and never sets CURRENT occupancy. Lineage kept on
// the entry: original event id, observation time and window, source, who confirmed and WHEN. Synthetic replicas only.
(async function(){
  try {
    const K0 = { p:'kishmish' }, subs = {};
    let T = Date.now();
    const E = (id, kind, ts, o = {}) => ({ event_id: id, kind, ts, lo: ts - 30000, hi: ts, source: 'live_model', confidence: .9, status: 'active', created_at: T, model_version: 'm1', ...o });
    const send = async list => { if(subs.events) subs.events({ schema: 'cam-events/1', events: list, coverage: [{ from: T - 30*HOUR, to: Date.now() }], door_spans: [], published_at: Date.now(), updated_at: Date.now() }, false); await wait(3); render(); await wait(2); };
    const fresh = async mk => { reset(); localStorage.removeItem('pets-timers-v1-cam'); close();
      fb = { auth:{ currentUser:{} }, camDoc: (n, on) => { subs[n] = on; return () => { delete subs[n]; }; }, camGet: async () => null, camMerge: async () => {} };
      CAMJ.fbLocal = {}; CAMJ.ev0 = []; CAMJ.sev = []; CAMJ.ev = []; CAMJ.ready = CAMJ.sready = false; T = Date.now(); seed(mk()); serverSeen = true; pet = 'kishmish'; render(); await wait(2); };
    const crates = () => state.log.filter(e => e.k === 'crate'), byId = id => state.log.find(e => e.id === id), dec = id => camjDec(id) && camjDec(id).d;
    const PEE = { ...K0, k:'pee', t: T - 3*HOUR, w:'gravel' }, running = () => !!(V.kishmish.crate && V.kishmish.crate.start);

    // 1. the incident: entry 15 min ago, she left 9 min ago, no exit published yet (the camera's 600 s rule), she answers now
    await fresh(() => [PEE]); await send([E('ce_i', 'crate_entry', T - 15*MIN)]);
    const n0 = state.log.length; camjSetAnswer('ce_i', 'in'); await wait(3);
    ok('07:33 replica: her late "הייתה בכלוב" = a label on that event only — no stay, no running crate timer', dec('ce_i') === 'approved' && !crates().length && !running() && state.log.length === n0);
    // …her return at 07:46:46 is a NEW entry (its own question), never merged into the first
    await send([E('ce_i', 'crate_entry', T - 15*MIN), E('ce_r', 'crate_entry', T - 2*MIN)]);
    ok('…the return is a new camera entry, never a continuation of the confirmed one, and no stay is invented', !crates().length && !running() && camjDec('ce_r') == null);

    // 2. retrospective confirmation after a GENUINE exit: entry 40 min ago, camera exit 30 min ago, answered now
    await fresh(() => [PEE]); await send([E('ce_g', 'crate_entry', T - 40*MIN), E('cx_g', 'crate_exit', T - 30*MIN)]);
    const t1 = Date.now(); camjSetAnswer('ce_g', 'in'); await wait(3);
    { const s = byId('cam:ce_g');
      ok('after a genuine exit: exactly the confirmed interval, camera entry → camera exit ' + JSON.stringify(s && { t: s.t - T, end: s.end && s.end - T }), crates().length === 1 && !!s && s.t === T - 40*MIN && s.end === T - 30*MIN);
      ok('…never re-asserts current "in": no running timer, the current state is not the crate', !running() && currentState('kishmish').state !== 'in_crate');
      ok('…lineage: original event id, observation time and window, source, who confirmed and when ' + JSON.stringify(s && s.cam), !!s && s.cam.in === 'ce_g' && s.cam.it === T - 40*MIN && s.cam.ilo === T - 40*MIN - 30000 && s.cam.ihi === T - 40*MIN && s.cam.src === 'live_model' && !!s.cam.ok && s.cam.cat >= t1 && s.cam.cat > s.cam.it); }

    // 3. short absence + re-entry: entry, exit 7 min later, entry again — answering the first validates only the first interval
    await fresh(() => [PEE]); await send([E('ce_a', 'crate_entry', T - 20*MIN), E('cx_a', 'crate_exit', T - 13*MIN), E('ce_b', 'crate_entry', T - 6*MIN)]);
    camjSetAnswer('ce_a', 'in'); await wait(3);
    { const s = byId('cam:ce_a');
      ok('short absence + re-entry: the confirmed stay ends at the exit — the absence is kept, the return not absorbed ' + JSON.stringify(s && { t: s.t - T, end: s.end && s.end - T }), !!s && s.t === T - 20*MIN && s.end === T - 13*MIN && crates().length === 1 && camjDec('ce_b') == null); }
    done();
  } catch(e){ crashed(e); }
})();
