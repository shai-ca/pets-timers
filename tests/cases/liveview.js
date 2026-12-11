// @window 520,1000
// Live view (owner 11.12) on a phone width: CAM3 live from /api/live/status, CAM2 unavailable until listed, one stream per
// camera, 401 → fresh token once, busy / off / 403 said, backoff, stall + server-end reconnect, hidden → released, history clip,
// read only. Scenario: liveViewSuite in lib.js.
(async function(){
  try { FAKE_PHONE = null; await liveViewSuite(); ok('a phone width', innerWidth < 760); done(); } catch(e){ crashed(e); }
})();
