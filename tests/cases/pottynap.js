// @dayonly
// Logic 35 (owner 02.12, her 20:36 screen; times-only replica): she peed, napped ~5 min, woke, and 54 min later the
// screen still said "take her to the gravel — after sleep" (a meal after the waking had revived the old waking).
// A waking is a reason only after a real nap (POTTY_CUE.nap), when she needs a pee by the retry threshold, or after a
// meal / drink BETWEEN her last pee and the waking; a meal after the waking is its own reason with its own time.
// Her × hides only that recommendation: nothing written, routine unchanged, newer evidence shows again. Synthetic.
(async function(){
  try {
    const p = 'kishmish', K = (k, a, b, o = {}) => ({ p, k, t: Date.now() - a*MIN, ...(b != null ? { end: Date.now() - b*MIN } : {}), ...o });
    const scene = (log, pt = p) => { reset('shai', pt); for(const k in DUEX) delete DUEX[k]; try { localStorage.removeItem(DUE_X_KEY); } catch(e){} FOLD.clear(); CALM_DETAIL = false; seed(log); render(); return pottyDue(pt); };
    const why = d => d ? d.why + '@' + Math.round((Date.now() - d.t) / MIN) : 'none';
    let d;
    d = scene([K('pee', 30, null, { w:'gravel' }), K('sleep', 25, 20)]);
    ok('short nap right after a pee: no "after sleep" (' + why(d) + ')', !d);
    d = scene([K('pee', 75, null, { w:'gravel' }), K('sleep', 70, 15)]);
    ok('a real nap (55 min): after sleep (' + why(d) + ')', d && d.why === 'אחרי שינה' && Math.abs(d.t - (Date.now() - 15*MIN)) < MIN);
    d = scene([K('pee', 150, null, { w:'gravel' }), K('sleep', 10, 5)]);
    ok('short nap but 2.5 h since the pee (genuine urgency): a reason (' + why(d) + ')', !!d);
    d = scene([K('pee', 30, null, { w:'gravel' }), K('water', 27), K('sleep', 25, 20)]);
    ok('drank between the pee and the short nap: after sleep (' + why(d) + ')', d && d.why === 'אחרי שינה');
    d = scene([K('pee', 50, null, { w:'gravel' }), K('sleep', 45, 40), K('food', 8)]);
    ok('the 20:36 case: a meal AFTER the short nap is its own reason, never the old waking (' + why(d) + ')', d && d.why !== 'אחרי שינה' && Math.abs(d.t - (Date.now() - 8*MIN)) < MIN);
    d = scene([K('pee', 50, null, { w:'gravel' }), K('sleep', 45, 40)]);
    ok('…and with nothing after it, nothing at all (' + why(d) + ')', !d);

    // her ×: on screen, writes nothing, hides only this reason, newer evidence shows again
    for(const full of [false, true]){
      d = scene([K('pee', 75, null, { w:'gravel' }), K('sleep', 70, 15)]); CALM_DETAIL = full; render();
      const tag = (V2 ? 'v2' : 'v1') + (full ? ' details' : ' calm') + ': ', b = document.querySelector('[data-act=duex]');
      ok(tag + 'the × is beside the recommendation', !!b && b.closest('.duemsg, .nt-w, .ntw, li, p, div') && /חצץ|צרכים/.test(b.parentElement.textContent));
      const n0 = state.log.length, r0 = JSON.stringify(routine(p)); b.click(); await wait(50);
      ok(tag + 'never escaped into text', !/&lt;button|<button/.test(document.body.innerText));
      ok(tag + 'tapped: the recommendation is gone', !pottyDue(p) && !document.querySelector('[data-act=duex]'));
      ok(tag + '…nothing written (no entry, no "לא עשתה"), routine unchanged', state.log.length === n0 && !state.log.some(e => e.k === 'none') && JSON.stringify(routine(p)) === r0);
      seed([...state.log, K('food', 1)]); render();
      ok(tag + 'new evidence (a meal): a recommendation again (' + why(pottyDue(p)) + ')', !!pottyDue(p) && pottyDue(p).t > Date.now() - 2*MIN);
    }
    done();
  } catch(e){ crashed(e); }
})();
