// LOGIC 30 A: a pee 0–30 min before a meal → "אחרי אוכל: לבדוק אם צריכה קקי". Body: afterMealSuite in tests/lib.js.
(async function(){ try { await afterMealSuite('classic'); done(); } catch(e){ crashed(e); } })();
