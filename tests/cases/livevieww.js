// @window 1280,900
// Live view at desktop width: the same scenario as liveview.js (liveViewSuite in lib.js).
(async function(){
  try { FAKE_PHONE = false; await liveViewSuite(); ok('a wide screen', innerWidth >= 1200); done(); } catch(e){ crashed(e); }
})();
