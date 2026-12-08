// STATS2 (owner 08.12): sleepObs reconciles manual > owner-confirmed camera > unconfirmed camera sleep minute by minute (each
// minute once), QC drops bad camera naps, gaps are unknown (not counted), running / cut episodes are censored; napStats /
// napMedian / planNaps / the summary block read it; nothing is written; with STATS2 off nothing changes. Synthetic data only.
(async function(){
  try {
    const M = 60000, H = 3600000, d0 = midnight(), day = k => d0 - k*24*H;
    const nap = (id, a, b, x) => napItem(Object.assign({ id: 'rn_' + id, onset_est: a, end_est: b, onset_lo: a - 2*M, end_hi: b + 2*M }, x || {}), Date.now());
    reset('shai', 'kishmish'); STATS2 = true;
    const L = [
      { p: 'kishmish', k: 'sleep', t: day(1) + 10*H, end: day(1) + 11*H, by: 'shai' },                                   // manual 10:00–11:00
      { id: 'cam:sug:s1', p: 'kishmish', k: 'sleep', t: day(2) + 9*H, end: day(2) + 9*H + 40*M, cam: { ok: 'yes' }, by: 'shai' },   // approved camera
      { id: 'auto_sleep_1', p: 'kishmish', k: 'sleep', t: day(3) + 9*H, end: day(3) + 9*H + 50*M, src: 'sleep_model_auto', by: 'sleep_auto' },
      { p: 'kishmish', k: 'sleep', t: Date.now() - 30*M, by: 'shai' },                                                     // running
    ];
    seed(L);
    CAM_NAPS = { naps: [
      nap(String(day(1) + 10*H + 30*M), day(1) + 10*H + 30*M, day(1) + 11*H + 30*M),                       // overlaps the manual sleep by 30 min
      nap(String(day(1) + 13*H), day(1) + 13*H, day(1) + 14*H, { status: 'owner_confirmed' }),              // owner-confirmed 13:00–14:00
      nap(String(day(1) + 13*H + 30*M), day(1) + 13*H + 30*M, day(1) + 14*H + 10*M),                       // unconfirmed 13:30–14:10
      nap(String(day(1) + 15*H), day(1) + 15*H, day(1) + 15*H + 30*M),                                     // two pieces with an
      nap(String(day(1) + 15*H + 40*M), day(1) + 15*H + 40*M, day(1) + 16*H + 10*M),                       // unknown 10-min gap
      nap(String(day(4) + 9*H), day(4) + 9*H, day(4) + 10*H, { onset_lo: day(4) + 8*H + 30*M }),          // onset uncertain 30 min
      nap(String(day(4) + 12*H), day(4) + 12*H, day(4) + 13*H, { ongoing_at_run: true }),                  // provisional
      nap(String(day(4) + 15*H), day(4) + 15*H, day(4) + 15*H + 10*M),                                     // too short
      nap(String(day(4) + 17*H), day(4) + 17*H, null, { end_open: true }),                                   // open
      nap(String(day(5) + 10*H), day(5) + 10*H, day(5) + 11*H),                                             // in an invalid period (below)
    ].filter(Boolean) };
    const before = JSON.stringify(state.log);
    SLEEP_OBS_INVALID.push([day(5) + 9*H, day(5) + 12*H, 'test: camera mis-aimed']);
    const now = Date.now(), E = sleepObs('kishmish', now - 7*24*H, now, now), at = t => E.find(e => e.a <= t && t < e.b);
    // overlap: one episode 10:00–11:30, 90 minutes, not 120
    const o = at(day(1) + 10*H + 45*M);
    ok('overlap counted once [' + (o && [o.ms/M, o.mins.manual/M, o.mins.camun/M].join(',')) + ']', o && o.a === day(1) + 10*H && o.b === day(1) + 11*H + 30*M && o.ms === 90*M && o.mins.manual === 60*M && o.mins.camun === 30*M);
    ok('source = most of its minutes, both sources listed', o && o.src === 'manual' && o.srcs.has('manual') && o.srcs.has('camun'));
    const c = at(day(1) + 13*H + 45*M);
    ok('owner-confirmed camera wins over unconfirmed [' + (c && [c.src, c.mins.camok/M, c.mins.camun/M].join(',')) + ']', c && c.src === 'camok' && c.mins.camok === 60*M && c.mins.camun === 10*M && c.ms === 70*M);
    // unknown gap: two episodes, 30 + 30 minutes, the gap is not sleep
    const g1 = at(day(1) + 15*H + 10*M), g2 = at(day(1) + 15*H + 50*M);
    ok('an unknown gap splits and is not counted', g1 && g2 && g1 !== g2 && g1.ms === 30*M && g2.ms === 30*M && !at(day(1) + 15*H + 35*M));
    // QC
    ok('QC: uncertain onset dropped', !at(day(4) + 9*H + 30*M));
    ok('QC: provisional dropped', !at(day(4) + 12*H + 30*M));
    ok('QC: shorter than WAKE.minNap dropped', !at(day(4) + 15*H + 5*M));
    ok('QC: open dropped', !at(day(4) + 17*H + 5*M));
    ok('invalid camera period dropped', !at(day(5) + 10*H + 30*M));
    SLEEP_OBS_INVALID.length = 0;
    ok('…and counted once the period is not marked invalid', !!sleepObs('kishmish', now - 7*24*H, now, now).find(e => e.a === day(5) + 10*H));
    // labels
    const ap = at(day(2) + 9*H + 10*M), au = at(day(3) + 9*H + 10*M);
    ok('approved camera entry = camok', ap && ap.src === 'camok');
    ok('automatic (model) entry = camun', au && au.src === 'camun' && au.q.conf < 1);
    // censored running sleep: shown, left out of durations
    const r = at(now - 10*M);
    ok('running sleep censored', r && r.q.cens === true);
    const S = napStats('kishmish', now, 14);
    ok('napStats: no censored or night episode [' + S.n + ']', S.eps.every(e => !e.q.cens && !e.night) && S.by.manual + S.by.camok + S.by.camun === S.n);
    // a night sleep is not a day nap
    seed(L.concat([{ p: 'kishmish', k: 'sleep', t: day(6) + 22*H + 30*M, end: day(6) + 24*H + 30*M, by: 'shai' }]));
    ok('a sleep touching the night is not a nap', !napStats('kishmish', Date.now(), 14).eps.some(e => e.a === day(6) + 22*H + 30*M));
    seed(L);
    // nothing written
    napMedian('kishmish'); planNaps(Date.now()); view = 'sum'; sumMode = 'day'; render(); await wait(1);
    ok('nothing written to the log', JSON.stringify(state.log) === before);
    // wording: under 5 / 5–19 / 20+
    CAM_NAPS = null;
    const mk = n => { const X = []; for(let i = 0; i < n; i++){ const t = day(1 + (i >> 1)) + (i & 1 ? 14 : 10)*H; X.push({ p: 'kishmish', k: 'sleep', t, end: t + 60*M, by: 'shai' }); } return X; };
    const words3 = async n => { seed(mk(n)); view = 'sum'; sumMode = 'day'; render(); await wait(1); const el = document.querySelector('.napsum'); return el ? el.textContent.replace(/\s+/g, ' ') : ''; };
    let tx = await words3(3); ok('3 naps: not enough [' + tx.slice(0, 80) + ']', /עוד אין מספיק נתונים \(3 מתוך 5\)/.test(tx) && napMedian('kishmish') === 0);
    tx = await words3(8); ok('8 naps: preliminary [' + tx.slice(0, 80) + ']', /הערכה מקדימה/.test(tx) && /נרשמה ידנית 8/.test(tx) && napMedian('kishmish') === 60*M);
    tx = await words3(22); ok('22 naps: established', /דפוס מבוסס/.test(tx) && !!document.querySelector('.napsum details.stf'));
    const pn = planNaps(Date.now()); ok('planNaps (STATS2) reads the reconciled naps', pn.src === 'learned' && pn.n === 22 && pn.mid === 60*M);
    // STATS2 off: the old readings exactly
    STATS2 = false;
    const spans = V.kishmish.spans, now2 = Date.now();
    const old = spans.filter(x => !x.cam && x.end != null && x.end <= now2 && x.t >= now2 - WAKE.days*86400000 && x.end - x.t >= WAKE.minNap && !touchesNight(x.t, x.end)).map(x => x.end - x.t).sort((a, b) => a - b);
    ok('STATS2 off: napMedian unchanged', napMedian('kishmish') === (old.length >= 3 ? quantile(old, WAKE.napQ) : 0));
    const od = learnEpisodes('kishmish', now2 - PLAN.days*86400000, now2, {now: now2}).filter(e => e.src === 'marked' && e.end != null && e.end - e.t >= WAKE.minNap).map(e => e.end - e.t).sort((a, b) => a - b), po = planNaps(now2);
    ok('STATS2 off: planNaps unchanged', od.length >= PLAN.nap.min ? po.mid === median(od) && po.n === od.length && !po.level : po.src === 'estimate');
    render(); await wait(1);
    ok('STATS2 off: no nap block in the summary', !document.querySelector('.napsum') && !document.querySelector('.fcsum'));
    STATS2 = true;
    done();
  } catch(e){ crashed(e); }
})();
