// @window 520,900
// @phone true
// LOGIC 31 (owner 02.12: "when refreshing, a question briefly appears and immediately disappears"). Reproduced with her
// production documents: the 09:34 crate-entry question showed while camera/events had arrived but camera/feedback (her
// answers) had not, then vanished — not because it was answered, but because a "door open" answer of 01.12 18:54 ran
// "until the next camera exit", and no exit had been published since, so every later entry read as a visit.
// Synthetic replica only. Checks: (1) no camera question before her answers are in (an answered one never flashes);
// (2) a door answer ends where the journal has her out, so a later unanswered entry stays asked; (3) once shown, an
// unanswered question stays through re-renders and late documents until answered; (4) the same for a gravel visit.
(async function(){
  try {
    const K0 = { p: 'kishmish' }, subs = {}, T = Date.now();
    const E = (id, kind, ts, o = {}) => ({ event_id: id, kind, ts, lo: ts - 30000, hi: ts + 30000, source: 'live_model', confidence: .9, status: 'active', created_at: T, model_version: 'm1', ...o });
    const EV = { schema: 'cam-events/1', events: [E('ce_old', 'crate_entry', T - 16*HOUR), E('ce_ans', 'crate_entry', T - 90*MIN), E('ce_new', 'crate_entry', T - 30*MIN)],
      coverage: [{ from: T - 30*HOUR, to: T }], door_spans: [], published_at: T, updated_at: T };
    const PV = (dog, ts, te) => ({ id: `pv_cam3_${ts}_${dog}`, kind: 'potty_visit', status: 'active', source: 'camera_visit', camera: 'cam3', visit_id: 'v3_' + ts, dog, identity_confidence: 'reliable',
      ts, lo: ts, hi: te, t_start: ts, t_end: te, duration_s: (te - ts) / 1000, clip: { cam: 'cam3', t: ts, before: 15, after: 60 }, ir: false, uncertain: true, lighting: 'day' });
    const pvA = PV('kochik', T - 50*MIN, T - 49*MIN), pvN = PV('kochik', T - 20*MIN, T - 19*MIN);
    const SUG = { schema: 'cam-suggestions/1', suggestions: [pvA, pvN], published_at: T, enabled: true };
    const FB = { decisions: { 'ce_ans': { d: 'rejected', by: 'shai', at: T - 80*MIN }, 'door:ce_old': { d: 'door_open', by: 'shai', at: T - 15*HOUR }, ['sug:' + pvA.id]: { d: 'unsure', by: 'shai', at: T - 40*MIN, dog: 'kochik' } } };
    reset('shai', 'kishmish'); CAMJ.fbIn = false;   // a fresh page: her answers not here yet
    fb = { auth: { currentUser: { uid: 'U1', getIdToken: async () => 'T' } }, camDoc: (n, on) => { subs[n] = on; return () => { delete subs[n]; }; }, camGet: async () => null, camMerge: async () => {} };
    seed([{ ...K0, k: 'pee', t: T - 17*HOUR, w: 'gravel' }, { ...K0, k: 'pee', t: T - 3*HOUR, w: 'gravel' }, { p: 'kochik', k: 'pee', t: T - 4*HOUR, w: 'out' }]); serverSeen = true;
    pet = 'kishmish'; view = 'now'; render(); await wait(3);
    const asked = () => [...new Set([...document.querySelectorAll('[data-camans]')].map(b => b.dataset.ev))];
    const pvAsked = () => [...document.querySelectorAll('.pvq')].map(q => q.dataset.pvq);
    const seen = new Set(), look = () => { asked().forEach(x => seen.add(x)); pvAsked().forEach(x => seen.add(x)); };
    const give = async (n, d, cache) => { if(subs[n]) subs[n](d, cache); await wait(2); render(); await wait(2); look(); };
    ok('the feedback listener is open from the start', !!subs.feedback && !!subs.events);
    await give('events', EV, true); await give('suggestions', SUG, true); await give('status', null, true);
    ok('camera events from the cache, answers not here: no camera question at all', !asked().length && !CAMJ.ready && !CAMJ.pv.length);
    await give('events', EV, false); await give('suggestions', SUG, false);
    ok('camera events from the server, answers still not here: still no question', !asked().length && !CAMJ.ready);
    await give('feedback', FB, true);
    ok('answers from the cache only: still waiting (another phone\'s answer may be missing)', !asked().length && !CAMJ.fbIn);
    await give('feedback', FB, false);
    ok('answers from the server: the unanswered 30-min-old entry is asked', asked().includes('ce_new'));
    ok('…the answered one is never shown, not even for a moment', !seen.has('ce_ans'));
    ok('…an old stay\'s "door open" (no camera exit since; she was out at the 3-h pee) does not make the new entry a visit', camjLiveDoor(CAMJ.ev.find(e => e.event_id === 'ce_new'), Date.now()) === 'unknown' && camjLiveDoor(CAMJ.ev.find(e => e.event_id === 'ce_old'), Date.now()) === 'open');
    for(let i = 0; i < 3; i++){ render(); await wait(2); }
    await give('events', { ...EV, published_at: T + 1000 }, false); await give('feedback', FB, false);
    ok('…it stays through re-renders and re-published documents', asked().includes('ce_new'));
    camjSetAnswer('ce_new', 'unsure'); await wait(3); render(); await wait(2);
    ok('…and goes only once she answers', !asked().includes('ce_new'));
    pet = 'kochik'; render(); await wait(3); look();
    ok('Kochik: the unanswered gravel visit is asked, the answered one never was', pvAsked().includes(pvN.id) && !seen.has(pvA.id));
    // no access to the answers at all: the camera still works (nothing to compare with — as before)
    reset('shai', 'kishmish'); CAMJ.fbIn = false; for(const k of Object.keys(subs)) delete subs[k];
    const calls = []; fb = { auth: { currentUser: { uid: 'U1' } }, camDoc: (n, on, err) => { calls.push(n); if(n === 'feedback'){ setTimeout(() => err({ code: 'permission-denied' }), 0); return () => {}; } subs[n] = on; return () => { delete subs[n]; }; }, camGet: async () => null, camMerge: async () => {} };
    CAMJ.unsub = CAMJ.unsubS = CAMJ.unsubF = CAMJ.unsubT = null; CAMJ.ev0 = []; CAMJ.ev = []; CAMJ.ready = false; CAMJ.rawE = CAMJ.rawS = undefined; CAMJ.fb = {};
    seed([{ ...K0, k: 'pee', t: T - 3*HOUR, w: 'gravel' }]); serverSeen = true; render(); await wait(3); await new Promise(r => setTimeout(r, 30)); await wait(2);
    await give('events', { ...EV, events: [E('ce_z', 'crate_entry', T - 20*MIN)] }, false);
    ok('answers unreadable (refused): the camera is taken in as before ' + JSON.stringify({ calls, mode: MODE, fbIn: CAMJ.fbIn, ready: CAMJ.ready, subs: Object.keys(subs), ev: CAMJ.ev.map(e => e.event_id), asked: asked() }), CAMJ.fbIn && CAMJ.ready && asked().includes('ce_z'));
    // LOGIC 32: her phone — the cached answers equal the server's, so no server snapshot ever comes. The feedback listener now
    // asks for the server's confirmation (includeMetadataChanges), and without one the cached answers are taken in after
    // CAMJ_FB_WAIT — never the camera's events before her answers, never a gate that stays shut.
    reset('shai', 'kishmish'); CAMJ.fbIn = false; for(const k of Object.keys(subs)) delete subs[k];
    const meta = {}; fb = { auth: { currentUser: { uid: 'U1' } }, camDoc: (n, on, err, m) => { meta[n] = !!m; subs[n] = on; return () => { delete subs[n]; }; }, camGet: async () => null, camMerge: async () => {} };
    CAMJ.unsub = CAMJ.unsubS = CAMJ.unsubF = CAMJ.unsubT = null; CAMJ.ev0 = []; CAMJ.ev = []; CAMJ.ready = false; CAMJ.rawE = CAMJ.rawS = undefined; CAMJ.fb = {}; CAMJ.fbT = null;
    const W0 = CAMJ_FB_WAIT; CAMJ_FB_WAIT = 60;
    seed([{ ...K0, k: 'pee', t: T - 3*HOUR, w: 'gravel' }]); serverSeen = true; pet = 'kishmish'; render(); await wait(3);
    ok('the feedback listener asks for the server\'s confirmation of an unchanged copy', meta.feedback === true);
    await give('events', { ...EV, events: [E('ce_c', 'crate_entry', T - 20*MIN)] }, false); await give('feedback', FB, true);
    ok('cached answers only, just now: still waiting (no question yet)', !asked().length && !CAMJ.ready);
    await new Promise(r => setTimeout(r, 120)); await wait(2); render(); await wait(2);
    ok('no server snapshot ever came: after the short wait the camera is taken in with the cached answers', CAMJ.fbIn && CAMJ.ready && asked().includes('ce_c'));
    CAMJ_FB_WAIT = W0;
    fb = null; done();
  } catch(e){ crashed(e); }
})();
