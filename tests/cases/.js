// @window 1280,900 false homeconsw
// @phone 
// Home-screen consistency (owner 05.12, mandatory deploy gate): homeConsSuite in lib.js.
(async function(){ try { await homeConsSuite('1280,900 false homeconsw'.split(',')[0]); done(); } catch(e){ crashed(e); } })();
