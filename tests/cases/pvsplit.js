// @calm
// @window 520,1100
// @phone true
// CAMERA per-dog sub-visits (09.12 fixture, times shifted). Synthetic.
(async function(){ const A0 = PV_ASK_DOG; try { await pvSplitSuite('520'); PV_ASK_DOG = A0; done(); } catch(e){ PV_ASK_DOG = A0; crashed(e); } })();
