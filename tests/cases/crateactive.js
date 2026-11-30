// Live bug, 30.11 09:41: in the crate since 09:13, the app said "probably asleep since 09:21, let her sleep until 11:38"
// while she was playing in there. Rules now: being in the crate is not sleep; camera movement overrides any crate
// estimate; quiet is not sleep; unknown is shown as unknown; the meal reason says when its limit is reached. Invented data.
// @clock 09:41
(async function(){
  try {
    const P = 'kishmish', N = Date.now(), at = (h, m) => midnight() + h*HOUR + m*MIN;
    const base0 = () => { reset(); CAM_MOVES = []; const L = [];
      for(let d = 1; d <= 3; d++) for(const h of [9, 12, 15]){ const t = at(h, 0) - d*24*HOUR; L.push({p:P, k:'crate', c:'mesh', t, end: t + HOUR}, {p:P, k:'sleep', t: t + 8*MIN, end: t + 50*MIN}); }
      return L.concat([{p:P, k:'pee', t: at(7, 49), w:'gravel'}, {p:P, k:'poop', t: at(8, 6), w:'gravel'}, {p:P, k:'food', t: at(8, 8)}, {p:P, k:'water', t: at(9, 7)}]); };
    const live = () => [...base0(), {p:P, k:'crate', c:'mesh', t: at(9, 13)}];
    const shown = () => [...document.body.querySelectorAll('*')].filter(e => !['SCRIPT','STYLE'].includes(e.tagName) && [...e.childNodes].some(c => c.nodeType === 3 && c.textContent.trim()) && e.checkVisibility()).map(e => e.textContent).join(' | ').replace(/\s+/g, ' ');
    const noClaim = tag => { const t = shown(); ok(tag + ': no "asleep" claim', !/ישנה (כנראה )?מ־|ישנה עכשיו|כנראה ישנה/.test(t)); ok(tag + ': no "let her sleep"', !/נותנים לה לישון/.test(t)); };

    seed(live()); render();
    ok('the usual delay is still learnt (the estimate would have applied)', sleepSamples(P, state.log, N).length >= SLEEP_MIN);
    ok('running stay, no camera evidence: not SAID to be asleep', !sleepSaid(P) && currentState(P).state !== 'asleep');
    noClaim('no evidence');
    CRATE_LIVE_UNKNOWN = false; setState(state);
    ok('control: the old estimator did say asleep from the usual delay', sleepSaid(P) && V[P].sleep.assumed && currentState(P).state === 'asleep');
    CRATE_LIVE_UNKNOWN = true; setState(state);

    // the camera's movement spans arrive
    const doc = moves => ({schema:'cam-events/1', coverage: [], door_spans: [], events: moves.map(([a, b], i) => ({event_id:'ca_' + i, kind:'crate_activity', status:'active', source:'live_model', ts: a, lo: a, hi: b}))});
    const v = camjValid(doc([[at(9, 15), at(9, 40)]]));
    ok('the camera document: movement spans are read', v.moves.length === 1 && v.moves[0].to === at(9, 40));
    ok('...and are never questions or journal candidates', v.ev.length === 0);
    ok('...bad spans are dropped', camjValid(doc([[at(9, 20), at(9, 10)]])).moves.length === 0 && camjValid({events:[{kind:'crate_activity', status:'retracted', lo: 1, hi: 2}]}).moves.length === 0);
    CAM_MOVES = v.moves; setState(state); render();
    ok('moving now: seen awake', awakeNow(P, at(9, 13)));
    noClaim('moving');
    ok('Kochik is never touched by CAM1 movement', camMoves('kochik').length === 0);
    { const dp = dayParts(P, at(9, 13), Date.now()).tot; ok('totals: none of this stay is sleep', dp.sleep === 0); ok('totals: the moving time is awake in the crate', dp.crate >= 25*MIN); }

    // movement stops: quiet is not sleep, and awake is not claimed for ever
    CAM_MOVES = [{from: at(9, 15), to: at(9, 20)}]; setState(state); render();
    ok('20 min after the last movement: quiet is still not said to be sleep', !sleepSaid(P) && currentState(P).state !== 'asleep');
    ok('...and not claimed awake from the movement', !awakeIvs(P, at(9, 30), Date.now()).some(x => x.k === 'seen'));
    noClaim('quiet afterwards');

    // THE QUIET STRETCH: it holds back exactly what the old estimate held back, and says nothing about sleep
    seed(live()); setState(state); render();
    ok('quiet stretch: held internally, marked quiet', !!V[P].sleep.start && V[P].sleep.quiet === true);
    ok('...but not in totals, history or forecasts', !V[P].spans.some(x => x.end == null) && wakeExpect(P, Date.now()).state === 'unknown');
    ok('...state: in the crate, not known whether asleep', currentState(P).state === 'in_crate' && currentState(P).awake === null && actualText(currentState(P)).includes('לא ידוע אם ישנה'));
    { const dp = dayParts(P, at(9, 13), Date.now()).tot; ok('...the day: "in crate, not known", not sleep and not awake ' + JSON.stringify([dp.sleep, dp.cq, dp.crate]), dp.sleep === 0 && dp.cq > 15*MIN && dp.crate <= 10*MIN);
      ok('...still a documented time (coverage, so red alerts stay red)', unobserved(P, at(9, 21), Date.now()) === 0); }
    ok('...the sleep button starts a sleep (no "stop" for an unknown one)', !!$q('.card [data-act=dur][data-k=sleep]') && $q('.card [data-act=dur][data-k=sleep]').textContent.includes(ITEMS.sleep.start));
    tapDur(P, 'sleep'); await wait();
    { const sl = logOf(P, 'sleep').filter(e => e.t >= midnight()); ok('...tapping it logs HER sleep from now, no estimated entry', sl.length === 1 && sl[0].end == null && !sl[0].a && Math.abs(sl[0].t - Date.now()) < MIN); }
    seed(live()); setState(state); render(); tapDur(P, 'crate'); await wait();
    ok('taking her out writes no estimated sleep', logOf(P, 'sleep').filter(e => e.t >= midnight()).length === 0 && !logOf(P).some(e => e.a && e.k === 'sleep'));

    // NO ADDED BURDEN: prompts, alerts and warnings are never more than with the old estimate, at any time of day
    const count = () => { const al = alerts(P); return {alerts: al.map(a => a.k + (a.calm ? '~' : '!')).sort().join(), ask: !!sleepAsk(P), still: !!stillAsleep(P), over: crateOver(P), potty: !!pottyDue(P), awakeBar: !!awakeFrom(P), warn: $n('.duemsg') + $n('.alertc')}; };
    const days = { 'crate 28 min': live(), 'crate 3 h, ate long ago': [...base0().filter(e => e.k !== 'food'), {p:P, k:'food', t: at(5, 0)}, {p:P, k:'crate', c:'mesh', t: at(6, 40)}],
      'crate 6 h, nothing today': [...base0().filter(e => e.t < midnight()), {p:P, k:'crate', c:'mesh', t: at(9, 41) - 6*HOUR}], 'crate since 03:00': [...base0(), {p:P, k:'crate', c:'mesh', t: at(3, 0)}] };
    const worse = [], seenQuiet = [];
    for(const [name, L] of Object.entries(days)){
      CRATE_LIVE_UNKNOWN = false; seed(L); setState(state); render(); const was = count();
      CRATE_LIVE_UNKNOWN = true; setState(state); render(); const is = count(); seenQuiet.push(!!V[P].sleep.quiet);
      for(const k of ['alerts', 'ask', 'over', 'potty', 'awakeBar']) if(String(is[k]) !== String(was[k])) worse.push(`${name} ${k}: ${was[k]} -> ${is[k]}`);
      if(is.still && !was.still) worse.push(name + ' still-asleep prompt added');
      if(is.warn > was.warn) worse.push(`${name} warnings ${was.warn} -> ${is.warn}`);
      noClaim(name);
    }
    ok('the comparison really covered quiet stretches', seenQuiet.filter(Boolean).length >= 3);
    ok('same alerts, prompts and warnings as before (or fewer): ' + JSON.stringify(worse), worse.length === 0);

    // camera movement must not bring the "did she fall asleep?" card where the old estimate kept it away (found on the phone screens, 30.11)
    { const bad = [], L = [...base0(), {p:P, k:'crate', c:'mesh', t: Date.now() - 28*MIN}], old = CAM_MOVES;
      for(const [name, mv] of [['still moving', [[27, 1]]], ['stopped 6 min ago', [[27, 6]]], ['stopped 15 min ago', [[27, 15]]], ['moved briefly, early', [[26, 22]]]]){
        CAM_MOVES = []; CRATE_LIVE_UNKNOWN = false; seed(L); setState(state); const was = !!sleepAsk(P);
        CRATE_LIVE_UNKNOWN = true; CAM_MOVES = mv.map(([a, b]) => ({from: Date.now() - a*MIN, to: Date.now() - b*MIN})); setState(state); render();
        if(sleepAsk(P) && !was) bad.push(name);
      }
      ok('camera movement never adds the "did she fall asleep?" card: ' + JSON.stringify(bad), bad.length === 0);
      // where there is no estimate at all (the old app asked too), it is not asked while she is moving
      CAM_MOVES = [{from: Date.now() - 4*MIN, to: Date.now() - MIN}]; seed([{p:P, k:'crate', c:'mesh', t: Date.now() - 28*MIN}]); setState(state);
      ok('no card while the camera sees her moving', !sleepAsk(P));
      CAM_MOVES = old; }

    // she can still say she is awake (not a prompt): the quiet stretch ends, nothing else is written
    seed(live()); setState(state); render();
    { const b = $q('.zz.quiet [data-act=notasleep]'); ok('quiet stretch: an optional "she is awake" button', !!b && b.textContent === 'היא ערה'); const n = state.log.length; if(b) b.click(); await wait();
      ok('...one tap, no confirmation, the hold ends, no sleep entry', !V[P].sleep.start && state.log.length === n && logOf(P, 'sleep').filter(e => e.t >= midnight()).length === 0 && !bg.classList.contains('show')); }
    // quiet crate time must never make the day look short of sleep
    { const L = [...base0(), {p:P, k:'crate', c:'mesh', t: at(3, 0)}];
      CRATE_LIVE_UNKNOWN = false; seed(L); setState(state); const was = scores(P);
      CRATE_LIVE_UNKNOWN = true; setState(state); const is = scores(P);
      ok('sleep range: quiet time never turns it into "below" ' + JSON.stringify([was && was.range, is && is.range]), !!is && (is.range !== 'below' || was.range === 'below') && is.unk >= dayParts(P, Date.now() - 24*HOUR, Date.now()).tot.cq); }

    // movement ends the quiet stretch: from then the normal reminders apply again
    seed([...base0().filter(e => e.k !== 'food'), {p:P, k:'food', t: at(5, 0)}, {p:P, k:'crate', c:'mesh', t: at(9, 13)}]); CAM_MOVES = [{from: at(9, 25), to: at(9, 41)}]; setState(state); render();
    ok('while she moves there is no quiet stretch', !V[P].sleep.start);
    ok('...and the overdue meal reminder is no longer held back', alerts(P).some(a => a.k === 'food'));
    noClaim('moving, meal overdue');

    // an ENDED stay keeps its estimate, and movement cuts it back
    seed([...base0(), {p:P, k:'crate', c:'mesh', t: at(8, 20), end: at(9, 30)}]); CAM_MOVES = []; setState(state);
    const before = dayParts(P, at(8, 20), at(9, 30)).tot.sleep;
    ok('ended stay, no camera evidence: an estimate, marked as one', before > 45*MIN && V[P].spans.some(s => s.assumed && s.end === at(9, 30)));
    CAM_MOVES = [{from: at(8, 30), to: at(9, 5)}]; setState(state);
    const after = dayParts(P, at(8, 20), at(9, 30)).tot.sleep;
    ok('...movement removes that time from the sleep total', after < before - 30*MIN);
    ok('...no estimated sleep overlaps a movement span', !V[P].spans.some(s => s.assumed && s.t < at(9, 5) && s.end > at(8, 30)));

    // her own sleep entry stays hers; the meal reason says WHEN, from which meal
    seed([...live(), {p:P, k:'sleep', t: at(9, 30)}]); CAM_MOVES = [{from: at(9, 15), to: at(9, 25)}]; setState(state); render();
    ok('a logged sleep is a sleep', V[P].sleep.start === at(9, 30) && !V[P].sleep.assumed);
    const wb = wakeBy(P);
    ok('wake-by is 3.5 h after the 08:08 meal', wb && wb.t === at(11, 38));
    ok('the reason names the time it is reached and the meal', wb.why.includes('11:38') && wb.why.includes('08:08') && wb.why.startsWith('ב־'));
    ok('...and never reads as time already passed', !/^3 שעות ו־30 דק׳ מהארוחה/.test(wb.why));
    ok('the food clock is time since the meal (1h33)', Date.now() - V[P].food >= 93*MIN && Date.now() - V[P].food < 95*MIN);
    CAM_MOVES = [];
    done();
  } catch(e){ crashed(e); }
})();
