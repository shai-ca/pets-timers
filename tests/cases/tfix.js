// The one-time video-verified time corrections: only the untouched originals, one commit, provenance kept, undo, timers
// and counts follow. Synthetic entries (ids and offsets made for the test); the real list is checked as constants.
(async function(){
  try {
    reset(); const P = 'kishmish', now = Date.now();
    const hm = t => new Date(t).toLocaleString('en-GB', { timeZone:'Asia/Jerusalem', day:'2-digit', month:'2-digit', hour:'2-digit', minute:'2-digit', second:'2-digit' });
    const real = TFIX.items.map(c => c.id + ' ' + hm(c.t0) + ' > ' + hm(c.t) + ' ' + hm(c.lo).slice(-8) + '-' + hm(c.hi).slice(-8) + ' ' + c.cam);
    ok('exactly the three verified corrections (not the uncertain 28.11 14:12 one)', JSON.stringify(real) === JSON.stringify([
      'mx1x7ki6f138q2 29/11, 16:14:00 > 29/11, 16:11:16 16:11:15-16:11:21 cam1',
      'mx1mvl6sm8caqk 29/11, 11:25:18 > 29/11, 11:24:31 11:24:31-11:24:39 cam2',
      'mx0tir7lq69wrx 28/11, 21:40:31 > 28/11, 21:40:37 21:40:34-21:40:46 cam1']) && !real.join().includes('mx0drcuiokqqg8') && TFIX.items.every(c => c.lo <= c.t && c.t <= c.hi));
    const mk = (id, ago, shift, w) => ({ item: { id, t0: now - ago, t: now - ago + shift, lo: now - ago + shift - 1000, hi: now - ago + shift + 5000, cam:'cam1' }, entry: { id, p: P, k:'pee', t: now - ago, w, by:'shai' } });
    const A = mk('tfixtest-a', 20*MIN, -3*MIN, 'crate'), B = mk('tfixtest-b', 3*HOUR, -47000, 'pad'), C = mk('tfixtest-c', 5*HOUR, 6000, 'crate');
    TFIX.items.splice(0, TFIX.items.length, A.item, B.item, C.item);
    const edited = { ...C.entry, t: C.entry.t + MIN };   // someone already fixed this one by hand: it must be left alone
    seed([A.entry, B.entry, edited, { p: P, k:'food', t: now - 6*HOUR }]);
    pet = P; view = 'now'; render(); await wait(2);
    const card = () => $q('.card.tfix'), by = id => state.log.find(e => e.id === id);
    ok('the card lists the two untouched entries only, with one button', !!card() && card().querySelectorAll('span').length === 2 && card().querySelectorAll('[data-act=tfix]').length === 1);
    const n0 = state.log.length, cnt = () => stats(P, now - 12*HOUR, now + MIN).pee, p0 = cnt(), last0 = V[P].pee;
    card().querySelector('[data-act=tfix]').click(); await wait(3); render(); await wait(2);
    const a = by('tfixtest-a'), b = by('tfixtest-b');
    ok('both times corrected; id, place and author kept; no entry added or removed', a.t === A.item.t && b.t === B.item.t && a.w === 'crate' && b.w === 'pad' && a.by === 'shai' && state.log.length === n0);
    ok('provenance: original time, uncertainty window, camera, who applied', a.tfix.t0 === A.entry.t && a.tfix.lo === A.item.lo && a.tfix.hi === A.item.hi && a.tfix.cam === 'cam1' && a.tfix.src === 'video' && !!a.tfix.by && b.tfix.t0 === B.entry.t);
    ok('the hand-edited entry is untouched', by('tfixtest-c').t === edited.t && !by('tfixtest-c').tfix);
    ok('provenance survives the save normalisation', norm(clone(state)).log.find(e => e.id === 'tfixtest-a').tfix.t0 === A.entry.t);
    ok('downstream: the pee count is unchanged and the "since last pee" timer follows the corrected time', cnt() === p0 && JSON.stringify(V[P].pee) !== JSON.stringify(last0) && JSON.stringify(V[P].pee).includes(String(A.item.t)));
    ok('the card is gone (idempotent)', !card()); const snap = JSON.stringify(state.log); tfixApply(); await wait(2);
    ok('applying again changes nothing', JSON.stringify(state.log) === snap);
    const u = [...document.querySelectorAll('button')].find(x => x.textContent.trim() === 'ביטול' && x.offsetParent !== null);
    ok('one undo is offered', !!u); if(u){ u.click(); await wait(3);
      ok('undo restores both originals', by('tfixtest-a').t === A.entry.t && !by('tfixtest-a').tfix && by('tfixtest-b').t === B.entry.t); }
    const m = MODE; MODE = 'preview'; render(); await wait(1); ok('never offered outside live mode', !card()); MODE = m;
  } catch(e){ ok('no exception: ' + (e && e.stack || e), false); }
  done();
})();
