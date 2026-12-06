// @calm
// @window 390,844
// @phone true
// Today's sleep count (owner 06.12 evening): her journal's sleep (logged / assumed / sleep_auto) UNION SLEEP's camera naps
// (camera/sleep_naps, incl. the retro backfill) — every minute once, estimates marked, nothing written.
(async function(){
  try {
    const now = Date.now(), M = 60000, p = 'kishmish', s0 = sod(now).getTime();
    if(now - s0 < 50*M){ ok('too close to midnight for this case — skipped', true); done(); return; }
    const B = Math.max(s0, now - 3*3600000), at = m => B + m*M;
    const nap = (a, b, st) => ({ id: 'rn_' + a, onset_est: a, onset_lo: a, onset_hi: a, onset_open: false, end_est: b, end_lo: b, end_hi: b, status: st });
    const NAPS = (L) => napsValid({ schema: 'sleep-naps-estimated/1', published_at: now - M, window_from_ms: now - 86400000, s0_to_ms: now - M, used_by_alarm: false, never_training_label: true, naps: L });
    // a sleep_auto entry 0–20, a camera nap 10–30 (overlaps it), a CAM2 experimental nap 35–45 (new status value accepted)
    const LOG = [{ id: 'auto_sleep_' + at(0), p, k: 'sleep', t: at(0), end: at(20), by: 'sleep_auto', src: 'sleep_model_auto' }];
    reset('shai', p); seed(LOG); CAM_NAPS = NAPS([nap(at(10), at(30), 'reconstructed_only'), nap(at(35), at(45), 'cam2_experimental')]); setState(state); render(); await wait(3);
    const L0 = JSON.stringify(state.log), T = todaySleep(p, now);
    ok('union: 0–30 + 35–45 = 40 min, the overlap counted once [' + Math.round(T.ms / M) + ']', Math.abs(T.ms - 40*M) < 1000);
    ok('marked as including an estimate', T.est === true);
    ok('cam2_experimental status accepted', CAM_NAPS.naps.length === 2);
    ok('todayTotal reads the same', todayTotal(p, 'sleep') === T.ms);
    const row = document.querySelector('#shell [data-row="sleep"]') || [...document.querySelectorAll('#shell .h-row')].find(r => /שינה/.test(r.textContent));
    ok('the calm sleep row says today\'s count, marked [' + (row ? row.textContent.replace(/\s+/g, ' ').slice(0, 160) : '-') + ']', !!row && /שינה היום/.test(row.textContent) && /כולל הערכה/.test(row.textContent));
    ok('nothing written', JSON.stringify(state.log) === L0);
    // her own logged sleep over a nap: the nap is hers (own), counted once, no estimate mark when only her sleep is left
    reset('shai', p); seed([{ p, k: 'sleep', t: at(10), end: at(30), by: 'shai' }]); CAM_NAPS = NAPS([nap(at(12), at(28), 'cam2_experimental')]); setState(state); render(); await wait(3);
    const T2 = todaySleep(p, now);
    ok('own sleep over a nap: 20 min, not an estimate [' + Math.round(T2.ms / M) + ']', Math.abs(T2.ms - 20*M) < 1000 && !T2.est);
    // no naps: as before
    reset('shai', p); seed([{ p, k: 'sleep', t: at(10), end: at(30), by: 'shai' }]); CAM_NAPS = null; setState(state);
    ok('no camera naps: the journal only', Math.abs(todaySleep(p, now).ms - 20*M) < 1000);
    CAM_NAPS = null; done();
  } catch(e){ crashed(e); }
})();
