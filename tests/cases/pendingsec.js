// @calm
// @window 520,900
// @phone true
// Owner 02.12: every camera question sits in ONE folded section "ממתין לאימות · N" at the bottom of the dog's home screen (calm home
// and full design, both dogs), after the regular controls, collapsed, never opening or moving anything when a new one arrives; the
// answers are the same code paths. The scenario is pendSuite in lib.js. Phone width.
(async function(){
  try { FAKE_PHONE = null; await pendSuite(); ok('a phone width', innerWidth < 760); done(); } catch(e){ crashed(e); }
})();
