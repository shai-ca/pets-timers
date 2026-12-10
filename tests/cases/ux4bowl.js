// @window 390,844
// @phone true
// @calm
// UX4: CAM2 eating / drinking questions (bowl_review/1) in the compact top camera card, one at a time. Synthetic only.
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
      CAM_PRES = []; DUP_MS = 0; T = Date.now(); SUG = []; seed(mk ? mk() : base()); serverSeen = true; pet = 'kishmish'; view = 'now'; UX3 = true; UX4 = true; ASK_WHEN = true; render(); await wait(2); };
    const show = async p => { pet = p; render(); await wait(2); return [...document.querySelectorAll('.bwq')]; };
    const mine = id => state.log.filter(e => e.id === 'cam:bw:' + id);
    const tap = a => { const b = document.querySelector(`.bwq [data-bw="${a}"]`); if(b) b.click(); return !!b; };
    const chip = d => { const b = document.querySelector(`.bwq [data-bwdog="${d}"]`); if(b) b.click(); return !!b; };
    const L = () => JSON.stringify(state.log.map(({ id, ...e }) => e));
    const ts = T - 30*MIN, te = ts + 90000;

    // UX4 (owner 08.12): eating / drinking camera questions use the SAME compact top card as every camera question
    await fresh(); const A = BW('kochik', 'kochik_stand', ts, te), B = BW('kochik', 'kochik_stand', ts - 3*HOUR, ts - 3*HOUR + 60000); SUG = [A, B]; const L0 = L(); await send();
    pet = 'kochik'; render(); await wait(2);
    const top = () => document.querySelector('main.u4m .ux-q');
    ok('UX4 home with the bowl question in the top card', !!top() && !!top().querySelector('.bwq') && /2 שאלות/.test(top().textContent));
    ok('the same answers in the card (eat / drink toggles + save, nothing, cannot tell)', [...top().querySelectorAll('.bwq [data-bwt]')].map(b => b.dataset.bwt).join() === 'eat,drink' && [...top().querySelectorAll('.bwq [data-bw]')].map(b => b.dataset.bw).join() === ',nothing,uncertain');
    ok('one question in the card, the other waits', top().querySelectorAll('.bwq').length === 1 && L() === L0);
    const first = top().querySelector('.bwq').outerHTML;
    top().querySelector('.bwq [data-bwt="drink"]').click(); top().querySelector('.bwq .bwsave').click(); await wait(3);
    const w = state.log.filter(e => String(e.id || '').startsWith('cam:bw:'));
    ok('drink from the card: ONE water entry for Kochik at t_start [' + JSON.stringify(w.map(e => [e.p, e.k])) + ']', w.length === 1 && w[0].p === 'kochik' && w[0].k === 'water' && (w[0].t === ts || w[0].t === ts - 3*HOUR));
    ok('the next question follows in place', !!top() && !!top().querySelector('.bwq') && top().querySelector('.bwq').outerHTML !== first);
    top().querySelector('.bwq [data-bw="nothing"]').click(); await wait(3);
    ok('"nothing" writes nothing; no card left', state.log.filter(e => String(e.id || '').startsWith('cam:bw:')).length === 1 && !top());
    ok('Kishmish\'s card has no Kochik question', (pet = 'kishmish', render(), !document.querySelector('.ux-q .bwq')));
    done();
  } catch(e){ crashed(e); }
})();
