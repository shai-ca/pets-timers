// STATS2 (owner 08.12): fcCheck validates the typical intervals prospectively — each pee (meal, nap) against the interval known
// BEFORE it (no peeking), early / late counted with their medians; the pee source line says "typical interval, not a precise
// forecast", folds the check from 10 pees and says "often earlier" when the early share is ≥ 25 %. Derived, never stored.
(async function(){
  try {
    const M = 60000, H = 3600000, d0 = midnight(), day = k => d0 - k*24*H;
    reset('shai', 'kishmish'); STATS2 = true;
    const L = [];
    // three days of pees every 120 min (07:00–21:00), then day -1: 07:00, +125 (in), +60 (early by 60), +200 (late by 70), +120 (in)
    for(const k of [4, 3, 2]) for(let h = 7; h <= 21; h += 2) L.push({ p: 'kishmish', k: 'pee', t: day(k) + h*H, w: 'gravel', by: 'shai' });
    let t = day(1) + 7*H; L.push({ p: 'kishmish', k: 'pee', t, w: 'gravel', by: 'shai' });
    for(const g of [125, 60, 200, 120]){ t += g*M; L.push({ p: 'kishmish', k: 'pee', t, w: 'gravel', by: 'shai' }); }
    // Kochik: the same rhythm, every 3 h
    for(const k of [4, 3, 2, 1]) for(let h = 7; h <= 19; h += 3) L.push({ p: 'kochik', k: 'pee', t: day(k) + h*H, w: 'out', by: 'shai' });
    // meals every 3 h for four days
    for(const k of [4, 3, 2, 1]) for(let h = 7; h <= 19; h += 3) L.push({ p: 'kishmish', k: 'food', t: day(k) + h*H + 5*M, by: 'shai' });
    seed(L);
    const before = JSON.stringify(state.log);
    const r = fcCheck('kishmish', 'pee', 14);
    const nE = Math.round(r.early * r.n), nL = Math.round(r.late * r.n);
    ok('pee: one early, one late [' + [r.n, nE, nL, r.earlyMed / M, r.lateMed / M].join(',') + ']', r.n >= 15 && nE === 1 && nL === 1 && r.earlyMed === 60*M && r.lateMed === 70*M && Math.abs(r.cover - (r.n - 2) / r.n) < 1e-9);
    ok('pee: recent lists the last checks in order', r.recent.length === 10 && r.recent.slice(-4).map(x => x.r).join() === 'in,early,late,in');
    // no peeking: the check as of 10:30 on day -1 is the same with or without what came after
    const T = day(1) + 10*H + 30*M, a = fcCheck('kishmish', 'pee', 14, T);
    seed(L.filter(e => e.p !== 'kishmish' || e.k !== 'pee' || e.t <= T));
    const b = fcCheck('kishmish', 'pee', 14, T);
    ok('no peeking [' + a.n + '/' + b.n + ']', a.n === b.n && JSON.stringify(a.recent) === JSON.stringify(b.recent) && a.early === b.early && a.n >= 10);
    seed(L);
    ok('Kochik pee checked too', fcCheck('kochik', 'pee', 14).n > 0);
    const m = fcCheck('kishmish', 'meal', 14);
    ok('meal check: all in the 3-h interval [' + m.n + ']', m.n > 0 && m.cover === 1);
    ok('nap check runs (no naps: nothing to check)', fcCheck('kishmish', 'nap', 14).n === 0);
    // the source line
    let fl = forecastLine('kishmish');
    ok('source line: typical interval, not a precise forecast [' + fl.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 160) + ']', /טווח אופייני \(חצי מהמרווחים שלה\), לא תחזית מדויקת/.test(fl) && /בדיקה לאחור: \d+% מהפיפים נפלו בטווח · \d+% מוקדם יותר \(בחציון 60 דק׳ לפני\)/.test(fl) && !/לעיתים קרובות מוקדם מהטווח/.test(fl));
    const real = fcCheck;
    fcCheck = () => ({ n: 12, cover: .5, early: .3, late: .2, earlyMed: 20*M, lateMed: 10*M, recent: [], level: 'pre' });
    fl = forecastLine('kishmish'); ok('early share ≥ 25 %: one quiet line', /לעיתים קרובות מוקדם מהטווח/.test(fl));
    fcCheck = () => ({ n: 8, cover: .5, early: .5, late: 0, earlyMed: 20*M, lateMed: null, recent: [], level: 'pre' });
    fl = forecastLine('kishmish'); ok('under 10 checks: no fold, no early line', !/בדיקה לאחור/.test(fl) && !/לעיתים קרובות/.test(fl) && /טווח אופייני/.test(fl));
    fcCheck = real;
    // summary: the checks folded (Kishmish in the nap block, Kochik its own card)
    view = 'sum'; sumMode = 'day'; render(); await wait(1);
    const ns = document.querySelector('.napsum');
    ok('summary: "בדיקת תחזיות" fold', ns && /בדיקת תחזיות/.test(ns.textContent) && /פיפי: \d+ פיפים/.test(ns.textContent));
    pet = 'kochik'; render(); await wait(1);
    ok('Kochik summary: pee check card', !!document.querySelector('.fcsum'));
    pet = 'kishmish'; view = 'now'; render(); await wait(1);
    ok('nothing written', JSON.stringify(state.log) === before);
    // STATS2 off: the old source line exactly
    STATS2 = false;
    fl = forecastLine('kishmish');
    ok('STATS2 off: old source line', /לפי \d+ מרווחים מ־\d+ הימים האחרונים/.test(fl) && !/טווח אופייני/.test(fl) && !/בדיקה לאחור/.test(fl));
    STATS2 = true;
    done();
  } catch(e){ crashed(e); }
})();
