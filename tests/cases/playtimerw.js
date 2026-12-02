// @window 1280,800
// PLAY TIMER on the full (non-calm) design, wide screen: the "משחק" button in the top card starts and stops the
// session, shows the elapsed time while it runs, and nothing else moves. Kochik has no button.
(async function(){ try {
  const P = 'kishmish', now = Date.now(), ses = () => state.log.filter(e => e.p === P && e.k === 'playt');
  reset('shai', P); seed([{ id:'p1', p:P, k:'pee', t: now - 90*MIN, w:'gravel' }, { id:'k1', p:'kochik', k:'pee', t: now - 40*MIN, w:'gravel' }]);
  pet = P; view = 'now'; render(); await wait(2);
  const btn = () => $q('#side [data-act=qplay], #main [data-act=qplay]');
  ok('the play button is on the screen, reads "משחק"', !!btn() && btn().textContent.trim() === 'משחק');
  btn().click(); await wait(2);
  ok('tap: a running session; the button reads "סיום משחק"; a live clock is shown', ses().length === 1 && ses()[0].end == null && btn().textContent.trim() === 'סיום משחק' && !!$q('.card.gravel.play [data-since]') && !$q('.nt-p [data-since]'));
  ok('no crate / sleep timer moved', !V[P].crate.start && !V[P].sleep.start);
  btn().click(); await wait(2);
  ok('second tap: stopped, saved with an end; button back to "משחק"', ses().length === 1 && ses()[0].end > ses()[0].t && btn().textContent.trim() === 'משחק' && /אחרון/.test($q('.nt-p').textContent));
  pet = 'kochik'; render(); await wait(2);
  ok('Kochik: no play button', $n('[data-act=qplay]') === 0);
  pet = P; view = 'now';
  done();
} catch(e){ crashed(e); } })();
