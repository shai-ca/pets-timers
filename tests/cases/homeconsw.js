// @calm
// @window 1280,900
// @phone false
// Home-screen consistency, desktop (owner 05.12, mandatory deploy gate): homeConsSuite in lib.js.
(async function(){ try { await homeConsSuite('1280'); done(); } catch(e){ crashed(e); } })();
