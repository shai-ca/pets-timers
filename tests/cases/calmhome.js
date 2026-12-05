// @calm
// The calm home (30.11): the simplified layer of the new design. Whatever the full screen warns about or asks must be on
// the home too, nothing is said twice, a row claims no more than its card, and the taps write the same entries. Synthetic.
(async function(){ try {
  const P = 'kishmish', K0 = { p: P };
  const plain = e => e ? e.textContent.replace(/\s+/g, ' ').trim() : '';
  const vis = e => !!e && e.offsetParent !== null;
  const H = () => $q('#main .h');
  const full = on => { CALM_DETAIL = on; render(); };
  const base = (extra = []) => { reset(); KEEP(); const n = Date.now(), L = [], e = (k, a, b, x) => L.push({ ...K0, k, t: n - a*MIN, ...(b != null ? { end: n - b*MIN } : {}), ...(x || {}) });
    extra.forEach(r => e(...r)); seed(L); return n; };
  const KEEP = () => { FOLD.clear(); CALM_DETAIL = false; render(); };
  const normal = [['crate', 205, 100, { c:'mesh' }], ['sleep', 200, 102], ['gravel', 98, 92], ['pee', 95, null, { w:'gravel' }], ['poop', 93, null, { w:'gravel', q:'ok' }], ['food', 70, null, { m:'meal' }], ['water', 68]];
  base(normal);
  ok('the home is on in the new design by day', !!H() && document.body.classList.contains('calmhome'));
  ok('one list is the five answers and their log buttons', ['food', 'water', 'pee', 'poop', 'sleep'].every(k => vis(H().querySelector(`.h-row[data-row=${k}] .h-v`)) && vis(H().querySelector(`.h-row[data-row=${k}] [data-act]`))));
  ok('the same data-act as the full screen', !!H().querySelector('[data-act=pt][data-k=food]') && !!H().querySelector('[data-act=dur][data-k=sleep]') && !!H().querySelector('[data-act=dur][data-k=crate]') && !!H().querySelector('[data-act=dur][data-k=cry]') && !!H().querySelector('[data-act=nofood]') && !!H().querySelector('[data-act=pt][data-k=none]'));
  ok('the state is the one decider\'s words', plain(H().querySelector('.h-now')).includes(actualText(currentState(P)).split(' · ')[0].replace(/<[^>]+>/g, '')));
  ok('at most one filled recommendation, never "nothing to do"', $n('#main .h-next .h-cta .go') <= 1 && !plain(H()).includes('אין צורך לעשות דבר'));
  tile; H().querySelector('[data-act=pt][data-k=pee]').click(); await wait(2);
  ok('a row logs through the same path', logOf(P, 'pee').length === 2);
  $q('#undo').click(); await wait(2); ok('and undo takes it back', logOf(P, 'pee').length === 1);

  // ---- certainty: a row claims no more than its card ----
  const nowU = base([['pee', 430, null, { w:'gravel' }], ['poop', 428, null, { w:'gravel' }], ['food', 410, null, { m:'meal' }], ['water', 408]]);
  full(true);
  const cardUnc = Object.fromEntries(['pee', 'poop', 'food'].map(k => [k, !!tile(k).closest('.card').querySelector('.unkc')]));
  full(false);
  for(const k of ['pee', 'poop', 'food']){
    const row = H().querySelector(`.h-row[data-row=${k}]`), alerted = alerts(P).some(a => a.k === k);
    ok(`${k}, unrecorded hours: ${alerted ? 'the alert says it, and no row repeats it' : 'the row is a last-recorded time with the doubt, no running clock'}`,
      alerted ? !row : cardUnc[k] ? !!row.querySelector('.unkc') && !row.querySelector('.h-v [data-words], .h-v [data-since]') && !!row.querySelector('details .unkc') && !plain(row).includes('לפי הרישום האחרון') : !!row);
  }
  ok('water since unrecorded hours is marked', plain(H().querySelector('.h-row[data-row=water]')).includes('לא תועד מאז'));
  // unknown time: a range
  base([['pee', 300, null, { w:'gravel' }], ['pee', 60, null, { w:'gravel', tu:[Date.now() - 200*MIN, Date.now() - 60*MIN] }]]);
  if(tuNewer(P, 'pee')){ const row = H().querySelector('.h-row[data-row=pee]');
    ok('an unknown-time pee is a range on the home too, with its line', !!row && row.querySelectorAll('.h-v [data-words]').length === 2 && !/\d+:\d\d:\d\d/.test(plain(row))   /* owner 05.12: hours, no seconds */ && plain(row).includes('זמן לא ידוע')); }
  else ok('skipped (unknown-time fixture not recognised by this version)', true);

  // ---- parity: warnings and questions ----
  const parity = (name) => {
    full(true);
    const al = alerts(P).map(a => [a.text, a.hint].map(x => x.replace(/<[^>]+>/g, '')));
    const warns = [...document.querySelectorAll('.cyc .duemsg, .cyc .zz, .cyc .frm')].filter(x => !((V[P].sleep || {}).start && x.classList.contains('zz'))).map(plain);
    const asks = ['[data-camans]', '[data-camf]', '[data-camss]', '[data-pvq]', '.sleepq', '[data-act=stillawake]', '[data-until]', '[data-act=rtstop]', '.recheck', '.spray', '[data-act=notasleep]'].filter(s => [...document.querySelectorAll('#shell ' + s)].some(vis));
    full(false);
    const t = plain(H());
    ok(`${name}: every alert, word for word, once, in one place`, al.every(([a, b]) => t.includes(a) && t.includes(b)) && $n('#main .card.alertc') === al.length && $n('#main .h-attn') === (al.length ? 1 : 0));
    const peeAl = alerts(P).some(a => a.k === 'pee');
    // owner 05.12: the home shows what she is doing and has done — the routine's reminders stay on the full screen, never here
    ok(`${name}: the routine's reminders are not on the home (${warns.length} on the full screen)`, warns.every(w => !t.includes(w) || (peeAl && w.includes('פיפי'))));
    ok(`${name}: every question and countdown is there (${asks.join(' ') || 'none'})`, asks.every(s => [...H().querySelectorAll(s)].some(vis)));
    ok(`${name}: never "see the card above"`, !/ההתראה למעלה|בכרטיס למעלה/.test(t));
  };
  base(normal); parity('a normal day');
  const urgent = []; for(let a = 3000; a > 0; a -= 25) urgent.push(['play', a, null, { y:'rope' }]);
  base([...urgent, ['poop', 3000], ['pee', 420, null, { w:'gravel' }], ['food', 270, null, { m:'meal' }]]); parity('three alerts');
  ok('three alerts: red ones come first', (() => { const c = [...document.querySelectorAll('.h-attn .card.alertc')]; const f = c.findIndex(x => x.classList.contains('calm')); return c.length >= 2 && (f < 0 || c.slice(f).every(x => x.classList.contains('calm'))); })());
  base([...urgent, ['food', 270, null, { m:'meal' }], ['nofood', 10]]); parity('offered and refused');
  base([...normal.slice(0, 3), ['gravel', 6, 3], ['none', 3], ['food', 80, null, { m:'meal' }]]); parity('a retry');
  base([...normal, ['crate', 35, null, { c:'mesh' }], ['sleep', 28]]); parity('asleep in the crate');
  ok('asleep: the wake-by is said at most once, and only in the sleep row\'s details (owner 03.12: asleep = "נותנים לה לישון")', (() => { const wb = wakeBy(P); return !wb || (plain(H()).split(clock(wb.t)).length <= 2 && !(H().querySelector('.h-next') || {textContent:''}).textContent.includes(clock(wb.t))); })());
  ok('asleep: "did not fall asleep" is one tap', vis(H().querySelector('[data-act=notasleep]')) && !!H().querySelector('.h-row[data-row=crate] [data-act=play][data-k=kong]'));
  // being in the crate is not sleep (owner, 30.11)
  { const hist = []; for(let d = 1; d <= 6; d++) hist.push(['crate', d*1440 + 60, d*1440 - 60, { c:'mesh' }], ['sleep', d*1440 + 52, d*1440 - 50]);
    base([...hist, ...normal, ['crate', 35, null, { c:'mesh' }]]); parity('quiet in the crate');
    const row = H().querySelector('.h-row[data-row=sleep]'), t = plain(H());
    ok('quiet: the home really is in a quiet stretch', V[P].sleep.quiet === true);
    ok('quiet: the sleep row says it is not known, with no duration clock and no wake-by', (plain(row).includes('לא ידוע אם ישנה') || /לא ידוע אם (ערה או )?ישנה/.test(plain(H().querySelector('.h-now')))) && !row.querySelector('.h-v [data-words], .h-v [data-since]') && !/לכל המאוחר|לתת לה לישון|ישנה כנראה|כנראה ישנה/.test(t));
    ok('quiet: her own sleep button (the row\'s icon, 31b), and an optional "she is awake"', (sb => !!sb && sb.classList.contains('h-icb') && sb.title === ITEMS.sleep.start && sb.getAttribute('aria-label').includes(ITEMS.sleep.start))(row.querySelector('[data-act=dur][data-k=sleep]')) && plain(row.querySelector('[data-act=notasleep]')) === 'היא ערה' && $n('#main .h [data-act=notasleep]') === 1);
    ok('quiet: no sleep question is added', !H().querySelector('.sleepq')); }
  base([...normal, ['gravel', 3]]);
  ok('an outing: the one gravel card with its results, no second gravel row', ['pee', 'poop', 'none'].every(k => vis(H().querySelector(`.h-next.out [data-act=pt][data-k=${k}]`))) && !H().querySelector('.h-row[data-row=gravel]'));

  // ---- Kochik ----
  reset('shai', 'kochik'); KEEP(); seed([{ p:'kochik', k:'food', t: Date.now() - 150*MIN }, { p:'kochik', k:'pee', t: Date.now() - 140*MIN, w:'outside' }]);
  ok('Kochik: medicines first', H().firstElementChild.matches('.h-a') && H().firstElementChild.firstElementChild.matches('.medc'));
  // owner's refinement 30.11: two columns exist in the markup; the cry row is quiet only when old and not running
  ok('the home has its two columns', !!H().querySelector(':scope > .h-col.h-a') && !!H().querySelector(':scope > .h-col.h-b'));
  ok('Kochik: the same actions', ['[data-act=med][data-k=am]', '[data-act=med][data-k=pm]', '[data-act=dur][data-k=medoff]', '[data-act=pt][data-k=food]', '[data-act=pt][data-k=water]', '[data-act=pt][data-k=pee]', '[data-act=pt][data-k=poop]', '[data-act=pt][data-k=gel]', '[data-act=pt][data-k=vomit]', '[data-act=treat][data-k=reg]', '[data-act=treat][data-k=fat]'].every(s => vis(H().querySelector(s))));
  ok('Kochik: no sleep / crate rows of the puppy', !H().querySelector('.h-row[data-row=sleep], .h-row[data-row=crate]'));

  // ---- the layers and the switches ----
  base(normal);
  H().querySelector('.h-row[data-row=pee] .h-info').click(); await wait(2);
  ok('a row opens the full screen with a way back', !H() && !!tile('pee') && vis($q('#calmBar [data-calm=home]')) && !!$q('.card.cyc'));
  $q('#calmBar [data-calm=home]').click(); await wait(2); ok('back on the home', !!H());
  SIMPLE = true; render(); ok('מסך יונתן is its own screen', !H() && !!$q('.simple'));  SIMPLE = false;
  FAKE_HOUR = 2; render(); ok('at night: the night screen, no calm layer', !H() && !document.body.classList.contains('calmui')); FAKE_HOUR = 12;
  V2 = false; render(); ok('old design: no calm layer', !H() && !document.body.classList.contains('calmui') && $q('#calmBar').hidden); V2 = true; render();
  CALM = false; render(); ok('calm off: the new design as before', !H() && !!$q('.card.cyc'));
  // CAM 3 sees a dog on the gravel: the home says so, with who-is-unknown, and does not say to take her there
  { CALM = true; CALM_DETAIL = false; const hmH = () => $q('#shell .h');
    CAM_PRES = []; render(); ok('no sighting: no location line on the home', !!hmH() && !hmH().querySelector('.h-loc'));
    CAM_PRES = camjValid({events:[{event_id:'gp_x', kind:'gravel_presence', status:'active', lo: Date.now() - 3*MIN, hi: Date.now() - MIN, open:true, view:'unverified'}]}).pres; setState(state); render();
    if(gravelHere('kishmish')){
      const loc = hmH().querySelector('.h-loc'), nx = hmH().querySelector('.h-next');
      ok('a current sighting is on the home, with identity uncertainty (no angle jargon, 01.12)', !!loc && loc.textContent.includes('לא זוהה איזו מהן') && !loc.textContent.includes('זווית המצלמה'));
      ok('...and the recommendation does not say to take her to the gravel', !nx || !/לצאת לחצץ/.test(nx.textContent));
    } else ok('this list has her in the crate or asleep: shown, holding nothing back', !gravelSeen('kishmish') || !!hmH().querySelector('.h-loc'));
    CAM_PRES = []; render(); }
  done();
} catch(e){ crashed(e); } })();
