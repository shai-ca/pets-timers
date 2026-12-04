// @clock 11:41
// Owner, 30.11: she has begun to go in the crate, also right after an outing with nothing. A pad is now outside the
// crate, in the puppy pen. The pen is a normal place to rest; after a miss the crate is not recommended; places are
// told apart without rereading old records. And a dog seen on the gravel by CAM 3 is said, and holds back "take her".
(async function(){
  try {
    reset(); PEN_PAD_FROM = midnight() - 12*HOUR;
    const P = 'kishmish', MIN_ = MIN, now = () => Date.now(), old = PEN_PAD_FROM - 2*HOUR;
    const E = (k, ago, x) => ({p:P, k, t: now() - ago*MIN, ...(x || {})});
    const wait = () => new Promise(r => setTimeout(r, 30));
    const plain = h => { const d = document.createElement('div'); d.innerHTML = h; return d.textContent.replace(/\s+/g, ' ').trim(); };
    const base = () => [E('food', 100, {m:'meal'}), E('pee', 150, {w:'gravel'}), E('poop', 149, {w:'gravel', q:'ok'}), E('gravel', 152, {end: now() - 148*MIN}), E('water', 40)];
    const show = L => { CAM_PRES = []; CAM_MOVES = []; reset(); PEN_PAD_FROM = midnight() - 12*HOUR; seed(L); setState(state); render(); };

    // ---- places ----
    const legacy = {p:P, k:'pee', t: old, w:'pad', id:'oldpad'};
    show([legacy, E('pee', 30, {w:'crate', id:'c1'}), E('pee', 20, {id:'n1'}), E('poop', 18, {w:'puppy_pen'}), E('pee', 10, {w:'gravel'}), E('pee', 5, {w:'pad', id:'unmarkedpad'})]);
    const chips = id => whereChoices(state.log.find(e => e.id === id)).map(c => c[0] + (c[2] ? '*' : ''));
    ok('(Logic 35 order, owner 02.12: preferred places first, accidents last) a new entry offers the pen pad and the bare pen floor apart ' + JSON.stringify(chips('n1')), JSON.stringify(chips('n1')) === JSON.stringify(['gravel','out','penpad','puppy_pen','floor','crate']) && plain(whereChipsHTML(state.log.find(e => e.id === 'n1'))).includes('רצפת הגדר'));
    ok('a record from before the pad keeps the old choices: it cannot be turned into the pen pad ' + JSON.stringify(chips('oldpad')), JSON.stringify(chips('oldpad')) === JSON.stringify(['gravel','out','pad*','puppy_pen','floor','crate']));
    ok('a later "pad" nobody specified stays unspecified, not selected as the pen pad', chips('unmarkedpad').includes('pad*') && !chips('unmarkedpad').includes('penpad*'));
    whereSheet('n1'); sh.querySelector('[data-w=penpad]').click(); await wait(); close();
    const n1 = () => state.log.find(e => e.id === 'n1');
    ok('choosing it stores an ordinary pad plus the mark', n1().w === 'pad' && n1().dp === 1);
    ok('...and the old record is untouched', canon(state.log.find(e => e.id === 'oldpad')) === canon(legacy));
    whereSheet('n1'); sh.querySelector('[data-w=floor]').click(); await wait(); close();
    ok('choosing another place removes the mark', n1().w === 'floor' && n1().dp === undefined);
    whereSheet('n1'); sh.querySelector('[data-w=penpad]').click(); await wait(); close();
    { const a = midnight() - 48*HOUR, b = now() + 1000, r = placeStats(P, a, b), su = successOf(P, a, b);
      const without = state.log.map(e => ({...e})); state.log.forEach(e => delete e.dp); const su0 = successOf(P, a, b); state.log.length = 0; without.forEach(e => state.log.push(e));
      ok('gravel, pen pad, unspecified pad, floor and crate are counted apart ' + JSON.stringify(r), r.penpad === 1 && r.pad === 2 && r.crate === 1 && r.floor === 1 && r.gravel === 1);
      ok('the success definition is exactly what it was', canon(su) === canon(su0)); }
    const today = plain(todayWhere(P, 'pee'));
    ok('today: the pen pad is named and is not a "miss"; the crate and an unspecified pad still are as before: ' + today, today.includes('פד בגדר 1') && today.includes('כלוב 1') && /פספוסים 2/.test(today));
    { const t = plain(placesHTML(P, midnight() - 48*HOUR, now() + 1000)); ok('summary: gravel success and crate accidents each have their own line: ' + t, /בחצץ \(היעד\): 1 מתוך/.test(t) && t.includes('תאונות בכלוב: 1')); }
    ok('Kochik: places unchanged', whereChoices({p:'kochik', k:'pee', t: now(), w:'pad'}).map(c => c[0]).join() === PETS.kochik.where.join() && placesHTML('kochik', 0, now()) === '');

    // ---- after an outing with nothing: the pen, not the closed crate ----
    const missed = [...base(), E('gravel', 14, {end: now() - 10*MIN}), E('none', 10)];
    show(missed);
    const r = retry(P);
    ok('there is a miss (and a retry), nothing about the crate is recommended', gravelMiss(P) && !!r && !/כלוב/.test(plain(retryHead(r))));
    if(r && r.state === 'wait') ok('the wait is advised in the pen, with the pad', /: בגדר/.test(plain(retryHead(r))) && !/הפד/.test(plain(retryHead(r))));
    const words_ = () => plain(cycleHTML(P)) + ' | ' + nowWhat(P).t + ' | ' + plain(nowAssess(P).todo + nowAssess(P).btn);
    ok('no "to the crate" advice anywhere on screen: ' + words_().slice(0, 160), !/לכלוב לישון|מומלץ: כלוב|לכלוב(?![^|]*בגדר)/.test(words_().replace(/״נכנסה לכלוב״/g, '')));
    show([...missed, E('pee', 2, {w:'gravel'})]);
    ok('once she pees, the miss is over', !gravelMiss(P) && !penFirst(P));
    show([...base(), E('none', 200)]); ok('an old miss no longer counts', !gravelMiss(P));
    show([...missed, E('pen', 5)]);
    ok('in the pen: a normal place to rest or play, and no crate is suggested', inPen(P) && penFirst(P) && !/לכלוב לישון/.test(words_()) && !/data-k="crate"/.test(nowAssess(P).btn + nowWhat(P).b));
    ok('...and nothing is said about her being asleep or awake because of the pen', !V[P].sleep.start && currentState(P).state !== 'asleep');
    show([...base(), E('pen', 30), E('sleep', 20)]);
    ok('she can be logged asleep in the pen; it is her sleep, not a crate one', !!V[P].sleep.start && !V[P].sleep.quiet && !(V[P].crate && V[P].crate.start));
    // no new questions, cards or alarms because of any of this
    const count = () => ({al: alerts(P).map(a => a.k + (a.calm ? '~' : '!')).join(), ask: !!sleepAsk(P), still: !!stillAsleep(P), cards: $n('#shell .alertc, #shell .sleepq, #shell .duemsg')});
    show(missed); const withMiss = count(), withAll = (() => { return withMiss; })();
    show(base()); const plainDay = count();
    ok('a miss adds no alert or question: ' + JSON.stringify([plainDay, withAll]), withAll.al === plainDay.al && withAll.ask === plainDay.ask && withAll.still === plainDay.still);

    // ---- CAM 3 sees a dog on the gravel ----
    const doc = (ago0, ago1, open, view, her) => ({events:[{event_id:'gp_v1', kind:'gravel_presence', status:'active', source:'live_model', ts: now() - ago0*MIN, lo: now() - ago0*MIN, hi: now() - ago1*MIN, open, view, ...(her ? {dog:'kishmish', identity_basis:'direct_validated'} : {})}]});
    const see = (...a) => { CAM_PRES = camjValid(doc(...a)).pres; setState(state); render(); };
    show(missed);
    ok('(without a sighting, the gravel is recommended or counted down to)', !gravelSeen(P));
    const todo0 = plain(nowAssess(P).todo + nowAssess(P).btn + ' ' + nowWhat(P).t + nowWhat(P).b), due0 = JSON.stringify(pottyDue(P));
    const before = count(), logN = state.log.length;
    see(3, 1, true, 'unverified');
    const loc = plain(dogLocText(P));
    ok('location: probably on the gravel, which dog is not known, and no camera-angle jargon (01.12): ' + loc, /בחצץ/.test(loc) && loc.includes('לא זוהה איזו מהן') && !loc.includes('זווית המצלמה') && !/קוצ׳יק בחצץ|קישמיש בחצץ/.test(loc));
    // owner 04.12: a dog nobody identified may be Kochik — it is shown, but holds none of Kishmish's potty advice back
    const todoG = plain(nowAssess(P).todo + nowAssess(P).btn + ' ' + nowWhat(P).t + nowWhat(P).b);
    ok('an unidentified dog on the gravel: shown, and her potty advice stays as without it: ' + todoG.slice(0, 120), !!gravelSeen(P) && !gravelHere(P) && todoG === todo0 && JSON.stringify(pottyDue(P)) === due0);
    const logG = state.log.length; see(3, 1, true, 'unverified', true);
    const todo = plain(nowAssess(P).todo + nowAssess(P).btn + ' ' + nowWhat(P).t + nowWhat(P).b);
    ok('no "take her to the gravel" while SHE (reliable identity) is seen there: ' + todo.slice(0, 120), gravelHere(P) && !/לצאת לחצץ|ניסיון חוזר: לחצץ|יצאנו לחצץ/.test(todo) && !/data-k="gravel"/.test(nowAssess(P).btn + nowWhat(P).b) && pottyDue(P) === null && tryNow(P) === null);
    if(state.log.length > logG){ state.log = state.log.slice(0, logG); setState(state); render(); }   // the automatic outing of her reliable visit is the gravel suite's subject
    ok('nothing is written, no pee or poop is inferred, and no card or alarm is added', state.log.length === logN && JSON.stringify(count().al) === JSON.stringify(before.al) && count().cards <= before.cards && !count().ask === !before.ask && !document.querySelector('#shell [data-camans*="gravel"]'));
    see(3, 1, true, 'aligned'); ok('aligned: no warning about the angle', !plain(dogLocText(P)).includes('לא אומתה'));
    see(20, 6, true, 'unverified');
    ok('an old sighting expires (5 minutes): nothing is held back', !gravelSeen(P) && !gravelHere(P) && !plain(dogLocText(P)).includes('רואה שם כלב'));
    see(9, 4, false, 'unverified');
    ok('a visit that ended is history, not her location: ' + plain(dogLocText(P)), !gravelSeen(P) && plain(dogLocText(P)).includes('CAM3 ראה כלב בחצץ'));
    see(40, 30, false, 'unverified'); ok('...and is dropped after 20 minutes', !plain(dogLocText(P)).includes('CAM3'));
    // independent of any outing she logged
    show(base()); see(2, 0, true, 'unverified'); ok('a visit nobody logged is recognised (an unidentified dog: shown, holds nothing back)', !!gravelSeen(P) && !gravelHere(P) && /בחצץ/.test(plain(dogLocText(P))));
    see(2, 0, true, 'unverified', true); ok('...and her own reliable visit holds advice back', gravelHere(P));
    // identity guards
    show([...base(), E('crate', 30, {c:'mesh'})]); see(3, 1, true, 'unverified');
    ok('the list says she is in the crate: the sighting is said, with that, and holds nothing back', !!gravelSeen(P) && !gravelHere(P) && plain(dogLocText(P)).includes('ברשימה רשום כלוב'));
    show([...base(), E('crate', 1, {c:'mesh'})]); see(3, 0.5, true, 'unverified'); ok('logged into the crate after the dog appeared: not taken to be her', !gravelSeen(P));
    show(base()); const cn = camNowReading; camNowReading = () => ({occ:'in', t: now()}); see(3, 1, true, 'unverified');
    ok('CAM 1 sees a dog in her crate: the one on the gravel is not taken to be her', !gravelSeen(P)); camNowReading = cn;
    see(3, 1, true, 'unverified'); ok('never for Kochik', gravelSeen('kochik') === null);
    ok('bad items are dropped', camjValid({events:[{kind:'gravel_presence', status:'active', lo: 5, hi: 1}, {kind:'gravel_presence', status:'retracted', lo: 1, hi: 2}]}).pres.length === 0);
    // she chews the pad: no advice assumes there is one
    show(missed); const adv = () => plain(cycleHTML(P)) + ' ' + nowWhat(P).t + ' ' + plain(nowAssess(P).todo + nowAssess(P).btn) + ' ' + (retry(P) ? plain(retryHead(retry(P))) : '');
    const a1 = adv(); show([...missed, E('pen', 5)]); ok('no advice mentions a pad: ' + (a1 + adv()).slice(0, 100), !/עם הפד/.test(a1 + adv()));
    CAM_PRES = [];
    done();
  } catch(e){ ok('ERROR ' + (e && e.stack || e), false); done(); }
})();
