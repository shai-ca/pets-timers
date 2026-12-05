// Owner 05.12 (her 21:45 answer): "הייתה בכלוב" confirms crate OCCUPANCY; it is never filed as a short visit by itself. Four
// outcomes, no invented times: (1) NO EXIT EVIDENCE YET — owner 05.12 07:42 (binding; it replaced "a running stay"): her answer
// labels occupancy at the captured time only, so nothing is written and no stay is presented as ongoing; once a camera exit
// arrives the stay is written closed, entry → exit, and a stay such a label made running before is ended there; (2) CONFIRMED,
// ENDED — the camera saw the exit: entry → exit; (3) UNKNOWN DURATION — no camera exit, her list has her out later: ends there,
// marked "exit not seen, at the latest" and kept out of the timing learners; (4) SHORT VISIT — only what she said herself
// (her explicit door-open answer for the entry / "ביקור מרצון"). The door MODEL is not consulted. Synthetic replicas only.
(async function(){
  try {
    const K0 = { p:'kishmish' }, subs = {};
    let T = Date.now();
    const E = (id, kind, ts, o = {}) => ({ event_id: id, kind, ts, lo: ts - 30000, hi: ts, source: 'live_model', confidence: .9, status: 'active', created_at: T, model_version: 'm1', ...o });
    const send = async list => { if(subs.events) subs.events({ schema: 'cam-events/1', events: list, coverage: [{ from: T - 30*HOUR, to: Date.now() }], door_spans: [], published_at: T, updated_at: T }, false); await wait(3); render(); await wait(2); };
    const fresh = async mk => { reset(); localStorage.removeItem('pets-timers-v1-cam'); close();
      fb = { auth:{ currentUser:{} }, camDoc: (n, on) => { subs[n] = on; return () => { delete subs[n]; }; }, camGet: async () => null, camMerge: async () => {} };
      CAMJ.fbLocal = {}; CAMJ.ev0 = []; CAMJ.sev = []; CAMJ.ev = []; CAMJ.ready = CAMJ.sready = false; T = Date.now(); seed(mk()); serverSeen = true; pet = 'kishmish'; render(); await wait(2); };
    const crates = () => state.log.filter(e => e.k === 'crate'), byId = id => state.log.find(e => e.id === id), dec = id => camjDec(id) && camjDec(id).d;
    const PEE = { ...K0, k:'pee', t: T - 5*HOUR, w:'gravel' };

    // (1) no exit evidence: entry 40 min ago, nothing since → the label only; no stay, no running crate timer
    await fresh(() => [PEE]); await send([E('ce_1', 'crate_entry', T - 40*MIN)]);
    $q('[data-camans=in]').click(); await wait(3);
    ok('(1) no exit evidence: "הייתה בכלוב" = decision approved (a label at the captured time), NO stay written, no running crate timer', dec('ce_1') === 'approved' && !crates().length && !(V.kishmish.crate && V.kishmish.crate.start));
    ok('…the toast says what she said, not "visit"', !/ביקור/.test((document.getElementById('toastMsg') || {}).textContent || ''));
    await send([E('ce_1', 'crate_entry', T - 40*MIN), E('cx_1', 'crate_exit', T - 30*MIN)]);
    { const s = byId('cam:ce_1');
      ok('…the camera exit arrives later: the stay is written CLOSED, camera entry → camera exit ' + JSON.stringify(s && { t: s.t - T, end: s.end && s.end - T }), crates().length === 1 && !!s && s.t === T - 40*MIN && s.end === T - 30*MIN && !(s.cam && s.cam.oj)); }
    // (1b) 05.12 07:33 replica: a stay the earlier rule made RUNNING from her label is ended at the camera exit (nothing deleted)
    await fresh(() => [PEE, { ...K0, id: 'cam:ce_7', k: 'crate', t: T - 12*MIN, cam: { cid: 'cam:ce_7', in: 'ce_7', it: T - 12*MIN, ilo: T - 12.5*MIN, ihi: T - 12*MIN, src: 'live_model', ok: 'shai' } }]);
    CAMJ.fbLocal = { ce_7: { d: 'approved', by: 'shai', at: Date.now() - 2*MIN } };
    await send([E('ce_7', 'crate_entry', T - 12*MIN)]);
    ok('(1b) her label\'s running stay, no exit yet: left as it is', byId('cam:ce_7') && byId('cam:ce_7').end == null);
    await send([E('ce_7', 'crate_entry', T - 12*MIN), E('cx_7', 'crate_exit', T - 6*MIN)]);
    ok('…the camera exit arrives: the stay ends at it, the same entry kept', byId('cam:ce_7') && byId('cam:ce_7').end === T - 6*MIN && crates().length === 1);

    // (2) confirmed, ended: the camera's exit → entry → exit, both the camera's times
    await fresh(() => [PEE]); await send([E('ce_2', 'crate_entry', T - 4*HOUR), E('cx_2', 'crate_exit', T - 30*MIN)]);
    camjSetAnswer('ce_2', 'in'); await wait(3);
    { const s = byId('cam:ce_2');
      ok('(2) ended: one stay from the camera entry to the camera exit, not uncertain ' + JSON.stringify(s && { t: s.t - T, end: s.end - T }), !!s && s.t === T - 4*HOUR && s.end === T - 30*MIN && !s.cam.oj && !camUnc(s) && dec('ce_2') === 'approved'); }

    // (3) unknown duration: no camera exit, she logged a gravel pee later → ends there, "exit not seen, at the latest"
    const P2 = { ...K0, k:'pee', t: T - 50*MIN, w:'gravel' };
    await fresh(() => [PEE, P2]); await send([E('ce_3', 'crate_entry', T - 3*HOUR)]);
    camjSetAnswer('ce_3', 'in'); await wait(3);
    { const s = byId('cam:ce_3'), note = s ? camjNote(s, true) : '';
      ok('(3) unknown duration: ends at her list\'s "out" (the pee), marked exit-not-seen and kept out of timing ' + JSON.stringify(s && { end: s.end - T, cam: s.cam }), !!s && s.t === T - 3*HOUR && s.end === P2.t && s.cam.oj === 1 && camUnc(s));
      ok('…the row says so, no exit time claimed: ' + note.replace(/<[^>]+>/g, ''), /היציאה לא נצפתה/.test(note) && /לכל המאוחר/.test(note) && note.includes(clock(P2.t)));
      ok('…the pee stays where she logged it; nothing else written', state.log.filter(e => e.k === 'pee').length === 2 && state.log.length === 3); }

    // (4) a short visit only from her own word: her explicit door-open answer for this entry, or "ביקור מרצון"
    await fresh(() => [PEE]); await send([E('ce_4', 'crate_entry', T - 30*MIN), E('cx_4', 'crate_exit', T - 27*MIN)]);
    camjDecide('door:ce_4', 'door_open'); camjSetAnswer('ce_4', 'in'); await wait(3);
    ok('(4) her own "door open" for the entry + "הייתה": a confirmed short visit, no stay', dec('ce_4') === 'visit' && !crates().length);
    ok('…and it reads as a visit, not "הייתה בכלוב"', camjAnsWord(CAMJ.ev.find(e => e.event_id === 'ce_4'), 'visit') === 'ביקור קצר (מרצון)');

    // the 21:45 replica: answered "visit" before, now changed to "הייתה בכלוב" → one stay entry → exit; the journal around it untouched
    await fresh(() => [PEE, { ...K0, k:'crate', t: T - 6*HOUR, end: T - 5*HOUR - 30*MIN }]);
    await send([E('ce_5', 'crate_entry', T - 5*HOUR), E('cx_5', 'crate_exit', T - 70*MIN)]);
    CAMJ.fbLocal = { ce_5: { d: 'visit', by: 'shai', at: T - 4*HOUR } }; camjApply(); render(); await wait(2);
    const before = JSON.stringify(state.log.filter(e => !/^cam:/.test(e.id)));
    camjSetAnswer('ce_5', 'in'); await wait(3);
    { const s = byId('cam:ce_5');
      ok('change visit → "הייתה בכלוב": one stay at the camera\'s entry and exit, the earlier answer kept in history', !!s && s.t === T - 5*HOUR && s.end === T - 70*MIN && dec('ce_5') === 'approved' && camjDec('ce_5').prev.some(p => p.d === 'visit'));
      ok('…every other journal entry exactly as before (no historical timestamp rewritten)', JSON.stringify(state.log.filter(e => !/^cam:/.test(e.id))) === before); }

    // the door MODEL does not decide: a model "open" reading at the time of the answer changes nothing
    await fresh(() => [PEE]); await send([E('ce_6', 'crate_entry', T - 20*MIN), { event_id: 'door_now', kind: 'crate_door', status: 'active', source: 'live_model', state: 'OPEN', observed_at: Date.now() - 30000, ts: Date.now() - 30000, confidence: .97, ir: false, validated: false, model_version: 't' }]);
    camjSetAnswer('ce_6', 'in'); await wait(3);
    ok('a door-model "open" reading does not turn her "הייתה" into a visit', dec('ce_6') === 'approved' && !byId('cam:ce_6'));
    done();
  } catch(e){ crashed(e); }
})();
