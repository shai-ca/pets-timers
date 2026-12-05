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
    // 4. V8 / rule 8 — UNKNOWN stays unknown: the 07:39–07:46 'uncertain' (negatives held by the 600 s rule) never holds her in;
    // CAMERA's in-map fields: exit_pending = out, occupancy 'unknown' / basis 'list' = no camera evidence (the journal returning, V1)
    await fresh(() => [PEE]); await send([E('ce_u', 'crate_entry', T - 10*MIN)]);
    const ST = o => { CAMS.cnD = null; CAMS.status = { checked_at: Date.now() - 20000, crate_now: { capture_ts: Date.now() - 30000, confidence: 0.98, ...o } }; setState(state); render(); };
    ST({ status: 'positive' });
    ok('positive (frames): in the crate from the camera entry', !!camCrateNow('kishmish') && camCrateNow('kishmish').since === T - 10*MIN && camCrateNow('kishmish').fresh);
    ST({ status: 'uncertain' });
    ok('uncertain, entry 10 min ago: temporal continuity — "probably in" (not fresh), never certain ' + JSON.stringify(camCrateNow('kishmish')), !!camCrateNow('kishmish') && !camCrateNow('kishmish').fresh && !camjInferNow());
    ST({ status: 'negative', occupancy: 'exit_pending', exit_ts: Date.now() - 6*MIN, basis: 'frames' });
    ok('07:39 replica under the new semantics — negative + exit_pending: out now, never in', !camCrateNow('kishmish') && camNowReading() && camNowReading().occ === 'out');
    ST({ status: 'uncertain', occupancy: 'exit_pending', basis: 'frames' });
    ok('…exit_pending never holds her in, whatever the status', !camCrateNow('kishmish'));
    ST({ status: 'positive', basis: 'list' });
    ok('positive with basis "list": not camera evidence (the journal coming back) — no camera occupancy', !camCrateNow('kishmish') && !camjInferNow());
    ST({ status: 'uncertain', occupancy: 'unknown', basis: 'unknown', reason: 'cam3_unconfirmed' });
    ok('occupancy unknown: UNKNOWN — no camera occupancy, no carried-over interval', !camCrateNow('kishmish') && !camjInferNow());
    ST({ status: 'positive', occupancy: 'empty', basis: 'frames' });
    ok('one raw positive while CAMERA\'s state is out (occupancy empty): unknown, not in', !camCrateNow('kishmish') && cnOcc(CAMS.status.crate_now) === 'unknown');
    ST({ status: 'positive', occupancy: 'occupied', basis: 'frames+cam2' });
    ok('positive, occupied, basis frames+cam2: in', !!camCrateNow('kishmish') && cnOcc(CAMS.status.crate_now) === 'in');
    ST({ status: 'uncertain', occupancy: 'occupied', basis: 'inferred' });
    ok('v3: CAMERA holds her (uncertain, occupied, inferred): "probably in", inferred, never observed', !!camCrateNow('kishmish') && !camCrateNow('kishmish').fresh && camCrateNow('kishmish').inferred && !camjInferNow());
    await fresh(() => [PEE]); await send([E('ce_o', 'crate_entry', T - 25*MIN)]);
    ST({ status: 'uncertain', occupancy: 'occupied', basis: 'inferred' });
    ok('v3: CAMERA still holds her 25 min after the entry (its own decay / IR policy decides, not the APP\'s cap)', !!camCrateNow('kishmish') && camCrateNow('kishmish').inferred);
    ST({ status: 'uncertain', occupancy: 'unknown', basis: 'unknown', reason: 'decay' });
    ok('v3: CAMERA decayed to unknown: UNKNOWN in the APP', !camCrateNow('kishmish') && !camjInferNow());
    ST({ status: 'uncertain' });
    ok('uncertain, last support 25 min ago (past the 20-min hold): UNKNOWN, not occupied', !camCrateNow('kishmish'));
    CAMS.doc = { capture_ts: Date.now() - 4*MIN, detection: { status: 'positive', capture_ts: Date.now() - 4*MIN }, note: 'cam=cam1|loc=crate|dog=kishmish|src=cam1_live; t' };
    ST({ status: 'uncertain' });
    ok('…but a crate sighting 4 min ago is later support: probably in (not fresh)', !!camCrateNow('kishmish') && !camCrateNow('kishmish').fresh);
    CAMS.doc = null;
    // 5. LIVE 05.12 10:47 (owner: "she is in the crate, sleeping; I can see her"): a CAM1 entry 10 min ago (labelled basis 'cam2'),
    // crate_now positive 0.9998 captured 30 s ago, no occupancy field yet, an open certain crate_presence → OBSERVED: "בכלוב", never hedged
    await fresh(() => [PEE]); await send([E('ce_1047', 'crate_entry', T - 10*MIN, { basis: 'cam2', uncertain: false, ir: false }),
      { event_id: 'cp_1047', kind: 'crate_presence', ts: T - 10*MIN, lo: T - 10*MIN, hi: T - 5*MIN, status: 'active', source: 'camera_reconstruction', open: true, basis: 'cam1_cam2_tracker', conf: 'high', uncertain: false, ir: false }]);
    CAMS.cnD = null; CAMS.status = { checked_at: Date.now() - 20000, published_at: Date.now() - 20000, crate_now: { status: 'positive', capture_ts: Date.now() - 30000, confidence: 0.9998 } }; setState(state); render(); await wait(2);
    { const cs = currentState('kishmish'), tx = (b => { b.querySelectorAll('script,style,template,pre,[hidden],.test-out,#t-out').forEach(x => x.remove()); return b.textContent.replace(/\s+/g, ' '); })(document.body.cloneNode(true));
      ok('10:47 replica: in the crate, observed (fresh), from the camera entry ' + JSON.stringify({ st: cs.state, f: cs.fresh }), cs.state === 'in_crate' && cs.fresh && cs.since === T - 10*MIN);
      const hh = tx.match(/.{0,80}(?:כנראה בכלוב|אולי בכלוב).{0,60}/);
      ok('…the screen says "בכלוב" and never "כנראה / אולי בכלוב"' + (hh ? ' >>' + hh[0] + '<<' : ''), /בכלוב/.test(tx) && !hh); }
    // …the publisher's cadence (CAMERA 05.12): an unchanged status rewritten every 300 s carries a capture up to ~5:40 old — still current
    CAMS.cnD = null; CAMS.status = { checked_at: Date.now() - 280000, published_at: Date.now() - 280000, crate_now: { status: 'positive', capture_ts: Date.now() - 320000, confidence: 0.9998 } }; setState(state); render(); await wait(2);
    ok('…a steady stay at the end of a 300-s write cycle (capture 5:20 old, written 4:40 ago): still "בכלוב", observed', !!camCrateNow('kishmish') && camCrateNow('kishmish').fresh && !/כנראה בכלוב|אולי בכלוב/.test((b => { b.querySelectorAll('script,style,template,pre,[hidden],.test-out,#t-out').forEach(x => x.remove()); return b.textContent; })(document.body.cloneNode(true))));
    CAMS.cnD = null; CAMS.status = { checked_at: Date.now() - 7*MIN, published_at: Date.now() - 7*MIN, crate_now: { status: 'positive', capture_ts: Date.now() - 7*MIN - 30000, confidence: 0.9998 } }; setState(state); render(); await wait(2);
    ok('…a silent publisher (last write 7 min ago): no longer observed', !(camCrateNow('kishmish') || {}).fresh);
    CAMS.status = null;
    done();
  } catch(e){ crashed(e); }
})();
