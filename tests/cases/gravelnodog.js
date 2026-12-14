// @calm
// @window 390,844
// @phone true
// Owner 14.12: "the gravel timer stopped closing after a while with no dog — it runs forever" (CAM2's crate / pen evidence is
// suspended). Any open outing ends once CAM3 (not stale / down) has seen no dog for GRAVEL_NODOG since her last evidence there.
(async function(){
  try {
    const now = Date.now(), p = 'kishmish', M = 60000;
    const run = (o = {}) => {
      CAM_PRES = []; CAMJ.ready = false; CAMJ.evAt = 0;   // seed renders: the previous scene's camera state must not close this one early
      reset('shai', p); CAMJ_TEST_OK = true; DUP_MS = 0; GRAVEL_NODOG_FROM = o.from ?? -Infinity;
      seed([{ id: 'g1', p, k: 'gravel', t: now - 20*M, by: 'shai' }, ...(o.log || [])]);
      CAM_PRES = o.pres || []; CAMJ.cam3 = o.cam3 ?? 'ok'; CAMJ.evAt = o.evAt ?? now - 30000; CAMJ.ready = true; CAMJ.fb = {}; CAMJ.fbLocal = {};
      setState(state); gravelCloseAuto(); return state.log.find(e => e.id === 'g1');
    };
    let e = run(); ok('no dog for 20 min → closed at her start [' + (e && e.xs) + ']', e && e.end === e.t + 1000 && e.xs === 'nodog' && e.xu[0] === now - 20*M);
    ok('no pee / poop / "לא עשתה" written', !state.log.some(x => ['pee', 'poop', 'none'].includes(x.k)));
    e = run({ from: Infinity }); ok('before the release: unchanged', e.end == null);
    e = run({ evAt: now - 17*M }); ok('events not published past the window: still running', e.end == null);
    e = run({ pres: [{ id: 'v1', from: now - 4*M, to: now - 3*M, open: false }] }); ok('a sighting 3 min ago: still running', e.end == null);
    e = run({ pres: [{ id: 'v1', from: now - 2*M, to: now - 10000, open: true }] }); ok('a dog on the gravel now: still running', e.end == null);
    e = run({ cam3: 'down' }); ok('CAM3 down: never closed by absence', e.end == null);
    e = run({ cam3: 'stale' }); ok('CAM3 stale: never closed by absence', e.end == null);
    e = run({ log: [{ id: 'p1', p, k: 'pee', t: now - 12*M, w: 'gravel', by: 'shai' }] }); ok('her pee 12 min ago → end at the pee', e && e.end === now - 12*M && e.xs === 'nodog');
    e = run({ pres: [{ id: 'v1', from: now - 15*M, to: now - 11*M, open: false }] }); ok('last sighting 11 min ago → end there', e && e.end === now - 11*M);
    render(); await wait(3);
    ok('said as closed, no running clock [' + (gravelLapseText(p) || '') + ']', /לא נראה כלב בחצץ מאז/.test(gravelLapseText(p)) && !V[p].gravel.start);
    done();
  } catch(e){ crashed(e); }
})();
