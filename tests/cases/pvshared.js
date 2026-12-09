// @calm
// @window 520,1100
// @phone true
// Unidentified gravel visits (owner 09.12), phone: see pvSharedSuite in lib.js. Synthetic only.
(async function(){
  const A0 = PV_ASK_DOG;
  try { await pvSharedSuite('520'); PV_ASK_DOG = A0; done(); } catch(e){ PV_ASK_DOG = A0; crashed(e); }
})();
