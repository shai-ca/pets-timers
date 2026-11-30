// "נרדמה" by tapping, in the 30.11 18:14 state (pen timer running, crate camera holding an entry), in every design. Invented data.
(async function(){ try {
  const T = Date.now(), PX = 'R0lGODlhAQABAAAAACw=';
  const log = [['crate', 160, 82], ['pen', 140], ['pee', 65], ['gravel', 49, 38], ['pee', 48]];
  const ev = (kind, ago, id) => ({ event_id: id, kind, ts: T - ago*MIN, lo: T - ago*MIN - 30000, hi: T - ago*MIN, source: 'live_model', status: 'active', confidence: 0.99 });
  function scene(cam){
    reset('shai', 'kishmish'); FOLD.clear(); CALM_DETAIL = false;
    seed(log.map(([k, a, b]) => ({ p:'kishmish', k, t: T - a*MIN, ...(b != null ? { end: T - b*MIN } : {}) })));
    fb = { auth:{ currentUser:{ uid:'t' } }, camDoc: () => () => {}, camGet: async () => null, camMerge: async () => {} }; obsReset(); CAMS.doc = null; CAMS.snap = null; CAMS.cnD = null;
    CAMJ.ready = !!cam; CAMJ.ev = cam ? [ev('crate_exit', 82, 'ce_out'), ev('crate_entry', 34, 'ce_in')] : []; CAMJ.fb = {}; CAMJ.fbLocal = {};
    CAMS.status = cam ? { checked_at: T - 20000, published_at: T - 20000, crate_now: { status: 'positive', capture_ts: T - MIN, confidence: 0.99 } } : null;
    render();
  }
  const sleeps = () => state.log.filter(e => e.p === 'kishmish' && e.k === 'sleep');
  for(const cam of [true, false]){
    const tag = cam ? 'camera holding her' : 'no camera data';
    scene(cam);
    const btns = [...document.querySelectorAll('[data-act=dur][data-k=sleep]')].filter(b => b.offsetParent !== null);
    ok(`${tag}: a visible "${ITEMS.sleep.start}" button (${btns.length}: ${btns.map(b => b.textContent.trim().slice(0, 12)).join('/')})`, btns.length > 0);
    if(!btns.length) continue;
    const label = btns[0].textContent.trim();
    btns[0].click();
    const open = document.getElementById('sheetBg').classList.contains('show');
    const now0 = sh.querySelector('.chips.when button, [data-m="0"], .chips.when [data-v="0"]');
    if(open && now0) now0.click();
    const s = sleeps(), last = s[s.length - 1];
    ok(`${tag}: tapping "${label}" then "now" starts a sleep [sheet ${open}, entries ${s.length}, running ${!!(V.kishmish.sleep || {}).start}, title "${open ? (sh.querySelector('h3') || {}).textContent : ''}"]`, !!last && last.end == null && !!V.kishmish.sleep.start && !V.kishmish.sleep.assumed);
    render();
    ok(`${tag}: after redrawing it is still running, and the screen says asleep`, !!V.kishmish.sleep.start && currentState('kishmish').state === 'asleep');
    const saved = JSON.stringify(state); setState(JSON.parse(saved)); V = derive(state); render();
    ok(`${tag}: survives a reload of the saved state`, !!V.kishmish.sleep.start);
  }
  // her real 16:05-16:15: pen timer open from 15:54, crate from 16:05, quiet in there. With enough marked sleeps in this crate the
  // app holds a QUIET stretch (an estimate it never says). The "נרדמה" tap must ask when she fell asleep and start a marked sleep.
  const quietScene = () => {
    reset('shai', 'kishmish'); FOLD.clear(); CALM_DETAIL = false; const L = [];
    for(let d = 1; d <= 3; d++) for(const h of [0, 3, 6]){ const t0 = T - d*86400000 - h*3600000; L.push({ p:'kishmish', k:'crate', c:'mesh', t: t0, end: t0 + 60*MIN }, { p:'kishmish', k:'sleep', t: t0 + 8*MIN, end: t0 + 50*MIN }); }
    L.push({ p:'kishmish', k:'crate', c:'mesh', t: T - 20*MIN });
    seed(L); fb = { auth:{ currentUser:{ uid:'t' } }, camDoc: () => () => {}, camGet: async () => null, camMerge: async () => {} }; CAMJ.ready = false; CAMJ.ev = []; CAMS.status = null; render();
  };
  quietScene();
  const dq = JSON.stringify(V.kishmish.sleep); const penRun = !!(V.kishmish.pen || {}).start;
  ok(`setup: a quiet stretch is held (her real situation) [sleep ${dq}, pen running ${penRun}, crate ${JSON.stringify(V.kishmish.crate && {s: V.kishmish.crate.start})}, samples ${sleepSamples('kishmish', state.log, Date.now()).length}]`, sleepQuiet('kishmish'));
  const btn = () => [...document.querySelectorAll('[data-act=dur][data-k=sleep]')].filter(b => b.offsetParent !== null)[0];
  const b1 = btn(); ok('quiet: the visible button says "נרדמה"', !!b1 && b1.textContent.trim().includes(ITEMS.sleep.start));
  if(b1){
    ASK_WHEN = true; b1.click();
    const title = (sh.querySelector('h3') || {}).textContent || '';
    ok(`quiet: the sheet asks when she FELL ASLEEP ("${title}")`, title.includes(ITEMS.sleep.start) && !title.includes(ITEMS.sleep.stop));
    ok('quiet: the sheet offers "asleep now, not known since when"', !!sh.querySelector('#suGo'));
    sh.querySelector('.chips.when button').click(); render();
    ok('quiet: "now" starts a marked sleep, said as asleep', state.log.filter(e => e.k === 'sleep' && e.end == null && e.p === 'kishmish').length === 1 && sleepSaid('kishmish') && currentState('kishmish').state === 'asleep');
    const b2 = btn(); ok('quiet: the button now says "התעוררה"', !!b2 && b2.textContent.trim().includes(ITEMS.sleep.stop));
    quietScene(); ASK_WHEN = true; btn().click(); sh.querySelector('.chips.when button:nth-child(3)').click(); render();
    const s10 = state.log.filter(e => e.k === 'sleep' && e.p === 'kishmish' && e.t > T - 3600000);
    ok(`quiet: "10 minutes ago" starts a RUNNING sleep then, not a finished estimate (${JSON.stringify(s10.map(e => ({t: Math.round((T - e.t)/MIN), end: e.end, a: e.a})))})`, s10.length === 1 && s10[0].end == null && !s10[0].a && Math.abs(T - s10[0].t - 10*MIN) < 2*MIN);
    quietScene(); ASK_WHEN = true; btn().click(); sh.querySelector('#suGo').click(); render();
    const su = state.log.filter(e => e.k === 'sleep' && e.p === 'kishmish' && e.end == null);
    ok('unknown onset: one running sleep from the moment it was confirmed, flagged', su.length === 1 && su[0].su === 1 && Math.abs(su[0].t - Date.now()) < 5000);
    ok('unknown onset: said with the start unknown', /לא ידוע ממתי/.test(actualText(currentState('kishmish'))) && /לא ידוע ממתי/.test(document.body.textContent));
    ok('unknown onset: never teaches the onset delay', !sleepSamples('kishmish', state.log, Date.now()).some(x => Math.abs(x.t - su[0].t) < 1000));
    ok('unknown onset: survives a reload of the saved state', (() => { setState(JSON.parse(JSON.stringify(state))); V = derive(state); render(); return sleepSU('kishmish') && currentState('kishmish').state === 'asleep'; })());
    ok('unknown onset: undo takes it back', (() => { document.getElementById('undo').click(); return !state.log.some(e => e.su); })());
    ASK_WHEN = false;
  }
  // her 16:10: "נרדמה" and a second tap 4 s later. The second tap now asks; "leave it" keeps the sleep.
  reset('shai', 'kishmish'); seed([{ p:'kishmish', k:'crate', c:'mesh', t: T - 5*MIN }, { p:'kishmish', k:'pen', t: T - 16*MIN }]); render();
  ok('a crate entry closes the open pen timer', (() => { reset('shai', 'kishmish'); seed([{ p:'kishmish', k:'pen', t: T - 16*MIN }]); render(); tapDur('kishmish', 'crate'); return !(V.kishmish.pen || {}).start && !!V.kishmish.crate.start; })());
  QUICK_STOP = 60000; tapDur('kishmish', 'sleep'); render(); tapDur('kishmish', 'sleep');
  ok('a stop seconds after the start asks first', document.getElementById('sheetBg').classList.contains('show') && !!V.kishmish.sleep.start);
  sh.querySelector('#cancel').click(); render();
  ok('"leave it" keeps the sleep running', !!V.kishmish.sleep.start && state.log.filter(e => e.k === 'sleep').length === 1);
  tapDur('kishmish', 'sleep'); sh.querySelector('#del').click(); render();
  ok('"delete" removes the mistaken sleep, nothing else', !state.log.some(e => e.k === 'sleep') && !!V.kishmish.crate.start);
  tapDur('kishmish', 'sleep'); render(); tapDur('kishmish', 'sleep'); sh.querySelector('#ok').click(); render();
  ok('"yes" ends it', !V.kishmish.sleep.start && state.log.filter(e => e.k === 'sleep' && e.end != null).length === 1);
  QUICK_STOP = 0;
} catch(e){ ok('no exception: ' + e.stack, false); } done(); })();
