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
    const mine = id => state.log.filter(e => typeof e.id === 'string' && (e.id === 'cam:bw:' + id || e.id.startsWith('cam:bw:' + id + ':')));
    // owner 10.12: אכלה / שתתה are toggles + "שמירה" (multi-label); "לא אכלה ולא שתתה" / "לא ניתן לקבוע" are one tap
    const TG = { eat: ['eat'], drink: ['drink'], both: ['eat', 'drink'] };
    const ansIn = (q, a) => { if(!q) return false; if(!TG[a]){ const b = q.querySelector(`[data-bw="${a}"]`); if(b) b.click(); return !!b; }
      for(const k of TG[a]) { const t = q.querySelector(`[data-bwt="${k}"]`); if(!t) return false; t.click(); }
      const sv = q.querySelector('.bwsave'); if(sv) sv.click(); return !!sv; };
    const tap = a => ansIn(document.querySelector('.bwq'), a);
    const chip = d => { const b = document.querySelector(`.bwq [data-bwdog="${d}"]`); if(b) b.click(); return !!b; };
    const L = () => JSON.stringify(state.log.map(({ id, ...e }) => e));
    const ts = T - 30*MIN, te = ts + 90000;

    // 1. named item: on that dog's screen, four answers, nothing written until she answers; eat → one food entry at t_start
    await fresh(); const A = BW('kochik', 'kochik_stand', ts, te); SUG = [A, { ...A }]; const L0 = L(); await send();
    let q = await show('kochik');
    ok('on Kochik\'s screen once [' + q.length + ']', q.length === 1 && (await show('kishmish')).length === 0);
    q = await show('kochik'); ok('eat / drink are toggles + save; nothing / cannot-tell one tap', [...q[0].querySelectorAll('[data-bwt]')].map(b => b.dataset.bwt).join() === 'eat,drink' && [...q[0].querySelectorAll('[data-bw]')].map(b => b.dataset.bw).join() === ',nothing,uncertain' && q[0].querySelector('.bwsave').disabled && /לא ניתן לקבוע/.test(q[0].textContent));
    { const t = q[0].querySelector('[data-bwt="eat"]'); t.click(); t.click(); ok('a toggle on and off again: save disabled, nothing written', q[0].querySelector('.bwsave').disabled && L() === L0); }
    ok('nothing written unanswered', L() === L0);
    tap('eat'); await wait(3); let m = mine(A.id);
    ok('eat: ONE food entry for Kochik at t_start, review_confirmed [' + JSON.stringify(m.map(e => [e.p, e.k, e.t - ts, e.cam && e.cam.src])) + ']', m.length === 1 && m[0].p === 'kochik' && m[0].k === 'food' && m[0].t === ts && m[0].cam.src === 'review_confirmed' && m[0].cam.sug === A.id);
    ok('decision sug:<id> eat + dog + kinds [eat] (drink unknown, not a negative)', (camjDec('sug:' + A.id) || {}).d === 'eat' && (camjDec('sug:' + A.id) || {}).dog === 'kochik' && JSON.stringify((camjDec('sug:' + A.id) || {}).kinds) === '["eat"]');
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
    await fresh(() => [...base(), { ...C0, k: 'food', t: ts + 20000, by: 'shai', food_source: 'BOWL' }]); SUG = [BW('kochik', 'kochik_stand', ts, te)]; await send();
    ok('logged before (from the bowl): not asked', (await show('kochik')).length === 0);
    // owner 10.12: a meal of unknown source does not answer a bowl question
    await fresh(() => [...base(), { ...C0, k: 'food', t: ts + 20000, by: 'shai' }]); SUG = [BW('kochik', 'kochik_stand', ts, te)]; await send();
    ok('logged before, source unknown: still asked', (await show('kochik')).length === 1);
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
      await show('kishmish'); ansIn(document.querySelector(`.bwq[data-bwq="${P1.id}"]`), 'drink'); await wait(3);
      ansIn(document.querySelector(`.bwq[data-bwq="${P2.id}"]`), 'drink'); await wait(3);
      const w = state.log.filter(e => e.p === 'kishmish' && e.k === 'water');
      ok('two items of one drink → one water entry [' + w.length + ']', w.length === 1 && w[0].t === ts);
      ok('both answered (the evidence stays with the one entry)', (camjDec('sug:' + P1.id) || {}).d === 'drink' && (camjDec('sug:' + P2.id) || {}).d === 'drink');
      state.log.push({ id: 'cam:bw:' + P2.id, p: 'kishmish', k: 'water', t: ts, by: 'shai', cam: { src: 'review_confirmed', sug: P2.id, camera: 'cam2', t_start: ts, t_end: te - 20000 } });   // the live duplicate
      me = 'shai'; bwDedupAuto(); await wait(3);
      ok('an existing duplicate is tidied to one, the smaller id kept', state.log.filter(e => e.p === 'kishmish' && e.k === 'water').map(e => e.id).join() === ['cam:bw:' + P1.id + ':water', 'cam:bw:' + P2.id].sort()[0]); }
    // 7b. CAMERA 09.12: items carrying the same episode_id for the same dog are ONE question
    await fresh(); { const E1 = { ...BW('kishmish', 'kishmish_pair', ts, te), episode_id: 'bw_cam2_' + ts + '_ep' }, E2 = { ...BW('kishmish', 'kochik_stand', ts + 5000, te), episode_id: 'bw_cam2_' + ts + '_ep' }, E3 = { ...BW('kochik', 'kochik_stand', ts + 6000, te), episode_id: 'bw_cam2_' + ts + '_ep' }; SUG = [E1, E2, E3]; await send();
      ok('one episode, same dog → one question; the other dog keeps hers', (await show('kishmish')).length === 1 && (await show('kochik')).length === 1); }
    // 8. owner 09.12: recovered backlog (retro:true) is askable for 7 days at its original time; owner 10.12: an ordinary unanswered
    // question waits 7 days too (CAMERA's ask_until when given), then leaves the queue
    await fresh(); { const old = T - 30*HOUR, R = { ...BW('kishmish', 'kishmish_pair', old, old + 60000), retro: true }, N = BW('kochik', 'kochik_stand', old + 1000, old + 61000), O = BW('kochik', 'kochik_stand', T - 8*24*HOUR, T - 8*24*HOUR + 60000), AU = BW('kochik', 'kochik_stand', T - 2*HOUR, T - 2*HOUR + 60000, { ask_until: T - 60000 }); SUG = [R, N, O, AU]; await send();
      ok('a 30-hour-old retro item AND a 30-hour-old ordinary one are asked; 8 days old / past ask_until are not', (await show('kishmish')).some(q => q.dataset.bwq === R.id) && (await show('kochik')).some(q => q.dataset.bwq === N.id) && !(await show('kochik')).some(q => q.dataset.bwq === O.id || q.dataset.bwq === AU.id));
      ok('…the old one shows its day', /אתמול|\d{1,2}\.\d{1,2}/.test((await show('kochik')).find(q => q.dataset.bwq === N.id).textContent));
      await show('kishmish'); ansIn(document.querySelector(`.bwq[data-bwq="${R.id}"]`), 'drink'); await wait(3);
      const w = mine(R.id);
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
    // 10. owner 10.12: multi-label. Both → two entries of the one visit at t_start (window kept), kinds [eat, drink]; changes never
    // duplicate; "לא ניתן לקבוע" is unknown (kinds []); a legacy single entry is replaced; a late answer (1 / 3 days) lands at the
    // visit's own time and leaves the current state alone; a restart and a second phone neither re-ask nor duplicate.
    { await fresh(); const A2 = BW('kishmish', 'kishmish_pair', ts, te); SUG = [A2]; await send(); await show('kishmish');
      ansIn(document.querySelector('.bwq'), 'both'); await wait(3); let m = mine(A2.id);
      ok('both: TWO entries (food + water) of this visit at t_start, the window kept [' + JSON.stringify(m.map(e => [e.k, e.t - ts])) + ']', m.length === 2 && m.map(e => e.k).sort().join() === 'food,water' && m.every(e => e.t === ts && e.cam.t_start === ts && e.cam.t_end === te && e.cam.sug === A2.id && e.p === 'kishmish'));
      const D = camjDec('sug:' + A2.id) || {}; ok('decision both, kinds [eat, drink]', D.d === 'both' && JSON.stringify(D.kinds) === '["eat","drink"]');
      await send(); ok('sync again: still two', mine(A2.id).length === 2);
      bwAnswer(A2.id, 'kishmish', 'drink'); await wait(3); m = mine(A2.id); ok('both → drink: only the water entry', m.length === 1 && m[0].k === 'water');
      bwAnswer(A2.id, 'kishmish', 'both'); await wait(3); bwAnswer(A2.id, 'kishmish', 'both'); await wait(3); ok('drink → both, twice: one food + one water', mine(A2.id).map(e => e.k).sort().join() === 'food,water');
      bwAnswer(A2.id, 'kishmish', 'uncertain'); await wait(3); ok('cannot tell: entries removed, kinds [] (unknown, not "no")', mine(A2.id).length === 0 && (camjDec('sug:' + A2.id) || {}).d === 'uncertain' && JSON.stringify((camjDec('sug:' + A2.id) || {}).kinds) === '[]'); }
    // change from the toast and from her entry
    { await fresh(); const A3 = BW('kishmish', 'kishmish_pair', ts, te); SUG = [A3]; await send(); await show('kishmish'); ansIn(document.querySelector('.bwq'), 'eat'); await wait(3);
      const cb = document.querySelector('#toast [data-bwchg]'); ok('the toast offers "שינוי תשובה"', !!cb); if(cb) cb.click(); await wait(2);
      const sq = document.querySelector('.bwchg'); ok('…a sheet with her answer marked (eat on)', !!sq && sq.querySelector('[data-bwt="eat"]').classList.contains('sel') && !sq.querySelector('[data-bwt="drink"]').classList.contains('sel'));
      if(sq){ sq.querySelector('[data-bwt="drink"]').click(); sq.querySelector('.bwsave').click(); } await wait(3);
      ok('changed to both from the sheet: food + water, no duplicate', mine(A3.id).map(e => e.k).sort().join() === 'food,water' && (camjDec('sug:' + A3.id) || {}).d === 'both');
      openEntrySheet(state.log.findIndex(e => e.id === 'cam:bw:' + A3.id + ':water')); await wait(2); ok('her entry shows the evidence with "שינוי תשובה"', !!document.querySelector('.bwres [data-bwchg]')); close(); }
    // a legacy single answer (cam:bw:<id>, before 10.12) changed to both
    { await fresh(() => [...base(), { id: 'cam:bw:' + A.id.replace('kochik_stand_kochik', 'kishmish_pair_kishmish'), ...K0, k: 'food', t: ts, by: 'shai', cam: { src: 'review_confirmed', sug: A.id.replace('kochik_stand_kochik', 'kishmish_pair_kishmish'), camera: 'cam2', t_start: ts, t_end: te } }]);
      const A4 = BW('kishmish', 'kishmish_pair', ts, te); CAMJ.fb['sug:' + A4.id] = { d: 'eat', dog: 'kishmish', by: 'shai', at: T - 5*MIN }; SUG = [A4]; await send();
      ok('legacy eat: not asked, its entry read as this answer', (await show('kishmish')).length === 0 && mine(A4.id).length === 1);
      bwAnswer(A4.id, 'kishmish', 'both'); await wait(3); const m = mine(A4.id);
      ok('legacy → both: the old id replaced, one food + one water', m.length === 2 && m.map(e => e.k).sort().join() === 'food,water' && !m.some(e => e.id === 'cam:bw:' + A4.id)); }
    // late answers: 1 day and 3 days later, with a later meal / drink and a running crate stay — nothing current moves
    for(const age of [26*HOUR, 3*24*HOUR]){
      const t0 = T - age; await fresh(() => [...base(), { ...K0, k: 'food', t: T - HOUR, by: 'shai' }, { ...K0, k: 'water', t: T - 50*MIN, by: 'shai' }, { id: 'cr', ...K0, k: 'crate', t: T - 30*MIN, by: 'shai' }]);
      const B = BW('kishmish', 'kishmish_pair', t0, t0 + 90000); SUG = [B]; await send();
      const q0 = (await show('kishmish')).find(q => q.dataset.bwq === B.id); ok(`${age / HOUR} h later: still asked, with its day`, !!q0 && /אתמול|\d{1,2}\.\d{1,2}/.test(q0.textContent));
      const before = JSON.stringify([V.kishmish.food, V.kishmish.water, currentState('kishmish').state]);
      ansIn(q0, 'both'); await wait(3);
      ok(`${age / HOUR} h later: food + water at the visit's own time; meal / drink clocks and the crate stay unchanged`, mine(B.id).length === 2 && mine(B.id).every(e => e.t === t0) && JSON.stringify([V.kishmish.food, V.kishmish.water, currentState('kishmish').state]) === before && !state.log.find(e => e.id === 'cr').end); }
    // restart and a second phone: her answer is on the server (camera/feedback) and her entries in the list — no re-ask, no duplicate
    { await fresh(); const C = BW('kishmish', 'kishmish_pair', ts, te); SUG = [C]; await send(); await show('kishmish'); ansIn(document.querySelector('.bwq'), 'both'); await wait(3);
      const log1 = state.log.map(e => ({ ...e })), dec = camjDec('sug:' + C.id);
      for(const who of ['restart', 'second phone']){
        await fresh(() => log1.map(({ id, ...e }) => ({ id, ...e }))); CAMJ.fb['sug:' + C.id] = { ...dec }; if(who === 'second phone') me = 'yonatan'; SUG = [C]; await send();
        ok(`${who}: not asked again, still one food + one water`, (await show('kishmish')).length === 0 && mine(C.id).map(e => e.k).sort().join() === 'food,water');
        bwAnswer(C.id, 'kishmish', 'both'); await wait(3); ok(`${who}: the same answer again adds nothing`, mine(C.id).length === 2); } }
    // owner 10.12: an open question whose clip waits for a free slot (CAMERA's evidence.media_pending) says so — not "no video"
    { await fresh(); const MP = BW('kishmish', 'kishmish_pair', ts, te, { evidence: { src: 'bowl_review', media_pending: true } }), NO = BW('kochik', 'kochik_stand', ts + 1000, te); SUG = [MP, NO]; await send();
      const q1 = (await show('kishmish'))[0], q2 = (await show('kochik'))[0];
      ok('media_pending: "הסרטון בהמתנה למקום פנוי · זמין במכשיר עם גישה למצלמה בבית", no "no video", no play button', !!q1 && !!q1.querySelector('.fc-pend') && /הסרטון בהמתנה למקום פנוי · זמין במכשיר עם גישה למצלמה בבית/.test(q1.textContent) && !q1.querySelector('.fc-none') && !q1.querySelector('[data-clip]'));
      ok('…an item without the flag keeps "אין סרטון לאימות"', !!q2 && !!q2.querySelector('.fc-none') && !q2.querySelector('.fc-pend'));
      ok('fcLink accepts slot 47, refuses 48', !!fcLink({ clip: { slot: 47, sha256_16: 'a'.repeat(16), n: 2, t_start_ms: ts, t_end_ms: ts + 20000, centre_ms: ts + 1000 } }) && !fcLink({ clip: { slot: 48, sha256_16: 'a'.repeat(16), n: 2, t_start_ms: ts, t_end_ms: ts + 20000, centre_ms: ts + 1000 } })); }
    MODE = 'live'; done();
  } catch(e){ crashed(e); }
})();
