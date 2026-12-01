// @calm
// @clock 02:20
// The calm home side of dogassoc.js (owner, 01.12): Kochik's 02:10 gravel poop and 02:11 pee never show on Kishmish's
// home or its detail, and her 02:06 pee does not show on his; the CAM 3 visit at 02:10:25 is his (his entries), not hers.
(async function(){ try {
  const at = (h, m, s) => { const d = new Date(); d.setHours(h, m, s || 0, 0); return d.getTime(); };
  if(Date.now() < at(2,12)) { ok('skipped (the clock is before the scenario)', true); done(); return; }
  const L = [{ id:'t-kg', p:'kishmish', k:'gravel', t: at(2,5,15), end: at(2,9,26) }, { id:'t-kp', p:'kishmish', k:'pee', t: at(2,6,4), w:'gravel' },
    { id:'t-op', p:'kochik', k:'poop', t: at(2,10,35), w:'gravel' }, { id:'t-oe', p:'kochik', k:'pee', t: at(2,11,23), w:'gravel' }];
  const VIS = { event_id:'gp_t1', kind:'gravel_presence', status:'active', lo: at(2,10,25), hi: at(2,11,42), open:false, view:'unverified' };
  const txt = () => ($q('#main') || {}).textContent || '', c = t => clock(t);
  for(const p of ['kishmish', 'kochik']) for(const det of [false, true]){
    reset('shai', p); CAM_PRES = camjValid({ events: [VIS] }).pres; seed(L.map(e => ({ ...e }))); CALM_DETAIL = det; render(); await wait(2);
    const t = txt(), tag = p + (det ? ' (detail)' : ' (home)') + ': ';
    ok(tag + 'the calm home is on', document.body.classList.contains('calmhome') || det);
    if(p === 'kishmish') ok(tag + 'no 02:10 poop / 02:11 pee of Kochik, no CAM3 row of his visit', !t.includes(c(at(2,10,35))) && !t.includes(c(at(2,11,23))) && !t.includes('CAM3 · בחצץ'));
    else ok(tag + 'his own poop or pee is the latest shown, never her 02:06 pee', (t.includes(c(at(2,10,35))) || t.includes(c(at(2,11,23)))) && !t.includes(c(at(2,6,4))));
  }
  CALM_DETAIL = false; CAM_PRES = []; done();
} catch(e){ crashed(e); } })();
