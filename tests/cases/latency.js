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
    // SLEEP 07.12: E1 state changes, one row each (state, block at, published_at, arrival, drawn)
    SXLAT.length = 0; ok('no E1 line before a change', !/data-sxlat/.test(latHTML()));
    sxLatNote({ published_at: now - 2000, crate_now: { sleep_cam2_experimental: { state: 'stirring', at: now - 6000 } } }, now);
    sxLatNote({ published_at: now - 1000, crate_now: { sleep_cam2_experimental: { state: 'awake', at: now - 3000 } } }, now);
    await new Promise(r => setTimeout(r, 50));
    ok('E1 rows recorded [' + JSON.stringify(SXLAT.map(e => [e.state, e.at - now, e.pub - now, e.drawn != null])) + ']', SXLAT.length === 2 && SXLAT[0].state === 'stirring' && SXLAT[0].at === now - 6000 && SXLAT[1].pub === now - 1000 && SXLAT.every(e => e.drawn >= e.rx));
    const hx = latHTML().replace(/<[^>]+>/g, ' ');
    ok('E1 line [' + hx + ']', /עדכון → פרסום/.test(hx) && /מקסימום 6\.\d ש׳/.test(hx) && /stirring/.test(hx) && /awake/.test(hx));
    for(let i = 0; i < 25; i++) sxLatNote({ published_at: now, crate_now: {} }, now);
    ok('E1 keeps the last 20 only', SXLAT.length === 20);
    LAT.length = 0; ok('E1 line alone without other samples', /data-sxlat/.test(latHTML()) && !/data-lat>/.test(latHTML()));
    ok('nothing written', JSON.stringify(state.log) === L0);
    LAT.length = 0; SXLAT.length = 0; done();
  } catch(e){ crashed(e); }
})();
