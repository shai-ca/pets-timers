// @window 1280,900
// @phone false
// LOGIC 25: saved sleep answers (A) and door / gate state (B). Body: sleepDoorSuite in tests/lib.js.
(async function(){ try { await sleepDoorSuite('desktop'); done(); } catch(e){ crashed(e); } })();
