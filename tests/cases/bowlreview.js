// @window 520,1100
// @phone true
// Bowl review (owner 07.12, direct in APP; CAMERA bowl_review/1): CAM2 eating / drinking questions. One question per item (dog chip,
// tentative / correctable; none when unknown → both screens) with אכלה / שתתה / לא אכלה ולא שתתה / לא בטוחה. Only eat / drink write,
// ONE entry at the camera's t_start; her entry in the window is linked instead; a later manual log resolves the question; her later
// entry wins over a confirmed one; undo removes only the app's entry; nothing / unsure write nothing. Synthetic only.
(async function(){
  try {
    const subs = {};
    let T = Date.now(), SUG = [];
    const BW = (dog, place, ts, te, o = {}) => ({ id: `bw_cam2_${ts}_${place}_${dog || 'unknown'}`, kind: 'bowl_visit', source: 'camera_bowl', status: 'active', camera: 'cam2', review_mode: 'bowl_review/1', place,
      suspected_kind: 'unknown', dog: dog || 'unknown', identity_confidence: dog ? 'reliable' : 'ask', identity_tentative: !!dog, probable_dog: dog, t_start: ts, t_end: te, duration_s: (te - ts) / 1000,
      ir: false, lighting: 'day', uncertain: true, answers: ['eat', 'drink', 'nothing', 'uncertain'], clip: { cam: 'cam2', t: ts, before: 10, after: (te - ts) / 1000 + 10 }, evidence: { src: 'bowl_review' }, push: false, writes_journal: false, ...o });
    const send = async () => { if(subs[camjSugDoc()]) subs[camjSugDoc()]({ schema: 'cam-suggestions/1', suggestions: SUG, published_at: Date.now(), enabled: true }, false); await wait(3); render(); await wait(2); };
    const K0 = { p: 'kishmish' }, C0 = { p: 'kochik' };
    const base = () => [{ ...K0, k: 'pee', t: T - 3*HOUR, w: 'gravel', by: 'shai' }, { ...C0, k: 'pee', t: T - 3*HOUR, w: 'out', by: 'shai' }];
    const fresh = async (mk) => { reset('shai'); BW_ON = true; MODE = 'live'; for(const k in BW_SEL) delete BW_SEL[k]; close(); document.getElementById('toast').classList.remove('show');
      fb = { auth: { currentUser: { uid: 'U1' } }, camDoc: (n, on) => { subs[n] = on; return () => { delete subs[n]; }; }, camGet: async () => null, camMerge: async () => {} };
      CAMJ.fbLocal = {}; CAMJ.fb = {}; CAMJ.ev0 = []; CAMJ.sev = []; CAMJ.ev = []; CAMJ.pv = []; CAMJ.bw = []; CAMJ.ready = CAMJ.sready = false; CAMJ.unsub = CAMJ.unsubS = CAMJ.unsubF = null;
      CAM_PRES = []; DUP_MS = 0; T = Date.now(); SUG = []; seed(mk ? mk() : base()); serverSeen = true; pet = 'kishmish'; view = 'now'; render(); await wait(2); };
    const show = async p => { pet = p; render(); await wait(2); return [...document.querySelectorAll('.bwq')]; };
    const mine = id => state.log.filter(e => e.id === 'cam:bw:' + id);
    const tap = a => { const b = document.querySelector(`.bwq [data-bw="${a}"]`); if(b) b.click(); return !!b; };
    const chip = d => { const b = document.querySelector(`.bwq [data-bwdog="${d}"]`); if(b) b.click(); return !!b; };
    const L = () => JSON.stringify(state.log.map(({ id, ...e }) => e));
    const ts = T - 30*MIN, te = ts + 90000;

    // 1. named item: on that dog's screen, four answers, nothing written until she answers; eat → one food entry at t_start
    await fresh(); const A = BW('kochik', 'kochik_stand', ts, te); SUG = [A, { ...A }]; const L0 = L(); await send();
    let q = await show('kochik');
    ok('on Kochik\'s screen once [' + q.length + ']', q.length === 1 && (await show('kishmish')).length === 0);
    q = await show('kochik'); ok('four answers', [...q[0].querySelectorAll('[data-bw]')].map(b => b.dataset.bw).join() === 'eat,drink,nothing,uncertain');
    ok('nothing written unanswered', L() === L0);
    tap('eat'); await wait(3); let m = mine(A.id);
    ok('eat: ONE food entry for Kochik at t_start, review_confirmed [' + JSON.stringify(m.map(e => [e.p, e.k, e.t - ts, e.cam && e.cam.src])) + ']', m.length === 1 && m[0].p === 'kochik' && m[0].k === 'food' && m[0].t === ts && m[0].cam.src === 'review_confirmed' && m[0].cam.sug === A.id);
    ok('decision sug:<id> eat + dog', (camjDec('sug:' + A.id) || {}).d === 'eat' && (camjDec('sug:' + A.id) || {}).dog === 'kochik');
    ok('question gone', (await show('kochik')).length === 0);
    // re-tap the same / sync again: still one
    await send(); ok('idempotent', mine(A.id).length === 1);
    // change to drink: the food entry replaced by water
    bwAnswer(A.id, 'kochik', 'drink'); await wait(3); m = mine(A.id); ok('changed to drink: one water entry', m.length === 1 && m[0].k === 'water');
    bwAnswer(A.id, 'kochik', 'nothing'); await wait(3); ok('changed to nothing: the entry removed', mine(A.id).length === 0);

    // 2. correction of the dog
    await fresh(); SUG = [BW('kochik', 'kochik_stand', ts, te)]; await send(); await show('kochik'); chip('kishmish'); tap('drink'); await wait(3);
    m = mine(A.id); ok('corrected to Kishmish: her water entry [' + JSON.stringify(m.map(e => [e.p, e.k])) + ']', m.length === 1 && m[0].p === 'kishmish' && m[0].k === 'water' && (camjDec('sug:' + A.id) || {}).dog === 'kishmish');

    // 3. unknown dog: both screens; an eat / drink needs a dog; uncertain writes nothing
    await fresh(); const U = BW(null, 'kishmish_pair', ts, te); SUG = [U]; await send();
    ok('unknown: both screens', (await show('kishmish')).length === 1 && (await show('kochik')).length === 1);
    const L1 = L(); tap('eat'); await wait(3); ok('no dog chosen: nothing written', L() === L1 && !camjDec('sug:' + U.id));
    tap('uncertain'); await wait(3); ok('uncertain: decision only, nothing written', L() === L1 && (camjDec('sug:' + U.id) || {}).d === 'uncertain' && (await show('kishmish')).length === 0);

    // 4. her manual entries win: logged before → not asked; logged later → resolved; already logged + confirm → linked, nothing new
    await fresh(() => [...base(), { ...C0, k: 'food', t: ts + 20000, by: 'shai' }]); SUG = [BW('kochik', 'kochik_stand', ts, te)]; await send();
    ok('logged before: not asked', (await show('kochik')).length === 0);
    await fresh(); SUG = [BW('kochik', 'kochik_stand', ts, te)]; await send(); ok('asked', (await show('kochik')).length === 1);
    commit('food', () => state.log.push({ ...C0, k: 'water', t: te + 5*MIN, by: 'shai' })); await wait(3);
    ok('late manual log resolves it', (await show('kochik')).length === 0 && mine(A.id).length === 0);
    await fresh(() => [...base(), { id: 'h1', ...C0, k: 'food', t: ts - 9*MIN, by: 'shai' }, { id: 'h0', ...C0, k: 'food', t: ts - 2*HOUR, by: 'shai' }]); SUG = [BW('kochik', 'kochik_stand', ts, te)];
    CAMJ.bw = []; await send(); bwAnswer(A.id, 'kochik', 'eat'); await wait(3);
    ok('her entry in the window: linked, nothing new', mine(A.id).length === 0 && state.log.filter(e => e.p === 'kochik' && e.k === 'food').length === 2);
    openEntrySheet(state.log.findIndex(e => e.id === 'h1')); await wait(2); ok('her entry shows the evidence', !!document.querySelector('.bwres')); close();
    // she logs by hand after confirming → one entry, hers
    await fresh(); SUG = [BW('kochik', 'kochik_stand', ts, te)]; await send(); bwAnswer(A.id, 'kochik', 'eat'); await wait(3);
    commit('food', () => state.log.push({ id: 'h2', ...C0, k: 'food', t: ts + 60000, by: 'shai' })); render(); await wait(4);
    ok('hers after confirming: only hers remains [' + state.log.filter(e => e.p === 'kochik' && e.k === 'food').map(e => e.id).join() + ']', mine(A.id).length === 0 && !!state.log.find(e => e.id === 'h2'));

    // 5. resolved: never asked; clip on her entry
    await fresh(() => [...base(), { id: 'w1', ...C0, k: 'water', t: ts + 30000, by: 'shai' }]); SUG = [BW('kochik', 'kochik_stand', ts, te, { status: 'resolved', matched_entry_id: 'w1' })]; await send();
    ok('resolved: not asked', (await show('kochik')).length === 0);
    const L3 = L(); openEntrySheet(state.log.findIndex(e => e.id === 'w1')); await wait(2); ok('resolved: evidence on her entry', !!document.querySelector('.bwres')); close(); ok('…nothing changed', L() === L3);

    // 6. validation
    ok('bad id rejected', bwItemValid({ ...A, id: 'bw_cam2_1_x_kochik' }, Date.now()) === null);
    ok('cam1 rejected', bwItemValid({ ...A, camera: 'cam1' }, Date.now()) === null);
    ok('dog / id mismatch rejected', bwItemValid({ ...A, dog: 'kishmish' }, Date.now()) === null);
    ok('resolved without matched id rejected', bwItemValid({ ...A, status: 'resolved' }, Date.now()) === null);
    BW_ON = false; ok('switch off: nothing read', bwValid({ suggestions: [A] }).length === 0);
    // 7. owner 09.12: one drink = one entry — two items of one episode (a pair item and a stand item, live 08.12 16:03) answered
    // "שתתה" for the same dog give ONE water entry; an existing duplicate is tidied to one, the same on every phone
    await fresh(); { const P1 = BW('kishmish', 'kishmish_pair', ts, te), P2 = BW('kishmish', 'kochik_stand', ts, te - 20000); SUG = [P1, P2]; await send();
      await show('kishmish'); let b = document.querySelector(`.bwq[data-bwq="${P1.id}"] [data-bw="drink"]`); if(b) b.click(); await wait(3);
      b = document.querySelector(`.bwq[data-bwq="${P2.id}"] [data-bw="drink"]`); if(b) b.click(); await wait(3);
      const w = state.log.filter(e => e.p === 'kishmish' && e.k === 'water');
      ok('two items of one drink → one water entry [' + w.length + ']', w.length === 1 && w[0].t === ts);
      ok('both answered (the evidence stays with the one entry)', (camjDec('sug:' + P1.id) || {}).d === 'drink' && (camjDec('sug:' + P2.id) || {}).d === 'drink');
      state.log.push({ id: 'cam:bw:' + P2.id, p: 'kishmish', k: 'water', t: ts, by: 'shai', cam: { src: 'review_confirmed', sug: P2.id, camera: 'cam2', t_start: ts, t_end: te - 20000 } });   // the live duplicate
      me = 'shai'; bwDedupAuto(); await wait(3);
      ok('an existing duplicate is tidied to one, the smaller id kept', state.log.filter(e => e.p === 'kishmish' && e.k === 'water').map(e => e.id).join() === ['cam:bw:' + P1.id, 'cam:bw:' + P2.id].sort()[0]); }
    // 7b. CAMERA 09.12: items carrying the same episode_id for the same dog are ONE question
    await fresh(); { const E1 = { ...BW('kishmish', 'kishmish_pair', ts, te), episode_id: 'bw_cam2_' + ts + '_ep' }, E2 = { ...BW('kishmish', 'kochik_stand', ts + 5000, te), episode_id: 'bw_cam2_' + ts + '_ep' }, E3 = { ...BW('kochik', 'kochik_stand', ts + 6000, te), episode_id: 'bw_cam2_' + ts + '_ep' }; SUG = [E1, E2, E3]; await send();
      ok('one episode, same dog → one question; the other dog keeps hers', (await show('kishmish')).length === 1 && (await show('kochik')).length === 1); }
    // 8. owner 09.12: recovered backlog (retro:true) is askable for 7 days at its original time; an ordinary item expires after 6 h
    await fresh(); { const old = T - 30*HOUR, R = { ...BW('kishmish', 'kishmish_pair', old, old + 60000), retro: true }, N = BW('kochik', 'kochik_stand', old + 1000, old + 61000); SUG = [R, N]; await send();
      ok('a 30-hour-old retro item is asked; an ordinary one is not', (await show('kishmish')).some(q => q.dataset.bwq === R.id) && !(await show('kochik')).some(q => q.dataset.bwq === N.id));
      await show('kishmish'); const b = document.querySelector(`.bwq[data-bwq="${R.id}"] [data-bw="drink"]`); if(b) b.click(); await wait(3);
      const w = state.log.filter(e => e.id === 'cam:bw:' + R.id);
      ok('answered: one water entry at the ORIGINAL time', w.length === 1 && w[0].t === old);
      }
    // 9. CAMERA 09.12 (0b20d37): bowl place status — lost → "not located since HH:MM · unknown" on her food / water cards; stale → unknown
    // (this page has no calm layer, so the dashboard cards are read from dzPoint itself)
    await fresh(); { seed([{ p: 'kishmish', k: 'water', t: T - 27*HOUR, by: 'shai' }, { p: 'kishmish', k: 'food', t: T - 3*HOUR, by: 'shai' }]); render(); await wait(2);
      const BP = st_pub => { CAMJ.rawE = { schema: 'cam-events/1', published_at: st_pub[1], events: [{ event_id: 'bowlplace_kishmish_pair', kind: 'bowl_place_status', place: 'kishmish_pair', dog: 'kishmish', state: st_pub[0], since_ms: T - 95*MIN, source: 'camera_bowl_localization', validated: false }] }; return dzPoint('kishmish', 'water', 'מים') + dzPoint('kishmish', 'food', 'אוכל'); };
      let h = BP(['lost_not_found', Date.now()]);
      ok('lost: both cards say "הקערות של קישמיש לא אותרו מאז … · אכילה ושתייה לא ידועות"', (h.match(/הקערות של קישמיש לא אותרו מאז [^·<]*\d\d:\d\d · אכילה ושתייה לא ידועות/g) || []).length === 2 && !/לא שתתה מאז/.test(h));
      h = BP(['localized', Date.now()]); ok('localized: no line', !/לא אותרו|מצב הקערות/.test(h));
      h = BP(['lost_not_found', Date.now() - 30*MIN]); ok('a stale events doc: "status unknown", never the old state', /מצב הקערות לא ידוע עכשיו/.test(h) && !/לא אותרו/.test(h));
      h = BP(['unknown', Date.now()]); ok('state unknown: "status unknown"', /מצב הקערות לא ידוע עכשיו/.test(h));
      ok('the water card names the last RECORDED drink, never "since"', /שתייה אחרונה שנרשמה/.test(h) && /לא ידוע אם שתתה מאז/.test(h));
      CAMJ.rawE = null; }
    MODE = 'live'; done();
  } catch(e){ crashed(e); }
})();
