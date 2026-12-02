// @calm
// @window 1280,900
// Owner 02.12: the same as pendingsec.js at a wide screen (the two-column grid, the side column).
(async function(){
  try { FAKE_PHONE = false; await pendSuite(); ok('a wide screen', innerWidth >= 1200); done(); } catch(e){ crashed(e); }
})();
