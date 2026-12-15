// @calm
// @window 390,844
// @phone true
// Owner 14.12: CAM2 is for dog photos only — its crate / door / pen / bowl / sleep / wake inputs are dropped at intake, the
// wake alarm reads OFF, SLEEP's auto-sleep writer stops, CAM3 and the photos stay, and manual logging works with no camera.
(async function(){
  try {
    const now = Date.now(), p = 'kishmish';
    reset('shai', p); Object.keys(CAM2).forEach(k => CAM2[k] = false);
    // intake: CAM2 kinds never exist, CAM3 does
    for(const k of ['crate_entry', 'crate_exit', 'crate_activity', 'crate_presence', 'door_now', 'pen_presence', 'eating_seen', 'drinking_seen', 'food_seen', 'water_seen', 'sleep_onset', 'sleep_wake', 'sleep_window'])
      ok('dropped: ' + k, camjFlag({ kind: k, status: 'active', source: 'live_model', ts: now }) === false && camjFlag({ kind: k, sug: true, ts: now }) === false);
    ok('CAM3 gravel kept', camjFlag({ kind: 'gravel_presence', status: 'active', ts: now }) === true);
    const v = cam2Cut({ ev: [], moves: [1], pen: [1], bowl: [1], cpres: [1], door: { v: 1 }, sleepw: [1], pres: [7], cam3: 'ok' });
    ok('events: CAM2 lists emptied, CAM3 kept', !v.moves.length && !v.pen.length && !v.bowl.length && !v.cpres.length && v.door === null && !v.sleepw.length && v.pres[0] === 7 && v.cam3 === 'ok');
    const s = cam2Status({ checked_at: now, published_at: now, crate_now: { status: 'positive', wake_e1: { ready: true } }, door_now: { value: 'open' } });
    ok('status: crate_now / door_now gone, times kept', !s.crate_now && !s.door_now && s.checked_at === now);
    // wake alarm: OFF, a quiet pill, never the red "not working" card
    const e = wakeE1(p); ok('wake alarm off [' + (e && e.txt) + ']', e && e.st === 'disabled' && e.txt === 'השעון המעורר כבוי · רישום ידני');
    ok('Kochik: no wake line', wakeE1('kochik') === null);
    const p0 = dzP0(p); ok('P0: off pill, no alarm card', /data-we1="disabled"/.test(p0) && !/dz-alarm/.test(p0));
    CAMS.status = s; ok('no "monitoring unavailable" note', sleepMonOff(p) === false);
    // places: cam1 / cam2 dropped before validation
    ok('loc cam2 dropped', locValid({ schema: 'dog-location/1', dog: 'kishmish', cam: 'cam2', loc: 'crate', observed_at: now - 1000, identity_basis: 'camera_access' }) === null);
    ok('no camera crate occupancy', camCrateNow(p) === null);
    // bowl questions: none from a bowl doc
    CAMJ.bw = []; ok('bowl questions hidden', !pendingHTML(p).includes('data-bwq'));
    // auto sleep never writes
    const n0 = state.log.length; SLEEP_AUTO_ON = () => true; sleepAutoRun(); SLEEP_AUTO_ON = () => false; ok('auto sleep writes nothing', state.log.length === n0);
    // manual logging, no camera at all
    reset('shai', p); Object.keys(CAM2).forEach(k => CAM2[k] = false); CAMS.status = null; render(); await wait(3);
    tapPoint(p, 'food'); tapPoint(p, 'water'); tapDur(p, 'crate'); tapDur(p, 'sleep');
    await wait(3);
    const has = k => state.log.some(x => x.p === p && x.k === k);
    ok('manual food / water / crate / sleep logged', has('food') && has('water') && has('crate') && has('sleep'));
    tapDur(p, 'sleep'); tapDur(p, 'crate'); await wait(3);
    ok('wake + crate exit logged', !V[p].sleep.start && !(V[p].crate || {}).start);
    render(); await wait(3);
    ok('no camera question on screen', !document.querySelector('[data-camans],[data-camf],[data-camss],[data-bwq]'));
    const wl = [...document.querySelectorAll('[data-we1]')].map(x => x.textContent.trim());
    ok('screen says off [' + wl.join('|') + ']', wl.some(t => t.includes('כבוי')) && !wl.some(t => t.includes('לא ידוע')));
    done();
  } catch(e){ crashed(e); }
})();
