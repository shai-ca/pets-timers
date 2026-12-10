// Eating model in production, candidate-confirmation mode (owner 04.12). Synthetic data only.
(async function(){
  try {
    const K0 = { p:'kishmish' }, subs = {}, merged = [];
    let T = Date.now();
    const SUG = (id, kind, ts, o = {}) => ({ id, kind, ts, lo: ts - 60000, hi: ts + 60000, confidence: .9, image_id: 's:20990101/000000.jpg', image_ts: ts, ir: false,
      status: 'active', validated: false, model_version: 'sug-v0.1-unvalidated', created_at: T, evidence: { frames: 10, camera: 'cam1' }, ...o });
    const DOCS = (list, o = {}) => ({ schema: 'cam-suggestions/1', enabled: true, disabled: false, lighting: { cam1: 'day', cam2: 'day' }, suggestions: list, note: 'synthetic', published_at: Date.now(), model_version: 'sug-v0.1-unvalidated', ...o });
    const E = (id, kind, ts, o = {}) => ({ event_id: id, kind, ts, lo: ts - 30000, hi: ts + 30000, source: 'owner_label', confidence: null, status: 'active', created_at: T, model_version: 't', ...o });
    const sugs = async d => { if(subs.suggestions) subs.suggestions(d, false); await wait(3); render(); await wait(2); };
    const evs = async (list, o = {}) => { if(subs.events) subs.events({ schema: 'cam-events/1', events: list, coverage: [{ from: T - 30*HOUR, to: Date.now() }], door_spans: [], published_at: T, updated_at: T, ...o }, false); await wait(3); render(); await wait(2); };
    const fresh = async list => { reset(); localStorage.removeItem('pets-timers-v1-cam');
      fb = { auth:{ currentUser:{} }, camDoc: (n, on) => { subs[n] = on; return () => { delete subs[n]; }; }, camGet: async () => null, camMerge: async (n, d) => { merged.push([n, d]); } };
      CAMJ.fbLocal = {}; CAMJ.ev0 = []; CAMJ.sev = []; CAMJ.ev = []; CAMJ.ready = CAMJ.sready = false; T = Date.now(); seed(typeof list === 'function' ? list() : list); serverSeen = true; pet = 'kishmish'; render(); await wait(2); };
    const byId = id => state.log.find(e => e.id === id), L0 = () => JSON.stringify(state.log);
    const noStats = () => !/%|דיוק|validated|מאומת חלקית|false positive/i.test(($q('#sec-food') || {}).textContent + ($q('#sec-rest') || {}).textContent);

    // EATING IN PRODUCTION (owner 04.12): candidates of one behavioural episode (episode_id) are asked ONCE; one answer
    // covers its members; Yes writes ONE food entry; No = rejected (negative), Unsure = unsure (unlabelled); a manual meal
    // in the window answers it; a later member of an answered episode is never asked
    const EP = (id, ts, ep, o = {}) => SUG(id, 'eating_suggestion', ts, { episode_id: ep, model_version: 'eat-frozen-test', ...o });
    await fresh(() => [{ ...K0, k:'pee', t: T - HOUR }]);
    await sugs(DOCS([EP('e1', T - 30*MIN, 'epA'), EP('e2', T - 26*MIN, 'epA'), EP('e3', T - 22*MIN, 'epA')]));
    ok('three candidates of one episode: ONE question (the newest member)', $n('.camjf[data-feed=food]') === 1 && $q('.camjf').textContent.includes(clock(T - 22*MIN)) && !/עוד \d+ זיהויים/.test($q('.camjf').parentNode.textContent));
    $q('.camjf [data-camf=ok]').click(); await wait(3);
    ok('"כן, אכלה": ONE food entry for the episode', state.log.filter(e => e.k === 'food' && /^cam:/.test(e.id)).length === 1 && !!byId('cam:sug:e3'));
    ok('…every member carries the decision, linked to the answered one (one label per episode for the intake)', ['sug:e1', 'sug:e2'].every(i => camjDec(i) && camjDec(i).d === 'confirmed' && camjDec(i).ep === 'sug:e3') && camjDec('sug:e3').d === 'confirmed');
    ok('…no further question', !$q('.camjf'));
    await sugs(DOCS([EP('e1', T - 30*MIN, 'epA'), EP('e2', T - 26*MIN, 'epA'), EP('e3', T - 22*MIN, 'epA'), EP('e4', T - 18*MIN, 'epA')]));
    ok('a later member of the answered episode is never asked, and nothing more is written', !$q('.camjf') && state.log.filter(e => e.k === 'food').length === 1);
    camjSetAnswer('sug:e3', 'no'); await wait(3);
    ok('changing the answer to No removes the entry and moves the members with it', !byId('cam:sug:e3') && ['sug:e1', 'sug:e2', 'sug:e3'].every(i => camjDec(i).d === 'rejected'));
    for(const [ans, d] of [['no', 'rejected'], ['unsure', 'unsure']]){
      await fresh(() => [{ ...K0, k:'pee', t: T - HOUR }]); const before = L0();
      await sugs(DOCS([EP('f1', T - 40*MIN, 'epB'), EP('f2', T - 35*MIN, 'epB')]));
      $q('.camjf [data-camf=' + ans + ']').click(); await wait(3);
      ok(`"${ans}" on an episode: nothing written, both members "${d}" (No = negative supervision, Unsure = unlabelled), no repeat`, L0() === before && !$q('.camjf') && camjDec('sug:f1').d === d && camjDec('sug:f2').d === d && merged.some(([n, x]) => n === 'feedback' && x.decisions['sug:f1'] && x.decisions['sug:f1'].d === d));
    }
    await fresh(() => [{ ...K0, k:'pee', t: T - HOUR }, { ...K0, k:'food', t: T - 28*MIN, food_source:'BOWL' }]);
    await sugs(DOCS([EP('g1', T - 30*MIN, 'epC')]));
    ok('a manual meal she logged in the window is the same meal: not asked, nothing written', !$q('.camjf') && state.log.filter(e => e.k === 'food').length === 1);
    // owner 10.12: a meal from training (or of unknown source) is no answer to an eating question
    for(const fs of ['TRAINING', undefined]){ await fresh(() => [{ ...K0, k:'pee', t: T - HOUR }, { ...K0, k:'food', t: T - 28*MIN, ...(fs ? { food_source: fs } : {}) }]);
      await sugs(DOCS([EP('g1', T - 30*MIN, 'epC')]));
      ok('…a meal ' + (fs || 'of unknown source') + ' in the window: still asked', !!$q('.camjf')); }
    await fresh(() => [{ ...K0, k:'pee', t: T - HOUR }]);
    await sugs(DOCS([EP('h1', T - 50*MIN, 'epD'), EP('h2', T - 20*MIN, 'epE')]));
    ok('two different episodes: two questions (newest shown, one more waiting)', $n('.camjf[data-feed=food]') === 1 && /עוד 1 זיהויים/.test(($q('.camjf') || {}).parentNode.textContent));
    await fresh(() => [{ ...K0, k:'pee', t: T - HOUR }]);
    await sugs(DOCS([SUG('n1', 'eating_suggestion', T - 15*MIN)]));
    $q('.camjf [data-camf=ok]').click(); await wait(3);
    ok('a candidate without an episode id works as before (one question, one entry)', !!byId('cam:sug:n1') && !$q('.camjf'));
    // EVIDENCE ON PHONES: the candidate's own frame from its slot (camera/cq_N), fetched once when the question is drawn
    const JPG = '/9j/4AAQSkZJRgABAQ', SHA = 'a1b2c3d4e5f60718';
    const CQD = (cid, slot, o = {}) => ({ schema: 'cam-candidate-evidence/1', slot, kind: 'eating', dog: 'kishmish', candidate_id: cid, episode_id: 'epQ', camera: 'cam2',
      capture_ts: T - 20*MIN, published_at: T - 19*MIN, expires_at: T + 6*HOUR, image: { toBase64: () => JPG, toUint8Array: () => new Uint8Array(13) }, image_type: 'image/jpeg', bytes: 13, w: 320, h: 240, sha256_16: SHA, ir: false, ...o });
    const gets = []; let slotDoc = {};
    const withEv = async (docs) => { await fresh(() => [{ ...K0, k:'pee', t: T - HOUR }]); slotDoc = docs; gets.length = 0; CQ.got = {}; CQ.denied = false;
      fb.camGet = async n => { gets.push(n); return slotDoc[n] || null; }; };
    await withEv({ cq_2: CQD('q1', 'cq_2') });
    await sugs(DOCS([EP('q1', T - 20*MIN, 'epQ', { evidence: { slot: 'cq_2', sha256_16: SHA } })])); await wait(3); render(); await wait(2);
    { const im = $q('.camjf img.cq-img'); ok('the candidate\'s own frame is shown in the question on a phone (no camera access needed), with its camera and time', !!im && im.src.startsWith('data:image/jpeg;base64,/9j/') && $q('.camjf').textContent.includes('CAM2') && $q('.camjf').textContent.includes(clock(T - 20*MIN))); }
    render(); await wait(2); render(); await wait(2);
    ok('…fetched ONCE (get on that slot only, no listener, no listing)', gets.length === 1 && gets[0] === 'cq_2');
    for(const [why, d] of [['another candidate\'s frame', CQD('other', 'cq_2')], ['a different version (sha)', CQD('q1', 'cq_2', { sha256_16: 'ffffffffffffffff' })], ['a frame outside the candidate window', CQD('q1', 'cq_2', { capture_ts: T - 3*HOUR })], ['an expired frame', CQD('q1', 'cq_2', { expires_at: T - MIN })], ['a non-JPEG', CQD('q1', 'cq_2', { image: { toBase64: () => 'iVBORw0K', toUint8Array: () => new Uint8Array(13) } })], ['an extra field', { ...CQD('q1', 'cq_2'), url: 'https://x' }], ['ir missing', (() => { const d = CQD('q1', 'cq_2'); delete d.ir; return d; })()], ['a bad box', CQD('q1', 'cq_2', { roi: [.5, .5, .2, .9] })]]){
      await withEv({ cq_2: d });
      await sugs(DOCS([EP('q1', T - 20*MIN, 'epQ', { evidence: { slot: 'cq_2', sha256_16: SHA } })])); await wait(3); render(); await wait(2);
      ok(`${why}: never shown — "no picture" instead`, !$q('.camjf img.cq-img') && $q('.camjf').textContent.includes('אין תמונה מהזיהוי הזה'));
    }
    await withEv({}); fb.camGet = async n => { gets.push(n); throw { code: 'permission-denied' }; };
    await sugs(DOCS([EP('q1', T - 20*MIN, 'epQ', { evidence: { slot: 'cq_2', sha256_16: SHA } })])); await wait(3); render(); await wait(2);
    ok('rules not (yet) allowing it: silent, the question still works', !$q('.camjf img.cq-img') && !!$q('.camjf [data-camf=ok]') && CQ.denied === true);
    await withEv({ cq_11: CQD('q1', 'cq_11', { ir: true, roi: [.1, .2, .4, .6] }) });
    await sugs(DOCS([EP('q1', T - 20*MIN, 'epQ', { evidence: { slot: 'cq_11', sha256_16: SHA } })])); await wait(3); render(); await wait(2);
    { const b = $q('.camjf .cq-roi'); ok('slot cq_11, a night-vision frame with the bowl box drawn over it', !!$q('.camjf img.cq-img') && !!b && b.style.left === '10%' && b.style.width === '30%' && $q('.camjf').textContent.includes('ראיית לילה')); }
    // owner 10.12: 48 slots (cq_0…cq_47) once the rules allow them; anything outside is never fetched
    ok('slot names: cq_0…cq_47 valid, cq_48 / cq_100 not', CQ_SLOT.test('cq_0') && CQ_SLOT.test('cq_12') && CQ_SLOT.test('cq_47') && !CQ_SLOT.test('cq_48') && !CQ_SLOT.test('cq_100'));
    await withEv({ cq_48: CQD('q1', 'cq_48') });
    await sugs(DOCS([EP('q1', T - 20*MIN, 'epQ', { evidence: { slot: 'cq_48', sha256_16: SHA } })])); await wait(3);
    ok('a slot outside cq_0…cq_47 is never fetched', !gets.length);
    // the same slots serve the gravel-visit questions (CAMERA 04.12: a CAM3 frame from inside the visit)
    { const ts = T - 30*MIN, te = T - 27*MIN;
      const PVI = { id: `pv_cam3_${ts}_kishmish`, kind: 'potty_visit', status: 'active', validated: false, source: 'camera_visit', camera: 'cam3', visit_id: 'v3_' + ts, dog: 'kishmish', identity_confidence: 'reliable',
        ts, lo: ts, hi: te, t_start: ts, t_end: te, duration_s: (te - ts) / 1000, onset_ts: null, clip: { cam: 'cam3', t: ts, before: 15, after: 190 }, ir: false, uncertain: false, lighting: 'day',
        confidence: null, model_version: 'E-POTTY-MIL-1/202612030326', episode_id: 'v3_' + ts, model: { candidate: true, score: .999, threshold: .9988, call: 'elimination', status: 'called' },
        evidence: { slot: 'cq_5', sha256_16: SHA } };
      await withEv({ cq_5: CQD(PVI.id, 'cq_5', { kind: 'gravel_visit', camera: 'cam3', capture_ts: ts + 60000, episode_id: 'v3_' + ts }) });
      await sugs(DOCS([PVI])); await wait(3); render(); await wait(2);
      ok('a gravel-visit question shows that visit\'s own CAM3 frame (the new model fields are accepted)', !!$q('.pvq img.cq-img') && $q('.pvq').textContent.includes('CAM3'));
      await withEv({ cq_5: CQD(PVI.id, 'cq_5', { kind: 'gravel_visit', camera: 'cam3', capture_ts: te + 5*MIN }) });
      await sugs(DOCS([PVI])); await wait(3); render(); await wait(2);
      ok('…a frame from after the visit is never shown', !!$q('.pvq') && !$q('.pvq img.cq-img')); }
    // CAMERA 04.12 night: CAM1 eating questions (bowls in the crate) — a near-bowl sample with no model call (confidence null),
    // and an "abstained" one: asked like any candidate, tagged as the crate camera, never with a model score
    for(const [lab, ev] of [['candidate_negative_sample', { camera: 'cam1', purpose: 'active_learning_question', autonomous_logging: false, model_status: 'candidate_negative_sample' }],
      ['abstained', { camera: 'cam1', model_status: 'abstained', abstain_reason: 'no food box' }]]){
      await fresh(() => [{ ...K0, k:'pee', t: T - HOUR }]);
      await sugs(DOCS([EP('c1' + lab.length, T - 12*MIN, 'eatc1:' + lab, { confidence: null, evidence: ev })]));
      const c = $q('.camjf[data-feed=food]');
      ok(`CAM1 ${lab}: asked once, tagged "בכלוב · CAM1", no score or model claim`, !!c && c.textContent.includes('בכלוב · CAM1') && !/\d+%|ביטחון|המודל חושב/.test(c.textContent) && noStats());
      c.querySelector('[data-camf=no]').click(); await wait(2);
      ok(`…"לא" = a negative label, nothing written`, camjDec('sug:c1' + lab.length) && camjDec('sug:c1' + lab.length).d === 'rejected' && !state.log.some(e => e.k === 'food')); }
    // CAMERA 05.12: A1 calls carry evidence.model_kinds — drinking only is a drink claim (off: drinkSuggest), never "אכלה?";
    // eating + drinking stays the food question, and her food entry in the window answers it
    { const A1 = (id, ts, kinds) => EP(id, ts, 'eat_c1_' + id, { evidence: { camera: 'cam1', model_status: 'called', model_kinds: kinds, call_source: 'A1', a1_sha: 'x', z0_score: 0.98 } });
      await fresh(() => [{ ...K0, k:'pee', t: T - HOUR }]);
      await sugs(DOCS([A1('dk', T - 12*MIN, ['drinking'])]));
      ok('A1 drinking-only card: asked as "שתתה?" (drinkSuggest on, owner 05.12), never as eating', !$q('.camjf[data-feed=food]') && !!$q('.camjf[data-feed=water]'));
      ok('…nothing written before a tap', !state.log.some(e => e.k === 'water' || e.k === 'food'));
      $q('.camjf[data-feed=water] [data-camf=ok]').click(); await wait(3);
      ok('…"אישור" writes ONE water entry at the camera time', state.log.filter(e => e.k === 'water').length === 1 && !!byId('cam:sug:dk') && byId('cam:sug:dk').t === T - 12*MIN && !state.log.some(e => e.k === 'food'));
      await fresh(() => [{ ...K0, k:'pee', t: T - HOUR }]);
      await sugs(DOCS([A1('dn', T - 12*MIN, ['drinking'])]));
      $q('.camjf[data-feed=water] [data-camf=no]').click(); await wait(3);
      ok('…"לא נכון" writes nothing', !state.log.some(e => e.k === 'water') && camjDec('sug:dn') && camjDec('sug:dn').d === 'rejected');
      await fresh(() => [{ ...K0, k:'pee', t: T - HOUR }, { ...K0, k:'water', t: T - 8*MIN }]);
      await sugs(DOCS([A1('dw', T - 12*MIN, ['drinking'])]));
      ok('…her own water entry in the window answers a drinking card (no question)', !$q('.camjf'));
      await fresh(() => [{ ...K0, k:'pee', t: T - HOUR }, { ...K0, k:'food', t: T - 8*MIN }]);
      await sugs(DOCS([A1('dx', T - 12*MIN, ['drinking'])]));
      ok('…but her FOOD entry does not answer a drinking card (behaviour-specific)', !!$q('.camjf[data-feed=water]'));
      await fresh(() => [{ ...K0, k:'pee', t: T - HOUR }]);
      await sugs(DOCS([A1('de', T - 12*MIN, ['drinking', 'eating'])]));
      ok('A1 eating + drinking card: ONE question — the food question, tagged CAM1', !!$q('.camjf[data-feed=food]') && !$q('.camjf[data-feed=water]') && $q('.camjf[data-feed=food]').textContent.includes('בכלוב · CAM1'));
      await fresh(() => [{ ...K0, k:'pee', t: T - HOUR }, { ...K0, k:'food', t: T - 10*MIN, food_source:'BOWL' }]);
      await sugs(DOCS([A1('df', T - 12*MIN, ['drinking', 'eating'])]));
      ok('…her food entry answers the eating part → the same card asks "שתתה?" (one question)', !$q('.camjf[data-feed=food]') && $n('.camjf[data-feed=water]') === 1);
      $q('.camjf[data-feed=water] [data-camf=ok]').click(); await wait(3);
      ok('…confirmed: one water entry, her food untouched, no food written', state.log.filter(e => e.k === 'water').length === 1 && !!byId('cam:sug:df') && byId('cam:sug:df').k === 'water' && state.log.filter(e => e.k === 'food').length === 1);
      render(); await wait(2);
      ok('…and nothing more is asked', !$q('.camjf'));
      await fresh(() => [{ ...K0, k:'pee', t: T - HOUR }, { ...K0, k:'food', t: T - 10*MIN, food_source:'BOWL' }, { ...K0, k:'water', t: T - 9*MIN }]);
      await sugs(DOCS([A1('dh', T - 12*MIN, ['drinking', 'eating'])]));
      ok('…food AND water entries in the window: no question', !$q('.camjf'));
      await fresh(() => [{ ...K0, k:'pee', t: T - HOUR }, { ...K0, k:'water', t: T - 10*MIN }]);
      await sugs(DOCS([A1('dv', T - 12*MIN, ['drinking', 'eating'])]));
      ok('…water only: the eating part is still asked', !!$q('.camjf[data-feed=food]') && !$q('.camjf[data-feed=water]'));
      await fresh(() => [{ ...K0, k:'pee', t: T - HOUR }, { ...K0, k:'food', t: T - 24*MIN }]);
      await sugs(DOCS([A1('dg', T - 12*MIN, ['drinking', 'eating'])]));
      ok('…a food entry 12 min before it does not answer it (asked as eating)', !!$q('.camjf[data-feed=food]')); }
    ok('the only camera write path is camera/feedback', merged.every(([n]) => n === 'feedback'));
    done();
  } catch(e){ crashed(e); }
})();
