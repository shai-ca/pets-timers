// How long it takes her on the gravel: an optional timer ended by what happens there, or said afterwards.
(async function(){
  try {
    reset();
    const now = Date.now(), late = now - midnight() > 400*MIN, K0 = { p:'kishmish' }, row = () => $q('#side .card.slim.gravel'), today = [midnight(), midnight() + 24*HOUR];
    if(!late){ ok('skipped (too close to midnight)', true); done(); return; }
    seed([{ ...K0, k:'crate', t: now - 200*MIN, end: now - 30*MIN }, { ...K0, k:'pee', t: now - 100*MIN, w:'gravel' }]);
    ok('one card for the gravel, at the top of the side column (Logic 35, above the photo): start the clock, or just "nothing" — no second row for it', !!row() && row().textContent.includes('יוצאים לחצץ?') && [...row().querySelectorAll('button')].map(b => b.textContent).join() === 'יצאנו לחצץ,משחק,לא עשתה' && $n('.card.gravel [data-act=pt][data-k=none]') === 1 && !$q('#side .card.gravel').textContent.includes('יצאה לצרכים ולא עשתה כלום'));
    row().querySelector('button').click();
    ok('while it runs, one card: פיפי · קקי · לא עשתה · סיום — and the separate "nothing" row steps aside', [...row().querySelectorAll('.rt-a button')].map(b => b.textContent).join() === 'פיפי,קקי,פיפי וקקי,לא עשתה,סיום' && $n('.card.gravel [data-act=pt][data-k=none]') === 1 && row().textContent.includes('"לא עשתה" או "סיום" סוגרים'));
    ok('tapping it starts a small timer; nothing else changes', !!K().gravel.start && row().classList.contains('on') && !!row().querySelector('[data-since]') && roundStarts('kishmish').length === 1 && !K().crate.start && !$q('.uni').textContent.includes('בחצץ'));
    logOf('kishmish', 'gravel')[0].t = now - 4*MIN; use(state); render();
    tile('pee').click(); close();   // Logic 35: during a running outing the pee is logged at once, on the gravel
    const pee = logOf('kishmish', 'pee').pop();
    ok('a pee does NOT end the outing (a poop may follow); the pee knows how long it took; the card says what was logged', !!K().gravel.start && Math.abs(waitOf(pee) - 4*MIN) < 3000 && $q('.uni').textContent.includes('אחרי 4 דקות בחצץ') && row().classList.contains('on') && row().textContent.includes('נרשם: פיפי'));
    logOf('kishmish', 'gravel')[0].t = now - 6*MIN; use(state); render();
    row().querySelector('[data-act=pt][data-k=poop]').click(); close();
    const pp = logOf('kishmish', 'poop').pop();
    ok('then a poop in the same outing: still running, both listed, the poop has its own wait', !!K().gravel.start && row().textContent.includes('נרשם: פיפי') && row().textContent.includes('קקי') && Math.abs(waitOf(pp) - 6*MIN) < 3000);
    row().querySelector('.gend').click();
    ok('"סיום" closes the outing', !K().gravel.start && !!logOf('kishmish', 'gravel')[0].end && !row().classList.contains('on'));
    ok('the text export says it too', /אחרי \d+ דקות בחצץ/.test(logText('kishmish', ...today)));
    seed([{ ...K0, k:'crate', t: now - 200*MIN, end: now - 30*MIN }, { ...K0, k:'pee', t: now - 100*MIN, w:'gravel' }, { ...K0, k:'gravel', t: now - 12*MIN }]);
    row().querySelector('[data-act=pt][data-k=none]').click();
    const none = logOf('kishmish', 'none')[0];
    ok('"nothing" ends it too: we waited twelve minutes', Math.abs(waitOf(none) - 12*MIN) < 3000 && !K().gravel.start && $q('.uni').textContent.includes('יצאה ולא עשתה · אחרי 12 דקות בחצץ'));
    seed([{ ...K0, k:'sleep', t: now - 70*MIN, end: now - 20*MIN }, { ...K0, k:'gravel', t: now - 15*MIN }, { ...K0, k:'pee', t: now - 12*MIN, w:'gravel' }, { ...K0, k:'poop', t: now - 10*MIN, w:'gravel' }]);
    ok('one outing with a pee and a poop counts once in the success rates ("after waking": 1 of 1)', gravelRates('kishmish').wake.n === 1 && gravelRates('kishmish').wake.good === 1);
    seed([{ ...K0, k:'gravel', t: now - 6*MIN }]); row().querySelector('.gend').click();
    ok('"סיום" with nothing logged just stops it', !K().gravel.start && !!logOf('kishmish', 'gravel')[0].end && logOf('kishmish', 'pee').length === 0);
    seed([{ ...K0, id:'old', k:'gravel', t: now - 30*MIN, end: now - 26*MIN }, { ...K0, k:'pee', t: now - 26*MIN, w:'gravel' }]);
    ok('an outing from before this change (ended at its pee) keeps its wait', Math.abs(waitOf(logOf('kishmish', 'pee')[0]) - 4*MIN) < 3000);
    seed([{ ...K0, k:'gravel', t: now - 90*MIN }, { ...K0, k:'pee', t: now - 85*MIN, w:'gravel' }]); tapDur('kishmish', 'crate');
    ok('an outing left running past an hour ends at its last result, not dropped', !K().gravel.start && logOf('kishmish', 'gravel')[0].end === now - 85*MIN);
    seed([{ ...K0, k:'gravel', t: now - 6*MIN }]); tapDur('kishmish', 'crate');
    ok('going into the crate stops it', !K().gravel.start);
    seed([{ ...K0, k:'gravel', t: now - 90*MIN }]); tile('pee').click(); close();   // Logic 35: during a running outing the pee is logged at once, on the gravel
    ok('a timer forgotten for more than an hour is dropped, not believed', logOf('kishmish', 'gravel').length === 0 && waitOf(logOf('kishmish', 'pee')[0]) === null && !$q('.uni').textContent.includes('בחצץ ·'));
    // without the timer: nothing is measured — but it can be said afterwards
    seed([{ ...K0, k:'crate', t: now - 200*MIN, end: now - 30*MIN }, { ...K0, id:'n1', k:'none', t: now - 20*MIN, x: 1 }]);
    ok('no timer: no time on the row', waitOf(logOf('kishmish', 'none')[0]) === null && !$q('.uni').textContent.includes('בחצץ'));
    $q('.r[data-e="' + state.log.indexOf(state.log.find(e => e.id === 'n1')) + '"]').click();
    ok('tapping the entry offers "how long did it take?"', [...sh.querySelectorAll('[data-g]')].map(b => b.dataset.g).join() === '2,5,10,15,20' && !sh.querySelector('[data-g].sel'));
    sh.querySelector('[data-g="15"]').click(); sh.querySelector('#ok').click();
    ok('said afterwards: a quarter of an hour', state.log.find(e => e.id === 'n1').g === 15 && waitOf(state.log.find(e => e.id === 'n1')) === 15*MIN && $q('.uni').textContent.includes('אחרי 15 דקות בחצץ'));
    $q('.r[data-e="' + state.log.indexOf(state.log.find(e => e.id === 'n1')) + '"]').click(); sh.querySelector('[data-g="15"]').click(); sh.querySelector('#ok').click();
    ok('and it can be taken off again', !('g' in state.log.find(e => e.id === 'n1')));
    // what she usually needs
    const trips = [3, 4, 5, 9].flatMap((m, i) => [{ ...K0, k:'gravel', t: now - (300 - i*40)*MIN, end: now - (300 - i*40 - m)*MIN }, { ...K0, k:'pee', t: now - (300 - i*40 - m)*MIN, w:'gravel' }]);
    seed(trips.concat([{ ...K0, k:'none', t: now - 30*MIN, g: 10, x: 1 }]));
    ok('with a few measured trips the row says how long she usually takes', row().textContent.includes('בדרך כלל עושה פיפי תוך 5 דקות') || row().textContent.includes('בדרך כלל עושה פיפי תוך 4 דקות'));
    view = 'sum'; sumMode = 'day'; sumAnchor = now; render();
    ok('summary: the usual time, how many trips it rests on, and the usual wait when nothing happened', $q('.waitsum').textContent.includes('בחצץ: עושה בדרך כלל תוך') && $q('.waitsum').textContent.includes('לפי 4 יציאות') && $q('.waitsum').textContent.includes('כשלא עשתה, חיכינו בדרך כלל 10 דקות (1)') && !$q('#main').textContent.includes('בחצץ · '));
    seed([{ ...K0, k:'pee', t: now - HOUR, w:'gravel' }]); view = 'sum'; render(); ok('nothing measured: no line', !$q('.waitsum')); view = 'now';
    ok('the timer never shows as an entry of its own, and does not count as an event for the wheel or the rounds', (seed([{ ...K0, k:'gravel', t: now - 20*MIN, end: now - 15*MIN }]), !$q('.uni .r') && routine('kishmish') === null && roundStarts('kishmish').length === 0));
    pet = 'kochik'; seed([{ p:'kochik', k:'food', t: now - HOUR }]); ok('not for kochik', !$q('.gravel') && !$q('[data-k=gravel]'));
    done();
  } catch(e){ crashed(e); }
})();

// @dayonly (every recorded 02:00 run of this case was a skip: the case skips itself at night)
