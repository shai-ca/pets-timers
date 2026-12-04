// @window 520,1000
// LOGIC 36 (owner 03.12: "automatic sleep and wake tracking … without routine manual confirmation"; SLEEP's agreed rules).
// SLEEP's operational model (camera/status crate_now.sleep, R-STILL-EARLY/1, IR) writes her night sleep to the list by
// itself: onset after 2 min asleep; since moved in place within 10 min; UNKNOWN keeps it open and closes it at the last
// asleep reading after 60 min; AWAKE closes it at the awake since; never over / next to an entry of hers, never an entry
// she edited, never again after a person deleted it. Daytime (colour), another rule and CAMERA suggestions: never written.
// Invented values.
(async function(){
  try {
    const K0 = { p:'kishmish' }, P = 'kishmish';
    const ST = sl => ({ checked_at: Date.now() - 20000, service:'ok', crate_now:{ status:'uncertain', capture_ts: Date.now() - 30000, sleep: sl } });
    const S = (o = {}) => ({ state:'asleep', since_ms: T0 - 30*MIN, light:'ir', rule:'R-STILL-EARLY/1', basis:'camera_unconfirmed', scored_at: Date.now() - 30000, ...o });
    let T0 = Date.now();
    const sn = () => CAMS.status.crate_now.sleep.since_ms;   // the since the status actually carries (S() runs before scene() moves T0)
    const auto = () => state.log.filter(e => e.p === P && e.src === 'sleep_model_auto');
    const scene = (log = [], st = null) => { reset(); fb = null; CAMJ.fbLocal = {}; CAMJ.fb = {}; SLEEP_AUTO_ON = () => true; T0 = Date.now();
      seed([{ ...K0, k:'crate', t: T0 - 3*HOUR, c:'mesh' }, { ...K0, k:'pee', t: T0 - 3*HOUR - 5*MIN, w:'gravel' }, ...log.map(e => ({ ...K0, ...e, t: T0 + e.t, ...(e.end != null ? { end: T0 + e.end } : {}) }))]);
      CAMS.status = st; pet = P; view = 'now'; render(); };
    const run = () => { sleepAutoRun(); render(); };

    // 1. onset: asleep 30 min by the night model -> one entry, by the model, editable, no toast
    scene([], ST(S())); run();
    { const a = auto(); ok('asleep (IR, R-STILL-EARLY/1, 30 min): one sleep entry from since_ms', a.length === 1 && a[0].k === 'sleep' && a[0].t === sn() && a[0].end == null && a[0].id === 'auto_sleep_' + (sn()));
      ok('…provenance as agreed with SLEEP (all three markers its wake-alarm filter reads: id prefix, by, src)', a[0].by === 'sleep_auto' && a[0].src === 'sleep_model_auto' && a[0].prov.start === 'camera_model' && a[0].prov.end === 'camera_model' && a[0].prov.rule === 'R-STILL-EARLY/1' && a[0].prov.since_ms === sn());
      ok('…the state is simply asleep (logged), no "כנראה", no question', currentState(P).state === 'asleep' && currentState(P).basis === 'logged' && !$q('[data-camss]') && !stillAsleep(P));
      ok('…learners take it as an estimate, never as hers', episodes(P, T0 - HOUR, T0 + MIN, { now: T0 }).every(e => e.src !== 'marked'));
      run(); ok('…running again changes nothing', auto().length === 1 && state.log.length === 3); }
    // the provenance is in the details only
    { const sh = [...document.querySelectorAll('#side, #main, .h')].map(x => x.innerText).join(' ');
      ok('provenance only inside the closed details', !sh.includes('נרשם אוטומטית') && document.body.textContent.includes('נרשם אוטומטית')); }

    // 2. not yet / not the night model / daytime -> nothing written
    scene([], ST(S({ since_ms: Date.now() - 90000, scored_at: Date.now() - 10000 }))); run();
    ok('asleep for under 2 min: nothing yet', auto().length === 0);
    scene([], ST(S({ light: undefined }))); run();
    ok('daytime (not IR): display only, nothing written', auto().length === 0);
    scene([], ST(S({ rule: 'R-STILL-COL/3' }))); run();
    ok('another rule: nothing written', auto().length === 0);
    scene([], ST(S({ state: 'unknown' }))); run();
    ok('unknown: nothing written', auto().length === 0);
    scene([], ST(S({ scored_at: Date.now() - 6*MIN }))); run();
    ok('stale reading: nothing written', auto().length === 0);
    SLEEP_AUTO_ON = () => false; scene([], ST(S())); SLEEP_AUTO_ON = () => false; run();
    ok('switch off (preview / sandbox / tests): nothing written', auto().length === 0);

    // 3. hers wins
    scene([{ k:'sleep', t: -40*MIN }], ST(S())); run();
    ok('her own running sleep: nothing written', auto().length === 0);
    scene([{ k:'sleep', t: -50*MIN, end: -20*MIN }], ST(S())); run();
    ok('her sleep overlapping the model\'s span: nothing written', auto().length === 0);
    scene([{ k:'pee', t: -10*MIN, w:'gravel' }], ST(S())); run();
    ok('a pee of hers after the model\'s since: nothing written', auto().length === 0);

    // 4. updates in place
    scene([], ST(S())); run(); const id = auto()[0].id;
    CAMS.status = ST(S({ since_ms: T0 - 27*MIN })); run();
    ok('since moved by 3 min: the same entry moves (same id)', auto().length === 1 && auto()[0].id === id && auto()[0].t === T0 - 27*MIN && auto()[0].prov.since_ms === T0 - 27*MIN);
    CAMS.status = ST(S({ since_ms: T0 - 27*MIN, scored_at: Date.now() + 11*MIN })); sleepAutoRun(Date.now() + 11*MIN); render();
    ok('prov.last refreshed after 10 min', auto()[0].prov.last > T0 + 10*MIN);
    CAMS.status = ST(S({ since_ms: T0 - 50*MIN })); run();
    ok('an EARLIER since by over 10 min: not moved, nothing new', auto().length === 1 && auto()[0].t === T0 - 27*MIN && auto()[0].end == null);
    // 4b. a NEW sleep (audit H-3): the model's since jumps more than 10 min LATER — she woke in between and no phone saw
    // the awake reading. The open entry closes at its last asleep reading (never after the new start); the new one opens.
    scene([], ST(S())); run(); const old = auto()[0], oldLast = old.prov.last;
    CAMS.status = ST(S({ since_ms: T0 - 5*MIN })); run();
    { const a = auto().sort((x, y) => x.t - y.t);
      ok('a jump of over 10 min later: the old entry is not moved and is closed at its last asleep reading', a.length === 2 && a[0].id === old.id && a[0].t === old.t && a[0].end === Math.min(oldLast, T0 - 5*MIN));
      ok('…and the new sleep opens from the new since (one running entry)', a[1].id === 'auto_sleep_' + (T0 - 5*MIN) && a[1].end == null && state.log.filter(e => e.p === P && e.k === 'sleep' && e.end == null).length === 1); }
    { const n = auto().length; run(); ok('…stable: running again changes nothing', auto().length === n); }

    // 5. awake closes it at the awake since
    scene([], ST(S())); run();
    CAMS.status = ST(S({ state: 'awake', since_ms: Date.now() - 2*MIN })); run();
    ok('AWAKE: the entry ends at the awake since_ms', auto().length === 1 && Math.abs(auto()[0].end - (Date.now() - 2*MIN)) < 2000 && !V[P].sleep.start);

    // 6. unknown keeps it open, then closes at the last asleep reading after an hour
    scene([], ST(S())); run(); const last = auto()[0].prov.last;
    CAMS.status = ST(S({ state: 'unknown' })); run();
    ok('UNKNOWN: still open', auto()[0].end == null && currentState(P).state === 'asleep');
    sleepAutoRun(last + 61*MIN); render();
    ok('UNKNOWN for over an hour: closed at the last asleep reading', auto()[0].end === last);

    // 7. her pee ends it like any sleep
    scene([], ST(S())); run(); CAMS.status = ST(S({ state: 'unknown' }));
    tapPoint(P, 'pee', Date.now() - MIN, true, { w: 'gravel' }); await wait(3);
    ok('her pee: the model\'s sleep ends at the pee', auto()[0].end === Date.now() - MIN || Math.abs(auto()[0].end - (Date.now() - MIN)) < 2000);

    // 8. edited by her: hers now
    scene([], ST(S())); run(); { const e = auto()[0]; commit('x', () => { state.log.find(x => x.id === e.id).t = T0 - 45*MIN; }, { quiet: true }); }
    CAMS.status = ST(S({ since_ms: T0 - 28*MIN })); run();
    ok('she changed its time: the model leaves it alone', auto()[0].t === T0 - 45*MIN);
    CAMS.status = ST(S({ state: 'awake', since_ms: Date.now() - MIN })); run();
    ok('…and does not close it either', auto()[0].end == null);

    // 9. deleted by a person: remembered, never written again (any phone: camera/feedback)
    scene([], ST(S())); run(); { const e = auto()[0]; commit('del', () => { state.log = state.log.filter(x => x.id !== e.id); }, { quiet: true }); }
    ok('deleted: the decision is kept as auto:kishmish:<since> deleted', (camjDec('auto:kishmish:' + (sn())) || {}).d === 'deleted');
    run(); ok('…and it is not written again', auto().length === 0);

    SLEEP_AUTO_ON = () => false; CAMS.status = null; done();
  } catch(e){ crashed(e); }
})();
