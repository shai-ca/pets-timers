// STATS2 (owner 08.12, analytics audit): a period's numbers are described with n; "בדרך כלל" never from one observation and never
// from the summary's selected period; a pee with no place is not a miss; the pee window is her q25–q75.
(async function(){
  try {
    const M = 60000, H = 3600000, d0 = midnight(), now = Date.now(), L = [];
    reset('shai', 'kishmish'); STATS2 = true;
    // today: ONE measured outing (pee 40 s after going out)
    L.push({ p: 'kishmish', k: 'gravel', t: now - 30*M, end: now - 29*M, by: 'shai' }, { p: 'kishmish', k: 'pee', t: now - 30*M + 40000, w: 'gravel', by: 'shai' });
    seed(L); view = 'sum'; sumMode = 'day'; render(); await wait(2);
    let ws = document.querySelector('.waitsum');
    ok('one outing: described as one, never "usually" [' + (ws && ws.textContent.replace(/\s+/g, ' ').slice(0, 160)) + ']', ws && /נמדדה יציאה אחת/.test(ws.textContent) && !/בדרך כלל פיפי/.test(ws.textContent) && /1 מתוך 5/.test(ws.textContent));
    // add 6 measured outings over the two previous days (3 min each): the baseline exists and is not the period's
    for(const [day, h] of [[1, 9], [1, 12], [1, 15], [2, 9], [2, 12], [2, 15]]){ const t = d0 - day*24*H + h*H; L.push({ p: 'kishmish', k: 'gravel', t, end: t + 4*M, by: 'shai' }, { p: 'kishmish', k: 'pee', t: t + 3*M, w: 'gravel', by: 'shai' }); }
    seed(L); view = 'sum'; sumMode = 'day'; render(); await wait(2);
    ws = document.querySelector('.waitsum');
    ok('baseline from her last days, period described apart [' + (ws && ws.textContent.replace(/\s+/g, ' ').slice(0, 200)) + ']', ws && /בדרך כלל פיפי תוך 3 דקות/.test(ws.textContent) && /נמדדה יציאה אחת/.test(ws.textContent) && !!ws.querySelector('details.stf'));
    const B = waitBase('kishmish'); ok('waitBase: 3 days, n=7 (pee only)', B && B.days === 3 && B.n === 7);
    // the gravel card says n
    view = 'now'; render(); await wait(1);
    // a pee with no place is unknown, not a miss
    L.push({ p: 'kishmish', k: 'pee', t: now - 10*M, by: 'shai' }); seed(L);
    const so = successOf('kishmish', d0, d0 + 24*H); ok('success: unmarked pee not counted as a miss', so.all === 1 && so.good === 1 && so.un === 1 && so.pct === 100);
    STATS2 = false; const so0 = successOf('kishmish', d0, d0 + 24*H); ok('old rule unchanged when off', so0.all === 2 && so0.pct === 50); STATS2 = true;
    // the pee window: q25–q75 of her 3-day gaps
    const G = []; let t = d0 - 2*24*H + 7*H; for(const g of [60, 80, 100, 120, 140, 90, 110, 70, 130, 100]){ t += g*M; G.push({ p: 'kishmish', k: 'pee', t, w: 'gravel', by: 'shai' }); }
    reset('shai', 'kishmish'); STATS2 = true; seed(G); render(); await wait(1);
    const u = usualPeeGap('kishmish', Date.now()), w = peeGapWin('kishmish', Date.now());
    ok('pee window = last pee + q25 … q75 [' + (u && [u.n, u.q25/M, u.q75/M].join(',')) + ']', u && w && w.q && w.from === V.kishmish.pee + u.q25 && w.to === V.kishmish.pee + Math.max(u.q75, u.q25 + 10*M));
    STATS2 = false; const w0 = peeGapWin('kishmish', Date.now()); ok('old window when off (85–115 %)', w0 && !w0.q && Math.abs(w0.from - (V.kishmish.pee + .85 * w0.med)) < 2);
    // napMedian: under 5 naps nothing is called usual
    STATS2 = true; ok('napMedian: no "usual" nap from few naps', napMedian('kishmish') === 0);
    done();
  } catch(e){ crashed(e); }
})();
