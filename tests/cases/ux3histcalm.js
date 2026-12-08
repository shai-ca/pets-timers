// @calm
// @window 390,844
// @phone true
// UX3 history (owner 08.12): newest first by the event's own time (a camera event confirmed later sits at its real time), one
// behaviour from its row in one tap (last time, today, 7 days), dog / behaviour / range filters that stay while an entry is
// opened, both dogs together, clearing, and newest-first inside a round in the round view.
(async function(){
  try { await ux3HistSuite('phone'); done(); } catch(e){ crashed(e); }
})();
