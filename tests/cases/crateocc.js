// @calm
// @window 520,900
// @phone true
// LOGIC 32 (owner 02.12, her 12:04 screen): CAM1 saw Kishmish in the crate (live location "crate", a fresh positive
// crate_now, an unanswered crate entry at 10:00) while the crate row said "exited 7 h 16 min ago" — because she had been
// LOGGED asleep at 10:23, and a running sleep switched the camera's occupancy off. Where she is and whether she sleeps are
// two separate things: the sleep stays exactly as logged, the crate row and the current state take the camera's place,
// labelled "not confirmed, not recorded", at the camera's detected entry time. Nothing is written. Synthetic only.
(async function(){
  try {
    const p = 'kishmish', K0 = { p }, now = Date.now();
    const E = (id, kind, ts, o = {}) => ({ event_id: id, kind, ts, lo: ts - 30000, hi: ts + 30000, source: 'live_model', confidence: 0.94, status: 'active', model_version: 't', ...o });
    const camSet = (events, cn) => {
      const v = camjValid(events ? { schema: 'cam-events/1', events, coverage: [{ from: now - 30*HOUR, to: Date.now() }], door_spans: [] } : null);
      CAMJ.ev0 = v.ev; CAMJ.cov = v.cov; CAMJ.doors = v.doors; CAMJ.ready = !!events; CAM_CPRES = v.cpres || []; CAM_DOORNOW = v.door || null; CAM_SLEEPW = v.sleepw || []; CAM_PEN = v.pen || []; CAMJ.fb = {}; CAMJ.fbLocal = {}; CAMJ.sev = []; CAMJ.sready = false; camjMerge();
      CAMS.status = cn ? { checked_at: Date.now() - 20000, crate_now: { status: cn, capture_ts: Date.now() - 30000 } } : null; setState(state); render(); };
    // her morning, times only: a stay that ended 7 h 16 min ago, out at the gravel (a drink says nothing about where), then the camera's entry, then her sleep
    const LOG = [{ ...K0, k: 'crate', t: now - 9*HOUR, end: now - (7*HOUR + 16*MIN) }, { ...K0, k: 'pee', t: now - 140*MIN, w: 'gravel' },
      { ...K0, k: 'water', t: now - 130*MIN }, { ...K0, k: 'food', t: now - 150*MIN, m: 'meal' }, { ...K0, k: 'sleep', t: now - 101*MIN }];
    const ENTRY = now - 124*MIN;
    const crateText = () => { const r = $q('.h-row[data-row=crate]'); if(r) return r.textContent; const t = [...document.querySelectorAll('.card')].find(c => /כלוב/.test(c.textContent) && c.querySelector('[data-act=dur][data-k=crate]')); return t ? t.textContent : ''; };
    const snap = () => JSON.stringify({ wb: wakeBy(p), al: alerts(p).map(a => a.k + ':' + (a.text || '').slice(0, 40)), sl: V[p].sleep && V[p].sleep.start, rt: routine(p) });

    reset('shai', p); seed(LOG); pet = p; view = 'now'; camSet(null, null); await wait(2);
    const n0 = JSON.stringify(state.log), noCam = snap(), cs0 = currentState(p);
    ok('no camera: asleep (her entry), place unknown', cs0.state === 'asleep' && cs0.basis === 'logged' && cs0.occ === null);

    camSet([E('ce_10', 'crate_entry', ENTRY)], 'positive'); await wait(2);
    const cs = currentState(p);
    ok('camera entry after she was last out + a fresh positive reading: still ASLEEP by her entry, and IN the crate by the camera ' + JSON.stringify(cs), cs.state === 'asleep' && cs.basis === 'logged' && cs.occ === 'in' && cs.occSince === ENTRY && cs.occBasis === 'camera-unconfirmed');
    ok('…camCrateNow is not switched off by the running sleep', !!camCrateNow(p) && camCrateNow(p).since === ENTRY);
    if(!isNight()){
      const t = crateText();
      ok('…the crate row says "probably in the crate" at the camera\'s detected entry, not confirmed: ' + t.replace(/\s+/g, ' ').slice(0, 160), /בכלוב/.test(t) && !/כנראה בכלוב|אולי בכלוב/.test(t) && t.includes(clock(ENTRY)) && /לא נרשם/.test(t));
      ok('…and no longer "exited 7 hours ago" as the answer (the list\'s last exit only as a note)', !/^\s*כלוב\s*יצאה/.test(t) && (!$q('.h-row[data-row=crate]') || !/יצאה לפני/.test(($q('.h-row[data-row=crate] .h-v') || {}).textContent || '')));
    }
    ok('…nothing written', JSON.stringify(state.log) === n0);
    ok('…sleep, wake-by, alerts and the routine exactly as without the camera', snap() === noCam);
    { const ax = dayAxes(p, now - 3*HOUR, now); ok('…the timeline has her in the crate from the entry (the camera\'s time) ' + Math.round((ax.camBy.lcrate || 0) / MIN), Math.abs((ax.camBy.lcrate || 0) - 124*MIN) < 2*MIN); }

    camSet([E('ce_10', 'crate_entry', ENTRY)], 'negative'); await wait(2);
    ok('the camera now sees the crate empty: no "probably in the crate"', !camCrateNow(p) && currentState(p).occ !== 'in' && (isNight() || !/כנראה בכלוב/.test(crateText())));
    camSet([E('ce_09', 'crate_entry', now - 145*MIN)], 'positive'); await wait(2);
    ok('an entry BEFORE her logged gravel pee (she was out after it): not taken as the current stay', !camCrateNow(p) && currentState(p).occ !== 'in');
    camSet([E('ce_10', 'crate_entry', ENTRY, { ir: true, uncertain: true })], 'positive'); await wait(2);
    ok('an uncertain / IR entry: context only, not the current stay', !camCrateNow(p));
    camSet([E('ce_10', 'crate_entry', ENTRY)], 'positive'); CAMJ.fbLocal = { ce_10: { d: 'rejected', by: 'shai', at: now } }; camjMerge(); setState(state); render(); await wait(2);
    ok('she answered "not in the crate": not shown', !camCrateNow(p));
    ok('…and still nothing written', JSON.stringify(state.log) === n0);

    // ---- 2. CAMERA's crate intervals (crate_presence), the door, SLEEP's windows ----
    const CP = (lo, hi, o = {}) => ({ event_id: 'cp_' + lo, kind: 'crate_presence', status: 'active', source: 'camera_reconstruction', basis: 'cam1_cam2_tracker', ts: lo, lo, hi, open: false, dog: 'kishmish', conf: 'high', uncertain: false, observed_min: 10, inferred_min: 0, ir: false, ...o });
    const DOOR = (state, at, last) => ({ event_id: 'door_now', kind: 'crate_door', status: 'active', source: 'live_model', state, observed_at: at, confidence: state === 'UNKNOWN' ? null : .94, ir: false, last_reliable: last, validated: false, model_version: 't' });
    // an open, certain interval since 90 min ago (no live entry event): probably in the crate since ~then
    camSet([CP(now - 90*MIN, now - 3*MIN, { open: true })], 'positive'); await wait(2);
    { const h = camCrateNow(p); ok('an open certain crate interval: "probably in the crate since about" its start ' + JSON.stringify(h), !!h && h.since === now - 90*MIN && h.grid === true); }
    if(!isNight()) ok('…the crate row says "since about", not an exact entry', /בכלוב/.test(crateText()) && /בערך/.test(crateText()));
    camSet([CP(now - 90*MIN, now - 3*MIN, { open: true, conf: 'medium', uncertain: true })], 'positive'); await wait(2);
    ok('…an uncertain interval is not taken as where she is now', !camCrateNow(p));
    camSet([CP(now - 90*MIN, now - 40*MIN, { open: true })], 'positive'); await wait(2);
    ok('…nor an open interval that stopped being refreshed', !camCrateNow(p));
    camSet([CP(now - 90*MIN, now - 3*MIN, { open: true })], 'negative'); await wait(2);
    ok('…nor against a fresh empty-crate reading', !camCrateNow(p));
    // the timeline: journal stay 9 h–7:16 ago, camera intervals overlapping it and after it; a gap stays unknown
    camSet([CP(now - 8*HOUR, now - 7*HOUR), CP(now - 6*HOUR, now - 5*HOUR), CP(now - 4*HOUR, now - 3.5*HOUR, { conf: 'medium', uncertain: true, ir: true })], null); await wait(2);
    { const ax = dayAxes(p, now - 9*HOUR, now), tot = Object.values(ax.loc.tot).reduce((x, y) => x + y, 0);
      // union: 9 h → 7 h ago (the list's stay to 7:16 + the camera's 16 min after it) + 6 → 5 h + the uncertain half hour = 210 min;
      // the camera's share is only what the list leaves open: 16 + 60 + 30 = 106 min
      ok('timeline: union counted once, the journal wins the overlap, the camera fills only what the list leaves open ' + JSON.stringify({ c: Math.round((ax.loc.tot.lcrate || 0) / MIN), cam: Math.round((ax.camBy.lcrate || 0) / MIN), u: Math.round((ax.camUnc.lcrate || 0) / MIN) }),
        Math.abs((ax.loc.tot.lcrate || 0) - 210*MIN) < 2*MIN && Math.abs((ax.camBy.lcrate || 0) - 106*MIN) < 2*MIN && Math.abs((ax.camUnc.lcrate || 0) - 30*MIN) < 2*MIN);
      ok('…the parts add up to the span exactly, the gaps between intervals stay unknown (never "out")', Math.abs(tot - 9*HOUR) < 2000 && (ax.loc.tot.unk || 0) > 2*HOUR);
      if(now - 4*HOUR > sod(now).getTime()){ const h = ribbonHTML(p); ok('…the day ribbon (since midnight) names the camera\'s share and its uncertain part', /לפי המצלמה/.test(h) && /לא ודאי/.test(h)); } }
    ok('…nothing written', JSON.stringify(state.log) === n0);
    // the door (door incident 04.12, owner + CAMERA): CURRENT while the model's own call is open / closed, camera/events was
    // published within 35 min, its sample is that recent and CAM1 is independently alive (camera/status + a recent frame);
    // otherwise UNKNOWN with the last known state at its own time. Display only.
    const doorSet = async (events, o = {}) => { camSet(events, null);
      CAMJ.evAt = o.pub != null ? o.pub : Date.now();
      CAMS.status = o.cam1 === false ? null : { checked_at: Date.now() - (o.stChk || 20000), crate_now: { status: 'uncertain', capture_ts: Date.now() - (o.frame || 30000) } };
      setState(state); render(); await wait(2); };
    const row = () => camDoorLine(p).replace(/<[^>]+>/g, ''), det = () => camDoorDet(p).replace(/<[^>]+>/g, '');
    await doorSet([DOOR('CLOSED', now - 2*MIN, { state: 'CLOSED', observed_at: now - 2*MIN, confidence: .94 })], { pub: now - 2*MIN });
    ok('door known (owner 03.12, model only): exactly "דלת סגורה"; camera, observation and publication times and confidence in the details ' + det(), row() === 'דלת סגורה' && det().includes('תצפית ' + clock(now - 2*MIN)) && det().includes('פורסם ' + clock(now - 2*MIN)) && det().includes('CAM1') && det().includes('94%'));
    await doorSet([DOOR('UNKNOWN', now - MIN, { state: 'OPEN', observed_at: now - 30*MIN, confidence: .9 })]);
    ok('the model says UNKNOWN: unknown now, with its last confident reading and that reading\'s own time ' + row(), row().startsWith('דלת: לא ידוע') && row().includes('ידוע לאחרונה פתוחה') && row().includes(clock(now - 30*MIN)) && doorRead(p, 'crate_door').kind === 'unknown');
    await doorSet([DOOR('UNKNOWN', now - MIN, { state: 'OPEN', observed_at: now - 2*MIN, confidence: .9 })]);
    ok('a held call (weak frame) is not a current reading: unknown, last known open at its own time ' + row(), row().startsWith('דלת: לא ידוע') && row().includes(clock(now - 2*MIN)) && /המודל לא בטוח/.test(det()));
    await doorSet([{ ...DOOR('CLOSED', now - MIN, { state: 'CLOSED', observed_at: now - MIN, confidence: .94 }), ir: true }]);
    ok('a confident night (IR) reading is shown like any other (the door model accepts both lightings)', row() === 'דלת סגורה');
    // ---- door incident 04.12 20:06: closed in reality, the app said open ----
    { await doorSet([]); const L0 = state.log.slice(), occ = () => { const c = currentState(p); return JSON.stringify([c.state, c.basis, c.occ, c.since]); }, occ0 = occ(), T1 = Date.now();
      state.log.push({ id: 'inc-open', p, k: 'cset', t: now - 68*HOUR, door: 'open', by: 'shai' }); setState(state); const sp0 = JSON.stringify(camjDoorSpans(T1));   // the camera's door readings below never move them
      const steady = (ago, o = {}) => doorSet([DOOR('CLOSED', now - ago, { state: 'CLOSED', observed_at: now - ago, confidence: .96 })], { pub: now - ago, ...o });
      await steady(9*MIN);
      ok('unchanged closed door: a steady CLOSED last published 9 min ago (routine cadence ≤ 10 min) is current ' + row(), row() === 'דלת סגורה' && doorRead(p, 'crate_door').kind === 'observed');
      await steady(28*MIN);
      ok('…still current at 28 min (the 30-min heartbeat, CAM1 alive)', row() === 'דלת סגורה');
      ok('stale manual confirmation: her 68-hour-old "open" is shown nowhere and is not the crate\'s setting now', !/פתוחה/.test(row() + det()) && crateSetup(p, Date.now()).door !== 'open');
      await steady(40*MIN);
      ok('camera disconnection (nothing published for 40 min): UNKNOWN, last known closed with its time ' + row() + ' | ' + det(), row().startsWith('דלת: לא ידוע') && row().includes('ידוע לאחרונה סגורה') && row().includes(clock(now - 40*MIN)) && /לא פרסמה קריאה עדכנית/.test(det()) && !/פתוחה/.test(row()));
      await steady(3*MIN, { cam1: false });
      ok('CAM1 monitoring not verified (no camera/status): UNKNOWN even with a fresh publication ' + det(), row().startsWith('דלת: לא ידוע') && /CAM1 לא מעדכנת/.test(det()));
      await steady(3*MIN, { frame: 12*MIN });
      ok('CAM1 frames stale (12 min) while events still publish: UNKNOWN', row().startsWith('דלת: לא ידוע') && doorRead(p, 'crate_door').why === 'cam1');
      await steady(3*MIN, { stChk: 20*MIN });
      ok('camera/status itself stale (20 min): UNKNOWN', row().startsWith('דלת: לא ידוע'));
      await steady(MIN);
      ok('reconnection: a fresh publication with CAM1 alive is current again ' + row(), row() === 'דלת סגורה');
      await doorSet([{ ...DOOR('CLOSED', now - MIN, { state: 'CLOSED', observed_at: now - MIN, confidence: .96 }), changed_at: now - 50*MIN }], { pub: now - MIN });
      ok('observation, publication and last transition are three different times in the details ' + det(), det().includes('תצפית ' + clock(now - MIN)) && det().includes('פורסם ' + clock(now - MIN)) && det().includes('שינוי אחרון ' + clock(now - 50*MIN)));
      ok('the door never moves occupancy or the door spans ' + occ() + ' vs ' + occ0, occ() === occ0 && JSON.stringify(camjDoorSpans(T1)) === sp0);
      state.log = L0; setState(state); }
    // her manual door answer holds only within ITS stay: an old "open" never makes a later exit a self-exit
    { const L0 = state.log.slice(), t0 = now - 20*HOUR;
      state.log.push({ id: 'dso', p, k: 'cset', t: t0, door: 'open' }, { id: 'dsc', p, k: 'crate', t: t0 + HOUR, end: t0 + 2*HOUR, c: 'mesh' }); setState(state);
      ok('an "open" answer holds until the next session: between, the setup is open', crateSetup(p, t0 + 30*MIN).door === 'open');
      ok('…the next session (someone closed her in) no longer reads it, and its exit is not a self-exit', crateSetup(p, t0 + 90*MIN).door === 'unknown' && selfExit(p, t0 + 2*HOUR) === null);
      state.log.push({ id: 'dsi', p, k: 'cset', t: t0 + 70*MIN, door: 'closed' }); setState(state);
      state.log.push({ id: 'dsl', p, k: 'cset', t: t0 + 2*HOUR + 5*MIN, door: 'open' }, { id: 'dsn', p, k: 'crate', t: t0 + 2*HOUR + 15*MIN, end: t0 + 3*HOUR, c: 'mesh' }); setState(state);
      ok('…set up just before she goes in (10 min): that stay\'s setup to its end', crateSetup(p, t0 + 2*HOUR + 50*MIN).door === 'open' && crateSetup(p, t0 + 4*HOUR).door === 'unknown');
      state.log = state.log.filter(e => e.id !== 'dsl' && e.id !== 'dsn'); setState(state);
      ok('…an answer given inside a session holds for that session only', crateSetup(p, t0 + 100*MIN).door === 'closed' && crateSetup(p, t0 + 3*HOUR).door === 'unknown');
      state.log = L0; setState(state); }
    state.log.push({ p, k: 'cset', t: now - 10*MIN, door: 'closed', id: 'cs1' }); setState(state); camSet([], null); await wait(2);
    ok('never her historical manual answer: unknown with a "closed" answer in the list, and no door question', camDoorLine(p).replace(/<[^>]+>/g, '') === 'דלת: לא ידוע' && doorRead(p, 'crate_door').kind === 'unknown' && camjDoorAsk(p) === null && state.log.some(e => e.id === 'cs1'));
    ok('…the manual answer is kept in the data (training) but not listed in the history or the export (owner 03.12)', unlisted(state.log.find(e => e.id === 'cs1')) && !entriesIn(p, now - HOUR, now + MIN).some(e => e.id === 'cs1') && !logText(p, now - HOUR, now + MIN).includes('דלת'));
    state.log = state.log.filter(e => e.id !== 'cs1'); setState(state);
    ok('…the door reading never moves the door questions or sessions (camjDoorSpans unchanged)', JSON.stringify(camjDoorSpans(Date.now())) === JSON.stringify((camSet([], null), camjDoorSpans(Date.now()))));
    // SLEEP's retrospective window: a separate unconfirmed layer, only where the journal has no sleep; parts add up
    const d0 = sod(now).getTime(), SW = (built, eps) => ({ event_id: 'sr_night', kind: 'sleep_window', status: 'active', source: 'sleep_reconstruction', dog: 'kishmish', win: 'night', date: '', start_ms: d0 - 4*HOUR, end_ms: d0 + 8*HOUR, built_at: built, rule: 't', total_lo: 300, total_hi: 320, owner_min: 0, cam_lo: 100, cam_hi: 120, unknown_min: 10, awakenings: 3, coverage: .9, eps });
    reset('shai', p); seed([{ ...K0, k: 'sleep', t: d0 - 3*HOUR, end: d0 - HOUR }]); pet = p; view = 'now';
    const n1 = JSON.stringify(state.log), wb0 = JSON.stringify(wakeBy(p)), so0 = JSON.stringify(typeof sleepOn === 'function' ? sleepOn(p, 30*MIN) : 0);
    camSet([SW(now - HOUR, [[d0 - 2*HOUR, d0 - 2*HOUR + 5*MIN, d0 - 30*MIN, d0 - 25*MIN, 80, 90, 'camera'], [d0 + HOUR, d0 + HOUR, d0 + 2*HOUR, d0 + 2*HOUR, 60, 60, 'camera']])], null); await wait(2);
    { const N = sleepSumParts(p, d0 - 4*HOUR, d0 + 8*HOUR), t = N && N.ax.tot, sum = t ? Object.values(t).reduce((x, y) => x + y, 0) : 0;
      ok('sleep summary: the journal sleep counts as "logged", the camera only where the journal has none (no double count) ' + JSON.stringify(t && Object.fromEntries(Object.entries(t).map(([k, v]) => [k, Math.round(v / MIN)]))),
        !!N && Math.abs((t.own || 0) - 2*HOUR) < MIN && Math.abs((t.scam || 0) - (30*MIN + Math.min(HOUR, Math.max(0, now - (d0 + HOUR))))) < 2*MIN);
      ok('…every minute counted once: the parts add up to the window (up to now)', Math.abs(sum - (Math.min(d0 + 8*HOUR, now) - (d0 - 4*HOUR))) < 2000);
      const h = sleepSumHTML(p, d0); ok('…the card shows the camera layer as unconfirmed, with SLEEP\'s own range', /לא אושר/.test(h) && /300–320/.test(h)); }
    ok('…nothing written; wake-by and the sleep model unchanged', JSON.stringify(state.log) === n1 && JSON.stringify(wakeBy(p)) === wb0 && JSON.stringify(typeof sleepOn === 'function' ? sleepOn(p, 30*MIN) : 0) === so0);
    camSet([SW(now - 40*HOUR, [[d0 - 2*HOUR, d0 - 2*HOUR, d0 - 30*MIN, d0 - 25*MIN, 80, 90, 'camera']])], null); await wait(2);
    { const N = sleepSumParts(p, d0 - 4*HOUR, d0 + 8*HOUR); ok('…a window built more than 36 h ago is not shown at all', !!N && !(N.ax.tot.scam) && !/300–320/.test(sleepSumHTML(p, d0))); }
    done();
  } catch(e){ crashed(e); }
})();
