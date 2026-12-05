// @calm
// @window 390,844
// @phone true
// Owner 03.12 ("This screen is still unacceptable. Kishmish is simply sleeping"; times-only replica of her 10:19 screen):
// the camera's sleep model had her asleep since 09:59, the live sleep reading said UNKNOWN, an exit at 10:29 was followed by
// a new crate entry at 10:31. The screen said "לא ידוע · ברישום: כנראה ישנה · המצלמה: לא בכלוב", "זמן החופש נגמר", the meal
// arithmetic and "הערכת מצלמה, לא מאומת". Now: one resolved state, "ישנה", one recommendation, nothing contradictory.
(async function(){ try {
  const P = 'kishmish', subs = {}; let T = Date.now();
  const SUG = (id, ts, o = {}) => ({ id, kind:'sleep_suggestion', ts, lo: ts - 60000, hi: ts + 60000, confidence: .67, image_id: 's:20990101/000000.jpg', image_ts: ts, ir: false,
    status: 'active', validated: false, model_version: 'sug-v0.1-unvalidated', created_at: T, evidence: { frames: 10, camera: 'cam1' }, ...o });
  const EV = (id, kind, ts) => ({ event_id: id, kind, ts, lo: ts - 30000, hi: ts, source: 'live_model', confidence: 0.95, status: 'active', model_version: 't', created_at: T });
  reset('shai', P); FOLD.clear(); CALM_DETAIL = false; localStorage.removeItem('pets-timers-v1-cam'); CAMJ.fbIn = true;
  fb = { auth:{ currentUser:{ uid:'t' } }, camDoc: (n, on) => { subs[n] = on; return () => { delete subs[n]; }; }, camGet: async () => null, camMerge: async () => {} };
  CAMJ.fbLocal = {}; CAMJ.ev0 = []; CAMJ.sev = []; CAMJ.ev = []; CAMJ.ready = CAMJ.sready = false; T = Date.now();
  seed([{ p:P, k:'food', t: T - 125*MIN }, { p:P, k:'poop', t: T - 110*MIN, w:'gravel', q:'ok' }, { p:P, k:'pee', t: T - 25*MIN, w:'gravel' }]);
  serverSeen = true; pet = P; view = 'now'; render(); await wait(2);
  if(subs.feedback) subs.feedback({ decisions: {} }, false);
  if(subs.events) subs.events({ schema:'cam-events/1', events: [EV('x1', 'crate_exit', T - 12*MIN), EV('e1', 'crate_entry', T - 10*MIN)], coverage: [{ from: T - 30*HOUR, to: T }], door_spans: [], published_at: T, updated_at: T }, false);
  if(subs.suggestions) subs.suggestions({ schema:'cam-suggestions/1', enabled: true, disabled: false, lighting:{ cam1:'day', cam2:'day' }, suggestions: [SUG('sug_z1', T - 20*MIN)], note:'synthetic', published_at: T, model_version:'sug-v0.1-unvalidated' }, false);
  CAMS.status = { checked_at: T - 20000, crate_now: { status:'positive', capture_ts: T - 30000, sleep: { state:'unknown', basis:'camera_unconfirmed', scored_at: T - 40000, rule:'R-STILL-EARLY/1', light:'ir' } } };
  await wait(3); render(); await wait(3);
  const n0 = state.log.length, cs = currentState(P), V_ = el => el ? el.innerText.replace(/\s+/g, ' ').trim() : '';
  ok('the resolver: asleep (an older exit never beats the newer entry; UNKNOWN never ends it) (' + JSON.stringify(cs).slice(0, 160) + ')', cs.state === 'asleep' && !cs.conflicts.length);
  const now = V_(document.querySelector('.h-now'));
  // owner 05.12 evening (sleep card): the state "ישנה", the elapsed sleep under it
  ok('"עכשיו" says simply "ישנה" with the elapsed sleep (owner 05.12) (' + now + ')', /^עכשיו ישנה \d+ דקות/.test(now) && !/לא ידוע|לא בכלוב|כנראה ישנה|לא אושר/.test(now));
  const nx = document.querySelector('.h-next');
  ok('no routine advice while she sleeps (owner 05.12: the home says what she is doing) (' + V_(nx) + ')', !nx || !/נותנים לה לישון/.test(V_(nx)));
  ok('no free-time, routine or meal arithmetic lines', !/זמן החופש|יעברו|חזרה לשגרה/.test(V_(document.querySelector('#main .h'))));
  // owner 05.12 evening: the sleep card replaces the sleep row — today's total and the wake button on the card, the provenance small
  const sl = document.querySelector('.h-now .slpc');
  ok('sleep card: no separate sleep row, today\'s total, the wake button kept, no "לא מאומת" visible (' + V_(sl) + ')', !document.querySelector('.h-row[data-row="sleep"]') && !!sl && /שינה היום/.test(V_(sl)) && !/לא מאומת/.test(V_(sl)) && !!sl.querySelector('[data-act="dur"][data-k="sleep"]'));
  ok('…the provenance is said (small line or its fold)', !!sl && /הערכת מצלמה/.test(sl.textContent));
  ok('no camera sleep line, no sleep confirmation question', !document.querySelector('.camsl') && !document.querySelector('[data-camss]') && !stillAsleep(P));
  ok('nothing written', state.log.length === n0);
  fb = null; CAMJ.ready = CAMJ.sready = false; CAMJ.ev = []; CAMJ.ev0 = []; CAMJ.sev = []; CAMS.status = null; done();
} catch(e){ crashed(e); } })();
