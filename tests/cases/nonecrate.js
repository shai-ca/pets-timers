// OWNER, 29.11: "לא עשתה" writes NO crate stay (until then it wrote one 1 ms later when a retry was called for; she had
// gone to the puppy pen, so the list claimed the crate and an estimated sleep grew on it). The retry, its countdown and
// the advice are timed from the "nothing"; a crate stay is recorded only by her tap or the approved camera crate entry.
(async function(){
  try {
    const P = 'kishmish', K0 = { p: P }, near = (a, b) => Math.abs(a - b) < 3000;
    reset();
    const now = Date.now(), late = now - midnight() > 400*MIN, card = () => $q('.card.retry'), crates = () => logOf(P, 'crate');
    if(!late){ ok('skipped (too close to midnight)', true); done(); return; }
    const base = () => [{ ...K0, id:'h_c', k:'crate', t: now - 330*MIN, end: now - 240*MIN }, { ...K0, id:'h_p', k:'pee', t: now - 200*MIN, w:'gravel' }, { ...K0, id:'h_f', k:'food', t: now - 100*MIN, m:'meal' }];
    const N = () => logOf(P, 'none').slice(-1)[0];
    const age = m => { const d = N().t - (Date.now() - m*MIN); N().t -= d; setState(state); render(); };
    const sleepKey = () => JSON.stringify(V[P].spans.map(x => [x.t, x.end, !!x.assumed]));

    // ---------- day: one tap ----------
    seed(base());
    const hist = JSON.stringify(state.log), sp0 = sleepKey(), tot0 = todayTotal(P, 'sleep'), cr0 = todayTotal(P, 'crate'), fc0 = JSON.stringify(peeForecast(P)), rounds0 = roundStarts(P).length;
    tile('none').click();
    ok('day: one tap writes exactly one entry, the "nothing" — no crate stay', state.log.length === 4 && N().k === 'none' && crates().length === 1 && !K().crate.start);
    ok('the earlier records are untouched, byte for byte', JSON.stringify(state.log.filter(e => e.id && e.id.startsWith('h_'))) === hist);
    let r = retry(P);
    ok('the retry runs, timed from the "nothing": countdown RETRY.wait, no stay behind it', !!r && r.crate === null && r.state === 'wait' && r.until === N().t + RETRY.wait && r.tries === 1 && !!card() && near(+$q('.card.retry [data-until]').dataset.until, now + 10*MIN));
    ok('the crate is only advised ("מומלץ עד HH:MM: בגדר"), never claimed', $q('.rt-rec') && $q('.rt-rec').textContent === `מומלץ עד ${clock(r.until)}: בגדר` && !['in_crate', 'asleep'].includes(currentState(P).state) && !$q('.nowtop').textContent.includes('ערה בכלוב') && !$q('.nowtop').textContent.includes('בכלוב מ־'));
    ok('no sleep from the advice: no assumed span, sleep and crate totals unchanged, nothing "asleep", no new round', sleepKey() === sp0 && todayTotal(P, 'sleep') === tot0 && todayTotal(P, 'crate') === cr0 && !K().sleep.start && roundStarts(P).length === rounds0 && !sleepAsk(P));
    ok('the routine is on the retry\'s outing step, not "in the crate", not "play"', routine(P).retry === true && routine(P).i === 1 && routine(P).t === N().t && guidance(P).mode === 'plan' && $q('.cyc-n').textContent.includes('עושים מה שכתוב בכרטיס'));
    ok('as in a retry: play locked, free time locked, food available, no second potty reminder, no advice line', !!$q('.card.playc.locked') && !!$q('.card.slim.locked') && !tile('food').disabled && pottyDue(P) === null && advice(P).level === 'none');
    ok('the pee window is unchanged by it', JSON.stringify(peeForecast(P)) === fc0);
    view = 'plan'; planDay = 0; render();
    ok('the planning view is built with her out of the crate (no crate stay on the list)', !!planBuild(0) && !V[P].crate.start); view = 'now'; render();
    $q('#undo').click();
    ok('one undo takes it all back', JSON.stringify(state.log) === hist && !retry(P) && !card());

    // ---------- safety alerts ----------
    { seed([{ ...K0, k:'pee', t: now - 390*MIN, w:'gravel' }, { ...K0, k:'food', t: now - 230*MIN, m:'meal' }]);
      const key = () => alerts(P).map(a => a.k + a.text).join(), before = key();
      tile('none').click();
      ok('safety alerts: food and pee cards are up, and a "nothing" silences none of them (no crate or sleep is inferred to hide behind)', alerts(P).some(a => a.k === 'food') && alerts(P).some(a => a.k === 'pee') && key() === before); }

    // ---------- countdown, due, expiry ----------
    // her last pee far enough back that the "nothing" still calls a retry when the test ages it by three hours
    const older = () => [{ ...K0, k:'crate', t: now - 398*MIN, end: now - 385*MIN }, { ...K0, k:'pee', t: now - 375*MIN, w:'gravel' }];
    seed(older()); tile('none').click();
    age(4); ok('4 minutes: still counting down', retry(P).state === 'wait' && card().classList.contains('wait'));
    age(11); ok('11 minutes: due, "לחצץ", the crate advice gone', retry(P).state === 'due' && $q('.rt-go').textContent === 'לחצץ' && !$q('.rt-rec') && nowWhat(P).t === 'ניסיון חוזר: לחצץ');
    age(45); ok('45 minutes with nothing recorded: still due, still no crate and no sleep', !!retry(P) && retry(P).state === 'due' && crates().length === 1 && !K().sleep.start && !V[P].spans.some(x => x.t >= N().t));
    age(179); ok('just under RETRY.life: still on', !!retry(P));
    age(181); ok('past RETRY.life: over, play unlocked', !retry(P) && !card() && !$q('.card.playc.locked'));
    seed(base()); tapPoint(P, 'none', now - 15*MIN);
    ok('"nothing, a quarter of an hour ago": the entry only, already due', crates().length === 1 && retry(P).state === 'due');
    seed(base()); tile('none').click(); tapDur(P, 'sleep');
    ok('a sleep she marks herself (anywhere): "when she wakes, straight to the gravel"', retry(P).state === 'asleep' && card().classList.contains('asleep') && !K().crate.start);
    tapDur(P, 'sleep'); ok('awake again: back to the countdown', retry(P).state === 'wait');
    seed(base()); tile('none').click(); $q('.card.retry [data-act=dur][data-k=gravel]').click();
    ok('"יצאנו לחצץ" with no stay: "what happened on the gravel?"', retry(P).state === 'again' && card().textContent.includes('מה קרה בחצץ'));
    tapDur(P, 'gravel'); ok('"סיום" with nothing recorded: still asking', !!retry(P) && retry(P).state === 'again');
    tapDur(P, 'gravel'); $q('.card.retry [data-act=pt][data-k=none]').click();
    ok('a second "nothing": try 2, fresh countdown, the outing ends, still no crate', retry(P).tries === 2 && retry(P).state === 'wait' && !(K().gravel || {}).start && crates().length === 1);
    $q('.card.retry [data-act=pt][data-k=pee]').click(); sh.querySelector('[data-w=gravel]').click();
    ok('a pee on the gravel ends it: free time, no crate', !retry(P) && !!$q('.card.slim.free.run') && crates().length === 1);
    seed(base()); tile('none').click(); $q('[data-act=rtstop]').click();
    ok('× closes it, unlocks play, writes no stay', !retry(P) && !$q('.card.playc.locked') && N().x === 1 && crates().length === 1);

    // ---------- a crate entry SHE records later ----------
    seed(base()); tile('none').click(); age(8); tapDur(P, 'crate');
    let C = crates()[1];
    ok('her own crate entry after the "nothing" is a real retry stay: the countdown runs from it', isRetryStay(C) && retry(P).crate === C && retry(P).until === C.t + RETRY.wait && routine(P).i === 0 && routine(P).retry && !$q('.rt-rec'));
    C.t -= 4*MIN; N().t -= 4*MIN; setState(state); render();
    ok('…and, in a recorded stay, the usual estimate applies as before', K().sleep.assumed === true && K().sleep.start === C.t + ASSUME_SLEEP);
    tapDur(P, 'crate'); ok('…taken out: "what happened on the gravel?"', retry(P).state === 'again');
    seed(base()); tile('none').click(); age(31); tapDur(P, 'crate');
    ok('a crate entry more than RETRY.gap after it is an ordinary stay: the retry is over', !isRetryStay(crates()[1]) && !retry(P) && routine(P).i === 0 && !routine(P).retry);

    // ---------- the camera ----------
    { const subs = {}; seed(base()); tile('none').click();
      fb = { auth:{ currentUser:{} }, camDoc: (n, on) => { subs[n] = on; return () => { delete subs[n]; }; }, camGet: async () => null, camMerge: async () => {} };
      CAMJ.fbLocal = {}; CAMJ.ev0 = []; CAMJ.sev = []; CAMJ.ev = []; CAMJ.ready = CAMJ.sready = false; serverSeen = true; render(); await wait(2);
      const send = async list => { const T = Date.now(); if(subs.events) subs.events({ schema: 'cam-events/1', events: list, coverage: [{ from: T - 30*HOUR, to: T }], door_spans: [{ from: T - 2*HOUR, to: T, value: 'closed' }], published_at: T, updated_at: T }, false); await wait(3); render(); await wait(2); };
      await send([]);
      ok('camera with no entry event (not seen ≠ in the crate, or out): nothing written', crates().length === 1 && !!retry(P));
      const ts = Date.now(); await send([{ event_id: 'ce_n', kind: 'crate_entry', ts, lo: ts - 20000, hi: ts + 20000, source: 'live_model', confidence: .5, status: 'active', created_at: ts, model_version: 't' }]);
      ok('an unanswered camera entry: still no crate stay and no assumed sleep', crates().length === 1 && !K().sleep.start && !!retry(P) && retry(P).crate === null);
      commit('', () => camjDo({ do: 'start', ev: CAMJ.ev.find(e => e.event_id === 'ce_n') }, me), { quiet: true, cam: true });
      ok('the approved camera crate entry (the existing flow) records the stay, and it is the retry stay', crates().length === 2 && !!crates()[1].cam && isRetryStay(crates()[1]) && retry(P).crate === crates()[1]);
      CAMJ.ev0 = []; CAMJ.ev = []; CAMJ.ready = false; fb = null; }

    // ---------- lists written before 29.11 read as before ----------
    seed([...base(), { ...K0, id:'o_n', k:'none', t: now - 8*MIN }, { ...K0, id:'o_c', k:'crate', t: now - 8*MIN + 1 }]);
    ok('an old automatic stay is still read as the retry stay, with its estimate, label and countdown', isRetryStay(state.log.find(e => e.id === 'o_c')) && retry(P).crate.id === 'o_c' && K().sleep.assumed === true && $q('.uni').textContent.includes('ניסיון חוזר') && crates().length === 2);

    // ---------- the summary's count ----------
    const today = () => retryStats(P, midnight(), midnight() + 24*HOUR), keep = NOSTAY_FROM;
    NOSTAY_FROM = -Infinity;
    seed([...base(), { ...K0, k:'none', t: now - 60*MIN }, { ...K0, k:'pee', t: now - 40*MIN, w:'gravel' }]);
    ok('a called retry with no stay is counted, with its pee on the gravel', canon(today()) === canon({ n: 1, good: 1 }));
    seed([...base(), { ...K0, id:'o_n', k:'none', t: now - 60*MIN }, { ...K0, id:'o_c', k:'crate', t: now - 60*MIN + 1, end: now - 45*MIN }, { ...K0, k:'pee', t: now - 40*MIN, w:'gravel' }]);
    ok('one with a stay is counted once', canon(today()) === canon({ n: 1, good: 1 }));
    seed([...base(), { ...K0, id:'o_n', k:'none', t: now - 90*MIN }, { ...K0, id:'o_c', k:'crate', t: now - 90*MIN + 1, end: now - 20*MIN }]);
    ok('one whose stay ran long is not counted, as before', today().n === 0);
    NOSTAY_FROM = Infinity;
    seed([...base(), { ...K0, k:'none', t: now - 60*MIN }]);
    ok('periods before the change count stays only, as they were shown', today().n === 0);
    NOSTAY_FROM = keep;

    // ---------- night ----------
    FAKE_HOUR = 2;
    const nb = () => base().filter(e => e.k !== 'food');   // no meal after the pee: the night potty routine can speak
    seed(nb()); tapPoint(P, 'none');
    ok('night: "nothing" writes no crate and no sleep', state.log.length === 3 && crates().length === 1 && !K().sleep.start && !!retry(P) && retry(P).crate === null && !routine(P).night);
    age(31); ok('night, nothing recorded for RETRY.max: the retry ends, the night routine speaks (nothing assumed)', !retry(P) && !!routine(P) && routine(P).night === true && crates().length === 1 && !K().sleep.start);
    seed(nb()); tapPoint(P, 'none'); age(20); tapPoint(P, 'none');
    ok('night, a second attempt: the cycle ends, still no stay', !retry(P) && crates().length === 1 && logOf(P, 'none').length === 2);
    { const T = Date.now(); seed([{ ...K0, k:'pee', t: T - 5*HOUR, w:'gravel' }, { ...K0, k:'none', t: T - 50*MIN }, { ...K0, k:'none', t: T - 20*MIN }]);
      const x = nightRecheck(P);
      ok('night reassessment after two attempts: same schedule as before, with no crate stays on the list', !!x && x.tries === 2 && x.at === Math.max(x.last + RETRY.nightRecheck, x.pee.lo + WAKE.sleepNoPee)); }
    FAKE_HOUR = 8;   // two night attempts, then a morning "nothing"
    { const T = Date.now(), L = m => [{ ...K0, k:'pee', t: T - 360*MIN, w:'gravel' },
        { ...K0, k:'gravel', t: T - 305*MIN, end: T - 300*MIN }, { ...K0, k:'poop', t: T - 301*MIN, w:'gravel' },
        { ...K0, k:'gravel', t: T - 275*MIN, end: T - 270*MIN }, { ...K0, k:'poop', t: T - 271*MIN, w:'gravel' }, { ...K0, k:'none', t: T - m*MIN }];
      seed(L(10)); ok('a morning retry speaks first: no reassessment card over its countdown', !!retry(P) && nightRecheck(P) === null);
      seed(L(40)); ok('…but with no stay it never holds the reassessment back longer than RETRY.max', !!retry(P) && !!nightRecheck(P)); }
    FAKE_HOUR = 12;
    done();
  } catch(e){ crashed(e); }
})();

// @dayonly (every recorded 02:00 run of this case was a skip: the case skips itself at night)
