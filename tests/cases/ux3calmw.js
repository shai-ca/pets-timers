// @calm
// @window 1280,900
// @phone false
// UX3 (owner 08.12): the same checks at desktop width (the bar is a centred strip; nothing under it).
(async function(){
  try { await ux3Suite('desk'); done(); } catch(e){ crashed(e); }
})();
