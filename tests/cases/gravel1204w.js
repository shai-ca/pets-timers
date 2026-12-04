// @calm
// @window 1280,900
// INCIDENT 04.12 ~12:27 at a wide screen: the same scenario as gravel1204.js (gravel1204Suite in lib.js).
(async function(){
  try { FAKE_PHONE = false; await gravel1204Suite(); ok('a wide screen', innerWidth >= 1200); done(); } catch(e){ crashed(e); }
})();
