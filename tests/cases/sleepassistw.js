// @window 1280,900
// @phone false
// R-SLEEP-5r (M1 G1 / G2 / G4). Body: sleepAssistSuite in tests/lib.js.
(async function(){ try { await sleepAssistSuite('desktop'); done(); } catch(e){ crashed(e); } })();
