// @calm
// @window 390,844
// Logic 22 (owner 01.12): manual play logging. "משחק" on BOTH dogs' main screens; one tap = one play entry {p, k:'play', t}
// for THAT dog, now; undo; optional type + minutes in the entry's sheet; shown in the history and the summary (count +
// minutes). It never starts or stops a crate / sleep timer and is never an outing. Existing entries stay byte-identical.
(async function(){ try {
  const now = Date.now();
  reset('shai', 'kishmish');
  seed([{ id:'k-c', p:'kishmish', k:'crate', t: now - 40*MIN }, { id:'k-s', p:'kishmish', k:'sleep', t: now - 30*MIN },
    { id:'o-f', p:'kochik', k:'food', t: now - 2*HOUR }, { id:'k-r', p:'kishmish', k:'play', t: now - 1*HOUR, y:'rope' }, { id:'o-g', p:'kochik', k:'pee', t: now - 50*MIN, w:'gravel' }, { id:'o-p', p:'kochik', k:'play', t: now - 70*MIN, y:'rope', dm:15 }]);   // owner 01.12: Kochik's earlier play entry (no button for her now; her history stays)
  const OLD = JSON.stringify(state.log.map(e => ({ ...e })));
  const plays = p => state.log.filter(e => e.p === p && e.k === 'play');
  const timers = () => JSON.stringify(['crate', 'sleep', 'gravel', 'pen'].map(k => [k, (V.kishmish[k] || {}).start || 0, (V.kochik[k] || {}).start || 0]));
  const T0 = timers();
  const oldSame = () => JSON.stringify(state.log.filter(e => ['k-c', 'k-s', 'o-f', 'k-r', 'o-g', 'o-p'].includes(e.id))) === OLD;
  // owner 01.12: the Play button is Kishmish's only (Kochik is almost 17). Kochik: no button in this design, a stray qplay action writes nothing.
  { pet = 'kochik'; view = 'now'; render(); await wait(2); const n0 = state.log.length;
    ok('kochik: NO "משחק" button anywhere on her screen', $n('#main [data-act=qplay], #side [data-act=qplay]') === 0 && ![...document.querySelectorAll('#main .nt-p, #main .playq')].length);
    { const x = document.createElement('button'); x.dataset.act = 'qplay'; x.dataset.k = 'play'; $q('#main').appendChild(x); x.click(); x.remove(); } await wait(2); ok('kochik: a stray qplay action writes nothing (her journal unchanged)', state.log.length === n0 && oldSame()); }
  for(const p of ['kishmish']){
    const other = p === 'kochik' ? 'kishmish' : 'kochik', n0 = plays(p).length, o0 = JSON.stringify(plays(other));
    pet = p; view = 'now'; render(); await wait(2); window.scrollTo(0, 0); await wait(1);
    const b = $q('#main [data-act=qplay][data-k=play], #side [data-act=qplay][data-k=play]');
    const r = b && b.getBoundingClientRect();
    // Logic 31 (owner-approved icon-as-button): the calm row's only action is its icon — titled "משחק" on the row, labelled for screen readers, ≥ 44×44
    { const row = b && b.closest('.h-row[data-row=play]'), lb = row && row.querySelector('.h-l'), rl = lb && lb.getBoundingClientRect();
      ok(p + ': a visible "משחק" button on the main screen (top ' + (r ? Math.round(r.top) : '-') + 'px at ' + innerWidth + 'px wide)', !!b && b.classList.contains('h-icb') && /משחק/.test(b.getAttribute('aria-label') || '') && /רישום/.test(b.getAttribute('aria-label') || '') && !!lb && lb.textContent.trim().startsWith('משחק') && rl.width > 0 && rl.bottom <= innerHeight && r.width >= 44 && r.height >= 44 && !b.closest('details:not([open])') && r.right <= innerWidth + 1 && !row.querySelector('.h-act, .h-btn')); }
    ok(p + ': the button is inside the FIRST screen (' + innerWidth + 'x' + innerHeight + '), no scrolling, no section to open: top ' + (r ? Math.round(r.top) : '-'), !!r && r.top >= 0 && r.bottom <= innerHeight && $n('[data-act=qplay]') === 1);
    // PLAY TIMER (owner-approved 02.12): the tap now starts / stops a session (kind playt); legacy point entries are untouched
    const ses = q => state.log.filter(e => e.p === q && e.k === 'playt');
    const t0 = Date.now(); b.click(); await wait(2);
    const mine = ses(p), last = mine[mine.length - 1];
    ok(p + ': one tap = one RUNNING play session, this dog, now (no point entry)', mine.length === 1 && last.p === p && last.end == null && Math.abs(last.t - t0) < 5000 && plays(p).length === n0);
    ok(p + ': nothing written for the other dog', JSON.stringify(plays(other)) === o0 && ses(other).length === 0);
    ok(p + ': no crate / sleep / gravel timer moved, no outing', timers() === T0 && !state.log.some(e => e.k === 'gravel' && e.t > now - MIN));
    $q('#undo').click(); await wait(2);
    ok(p + ': undo removes it', ses(p).length === 0 && plays(p).length === n0);
    $q('[data-act=qplay]').click(); await wait(2); $q('[data-act=qplay]').click(); await wait(2);
    const id = ses(p)[0].id;
    const tb = $q('#toPlay');
    ok(p + ': stopping saves start and end; the toast offers "סוג ומשך"', !!tb && tb.textContent === 'סוג ומשך' && ses(p)[0].end != null);
    tb.click(); await wait(2);
    const y = sh.querySelector('[data-y=rope]');
    ok(p + ': the sheet offers the PLAY types (optional)', !!y && sh.querySelectorAll('[data-y]').length === Object.keys(PLAY).length);
    y.click(); sh.querySelector('#ok').click(); await wait(2);
    const ed = state.log.find(e => e.id === id);
    ok(p + ': saved: type rope, same dog, still a session', !!ed && ed.y === 'rope' && ed.p === p && ed.k === 'playt' && ed.end != null);
    ok(p + ': still no timer moved, the old entries byte-identical', timers() === T0 && oldSame());
  }
  // history + summary, per dog
  for(const p of ['kochik', 'kishmish']){
    pet = p; view = 'sum'; render(); await wait(3);
    const rows = [...document.querySelectorAll('.log .r')].map(x => x.textContent.replace(/\s+/g, ' '));
    ok(p + ': the history shows the play with its type and minutes', rows.some(t => t.includes('משחק') && t.includes('חבל') && (p === 'kishmish' || t.includes('15 דק׳'))));
    const xs = $q('.xsum.play'), want = p === 'kishmish' ? 2 : 1;
    ok(p + ': the summary counts plays + minutes: ' + (xs ? xs.textContent.replace(/\s+/g, ' ').trim() : '-'), !!xs && xs.textContent.includes(want === 1 ? 'פעם אחת' : want + ' פעמים') && (p === 'kishmish' || xs.textContent.includes('15 דק׳')));
    ok(p + ': no other dog\'s play in this history', !rows.some(t => t.includes('משחק') && t.includes(PETS[p === 'kochik' ? 'kishmish' : 'kochik'].name)));
  }
  ok('the routine\'s typed play logging is untouched (logPlay still writes y)', typeof logPlay === 'function' && /k:'play', t:now, y/.test(logPlay.toString()));
  ok('all earlier entries byte-identical at the end', oldSame());
  view = 'now';
  done();
} catch(e){ crashed(e); } })();
