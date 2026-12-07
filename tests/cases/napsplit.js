// @window 390,844
// @phone true
// SLEEP 07.12: camera/sleep_naps rows of one episode split where there was no observation (ids rn_<ms>_s<k>, a shared
// episode_id, status cam2_experimental). Every row is accepted; only the row intervals count — blind minutes between them
// are not sleep (owner); the date split at midnight is the app's own.
(async function(){
  try {
    reset('shai', 'kishmish'); FAKE_PHONE = true;
    const MIN = 60000, now = Date.now(), d0 = sod(now).getTime(), p = 'kishmish';
    const row = (a, b, id, ep) => ({ id, episode_id: ep, onset_est: a, onset_lo: a, onset_hi: a, onset_open: false, end_est: b, end_lo: b, end_hi: b, end_open: false, minutes_min: (b - a) / MIN, minutes_max: (b - a) / MIN, status: 'cam2_experimental', owner_entries: [], ongoing_at_run: false });
    const A = d0 - 60*MIN, B = d0 + 30*MIN, C = d0 + 35*MIN, D = d0 + 50*MIN, E = d0 + 52*MIN, F = d0 + 70*MIN;   // 23:00–00:30 · 00:35–00:50 · 00:52–01:10
    const ep = 'rn_' + A;
    const doc = { schema: 'sleep-naps-estimated/1', published_at: now - 2*MIN, window_from_ms: now - 14*86400000, s0_to_ms: now - 2*MIN, used_by_alarm: false, never_training_label: true,
      naps: [row(A, B, ep, ep), row(C, D, ep + '_s1', ep), row(E, F, ep + '_s2', ep)] };
    const v = napsValid(doc, now);
    ok('split rows (rn_<ms>_s<k>) are accepted ' + JSON.stringify(v && v.naps.map(x => x.id)), !!v && v.naps.length === 3);
    ok('…a malformed suffix is still dropped', napsValid({ ...doc, naps: [{ ...row(C, D, ep + '_x1', ep) }] }, now).naps.length === 0);
    if(F < now){
      CAM_NAPS = v; seed([]); render(); await wait(2);
      const t = todaySleep(p, now);
      ok('today counts only the rows after midnight, not the blind gaps: 30 + 15 + 18 = 63 min [' + Math.round(t.ms / MIN) + ']', Math.abs(t.ms - 63*MIN) < 2000 && t.est === true);
      const P = sleepSumParts(p, d0, now, now), m = P.ax.segs.filter(g => g.k === 'scam').reduce((n, g) => n + g.b - g.a, 0);
      ok('…the day timeline shows the same camera sleep [' + Math.round(m / MIN) + ']', Math.abs(m - 63*MIN) < 2000);
      ok('…nothing written', state.log.filter(e => e.k === 'sleep').length === 0);
    }
    CAM_NAPS = null; done();
  } catch(e){ crashed(e); }
})();
