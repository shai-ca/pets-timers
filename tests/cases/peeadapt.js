// Owner 14.12: she is being trained to hold longer. The pee window follows her recent habit (recency-weighted
// quartiles, PEE_ADAPT), adapts gradually, is advisory past its end (no red, "הערכה בלבד"), counts only logged pees
// (a gravel outing, a camera outing or "לא עשתה" never moves it), and leaves the retry rule and Kochik unchanged.
(async function(){
  try {
    reset(); STATS2 = true;
    const now = Date.now(), K0 = {p:'kishmish'}, h = new Date(now).getHours();
    if(h < 10 || h >= 22){ ok('skipped (night: the gaps below are placed by the clock)', true); done(); return; }
    FAKE_TODAY = '2026-12-14';
    const at = (dayBack, hh, mm = 0) => { const d = new Date(now); d.setDate(d.getDate() - dayBack); d.setHours(hh, mm, 0, 0); return d.getTime(); };
    const pee = t => ({...K0, k:'pee', t, w:'gravel'});
    const old = [6, 5].flatMap(d => [6,8,10,12,14,16,18,20].map(x => pee(at(d, x))));   // 14 gaps of 2:00, five / six days ago
    const recent = [6,9,12,15,18,21].map(x => pee(at(1, x)));                           // 5 gaps of 3:00, yesterday
    const docd = L => { const ts = L.map(e => e.t).sort((x, y) => x - y), c = [];   // a crate stay between consecutive daytime pees: the time is documented
      for(let i = 1; i < ts.length; i++) if(ts[i] - ts[i-1] <= 5*HOUR && !touchesNight(ts[i-1], ts[i])) c.push({...K0, k:'crate', t: ts[i-1] + MIN, end: ts[i] - MIN});
      return L.concat(c); };
    const last = now - 240*MIN, base = docd(old.concat(recent)).concat([pee(last)]);
    const both = L => { PEE_ADAPT = false; seed(L); const a = usualPeeGap('kishmish', now); PEE_ADAPT = true; seed(L); const b = usualPeeGap('kishmish', now); return [a, b]; };
    const [u0, u1] = both(base);
    ok('before: equal weights, the older 2-hour habit wins (7 days, 19 gaps)', !!u0 && u0.n === 19 && u0.med <= 125*MIN);
    ok('adaptive: the recent 3-hour gaps weigh more', !!u1 && u1.w && u1.n === 19 && u1.med >= 170*MIN);
    const one = docd(old.concat([pee(at(1, 6)), pee(at(1, 9))])).concat([pee(last)]);
    const [, u3] = both(docd(old).concat(recent, [pee(last)]));
    ok('no coverage filter (owner 14.12, option 1): undocumented gaps count like documented ones', !!u3 && u3.n === 19 && u3.med >= 170*MIN);
    // the camera visits she confirmed count exactly like her own pees, at the event's time
    const camPee = e => ({...e, id: 'cam:sug:pv_cam3_' + e.t + '_kishmish:kishmish:pee', cam: {src:'camera_visit', in:'sug:pv_cam3_' + e.t + '_kishmish', ilo: e.t - 2*MIN, ihi: e.t + MIN, ok:'shai'}});
    const [, u4] = both(docd(old.concat(recent.map(camPee))).concat([pee(last)]));
    ok('confirmed camera pees = manual pees', !!u4 && u4.n === u1.n && u4.med === u1.med && u4.q25 === u1.q25 && u4.q75 === u1.q75);
    const [, u2] = both(one);
    ok('gradual: one longer gap alone does not move her usual gap', !!u2 && u2.med <= 130*MIN);
    const doc = [{...K0, k:'crate', t: last + MIN, end: now - 10*MIN}, {...K0, k:'play', y:'rope', t: now - 5*MIN}];   // documented since the last pee (else the time reads unknown, not past)
    seed(base.concat(doc));
    ok('covered since the last pee', coveredSince('kishmish', last));
    const f = peeForecast('kishmish');
    ok('the window is past', f.state === 'late');
    const card = () => ($q('#sec-potty') || document.body).textContent;
    ok('past her usual range: advisory words, not "late"', card().includes('עבר הטווח הרגיל') && card().includes('הערכה בלבד') && !card().includes('החלון עבר') && !$q('#sec-potty .fc.late'));
    ok('the source line says recent gaps weigh more', card().includes('האחרונים משפיעים יותר'));
    const dz = dzPeeX('kishmish');
    ok('dashboard: "after her usual range", not due', !!dz && dz.t.startsWith('אחרי הטווח הרגיל') && !dz.due);
    if(V2) ok('the bar is calm past the range', !!$q('#sec-potty .gauge.past.adv'));
    forecastWhy('kishmish');
    const why = sh.textContent;
    ok('"?" explains recency and what counts', why.includes('משפיעים יותר') && why.includes('אינם פיפי'));
    close();
    // gravel outing, camera outing and "לא עשתה" after the last pee: not pees, the window does not move
    seed(base.concat(doc, [{...K0, k:'gravel', t: now - 120*MIN, end: now - 110*MIN}, {...K0, k:'none', t: now - 110*MIN},
      {...K0, id:'gp:test1', k:'gravel', t: now - 60*MIN, end: now - 55*MIN, cam:{ok:'model', prob:1}}]));
    const g = peeForecast('kishmish');
    ok('visits and "לא עשתה" never move the window', V.kishmish.pee === last && g.from === f.from && g.to === f.to);
    // the retry rule keeps the old reading (needsPee passes the log)
    seed(base);
    const L = state.log.filter(e => e.p === 'kishmish'); PEE_ADAPT = false; const r0 = usualPeeGap('kishmish', now, L); PEE_ADAPT = true; const r1 = usualPeeGap('kishmish', now, L);
    ok('retry threshold unchanged', JSON.stringify(r0) === JSON.stringify(r1));
    // Kochik unchanged
    const kc = base.map(e => ({...e, p:'kochik', w:'out'}));
    PEE_ADAPT = false; seed(kc); const k0 = usualPeeGap('kochik', now); PEE_ADAPT = true; seed(kc); const k1 = usualPeeGap('kochik', now);
    ok('Kochik unchanged', JSON.stringify(k0) === JSON.stringify(k1));
    // the red alerts are untouched: 4 h is no alert
    ok('no red pee alert at 4 h', !JSON.stringify(alerts('kishmish')).includes('פיפי'));
    // the 6-hour alert and the advisory forecast never contradict each other
    const l6 = now - 400*MIN;
    seed(base.filter(e => e.t !== last).concat([pee(l6), {...K0, k:'crate', t: l6 + MIN, end: now - 10*MIN}, {...K0, k:'play', y:'rope', t: now - 5*MIN}]));
    ok('6 h 40 min, covered and awake: the red alert as before', alerts('kishmish').some(a => a.k === 'pee' && !a.calm));
    ok('…and the forecast defers to it (no "may be holding longer")', card().includes('לפי ההתראה למעלה') && !card().includes('מחזיקה יותר'));
    const dz6 = dzPeeX('kishmish');
    ok('…the dashboard line is due again', !!dz6 && dz6.due);
    // the same pee never twice: a manual entry inside a visit she confirmed asks first; separate events stay separate
    DUP_MS = 2*MIN; close();
    const vis = camPee(pee(now - 8*MIN));
    seed(base.concat([vis])); let n0 = state.log.length;
    tapPoint('kishmish', 'pee');
    { const v2 = state.log.find(e => e.id === vis.id); ok('DEBUG ' + JSON.stringify({n0, n: state.log.length, show: bg.classList.contains('show'), sh: sh.textContent.slice(0, 80), cam: v2 && v2.cam, cd: !!camDouble('kishmish', e => e.k === 'pee', Date.now()), DUP_MS}), false); }
    ok('a manual pee right after a confirmed visit asks "already logged"', state.log.length === n0 && bg.classList.contains('show') && sh.textContent.includes('כבר נרשם') && sh.textContent.includes('מביקור בחצץ שאישרת'));
    close();
    tapPoint('kishmish', 'pee', now - 9*MIN);
    ok('…also at a chosen time inside the visit', state.log.length === n0 && sh.textContent.includes('כבר נרשם'));
    close();
    tapPoint('kishmish', 'pee', now - 9*MIN, true);
    ok('"log again" writes it (never merged silently)', state.log.length === n0 + 1);
    seed(base.concat([camPee(pee(now - 30*MIN))])); n0 = state.log.length;
    tapPoint('kishmish', 'pee');
    ok('a later, separate pee logs at once', state.log.length === n0 + 1 && !(bg.classList.contains('show') && sh.textContent.includes('כבר נרשם')));
    close(); DUP_MS = 0;
    FAKE_TODAY = null;
    done();
  } catch(e){ crashed(e); }
})();

// @dayonly (the case skips itself at night)
