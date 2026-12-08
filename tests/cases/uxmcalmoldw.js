// @calm
// @window 1280,900
// @phone false
// UX3 measurement (owner 08.12): the old design at 1280,900 — taps, screen changes, scroll px, first viewport, thumb zone, estimated time
// per workflow, on a times-only replica of her day. Reports through the title; asserts only that every target was found.
(async function(){
  try { const s = await uxmSuite(false); done(s); } catch(e){ crashed(e); }
})();
