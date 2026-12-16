// @calm
// @window 390,844
// @phone true
// Owner 15.12: CAM2 comes back one function at a time (occupancy / rest now / rest statistics / wake alarm), each independent;
// eating and drinking stay off; the wake alarm reads OFF until its own switch; CAM3 never changes.
(async function(){
  try {
    const now = Date.now(), p = 'kishmish';
    const only = (...on) => { Object.keys(CAM2).forEach(k => CAM2[k] = on.includes(k)); };
    const kinds = { occ: ['crate_entry', 'crate_exit', 'crate_presence', 'door_now', 'pen_presence'], rest: ['crate_activity', 'sleep_onset', 'sleep_wake'], restStats: ['sleep_window'], bowl: ['eating_seen', 'drinking_seen', 'food_seen', 'water_seen'] };
    const ev = k => camjFlag({ kind: k, status: 'active', source: 'camera', ts: now });
    const full = () => ({ checked_at: now, published_at: now, door_now: { value: 'open' }, crate_now: { status: 'positive', occupancy: 'occupied', basis: 'cam2', occupant: 'kishmish', sleep: { state: 'asleep' }, sleep_estimate: { at: now }, sleep_cam2_experimental: { state: 'asleep', at: now }, wake_e1: { ready: true } } });
    reset('shai', p);
    CAM_FEATURES.foodWaterEvents = true;   // food_seen / water_seen also need this older §12c switch (off live); here only CAM2's own gate is checked
    for(const f of Object.keys(kinds)){
      only(f);
      for(const [g, L] of Object.entries(kinds)) for(const k of L) ok(f + ' on → ' + k + (g === f ? ' kept' : ' dropped'), ev(k) === (g === f));
      ok(f + ' on → CAM3 kept', ev('gravel_presence') === true);
    }
    CAM_FEATURES.foodWaterEvents = false;
    // events doc lists, per switch
    only('rest'); let v = cam2Cut({ moves: [1], pen: [1], bowl: [1], cpres: [1], door: { v: 1 }, sleepw: [1], pres: [7] });
    ok('rest: movement kept, occupancy / bowl / stats cut', v.moves.length === 1 && !v.pen.length && !v.cpres.length && v.door === null && !v.bowl.length && !v.sleepw.length && v.pres[0] === 7);
    only('occ'); v = cam2Cut({ moves: [1], pen: [1], bowl: [1], cpres: [1], door: { v: 1 }, sleepw: [1] });
    ok('occ: presence / door / pen kept, movement cut', !v.moves.length && v.pen.length === 1 && v.cpres.length === 1 && v.door && !v.bowl.length);
    only('restStats'); v = cam2Cut({ moves: [1], sleepw: [1], bowl: [1] });
    ok('restStats: sleep windows only', v.sleepw.length === 1 && !v.moves.length && !v.bowl.length);
    // camera/status
    only('rest'); let s = cam2Status(full());
    ok('rest only: crate_now = the sleep blocks, no occupancy / door / wake', s.crate_now && s.crate_now.sleep && s.crate_now.sleep_cam2_experimental && !('status' in s.crate_now) && !('occupant' in s.crate_now) && !s.crate_now.wake_e1 && !s.door_now);
    only('wake'); s = cam2Status(full());
    ok('wake only: crate_now = wake_e1 only', s.crate_now && s.crate_now.wake_e1 && Object.keys(s.crate_now).length === 1);
    only('occ'); s = cam2Status(full());
    ok('occ only: occupancy + door kept, sleep / wake cut', s.crate_now.status === 'positive' && s.crate_now.occupant === 'kishmish' && s.door_now && !s.crate_now.sleep && !s.crate_now.wake_e1);
    only(); s = cam2Status(full());
    ok('all off: no crate_now, no door', !s.crate_now && !s.door_now && s.checked_at === now);
    // occupancy off: no camera crate state, no blind "unknown" from a rest-only crate_now
    only('rest'); CAMS.status = cam2Status(full());
    ok('rest only: no camera crate occupancy, not blind', camCrateNow(p) === null && camCrateBlind() === false);
    // wake alarm stays OFF until its own switch, whatever else is on
    only('occ', 'rest', 'restStats'); CAMS.status = cam2Status(full());
    const e = wakeE1(p); ok('wake off with the rest on [' + (e && e.txt) + ']', e && e.st === 'disabled');
    // SLEEP 15.12: wake_e1 state 'disabled' reads OFF before any staleness rule
    only('wake'); CAMS.status = { checked_at: now - 3600000, published_at: now - 3600000, crate_now: { wake_e1: { state: 'disabled', at: now - 3600000 } } };
    const d = wakeE1(p); ok('SLEEP disabled → off, not unknown [' + (d && d.txt) + ']', d && d.st === 'disabled' && /כבוי/.test(d.txt));
    // SLEEP 15.12: the provisional night alarm is labelled on every state; off while its switch is off; disarmed reads not armed
    const we = o => { CAMS.status = { checked_at: now, published_at: now, crate_now: { wake_e1: { at: now, ready: false, operational: false, reason: 'not_armed_by_owner', state: 'disarmed', provisional: true, alarm_mode: 'provisional_high_sensitivity', ...o } } }; return wakeE1(p, now); };
    only('wake'); let pv = we({});
    ok('provisional disarmed → off, not armed, labelled [' + pv.txt + ']', pv.st === 'off' && /לא הופעל/.test(pv.txt) && /זמני/.test(pv.txt) && /IR/.test(pv.txt));
    pv = we({ switch_on: false }); ok('CAMERA shape (switch_on false, not_armed_by_owner) → not armed [' + pv.txt + ']', pv.st === 'off' && /לא הופעל/.test(pv.txt) && !/כבוי/.test(pv.txt));
    pv = we({ state: 'armed', ready: true, operational: true, reason: 'ok' }); ok('provisional armed ready → labelled [' + pv.txt + ']', pv.st === 'ready' && /זמני/.test(pv.txt));
    pv = we({ state: 'armed', operational: true, reason: 'ok' }); ok('provisional armed waiting → labelled', pv.st === 'wait' && /זמני/.test(pv.txt));
    pv = we({ state: 'armed', reason: 'motion_feed_stale' }); ok('provisional motion_feed_stale → no motion data [' + pv.txt + ']', pv.st === 'off' && /אין נתוני תנועה/.test(pv.txt) && /זמני/.test(pv.txt));
    pv = we({ state: 'armed', reason: 'rule_state_stale' }); ok('provisional rule_state_stale said', /מצב הכלל לא מעודכן/.test(pv.txt));
    pv = we({ state: 'armed', operational: true, provisional: false }); ok('not provisional → no label', !/זמני/.test(pv.txt));
    CAMS.status.checked_at = CAMS.status.published_at = now - 3600000; CAMS.status.crate_now.wake_e1.provisional = true; pv = wakeE1(p, now);
    ok('provisional stale → unknown, still labelled', pv.st === 'unknown' && /זמני/.test(pv.txt));
    only(); pv = we({ state: 'armed', ready: true, operational: true }); ok('wake switch off → off, no provisional label', pv.st === 'disabled' && !/זמני/.test(pv.txt));
    // owner 15.12 evening: no camera sleep-suggestion question without sleepAsk, whatever else is on; her reviewed sleep still imports
    only('occ', 'rest', 'restStats', 'wake');
    ok('sleepAsk off → sleep suggestion dropped', camjFlag({ kind: 'sleep_onset', sug: true, source: 'live_model', status: 'active', ts: now }) === false);
    ok('sleepAsk off → her reviewed sleep kept', camjFlag({ kind: 'sleep_onset', sug: true, source: 'owner_review', status: 'active', ts: now }) === true);
    only('rest', 'sleepAsk'); ok('sleepAsk on → sleep suggestion kept', camjFlag({ kind: 'sleep_onset', sug: true, source: 'live_model', status: 'active', ts: now }) === true);
    // owner 15.12 evening: crate entry / exit are never a question without crateAsk
    only('occ', 'rest', 'restStats', 'wake'); ok('crateAsk off → crate entry is occupancy only', camjNoAsk({ kind: 'crate_entry', source: 'live_model', status: 'active', ts: now }) === true);
    only('occ', 'crateAsk'); ok('crateAsk on → crate entry can be asked', camjNoAsk({ kind: 'crate_entry', source: 'live_model', status: 'active', ts: now }) === false);
    // owner 15.12 evening (her 16:30 screen said "לא ידוע" while CAM2 read her awake): an unknown headline takes CAM2's awake / resting
    { const sx = (st, o = {}) => { CAMS.status = { checked_at: now, published_at: now, crate_now: { sleep_cam2_experimental: { state: st, since: now - 10*60000, at: now - 5000, observed_at: now - 5000, validated: false, ...o } } }; };
      only('occ', 'rest', 'restStats', 'wake'); const U = { state: 'unknown' };
      sx('awake'); let h = sxHead(p, U, now); ok('awake → "ערה · כנראה בכלוב (הערכה…)" [' + h + ']', /^ערה · כנראה בכלוב/.test(h) && /הערכה/.test(h));
      sx('resting'); h = sxHead(p, U, now); ok('resting → "במנוחה · כנראה בכלוב" [' + h + ']', /^במנוחה · כנראה בכלוב/.test(h) && /במנוחה/.test(sleepExpText(sleepExp(p, now), now)));
      ok('a known state is never replaced', sxHead(p, { state: 'awake' }, now) === '');
      sx('asleep'); ok('asleep is the sleep card\'s, not this', sxHead(p, U, now) === '');
      sx('awake', { at: now - 10*60000, observed_at: now - 10*60000 }); ok('stale → stays unknown', sxHead(p, U, now) === '');
      sx('awake'); only('occ'); ok('rest switch off → nothing', sxHead(p, U, now) === '');
      only('rest'); sx('awake'); ok('occupancy off → no "בכלוב"', /^ערה/.test(sxHead(p, U, now)) && !/בכלוב/.test(sxHead(p, U, now)));
      // owner 16.12 (direct): no motion with occupancy unverified = UNKNOWN — no sleep, no duration, no motion-only "last known asleep"
      only('occ', 'rest', 'restStats', 'wake'); sx('asleep', { since: now - 40*60000 }); sleepExp(p, now);
      for(const why of ['no_motion_occupancy_unknown', 'rest_motion_only_occupancy_unverified']){
        sx('unknown', { why, since: null, confidence: 0 }); const x = sleepExp(p, now), t = sleepExpText(x, now), h = sxHead(p, U, now), html = sleepExpHTML(p, now);
        ok(why + ' → no-motion line [' + t + ']', x.nomo && t === SX_NOMO && h === SX_NOMO && html.includes(SX_NOMO));
        ok(why + ' → no sleep / duration / last known', !/ישנה|data-words|ידוע לאחרונה/.test(t + h + html) && x.since === null && x.last === null);
        SLEEP_MON_NOTE = true; ok(why + ' → not "monitoring unavailable"', sleepMonOff(p, now) === false && !sleepExpHTML(p, now).includes(SLEEP_MON_TXT)); SLEEP_MON_NOTE = false;
        ok(why + ' → no live sleep estimate', camSleepEstRaw(now) === null || camSleepEstRaw(now).state !== 'probable_sleep');
      }
      // owner 16.12 18:2x: SLEEP's new whys — concise lines, no last-known sleep, monitoring not "unavailable"
      for(const [why, txt] of [['occupancy_unknown', 'מצב שינה לא ידוע'], ['settling', 'מצב שינה לא ידוע'], ['motion_occupancy_unknown', 'מצב שינה לא ידוע'], ['moving_in_cage', 'זזה בכלוב'], ['cage_looks_empty', 'הכלוב ריק']]){
        sx('asleep', { since: now - 40*60000 }); sleepExp(p, now);
        sx('unknown', { why, since: why.includes('motion') || why === 'moving_in_cage' ? now - 9*60000 : null, confidence: 0 }); const x = sleepExp(p, now), t = sleepExpText(x, now), h = sxHead(p, U, now), html = sleepExpHTML(p, now);
        ok(why + ' → "' + txt + '" [' + t + ' | ' + h + ']', t === txt && h === txt && html.includes(txt) && !/ישנה|ידוע לאחרונה|data-words/.test(t + h + html));
        SLEEP_MON_NOTE = true; ok(why + ' → monitoring works, no "unavailable"', sleepMonOff(p, now) === false && !sleepExpHTML(p, now).includes(SLEEP_MON_TXT)); SLEEP_MON_NOTE = false;
        sx('unknown', { why, since: null, at: now - 7*60000, observed_at: now - 7*60000 }); ok(why + ' stale → not said as now', sleepExpText(sleepExp(p, now), now) !== txt);
      }
      sx('unknown', { why: 'motion_unknown', since: null }); SLEEP_MON_NOTE = true; ok('motion_unknown → monitoring not working', sleepMonOff(p, now) === true); SLEEP_MON_NOTE = false;
      sx('unknown', { why: 'rule_state_stale', since: null }); ok('other unknown why unchanged', !sleepExp(p, now).nomo && sleepExpText(sleepExp(p, now), now) !== SX_NOMO);
      CAMS.status = null; }
    // the auto-sleep writer needs its own switch
    only('occ', 'rest', 'restStats', 'wake'); const n0 = state.log.length; SLEEP_AUTO_ON = () => true; sleepAutoRun(); SLEEP_AUTO_ON = () => false;
    ok('auto sleep: nothing without its switch', state.log.length === n0);
    // manual food / water work with every switch off
    only(); reset('shai', p); only(); CAMS.status = null; render(); await wait(3);
    tapPoint(p, 'food'); tapPoint(p, 'water'); await wait(3);
    ok('manual food / water logged', state.log.some(x => x.k === 'food') && state.log.some(x => x.k === 'water'));
    done();
  } catch(e){ crashed(e); }
})();
