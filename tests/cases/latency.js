// @window 390,844
// @phone true
// Per-phone latency (owner 06.12 evening): capture → published → received → drawn, memory only, in the camera settings sheet.
(async function(){
  try {
    reset('shai', 'kishmish'); const now = Date.now(), L0 = JSON.stringify(state.log);
    LAT.length = 0;
    for(let i = 0; i < 3; i++) latNote({ published_at: now - 3000, crate_now: { capture_ts: now - 4500 } }, now, true);
    await new Promise(r => setTimeout(r, 50));
    ok('three samples, each drawn [' + JSON.stringify(LAT.map(e => [e.rx - now, e.drawn == null ? null : e.drawn - now])) + ']', LAT.length === 3 && LAT.every(e => e.drawn != null && e.drawn >= e.rx));
    const h = latHTML();
    ok('sheet line [' + h.replace(/<[^>]+>/g, '') + ']', /צילום → פרסום 1\.5 ש׳/.test(h) && /פרסום → הגעה 3\.0 ש׳/.test(h) && /הגעה → תצוגה/.test(h));
    for(let i = 0; i < 30; i++) latNote({ published_at: now, crate_now: {} }, now, false);
    ok('keeps the last 20 only', LAT.length === 20);
    ok('missing capture: shown as –', /צילום → פרסום –/.test(latHTML()));
    camSetSheet(); ok('in the camera settings sheet', !!document.querySelector('#sheet [data-lat], .sheet [data-lat], [data-lat]')); close();
    ok('nothing written', JSON.stringify(state.log) === L0);
    LAT.length = 0; done();
  } catch(e){ crashed(e); }
})();
