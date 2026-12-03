// @calm
// @window 520,900
// @phone true
// LOGIC 31 (CAMERA 02.12, owner-approved, display only), shapes as published:
//  - crate_entry / crate_exit with basis 'cam2' (CAM2 geometry) or 'cam1_ir' (night IR return, uncertain): occupancy for the
//    state and the timeline, NEVER a question; old CAM1 events (no basis) keep their question.
//  - pen_presence: CAM2 pen stays in the day's "איפה הייתה" (a conf-0.75 stay only until it went still).
//  - eating_seen / drinking_seen: one quiet "זיהוי ניסיוני, לא אושר" line; hidden when her entry of that kind lies ±10 min;
//    never an entry, never a clock.
//  - the calm row's icon is its log button (≥ 44×44, labelled, the same data-act → the same path).
// Synthetic only.
(async function(){
  try {
    const K0 = { p: 'kishmish' }, subs = {}, T = Date.now();
    const E = (id, kind, ts, o = {}) => ({ event_id: id, kind, ts, lo: ts - 30000, hi: ts + 30000, source: 'live_model', confidence: .9, status: 'active', created_at: T, model_version: 'm1', ...o });
    const PP = (lo, hi, o = {}) => ({ event_id: 'pp_' + lo, kind: 'pen_presence', status: 'active', source: 'live_model', ts: lo, lo, hi, open: false, dog: 'kishmish', basis: 'camera_access', conf: 0.9, still_from: null, ir: false, ...o });
    const BW = (k, lo, hi, o = {}) => ({ event_id: (k === 'eating_seen' ? 'bw_e_' : 'bw_d_') + lo, kind: k, status: 'active', source: 'live_model', ts: lo, lo, hi, open: false, dog: 'kishmish', basis: 'camera_access', conf: .6, ir: false, active_s: 40, episodes: 2, validated: false, confirmed: false, ...o });
    const DOC = evs => ({ schema: 'cam-events/1', events: evs, coverage: [{ from: T - 30*HOUR, to: T }], door_spans: [], published_at: T, updated_at: T });
    const fresh = async (mk, evs) => { reset('shai', 'kishmish'); close();
      fb = { auth: { currentUser: { uid: 'U1' } }, camDoc: (n, on) => { subs[n] = on; return () => { delete subs[n]; }; }, camGet: async () => null, camMerge: async () => {} };
      CAMJ.fbLocal = {}; CAMJ.fb = {}; CAMJ.ev0 = []; CAMJ.sev = []; CAMJ.ev = []; CAMJ.ready = CAMJ.sready = false; CAMJ.unsub = CAMJ.unsubS = CAMJ.unsubF = CAMJ.unsubT = null;
      seed(mk()); serverSeen = true; pet = 'kishmish'; view = 'now'; render(); await wait(2);
      if(subs.events) subs.events(DOC(evs), false); await wait(3); render(); await wait(3); };
    const asked = () => [...new Set([...document.querySelectorAll('[data-camans],[data-camj]')].map(b => b.dataset.ev || b.dataset.camj))];
    const L0 = () => [{ ...K0, k: 'pee', t: T - 5*HOUR, w: 'gravel' }, { ...K0, k: 'food', t: T - 4*HOUR, m: 'meal' }];

    // 1. CAM2-led transitions: occupancy, never asked; a CAM1 one (no basis) is still asked
    await fresh(L0, [E('ce_c2', 'crate_entry', T - 40*MIN, { basis: 'cam2' })]);
    ok('a CAM2 crate entry: no question', !document.querySelector('[data-camans]') && !camjPlan(state.log, Date.now()).rv.pending.length);
    { const c = currentState('kishmish'); ok('…but it is occupancy: the state reads her in the crate (camera, unconfirmed) ' + JSON.stringify(c).slice(0, 200), c.state === 'in_crate' && c.basis === 'camera-unconfirmed'); }
    ok('…and nothing written', state.log.length === 2);
    { const ax = dayAxes('kishmish', T - 2*HOUR, T); ok('…the timeline has ~40 min in the crate, marked as the camera\'s', (ax.loc.tot.lcrate || 0) >= 39*MIN && (ax.camBy.lcrate || 0) >= 39*MIN); }
    await fresh(L0, [E('ce_ir', 'crate_entry', T - 40*MIN, { basis: 'cam1_ir', ir: true, uncertain: true, image_id: 'x', image_ts: T - 40*MIN })]);
    ok('a night IR return: no question, and not counted as reliable crate time', !document.querySelector('[data-camans]') && !(dayAxes('kishmish', T - 2*HOUR, T).loc.tot.lcrate));
    await fresh(L0, [E('ce_c1', 'crate_entry', T - 40*MIN)]);
    ok('an old-style CAM1 entry (no basis): still asked', !!document.querySelector('[data-camans][data-ev=ce_c1]'));
    await fresh(L0, [E('ce_a', 'crate_entry', T - 90*MIN, { basis: 'cam2' }), E('cx_a', 'crate_exit', T - 60*MIN, { basis: 'cam2' })]);
    { const ax = dayAxes('kishmish', T - 2*HOUR, T); ok('a CAM2 entry + exit: 30 min of crate, no question', Math.abs((ax.loc.tot.lcrate || 0) - 30*MIN) < 2*MIN && !document.querySelector('[data-camans]')); }

    // 2. pen stays in the timeline
    await fresh(L0, [PP(T - 100*MIN, T - 70*MIN), PP(T - 50*MIN, T - 20*MIN, { conf: 0.75, still_from: T - 40*MIN }), PP(T - 15*MIN, T - 10*MIN, { ir: true })]);
    { const ax = dayAxes('kishmish', T - 2*HOUR, T), pen = ax.loc.tot.lpen || 0;
      ok('pen stays: 30 min + the moving 10 min of a still one; an IR one left out (' + Math.round(pen / MIN) + ' min)', Math.abs(pen - 40*MIN) < 2*MIN && Math.abs((ax.camBy.lpen || 0) - pen) < 1000);
      ok('…the location totals still add up to the span exactly', Math.abs(Object.values(ax.loc.tot).reduce((x, y) => x + y, 0) - 2*HOUR) < 2000);
      ok('…nothing written, no question', state.log.length === 2 && !document.querySelector('[data-camans]')); }
    view = 'summary'; render(); await wait(2); view = 'now';
    { pet = 'kishmish'; window.KEEP_FOLDS = true; const h = ribbonHTML('kishmish'); ok('the day ribbon says which pen time is the camera\'s', h.includes('לפי המצלמה')); window.KEEP_FOLDS = false; }

    // 3. bowl sessions: a quiet unconfirmed line, never an entry or a clock
    // her last meal 2 h ago: no 3.5-h food alert (with the red card up, the calm home lists no food row — see the note below)
    const L3 = () => [{ ...K0, k: 'pee', t: T - 5*HOUR, w: 'gravel' }, { ...K0, k: 'food', t: T - 2*HOUR, m: 'meal' }];
    await fresh(L3, [BW('eating_seen', T - 30*MIN, T - 25*MIN), BW('drinking_seen', T - 28*MIN, T - 26*MIN)]);
    { const tx = [...document.querySelectorAll('.cbowl')].map(e => e.textContent).join(' | '), f0 = V.kishmish.food;
      ok('eating seen: one concise line "אכילה אפשרית · HH:MM" (owner 03.12: uncertainty in one word, no disclaimer)', tx.includes('אכילה אפשרית') && !tx.includes('זיהוי ניסיוני, לא אושר'));
      ok('drinking seen: the same in the water row', tx.includes('שתייה אפשרית'));
      ok('…the meal clock and the journal do not move', V.kishmish.food === f0 && f0 === T - 2*HOUR && state.log.length === 2 && !document.querySelector('[data-camf]')); }
    await fresh(() => [...L0(), { ...K0, k: 'food', t: T - 22*MIN, m: 'meal' }], [BW('eating_seen', T - 30*MIN, T - 25*MIN)]);
    ok('her own meal within 10 min: no camera line ' + JSON.stringify([...document.querySelectorAll('*')].filter(e => !e.children.length && /אכילה אפשרית/.test(e.textContent)).map(e => e.className + '|' + e.parentElement.className + '|' + e.textContent.slice(0, 80))), !document.querySelector('.cbowl'));
    pet = 'kochik'; render(); await wait(2); ok('Kochik: never a bowl line ' + JSON.stringify([...document.querySelectorAll('.cbowl')].map(e => e.textContent)) + pet, !document.querySelector('.cbowl'));

    // 4. the icon is the button (31), also on rows with two actions (31b): the second action is a compact chip right beside the
    //    icon (start side), no "+" badge, every target ≥ 44 px, the same data-act paths
    await fresh(L3, []);   // a meal 2 h ago: the food row is listed (no food alert)
    { const R = e => e.getBoundingClientRect(), rows = [...document.querySelectorAll('.h-row')];
      ok('every calm log row: its icon is its first action (food / water / pee / poop / sleep / gravel / crate / cry) ' + JSON.stringify(rows.map(r => r.dataset.row + ':' + !!r.querySelector('.h-icb') + ':' + !!r.querySelector('.h-act'))), ['food', 'water', 'pee', 'poop', 'gravel', 'crate'].every(k => !!document.querySelector(`.h-row[data-row=${k}] .h-icb[data-act]`)) && document.querySelector('.h-row[data-row=food] .h-icb').dataset.k === 'food' && document.querySelector('.h-row[data-row=gravel] .h-icb').dataset.k === 'gravel');
      ok('…no action column on the far side, no "+" badge', !document.querySelector('.h-row .h-act') && !document.querySelector('.h-plus'));
      ok('…each icon at least 44×44 and labelled', rows.filter(r => r.querySelector('.h-icb')).every(r => { const b = r.querySelector('.h-icb'); return R(b).width >= 44 && R(b).height >= 44 && /רישום/.test(b.getAttribute('aria-label') || ''); }));
      const fx = document.querySelector('.h-row[data-row=food] .h-sec [data-act=nofood]'), gx = document.querySelector('.h-row[data-row=gravel] .h-sec [data-act=pt][data-k=none]'), fi = document.querySelector('.h-row[data-row=food] .h-icb');
      ok('…the second action stays: "לא אכלה" / "לא עשתה" as chips INLINE in the row (Logic 35: same line as the icon, end side)', !!fx && !!gx && R(fx).top < R(fi).bottom && R(fx).bottom > R(fi).top && R(fx).right < R(fi).left);
      const at = b => { b.scrollIntoView({ block: 'center' }); const r = R(b); return [r.top + 2, r.bottom - 2].map(y => { const e = document.elementFromPoint(r.left + r.width / 2, y); return e === b || b.contains(e) ? 'ok' : (e ? e.tagName + '.' + e.className : 'null'); }); };
      { const hf = at(fx), hg = at(gx); ok('…a chip\'s tap area is at least 44 px tall ' + JSON.stringify([hf, hg, Math.round(R(fx).height)]), hf.concat(hg).every(x => x === 'ok') && R(fx).height >= 44 && R(gx).height >= 44); window.scrollTo(0, 0); }
      ok('…the time and its details stay visible', !!document.querySelector('.h-row[data-row=pee] .h-v') && document.querySelector('.h-row[data-row=pee] .h-v').textContent.trim().length > 0);
      const n0 = state.log.length; document.querySelector('.h-row[data-row=pee] .h-icb').click(); await wait(3);
      const e = state.log[state.log.length - 1];
      ok('tapping the pee icon logs a pee by the usual path (where? sheet, undo toast)', state.log.length === n0 + 1 && e.k === 'pee' && e.p === 'kishmish' && document.getElementById('toast').classList.contains('show'));
      close(); document.getElementById('undo').click(); await wait(2); render(); await wait(2);
      document.querySelector('.h-row[data-row=food] .h-icb').click(); await wait(3);
      ok('tapping the food icon logs "אכלה" (the row\'s first action)', state.log.length === n0 + 1 && state.log[state.log.length - 1].k === 'food');
      document.getElementById('undo').click(); await wait(2); render(); await wait(2);
      document.querySelector('.h-row[data-row=food] .h-sec [data-act=nofood]').click(); await wait(3);
      ok('…and the chip still logs "לא אכלה", with undo', state.log.length === n0 + 1 && state.log[state.log.length - 1].k === 'nofood' && document.getElementById('toast').classList.contains('show'));
      document.getElementById('undo').click(); await wait(2); ok('…undo removes it', state.log.length === n0);
      close(); pet = 'kochik'; render(); await wait(2);
      const tr = document.querySelector('.h-row[data-row=treat]');
      ok('Kochik\'s calm rows too: icons, and the treat row = icon (regular) + a "שומני" chip', !!document.querySelector('.h-row[data-row=pee] .h-icb[data-act=pt][data-k=pee]') && !!tr && tr.querySelector('.h-icb').dataset.act === 'treat' && tr.querySelector('.h-icb').dataset.k === 'reg' && !!tr.querySelector('.h-sec [data-act=treat][data-k=fat]') && !document.querySelector('.h-row .h-act') && document.documentElement.scrollWidth <= innerWidth + 1); }
    fb = null; done();
  } catch(e){ crashed(e); }
})();
