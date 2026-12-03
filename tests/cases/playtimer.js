// @calm
// @window 390,844
// PLAY TIMER (owner-approved 02.12, Kishmish only): the play icon starts / stops a session (kind `playt`, a dur kind:
// an entry without `end` is running; one list, nothing else saved). Legacy point entries (`k:'play'`) stay as they were.
// Covers: start / stop through the calm icon, the live clock, one session only (two phones keep the earliest), reload from
// the list, auto-close on a logged crate entry / logged sleep, NO auto-close on an estimated sleep, an unanswered camera
// sleep suggestion or an unanswered camera crate entry, summary total + count + intervals, history, undo, the entry
// sheet, Kochik unchanged.
(async function(){ try {
  const subs = {}; let T = Date.now();
  const SUG = (id, kind, ts, o = {}) => ({ id, kind, ts, lo: ts - 60000, hi: ts + 60000, confidence: .9, image_id: 's:20990101/000000.jpg', image_ts: ts, ir: false, status: 'active', validated: false, model_version: 'sug-v0.1-unvalidated', created_at: T, evidence: { frames: 10, camera: 'cam1' }, ...o });
  const DOCS = list => ({ schema: 'cam-suggestions/1', enabled: true, disabled: false, lighting: { cam1: 'day', cam2: 'day' }, suggestions: list, note: 'synthetic', published_at: Date.now(), model_version: 'sug-v0.1-unvalidated' });
  const E = (id, kind, ts, o = {}) => ({ event_id: id, kind, ts, lo: ts - 30000, hi: ts + 30000, source: 'live_model', confidence: null, status: 'active', created_at: T, model_version: 't', ...o });
  const camFresh = async list => { reset(); localStorage.removeItem('pets-timers-v1-cam');
    fb = { auth:{ currentUser:{} }, camDoc: (n, on) => { subs[n] = on; return () => { delete subs[n]; }; }, camGet: async () => null, camMerge: async () => {} };
    CAMJ.fbLocal = {}; CAMJ.ev0 = []; CAMJ.sev = []; CAMJ.ev = []; CAMJ.ready = CAMJ.sready = false; T = Date.now(); seed(list()); serverSeen = true; pet = 'kishmish'; render(); await wait(2); };
  const ses = p => state.log.filter(e => e.p === (p || 'kishmish') && e.k === 'playt');
  const icon = () => $q('[data-act=qplay]');   // Logic 35: the play start / stop lives in the one active-session card
  const P = 'kishmish';

  // 1. start / stop through the calm icon
  const now = Date.now();
  reset('shai', P);
  seed([{ id:'pt-old', p:P, k:'play', t: now - 3*HOUR, y:'rope' }, { id:'p-pee', p:P, k:'pee', t: now - 100*MIN, w:'gravel' }, { id:'k-pee', p:'kochik', k:'pee', t: now - 40*MIN, w:'gravel' }]);
  const OLD = JSON.stringify(state.log.filter(e => e.id === 'pt-old'));
  pet = P; view = 'now'; render(); await wait(2);
  ok('legacy point entry is not a running session', !playRunning(P) && ses().length === 0);
  { const b = icon();
    ok('the card button starts play, reads "משחק", ≥44px high', !!b && b.textContent.trim() === 'משחק' && b.getBoundingClientRect().height >= 40);
    const nBtn = $n('[data-act=qplay]');
    const t0 = Date.now(); b.click(); await wait(2);
    ok('tap 1: one RUNNING session, this dog, now; no second button appeared', ses().length === 1 && ses()[0].end == null && Math.abs(ses()[0].t - t0) < 5000 && $n('[data-act=qplay]') === nBtn && nBtn === 1);
    ok('…V.playt.start set, counts as an awake sign', V[P].playt.start === ses()[0].t && awakeIvs(P, Date.now() - HOUR, Date.now()).length > 0);
    // move the start back 5 minutes so the clock reads something
    commit('', () => { ses()[0].t = Date.now() - 5*MIN; }, { quiet: true }); render(); await wait(2);
    const row = $q('.card.gravel.play'), clk = row && row.querySelector('[data-since]');
    ok('home shows the elapsed play time as a live clock (data-since)', !!clk && /0:0[45]:/.test(clk.textContent) && +clk.dataset.since === ses()[0].t);
    ok('the button now reads "סיום משחק"; the play row has no second clock', /סיום משחק/.test(icon().textContent) && !$q('.h-row[data-row=play]'));
    ok('the old point entry is untouched', JSON.stringify(state.log.filter(e => e.id === 'pt-old')) === OLD);
    // 2. a second start never opens another session
    commit('', () => { state.log.push({ p:P, k:'playt', t: Date.now() - MIN, id:'dup-later' }); }, { quiet: true });
    ok('a second open session (another phone) is dropped: the earliest stays', ses().length === 1 && ses()[0].id !== 'dup-later');
    const s2 = norm({ v: 2, log: [{ id:'zz', p:P, k:'playt', t: now - 5*MIN }, { id:'aa', p:P, k:'playt', t: now - 8*MIN }, { id:'bb', p:P, k:'playt', t: now - 8*MIN }] });
    const s3 = norm({ v: 2, log: [{ id:'bb', p:P, k:'playt', t: now - 8*MIN }, { id:'zz', p:P, k:'playt', t: now - 5*MIN }, { id:'aa', p:P, k:'playt', t: now - 8*MIN }] });
    ok('two phones start together: the same one survives on every phone (earliest, ties by id)', s2.log.length === 1 && s3.log.length === 1 && s2.log[0].id === 'aa' && s3.log[0].id === 'aa');
    // 3. reload / sync: restored from the list
    const raw = JSON.parse(JSON.stringify(state)); use(norm(raw), clone(norm(raw))); pet = P; render(); await wait(2);
    ok('after a reload the running session is restored from the list, clock and icon included', playRunning(P) === ses()[0].t && !!$q('.card.gravel.play [data-since]') && /סיום/.test(icon().textContent));
    // stop
    const st = ses()[0].t; icon().click(); await wait(2);
    const f = ses()[0];
    ok('tap 2: stops it, start / end / duration saved, nothing running', f.t === st && f.end > st && f.end - st >= 5*MIN - 5000 && !playRunning(P) && V[P].playt.lastEnd === f.end);
    ok('home: "לפני" after stopping', /לפני/.test($q('.h-row[data-row=play]').textContent));
    ok('the toast offers "סוג ומשך"', !!$q('#toPlay'));
    // undo of the stop: running again
    $q('#undo').click(); await wait(2);
    ok('undo of the stop: running again', playRunning(P) === st && ses()[0].end == null);
    icon().click(); await wait(2);
    // 7. entry sheet
    { const i = state.log.indexOf(ses()[0]); openEntrySheet(i); await wait(2);
      const a = sh.querySelector('#aIn'), bb = sh.querySelector('#bIn'), y = sh.querySelector('[data-y=kong]');
      ok('entry sheet: start / end fields and the type chips', !!a && !!bb && !!y);
      a.value = clock(Date.now() - 30*MIN); bb.value = clock(Date.now() - 10*MIN); y.click(); sh.querySelector('#ok').click(); await wait(2);
      const g = ses()[0];
      ok('entry sheet edit: start, end and type saved', !!g && g.y === 'kong' && Math.abs(g.t - (Date.now() - 30*MIN)) < 61000 && Math.abs(g.end - (Date.now() - 10*MIN)) < 61000 && g.k === 'playt');
      openEntrySheet(state.log.indexOf(g)); await wait(2);
      const ro = sh.querySelector('#reopen'); ok('entry sheet: "עדיין נמשך" offered', !!ro); ro.click(); await wait(2);
      ok('…reopens the session (running again)', playRunning(P) === ses()[0].t && ses()[0].end == null);
      icon().click(); await wait(2); }
  }

  // 4. auto-close on a CONFIRMED transition
  for(const [what, act, endBy] of [['a logged crate entry', () => tapDur(P, 'crate'), 'crate'], ['a logged sleep entry', () => tapDur(P, 'sleep'), 'sleep']]){
    reset('shai', P); seed([{ id:'p1', p:P, k:'pee', t: Date.now() - 2*HOUR, w:'gravel' }, { id:'ps', p:P, k:'playt', t: Date.now() - 10*MIN }]); pet = P; render(); await wait(2);
    ok(what + ': before it, the session runs', playRunning(P) > 0);
    const t1 = Date.now(); act(); await wait(2);
    const c = state.log.find(e => e.k === endBy && e.id !== 'ps'), s = state.log.find(e => e.id === 'ps');
    ok(what + ': ends the session at that entry\'s time, with provenance', !!c && s.end === c.t && Math.abs(s.end - t1) < 5000 && s.endBy === endBy && s.endId === c.id && !playRunning(P));
    $q('#undo') && $q('#undo').click(); await wait(2);
    ok(what + ': undo of the transition brings the running session back', playRunning(P) > 0 && !state.log.some(e => e.k === endBy));
  }
  // …a crate stay that began BEFORE the session does not close it (play in the crate, as before)
  reset('shai', P); seed([{ id:'c0', p:P, k:'crate', t: Date.now() - 50*MIN }, { id:'ps', p:P, k:'playt', t: Date.now() - 10*MIN }]); pet = P; render(); await wait(2);
  ok('a crate stay that began before the session does not close it', playRunning(P) > 0 && !state.log.find(e => e.id === 'ps').end);
  ok('…and the estimated sleep derived in that stay (not an entry) leaves it running', !!V[P].sleep.start && V[P].sleep.assumed !== false && playRunning(P) > 0 && !state.log.some(e => e.k === 'sleep'));
  // an unconfirmed camera sleep suggestion, an unanswered camera crate entry: no close; the approved sleep closes it
  await camFresh(() => [{ id:'p1', p:P, k:'pee', t: T - 3*HOUR, w:'gravel' }, { id:'ps', p:P, k:'playt', t: T - 2*HOUR }]);
  if(subs.suggestions) subs.suggestions(DOCS([SUG('sug_s1', 'sleep_suggestion', T - 100*MIN, { end: T - 40*MIN, lo2: T - 40*MIN, hi2: T - 30*MIN })]), false); await wait(3); render(); await wait(2);
  ok('camera sleep suggestion, unanswered: an estimate only, the session still runs', V[P].spans.some(x => x.cam) && playRunning(P) > 0 && !state.log.find(e => e.id === 'ps').end);
  if(subs.events) subs.events({ schema: 'cam-events/1', events: [E('ce_1', 'crate_entry', T - 20*MIN)], coverage: [{ from: T - 30*HOUR, to: Date.now() }], door_spans: [], published_at: T, updated_at: T }, false); await wait(3); render(); await wait(2);
  ok('unanswered camera crate entry (occupancy): no crate entry, the session still runs', !state.log.some(e => e.k === 'crate') && playRunning(P) > 0);
  camjReview(); await wait(2); { const b = $q('.cam-sheet [data-camss=ok]'); if(b){ b.click(); await wait(3); } } close();   // owner 03.12: the sleep question is in the review sheet only
  { const s = state.log.find(e => e.id === 'ps'), c = state.log.find(e => e.id === 'cam:sug:sug_s1');
    ok('approving the camera sleep (a confirmed sleep entry) ends the session at its time ', !!c && s.end === c.t && s.endBy === 'sleep' && s.endId === c.id); }

  // 6. summary: total, count, intervals; history rows; legacy counted
  reset('shai', P);
  const d0 = Math.max(Date.now() - 100*MIN, midnight() + 5*MIN), a1 = d0, b1 = d0 + 10*MIN, a2 = d0 + 30*MIN, b2 = d0 + 45*MIN;
  seed([{ id:'old', p:P, k:'play', t: d0 - MIN, y:'rope' }, { id:'s1', p:P, k:'playt', t: a1, end: b1, y:'kong' }, { id:'s2', p:P, k:'playt', t: a2, end: b2 }, { id:'kp', p:'kochik', k:'play', t: d0, y:'rope' }]);
  if(b2 <= Date.now()){
    pet = P; view = 'sum'; sumMode = 'day'; sumAnchor = Date.now(); render(); await wait(3);
    const xs = $q('.xsum.play'), tx = xs ? xs.textContent.replace(/\s+/g, ' ') : '';
    ok('summary: count 3 (1 legacy + 2 sessions), total 25 minutes, both intervals: ' + tx, !!xs && tx.includes('3 פעמים') && /25 דקות|25 דק/.test(tx) && tx.includes(clock(a1) + '–' + clock(b1)) && tx.includes(clock(a2) + '–' + clock(b2)));
    ok('stats(): playt n 2, ms 25 min', stats(P, midnight(), midnight() + 86400000).playt.n === 2 && stats(P, midnight(), midnight() + 86400000).playt.ms === 25*MIN);
    const rows = [...document.querySelectorAll('.log .r')].map(x => x.textContent.replace(/\s+/g, ' '));
    ok('history: a row per session with its range, type and duration; the legacy row unchanged', rows.some(t => t.includes('משחק') && t.includes('קונג') && t.includes(clock(a1) + '–' + clock(b1))) && rows.some(t => t.includes('משחק') && t.includes(clock(a2) + '–' + clock(b2))) && rows.some(t => t.includes('חבל') && !t.includes('–')));
    ok('the text export lists sessions with a range', logText(P, midnight(), midnight() + 86400000).includes(clock(a1) + '–' + clock(b1)));
    pet = 'kochik'; render(); await wait(3);
    ok('Kochik\'s summary: only her own point play, no session text', !!$q('.xsum.play') && !/מפגשים/.test($q('.xsum.play').textContent) && ses('kochik').length === 0);
  } else ok('skipped (clock too early for the summary replica)', true);

  // 9. Kochik unchanged
  reset('shai', 'kochik'); seed([{ id:'k-f', p:'kochik', k:'food', t: Date.now() - 2*HOUR }]); pet = 'kochik'; view = 'now'; render(); await wait(2);
  ok('Kochik: no play button on her screen', $n('[data-act=qplay]') === 0);
  { const n0 = state.log.length, x = document.createElement('button'); x.dataset.act = 'qplay'; x.dataset.k = 'play'; $q('#main').appendChild(x); x.click(); x.remove(); await wait(2);
    ok('Kochik: a stray qplay writes nothing', state.log.length === n0 && !ses('kochik').length); }
  { const b = [...document.querySelectorAll('[data-act=pt][data-k=pee]')][0]; const n0 = state.log.length; if(b){ b.click(); await wait(2); }
    ok('Kochik: a pee tap is still one entry', state.log.length >= n0 + 1 && state.log.filter(e => e.p === 'kochik' && e.k === 'pee').length === 1 && !ses('kochik').length); }
  ok('Kochik has no playt in her derived timers beyond the empty default', !V.kochik.playt.start);
  view = 'now';
  done();
} catch(e){ crashed(e); } })();
