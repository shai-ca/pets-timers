// @window 520,1100
// @phone true
// The self-update (owner 09.12): an open sheet / toast / focused field holds a reload back only while she is using it
// (UPD_IDLE of no interaction ends it); a text field she changed is never thrown away (a refresh button instead); a save in
// flight always waits. Synthetic only.
(async function(){
  try {
    reset('shai'); seed([{ p: 'kishmish', k: 'pee', t: Date.now() - 3600000, w: 'gravel', by: 'shai' }]); render(); await wait(2);
    const now = Date.now();
    updAct = now - 10*60000; ok('nothing open, idle → reload', updBlock(now) === '');
    openEntrySheet(0); await wait(2);
    updAct = now - 5000; ok('sheet open, she touched it 5 s ago → wait', updBlock(now) === 'busy');
    updAct = now - UPD_IDLE - 1000; ok('sheet left open, idle ' + (UPD_IDLE / 1000) + ' s → reload (never blocked forever)', updBlock(now) === '');
    const f = document.querySelector('#sheet input:not([type=hidden]):not([type=checkbox]):not([type=radio]), .sheet input:not([type=hidden])');
    ok('the sheet has a field', !!f);
    if(f){ f.value = f.value + '1'; f.dispatchEvent(new Event('input', { bubbles: true })); ok('a changed field → kept, never reloaded over', updBlock(now) === 'edited');
      updNote(true); ok('the refresh button is offered', !!document.getElementById('updNote')); updNote(false); ok('and removed', !document.getElementById('updNote')); }
    close(); await wait(1); updAct = now - UPD_IDLE - 1000;
    ok('sheet closed (its typed text gone with it) → reload [' + updBlock(now) + ']', updBlock(now) === '');
    writing = true; ok('a save in flight → wait', updBlock(now) === 'save'); writing = false;
    showToast('נרשם'); updAct = now - 1000; ok('toast just shown, active → wait [' + updBlock(now) + ']', updBlock(now) === 'busy');
    updAct = now - UPD_IDLE - 1; ok('toast, idle → reload', updBlock(now) === '');
    done();
  } catch(e){ crashed(e); }
})();
