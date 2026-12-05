// "יוצאים לחצץ?" says how the LAST gravel outing ended (owner, 26.11), from the results that belong to that outing:
// pee within the outing (time from its clock), pee + poop, "לא עשתה", an outing with no result (no line, never
// "לא עשתה"), a running outing (its own clock, no "last attempt" line). Statistics unchanged.
(async function(){
  try {
    const row = () => { const c = [...document.querySelectorAll('#sec-potty .card.slim.gravel, .card.slim.gravel')][0]; return c ? c.textContent : ''; };
    const B = Date.now() - 10*HOUR, at = (h, m) => B - (11*60 - (h*60 + m))*MIN;   // "10:45" = 10 h 15 min ago (no retry still running): every seeded time is in the past at any hour (at 01:00 the fixed clock times were still ahead)
    const K0 = { p:'kishmish' };
    const usual = () => JSON.stringify([usualWait('kishmish', ['pee'], 0, Date.now() + 1), gravelRates('kishmish'), peeForecast('kishmish')]);

    reset(); seed([{ ...K0, k:'pee', t: at(9, 0) }, { ...K0, k:'gravel', t: at(10, 40), end: at(10, 45) }, { ...K0, k:'pee', t: at(10, 41), w:'gravel' }]); FAKE_HOUR = 12; render(); await wait(2);
    ok('pee within the outing: "ניסיון אחרון: פיפי תוך דקה · 10:40"', row().includes('ניסיון אחרון: פיפי תוך דקה') && row().includes(clock(at(10, 40))) && !row().includes('לא עשתה לאחרונה'));

    reset(); seed([{ ...K0, k:'gravel', t: at(9, 55), end: at(10, 5) }, { ...K0, k:'pee', t: at(9, 58), w:'gravel' }, { ...K0, k:'poop', t: at(10, 2), w:'gravel' }]); render(); await wait(2);
    ok('pee and poop: "ניסיון אחרון: פיפי וקקי"', row().includes('ניסיון אחרון: פיפי וקקי') && row().includes(clock(at(9, 55))));

    reset(); seed([{ ...K0, k:'pee', t: at(8, 0) }, { ...K0, k:'gravel', t: at(10, 15), end: at(10, 17) }, { ...K0, k:'none', t: at(10, 17) }]); render(); await wait(2);
    ok('"לא עשתה" that ended the outing: "ניסיון אחרון: לא עשתה"', row().includes('ניסיון אחרון: לא עשתה') && row().includes(clock(at(10, 15))));

    // the latest outing has nothing recorded; an older one had "לא עשתה", and a pee was logged later outside any outing
    reset(); seed([{ ...K0, k:'gravel', t: at(8, 0), end: at(8, 3) }, { ...K0, k:'none', t: at(8, 3) }, { ...K0, k:'gravel', t: at(10, 0), end: at(10, 10) }, { ...K0, k:'pee', t: at(10, 30), w:'pad' }]); render(); await wait(2);
    // owner 05.12 (supersedes "no line"): the newest outing is the latest attempt even with nothing recorded — said as such
    ok('an outing with no result: "ניסיון אחרון: בחצץ 10:00 · לא נרשם מה יצא" — never "לא עשתה", not the older outing, not the later pee', row().includes('ניסיון אחרון: בחצץ ' + clock(at(10, 0))) && row().includes('לא נרשם מה יצא') && !row().includes('ניסיון אחרון: לא עשתה') && !row().includes('לא עשתה לאחרונה') && lastOuting('kishmish').out === null);

    reset(); const t0 = Date.now() - 4*MIN; seed([{ ...K0, k:'gravel', t: at(9, 0), end: at(9, 5) }, { ...K0, k:'pee', t: at(9, 2), w:'gravel' }, { ...K0, k:'gravel', t: t0 }]); render(); await wait(2);
    ok('a running outing: its own clock, no "last attempt" line', row().includes('בחצץ כבר') && !!$q('.card.slim.gravel.on [data-since="' + t0 + '"]') && !row().includes('ניסיון אחרון'));

    reset(); seed([{ ...K0, k:'gravel', t: at(10, 40), end: at(10, 45) }, { ...K0, k:'pee', t: at(10, 41), w:'gravel', g: 3 }]); render(); await wait(2);
    ok('time to pee only from the outing\'s clock (not the typed minutes)', row().includes('פיפי תוך דקה'));
    { const s = usual(); render(); ok('statistics and forecasts unchanged by the line', usual() === s); }
    // owner 02.12 / 03.12: a confirmed gravel pee with no outing timer, newer than the last outing, IS the last gravel activity
    reset(); seed([{ ...K0, k:'gravel', t: at(6, 0), end: at(6, 5) }, { ...K0, k:'pee', t: at(6, 2), w:'gravel' }, { ...K0, k:'pee', t: at(10, 50), w:'gravel' }]); render(); await wait(2);
    ok('a gravel pee with no outing: "ניסיון אחרון: פיפי · 10:50", no invented duration, not the 06:00 outing', row().includes('ניסיון אחרון: פיפי · ' + clock(at(10, 50))) && !row().includes('תוך') && !row().includes(clock(at(6, 0))));
    // owner 03.12 (context): a newer confirmed gravel pee supersedes an older UNSUCCESSFUL outing; it is gravel presence at its
    // own minute in the day's places (no invented outing, nothing written); Kochik keeps her own gravel row
    reset(); seed([{ ...K0, k:'gravel', t: at(9, 0), end: at(9, 4) }, { ...K0, k:'none', t: at(9, 4) }, { ...K0, k:'pee', t: at(10, 50), w:'gravel' }]); render(); await wait(2);
    { const n = state.log.length, ax = dayAxes('kishmish', at(10, 0), at(11, 0));
      ok('a newer gravel pee after a "לא עשתה" outing: the pee is the last activity', lastOuting('kishmish').out === 'פיפי' && row().includes('ניסיון אחרון: פיפי · ' + clock(at(10, 50))) && !lastOutingText('kishmish').includes('לא עשתה'));
      ok('…gravel presence for its own minute in "איפה הייתה" (no outing invented)', Math.abs((ax.loc.tot.lgravel || 0) - MIN) <= 1000 && state.log.length === n); }
    reset(); seed([{ p:'kochik', k:'pee', t: at(10, 50), w:'gravel' }]); render(); await wait(2);
    ok('Kochik: no outing line borrowed or invented', lastOuting('kochik') === null);
    // a completed camera visit that names her reliably, newer than the journal: presence only, no result, nothing written
    reset(); seed([{ ...K0, k:'pee', t: at(9, 0), w:'gravel' }]); { const v = { id:'pv_cam3_x_kishmish', dog:'kishmish', ask:false, t_start: at(10, 20), t_end: at(10, 22) };
      const pv0 = CAMJ.pv; CAMJ.pv = [v]; const pr = window.pvRows; window.pvRows = p => p === 'kishmish' ? [v] : [];
      try { const o = lastOuting('kishmish'); ok('a reliable camera visit newer than her gravel pee: the latest activity, presence only (' + (o && o.text) + ')', !!o && o.cam && o.out === null && o.t === at(10, 20) && o.text.includes(clock(at(10, 20))) && state.log.length === 1); }
      finally { window.pvRows = pr; CAMJ.pv = pv0; } }
    done();
  } catch(e){ crashed(e); }
})();
