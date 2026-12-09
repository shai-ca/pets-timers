// @calm
// @window 1280,800
// @phone false
// Unidentified gravel visits (owner 09.12), desktop: see pvSharedSuite in lib.js. Synthetic only.
(async function(){
  const A0 = PV_ASK_DOG;
  try { await pvSharedSuite('1280'); PV_ASK_DOG = A0; done(); } catch(e){ PV_ASK_DOG = A0; crashed(e); }
})();
