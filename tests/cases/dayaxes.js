// @clock 15:07
// Owner, 30.11: CAM 3 gravel in the day view and round history; where she was and what she did are two separate things;
// observed and inferred stay apart; nothing is counted twice; each day's totals add up exactly. Invented data.
(async function(){
  try {
    const P = 'kishmish', now = Date.now(), at = (h, m, s) => midnight() + h*HOUR + m*MIN + (s || 0)*1000, a = midnight();
    const E = (k, t, x) => ({p:P, k, t, ...(x || {})});
    const show = (L, pres, moves) => { CAM_PRES = pres || []; CAM_MOVES = moves || []; reset(); PEN_PAD_FROM = a - 24*HOUR; seed(L); setState(state); render(); };
    const V_ = (f, t, x) => ({from: f, to: t, open: false, view: 'unverified', ...(x || {})});
    const plain = h => { const d = document.createElement('div'); d.innerHTML = h; return d.textContent.replace(/\s+/g, ' ').trim(); };
    const sum = o => Object.values(o).reduce((x, y) => x + y, 0), keysOk = (o, names) => Object.keys(o).every(k => k in names);
    const check = (label) => {
      const ax = dayAxes(P, a, now), all = now - a;
      const ml = exactMins(ax.loc.tot, Object.keys(LOC), all), mb = exactMins(ax.beh.tot, Object.keys(BEH), all);
      const contiguous = s => s.length && s[0].a === a && s[s.length-1].b === now && s.every((x, i) => !i || s[i-1].b === x.a);
      ok(label + ': both axes cover the day with no gap or overlap and add up exactly (ms and whole minutes)', contiguous(ax.loc.segs) && contiguous(ax.beh.segs) && sum(ax.loc.tot) === all && sum(ax.beh.tot) === all && sum(ml.min) === Math.round(all / MIN) && sum(mb.min) === Math.round(all / MIN) && keysOk(ax.loc.tot, LOC) && keysOk(ax.beh.tot, BEH));
      return ax;
    };
    const day = [E('crate', at(6, 0, 20), {c:'mesh', end: at(8, 30, 40)}), E('sleep', at(6, 30, 10), {end: at(7, 45, 50)}),
      E('gravel', at(8, 31), {end: at(8, 39, 30)}), E('pee', at(8, 34), {w:'gravel'}),
      E('pen', at(9, 0), {end: at(11, 10, 30)}), E('gravel', at(11, 0), {end: at(11, 5)}),   // overlaps the pen entry
      E('carrier', at(13, 0), {end: at(13, 20)}), E('crate', at(14, 0), {c:'mesh', end: at(14, 40)})];
    show(day);
    let ax = check('entries only');
    ok('overlapping pen + gravel entries are counted once, the later one wins', ax.loc.tot.lpen === (at(11, 0) - at(9, 0)) + (at(11, 10, 30) - at(11, 5)) && ax.loc.tot.lgravel === (at(8, 39, 30) - at(8, 31)) + 5*MIN);
    ok('time with no entry is unknown, not "outside" and not a place', ax.loc.tot.unk > 5*HOUR);
    ok('marked sleep is sleep; being in the crate never makes her observed awake, and 45 minutes after the last sign it is unknown', ax.beh.tot.sleep === at(7, 45, 50) - at(6, 30, 10) && !ax.beh.segs.some(s => s.k === 'awake' && s.a < at(14, 40) && s.b > at(14, 0)) && ax.beh.segs.some(s => s.k === 'unk' && s.a <= at(12, 0) && s.b >= at(12, 30)));
    ok('nothing records quiet wakefulness, so none is shown; stillness never becomes it or sleep', !ax.beh.tot.quiet && 'quiet' in BEH);

    // CAM 3: matched by her own entry; unmatched; and with Kochik also on the gravel
    const mine = V_(at(8, 30), at(8, 41)), unid = V_(at(12, 0), at(12, 6)), both = V_(at(13, 30), at(13, 36));
    const dayK = [...day, E('pee', at(13, 33), {w:'gravel'}), {p:'kochik', k:'pee', t: at(13, 34), w:'balcony'}];
    show(dayK); const without = dayAxes(P, a, now);
    show(dayK, [mine, unid, both]);
    ax = check('with CAM 3');
    ok('only the visit her own entries show is counted as hers ' + ax.cam.map(x => x.mine), ax.cam.map(x => x.mine).join() === 'true,false,false');
    ok('her outing and CAM 3 over the same minutes are counted once: gravel grows only by what the camera adds around it', ax.loc.tot.lgravel === without.loc.tot.lgravel + (at(8, 31) - at(8, 30)) + (at(8, 41) - at(8, 39, 30)));
    ok('...and the part only CAM 3 places is named apart', ax.camPlaced === (at(8, 31) - at(8, 30)) + (at(8, 41) - at(8, 39, 30)));
    ok('gravel presence changes nothing about what she did: no play, no awake, no elimination', canon(ax.beh) === canon(without.beh));
    ok('an unidentified visit is in neither the places nor the totals', ax.loc.segs.filter(s => s.a < at(12, 6) && s.b > at(12, 0)).every(s => s.k === 'unk'));
    show(day, [unid]); ok('with no entry of hers, nothing is hers', !dayAxes(P, a, now).cam[0].mine);
    show(day, [mine, unid]);
    ok('never counted for Kochik', camGravel('kochik', a, now).length === 0);
    const r = plain(ribbonHTML(P));
    ok('the day card has the two questions apart, and says what was left out: ' + r.slice(0, 220), r.includes('איפה הייתה') && r.includes('מה עשתה') && r.includes('לפי CAM3') && r.includes('בלי לזהות איזה') && r.includes('לא נכלל בסכומים'));
    const box = document.createElement('div'); box.innerHTML = ribbonHTML(P);
    const mins = cls => [...box.querySelectorAll('.' + cls + ' b')].reduce((n, e) => { const [h, m] = e.textContent.split(':').map(Number); return n + h*60 + m; }, 0);
    ok('the minutes ON SCREEN add up to the stated total in both rows ' + [mins('rloc'), mins('rbeh'), Math.round((now - a) / MIN)], mins('rloc') === Math.round((now - a) / MIN) && mins('rbeh') === Math.round((now - a) / MIN));
    ok('a lane marks the unidentified visit', !!box.querySelector('.camlane span'));
    const hist = plain(groupedHTML(P, a, a + 24*HOUR));
    ok('the round history lists both visits, each with who: ' + (hist.match(/CAM3.{0,60}/g) || []).join(' / '), (hist.match(/CAM3 · בחצץ/g) || []).length === 2 && hist.includes('לפי הרישום שלך זו קישמיש') && hist.includes('לא זוהה איזה') && hist.includes('זווית המצלמה לא אומתה'));
    for(const rd of roundStarts(P).filter(x => x.t >= a)){
      const b = Math.min(rd.end || now, now); if(!(b > rd.t)) continue;
      const d = document.createElement('div'); d.innerHTML = roundBar(P, rd, a + 24*HOUR);
      const s = cls => (d.querySelector(cls).textContent.match(/\d+:\d\d/g) || []).reduce((n, t) => { const [h, m] = t.split(':').map(Number); return n + h*60 + m; }, 0);
      ok('round ' + clock(rd.t) + ': places and behaviour each add up to the round', s('.rb-loc') === Math.round((b - rd.t) / MIN) && s('.rb-beh') === Math.round((b - rd.t) / MIN));
    }
    ok('CAM 3 writes nothing', state.log.length === norm({log: day, v: 1}).log.length || state.log.length === day.length);

    // camera movement and estimates stay apart from what was marked
    show([E('crate', at(13, 0), {c:'mesh'})], [], [{from: at(14, 0), to: at(14, 12)}]);
    ax = check('with crate movement');
    ok('crate movement is its own "seen by camera, moving" part', ax.beh.tot.active === 12*MIN);
    ok('...and crate time with no evidence stays unknown', ax.beh.segs.some(s => s.k === 'unk' && s.a <= at(13, 50) && s.b >= at(13, 58)) && !ax.beh.tot.sleep);
    CAM_PRES = []; CAM_MOVES = [];
    done();
  } catch(e){ ok('ERROR ' + (e && e.stack || e), false); done(); }
})();
