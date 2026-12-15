// @window 520,1100
// @phone true
// Potty review v2 (owner 07.12, direct in APP): high-recall CAM3 candidates in camera/suggestions. One question per item with
// the dog (the model's dog preselected, tentative, correctable; none when unidentified, then on both dogs' screens) and four
// answers; her manual entries always win (never asked about a logged event, a late log resolves it); separate events of one
// outing (_e<n>) matched one-to-one; 'resolved' items show their clip on her entry only; nothing written without her answer;
// an answer never closes her running outing. Synthetic only.
(async function(){
  const ASK0 = PV_ASK_DOG;
  try {
    const subs = {}, merged = [];
    let T = Date.now(), SUG = [];
    const PV = (dog, ts, te, o = {}) => ({ id: `pv_cam3_${ts}_${dog || 'unknown'}`, kind: 'potty_visit', status: 'active', source: 'camera_visit', dog, identity_confidence: dog ? 'reliable' : 'ask', identity_basis: dog ? 'model_probable' : null,
      t_start: ts, t_end: te, duration_s: (te - ts) / 1000, onset_ts: null, visit_id: 'v3_' + ts, clip: { cam: 'cam3', t: ts, before: 10, after: (te - ts) / 1000 + 10 },
      ir: false, uncertain: false, lighting: 'day', evidence: { src: 'cam3_review', multi_event: false }, ...o });
    const send = async () => { if(subs[camjSugDoc()]) subs[camjSugDoc()]({ schema: 'cam-suggestions/1', suggestions: SUG, published_at: Date.now(), enabled: true }, false); await wait(3); render(); await wait(2); };
    const K0 = { p: 'kishmish' }, C0 = { p: 'kochik' };
    const base = () => [{ ...K0, k: 'pee', t: T - 3*HOUR, w: 'gravel', by: 'shai' }, { ...K0, k: 'food', t: T - 2*HOUR, m: 'meal', by: 'shai' }, { ...C0, k: 'pee', t: T - 3*HOUR, w: 'out', by: 'shai' }];
    const fresh = async (mk) => { reset('shai'); PV_V2 = true; PV_ASK_DOG = ['kochik', 'kishmish']; for(const k in PV_SEL) delete PV_SEL[k]; close(); document.getElementById('toast').classList.remove('show');
      fb = { auth: { currentUser: { uid: 'U1' } }, camDoc: (n, on) => { subs[n] = on; return () => { delete subs[n]; }; }, camGet: async () => null, camMerge: async (n, d) => { merged.push([n, d]); } };
      CAMJ.fbLocal = {}; CAMJ.fb = {}; CAMJ.ev0 = []; CAMJ.sev = []; CAMJ.ev = []; CAMJ.pv = []; CAMJ.ready = CAMJ.sready = false; CAMJ.unsub = CAMJ.unsubS = CAMJ.unsubF = null;
      CAM_PRES = []; merged.length = 0; DUP_MS = 0;
      T = Date.now(); SUG = []; seed(mk ? mk() : base()); serverSeen = true; pet = 'kishmish'; view = 'now'; render(); await wait(2); };
    const show = async p => { pet = p; render(); await wait(2); return [...document.querySelectorAll('.pvq')]; };
    const own = (id, dog) => state.log.filter(e => (e.id || '').startsWith(`cam:sug:${id}:${dog}:`));
    const tap = (ans) => !!pvTap(document.querySelector('.pvq'), ans);   // pee / poop are toggles + "שמירה" (owner 09.12)
    const chip = d => { const b = document.querySelector(`.pvq [data-pvdog="${d}"]`); if(b) b.click(); return !!b; };
    const L = () => JSON.stringify(state.log.map(({ id, ...e }) => e));

    // 1. routed to the model's dog: Kishmish's screen only, her chip preselected, exactly four answers; nothing written
    await fresh(); const ts = T - 4*MIN, te = ts + 70000, A = PV('kishmish', ts, te); SUG = [A, { ...A }]; const L0 = L(); await send();
    let q = await show('kishmish');
    ok('routed: one question on her screen (duplicate item once) [' + q.length + ']', q.length === 1);
    ok('answers: pee / poop toggles + שמירה, then לא עשתה / לא בטוחה: ' + [...q[0].querySelectorAll('[data-pvt],[data-pv]')].map(b => b.textContent).join(','), [...q[0].querySelectorAll('[data-pvt]')].map(b => b.dataset.pvt).join() === 'pee,poop' && [...q[0].querySelectorAll('[data-pv]')].map(b => b.dataset.pv).join() === ',none,unsure');
    ok('her chip preselected, tentative wording [' + q[0].textContent.replace(/\s+/g, ' ').slice(0, 160) + ']', !!q[0].querySelector('[data-pvdog=kishmish].sel') && /זיהוי מודל, לא מאומת/.test(q[0].textContent) && /אפשר לתקן/.test(q[0].textContent));
    ok('not on Kochik\'s screen', (await show('kochik')).length === 0);
    ok('nothing written without an answer', L() === L0);
    await show('kishmish'); tap('pee'); await wait(3);
    ok('pee: her outing + pee at the camera times [' + own(A.id, 'kishmish').map(e => e.k).join() + ']', own(A.id, 'kishmish').map(e => e.k).sort().join() === 'gravel,pee');
    const dA = camjDec('sug:' + A.id); ok('one decision sug:<id> with the dog [' + JSON.stringify(dA && { d: dA.d, dog: dA.dog }) + ']', !!dA && dA.d === 'pee' && dA.dog === 'kishmish');
    ok('question gone', (await show('kishmish')).length === 0);

    // 2. correcting the dog: Kochik's pee, nothing for Kishmish
    await fresh(); SUG = [PV('kishmish', ts, te)]; await send(); await show('kishmish');
    ok('chip Kochik', chip('kochik')); tap('pee'); await wait(3);
    ok('corrected: Kochik\'s pee only [' + own(A.id, 'kochik').map(e => e.k).join() + '|' + own(A.id, 'kishmish').length + ']', own(A.id, 'kochik').map(e => e.k).join() === 'pee' && own(A.id, 'kishmish').length === 0);
    ok('decision carries the corrected dog', (camjDec('sug:' + A.id) || {}).dog === 'kochik');

    // 3. unidentified: one combined question on both screens; an answer needs a dog; unsure needs none
    await fresh(); const U = PV(null, ts, te); SUG = [U]; await send();
    q = await show('kishmish'); const qk = (await show('kochik')).length;
    ok('unknown: on both screens, no chip preselected, "איזו כלבה ומה היה?"', q.length === 1 && qk === 1 && !q[0].querySelector('[data-pvdog].sel') && /איזו כלבה ומה היה/.test(q[0].textContent));
    const L1 = L(); tap('pee'); await wait(3); ok('pee without a dog: nothing written, still asked', L() === L1 && (await show('kochik')).length === 1);
    chip('kochik'); tap('poop'); await wait(3);   // owner 09.12: her pee mark stayed; poop added → pee AND poop together
    ok('Kochik + pee and poop written [' + own(U.id, 'kochik').map(e => e.k).join() + ']', own(U.id, 'kochik').map(e => e.k).sort().join() === 'pee,poop');
    ok('gone on both screens', (await show('kochik')).length === 0 && (await show('kishmish')).length === 0);
    await fresh(); SUG = [U]; await send(); await show('kishmish'); const L2 = L(); tap('unsure'); await wait(3);
    ok('unsure without a dog: the decision only, nothing written', L() === L2 && (camjDec('sug:' + U.id) || {}).d === 'unsure' && (await show('kishmish')).length === 0);

    // 4. her manual entries win: logged before → never asked; a late log resolves it; an unknown item by either dog
    await fresh(() => [...base(), { ...K0, k: 'pee', t: ts + 30000, w: 'gravel', by: 'shai' }]); SUG = [PV('kishmish', ts, te)]; await send();
    ok('already logged: not asked', (await show('kishmish')).length === 0);
    await fresh(); SUG = [PV('kishmish', ts, te)]; await send(); ok('asked before she logs', (await show('kishmish')).length === 1);
    commit('pee', () => state.log.push({ id: 'late1', ...K0, k: 'pee', t: te + 90000, w: 'gravel', by: 'shai' })); await wait(3);
    ok('late manual log resolves it, nothing added by the app', (await show('kishmish')).length === 0 && own(A.id, 'kishmish').length === 0);
    await fresh(() => [...base(), { ...C0, k: 'pee', t: ts + 20000, w: 'gravel', by: 'shai' }]); SUG = [PV(null, ts, te)]; await send();
    ok('unknown item covered by Kochik\'s entry', (await show('kishmish')).length === 0 && (await show('kochik')).length === 0);

    // 5. "לא עשתה" on an older visit never closes her running outing
    await fresh(() => [...base(), { id: 'g1', ...K0, k: 'gravel', t: T - 40*MIN, by: 'shai' }]); const o1 = PV('kishmish', T - 38*MIN, T - 36*MIN); SUG = [o1]; await send(); await show('kishmish');
    tap('none'); await wait(3); const g1 = state.log.find(e => e.id === 'g1');
    ok('her outing still running, her start kept [' + (g1 && g1.end) + ']', !!g1 && g1.end == null && g1.t === T - 40*MIN && own(o1.id, 'kishmish').some(e => e.k === 'none'));

    // 6. separate events in one outing: matched one-to-one, nearest first
    await fresh(() => [...base(), { ...K0, k: 'pee', t: ts + 12000, w: 'gravel', by: 'shai' }]);
    const E1 = PV('kishmish', ts, ts + 30000, { id: `pv_cam3_${ts}_kishmish_e1`, onset_ts: ts + 10000, evidence: { multi_event: true } });
    const E2 = PV('kishmish', ts + 50000, te, { id: `pv_cam3_${ts}_kishmish_e2`, onset_ts: ts + 60000, evidence: { multi_event: true } }); SUG = [E1, E2]; await send();
    q = await show('kishmish'); ok('her pee answers the nearer event only; the other is asked [' + q.map(x => x.dataset.pvq).join() + ']', q.length === 1 && q[0].dataset.pvq === E2.id);
    commit('poop', () => state.log.push({ ...K0, k: 'poop', t: ts + 65000, w: 'gravel', by: 'shai' })); await wait(3);
    ok('a second result answers the second event', (await show('kishmish')).length === 0);

    // 6b. back-to-back outings (CAMERA live 07.12 16:19 / 16:24): one pee logged → it covers the nearer outing only; an entry the
    // camera matched to a resolved item is taken
    await fresh(() => [...base(), { id: 'p1', ...K0, k: 'pee', t: ts + 65000, w: 'gravel', by: 'shai' }]);
    const B1 = PV('kishmish', ts, ts + 60000), B2 = PV('kishmish', ts + 4*MIN, ts + 4*MIN + 34000); SUG = [B1, B2]; await send();
    q = await show('kishmish'); ok('back-to-back: the second outing is asked, the first covered [' + q.map(x => x.dataset.pvq).join() + ']', q.length === 1 && q[0].dataset.pvq === B2.id);
    SUG = [{ ...B1, status: 'resolved', matched_entry_id: 'p1' }, B2]; await send();
    q = await show('kishmish'); ok('resolved first + its entry taken: the second still asked', q.length === 1 && q[0].dataset.pvq === B2.id);

    // 7. resolved: never asked; its clip on her own entry, display only
    await fresh(() => [...base(), { id: 'mine1', ...K0, k: 'pee', t: ts + 30000, w: 'gravel', by: 'shai' }]); SUG = [PV('kishmish', ts, te, { status: 'resolved', matched_entry_id: 'mine1' })]; await send();
    ok('resolved: not asked', (await show('kishmish')).length === 0 && CAMJ.pv.length === 1 && CAMJ.pv[0].resolved);
    const L3 = L(); openEntrySheet(state.log.indexOf(state.log.find(e => e.id === 'mine1'))); await wait(2);
    ok('her entry shows the camera evidence', !!document.querySelector('#sheet .pvres, .sheet .pvres, .pvres'));
    close(); ok('nothing changed by it', L() === L3);
    ok('a resolved item with no matched entry id is ignored', pvItemValid({ ...PV('kishmish', ts, te), status: 'resolved' }, Date.now()) === null);
    // 8. owner 15.12 (her night 22:26 / 07:02): CAMERA's 'resolved' is accepted only when the entry fits; indoor / crate / pen
    // results never answer a gravel visit; one entry resolves at most one visit; anything ambiguous stays asked
    const RS = mid => PV('kishmish', ts, te, { status: 'resolved', matched_entry_id: mid });
    await fresh(() => [...base(), { id: 'pen1', ...K0, k: 'pee', t: ts - 7*MIN, w: 'puppy_pen', by: 'shai' }]); SUG = [RS('pen1')]; await send();
    ok('resolved by a pen pee 7 min before: asked', (await show('kishmish')).length === 1);
    await fresh(() => [...base(), { id: 'cr1', ...K0, k: 'poop', t: te + 80000, w: 'crate', by: 'shai' }]); SUG = [RS('cr1')]; await send();
    ok('resolved by a crate poop after it (inside the ±5 min pad): still asked', (await show('kishmish')).length === 1);
    for(const w of ['pad', 'floor', 'home']){ await fresh(() => [...base(), { id: 'in1', ...K0, k: 'pee', t: ts + 30000, w, by: 'shai' }]); SUG = [PV('kishmish', ts, te)]; await send();
      ok(`a ${w} pee inside the visit does not answer it`, (await show('kishmish')).length === 1); }
    await fresh(() => [...base(), { id: 'nw1', ...K0, k: 'pee', t: ts + 30000, by: 'shai' }]); SUG = [RS('nw1')]; await send();
    ok('resolved by an unmarked pee inside: not asked', (await show('kishmish')).length === 0);
    await fresh(() => [...base(), { id: 'far1', ...K0, k: 'pee', t: te + 20*MIN, w: 'gravel', by: 'shai' }]); SUG = [RS('far1')]; await send();
    ok('resolved by a gravel pee 20 min later: asked', (await show('kishmish')).length === 1);
    await fresh(() => [...base(), { id: 'gone1', ...K0, k: 'pee', t: ts + 30000, w: 'gravel', by: 'shai' }]); state.log = state.log.filter(e => e.id !== 'gone1'); SUG = [RS('gone1')]; await send();
    ok('resolved by an entry not in the journal: asked', (await show('kishmish')).length === 1);
    await fresh(() => [...base(), { id: 'kc1', ...C0, k: 'pee', t: ts + 30000, w: 'gravel', by: 'shai' }]); SUG = [RS('kc1')]; await send();
    ok("resolved to the other dog's entry: asked", (await show('kishmish')).length === 1);
    await fresh(() => [...base(), { id: 'sh1', ...K0, k: 'pee', t: ts + 3*MIN, w: 'gravel', by: 'shai' }]);
    const D1 = PV('kishmish', ts, ts + 60000, { status: 'resolved', matched_entry_id: 'sh1' }), D2 = PV('kishmish', ts + 4*MIN, ts + 4*MIN + 30000, { status: 'resolved', matched_entry_id: 'sh1' });
    SUG = [D1, D2]; await send(); q = await show('kishmish');
    ok('one entry claimed by two visits: neither resolution accepted, one of them stays asked [' + q.map(x => x.dataset.pvq).join() + ']', q.length === 1 && !pvRsvOk(CAMJ.pv[0]) && !pvRsvOk(CAMJ.pv[1]));
    await fresh(() => [...base(), { id: 'u1', ...C0, k: 'poop', t: ts + 30000, w: 'gravel', by: 'shai' }]); SUG = [PV(null, ts, te, { status: 'resolved', matched_entry_id: 'u1' })]; await send();
    ok('unidentified visit resolved by a gravel poop of either dog inside it: not asked', (await show('kishmish')).length === 0 && (await show('kochik')).length === 0);
    PV_V2 = false; ok('v1 reader: _e ids and resolved stay ignored', pvItemValid(E1, Date.now()) === null && pvItemValid({ ...PV('kishmish', ts, te), status: 'resolved', matched_entry_id: 'x' }, Date.now()) === null);
    PV_ASK_DOG = ASK0; done();
  } catch(e){ PV_ASK_DOG = ASK0; crashed(e); }
})();
