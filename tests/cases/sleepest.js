// @dayonly
// SLEEP's daytime sleep ESTIMATE and 14-day nap history (owner 05.12, direct): display only. Her live 10:47 case: CAM1 sees her in
// the crate, SLEEP's S0 estimate says probable sleep from 10:39 — the app said "לא ידוע אם ישנה". Probable / camera-confirmed /
// her own sleep are kept apart; nothing is written, asked or fed to a learner, wake-by or alarm. Phone and desktop, both designs.
(async function(){
  try {
    const p = 'kishmish', K0 = { p };
    const E = (id, kind, ts, o = {}) => ({ event_id: id, kind, ts, lo: ts - 30000, hi: ts, source: 'live_model', confidence: 0.95, status: 'active', model_version: 't', ...o });
    const T = s => (s || '').replace(/\s+/g, ' ');
    const screen = () => T((b => { b.querySelectorAll('script,style,template,pre,[hidden],.test-out,#t-out').forEach(x => x.remove()); return b.textContent; })(document.body.cloneNode(true)));
    const sleepTxt = () => T([...document.querySelectorAll('[data-row=sleep], #sec-rest .card, .camsl')].map(e => e.textContent).join(' | '));
    const setCam = (now, se, o = {}) => {
      const v = camjValid({ schema: 'cam-events/1', events: [E('e1', 'crate_entry', now - 20*MIN)], coverage: [{ from: now - 30*HOUR, to: now }], door_spans: [] });
      CAMJ.ev0 = v.ev; CAMJ.cov = v.cov; CAMJ.doors = v.doors; CAMJ.ready = true; CAMJ.fb = {}; CAMJ.fbLocal = {}; CAMJ.sev = []; CAMJ.sready = false; camjMerge();
      const w = now - (o.wAgo || 20000);
      CAMS.cnD = null; CAMS.status = { checked_at: w, published_at: w, crate_now: { status: 'positive', capture_ts: w - 10000, confidence: 0.9998, ...(se ? { sleep_estimate: { at: w - 5000, ...se } } : {}) } };
      setState(state); render(); };
    const SE = (now, o = {}) => ({ state: 'probable_sleep', onset_ms: now - 8*MIN, onset_basis: 'S0', stay_since_ms: now - 20*MIN, confirmed: false, light: 'day', basis: 'camera_model_unconfirmed',
      current_nap: { id: 'rn_' + (now - 8*MIN), onset_est: now - 8*MIN, onset_lo: now - 9*MIN, onset_hi: now - 8*MIN, end_open: true, live: true, state: 'probable_sleep', confirmed: false, minutes_so_far: 8 }, ...o });
    for(const phone of [true, false]){
      reset(); FAKE_PHONE = phone; FOLD.clear(); CALM_DETAIL = false; const now = Date.now(), tag = (phone ? 'phone' : 'desktop') + (V2 ? ' v2' : ' v1') + ': ';
      seed([{ ...K0, k:'pee', t: now - 30*MIN, w:'gravel' }, { ...K0, k:'food', t: now - 40*MIN }]);
      setCam(now, null);
      const pend0 = T((document.querySelector('.pend-fold') || {}).textContent), cs0 = JSON.stringify(currentState(p)), sp0 = JSON.stringify(V[p].spans), L0 = JSON.stringify(state.log), wb0 = JSON.stringify(wakeBy(p));
      ok(tag + 'no estimate: sleep unknown, nothing said about sleep from the camera', !/כנראה ישנה|הערכת מצלמה/.test(screen()));
      // 1. probable sleep (unconfirmed)
      setCam(now, SE(now));
      const at = clock(now - 8*MIN);
      ok(tag + '1. probable sleep: "כנראה ישנה מ־HH:MM" + "הערכת מצלמה, לא מאומת" (' + sleepTxt().slice(0, 160) + ')', sleepTxt().includes('כנראה ישנה') && sleepTxt().includes(at) && screen().includes('הערכת מצלמה, לא מאומת'));
      ok(tag + '…the "now" line says it too, never "לא ידוע אם ישנה"', screen().includes('כנראה ישנה כבר') && screen().includes('נרדמה בסביבות ' + at) && !/לא ידוע אם ישנה/.test(screen()));   // owner 05.12: elapsed from the onset
      ok(tag + '…display only: list, state, sleep spans and wake-by unchanged', JSON.stringify(state.log) === L0 && JSON.stringify(currentState(p)) === cs0 && JSON.stringify(V[p].spans) === sp0 && JSON.stringify(wakeBy(p)) === wb0);
      ok(tag + '…no question added (the pending section is exactly as without the estimate)', T((document.querySelector('.pend-fold') || {}).textContent) === pend0);
      // 2. the camera's own rule confirmed it: "ישנה", still the camera's
      setCam(now, SE(now, { confirmed: true, basis: 'camera_rule_confirmed' }));
      ok(tag + '2. camera-confirmed: "ישנה מ־HH:MM" without "כנראה", said as the camera\'s (not her journal)', sleepTxt().includes('ישנה') && !sleepTxt().includes('כנראה ישנה') && screen().includes('לפי כלל השינה של המצלמה, לא נרשם ביומן'));
      // 3. stirring
      setCam(now, SE(now, { state: 'stirring' }));
      ok(tag + '3. stirring: still "כנראה ישנה", with movement said', sleepTxt().includes('כנראה ישנה') && screen().includes('יש תנועה עכשיו'));
      // 4. a stale estimate (the status write is 7 min old) is not said
      setCam(now, SE(now), { wAgo: 7*MIN });
      ok(tag + '4. stale (status written 7 min ago): no estimate', !/כנראה ישנה|הערכת מצלמה/.test(screen()));
      // 5. her own sleep is authoritative: with it on the list the estimate is never said
      seed([{ ...K0, k:'pee', t: now - 30*MIN, w:'gravel' }, { ...K0, k:'food', t: now - 40*MIN }, { ...K0, k:'sleep', t: now - 6*MIN }]);
      setCam(now, SE(now));
      ok(tag + '5. her own sleep on the list: the estimate is not said (her entry wins)', !/הערכת מצלמה/.test(screen()) && sleepSaid(p));
      // 6. awake / not in the crate: nothing
      seed([{ ...K0, k:'pee', t: now - 30*MIN, w:'gravel' }]);
      setCam(now, SE(now, { state: 'awake_or_resting', onset_ms: null, current_nap: null }));
      ok(tag + '6. awake_or_resting: no sleep claim', !/כנראה ישנה|הערכת מצלמה/.test(screen()));
    }
    // 7. NAP HISTORY (camera/sleep_naps): validation, live-over-daily on id / overlap, her journal wins, counted once in the summary
    { reset(); FAKE_PHONE = true; const now = Date.now(), d0 = sod(now).getTime();
      const nap = (a, b, o = {}) => ({ id: 'rn_' + a, onset_est: a, onset_lo: a - 60000, onset_hi: a, end_est: b, end_lo: b, end_hi: b + 60000, end_open: false, minutes_min: (b - a) / 60000, minutes_max: (b - a) / 60000 + 2, status: 'reconstructed_only', owner_entries: [], ...o });
      const A = d0 + 9*HOUR, B = A + 40*MIN, C = d0 + 11*HOUR, D = C + 30*MIN, Lv = now - 8*MIN;
      const doc = { schema: 'sleep-naps-estimated/1', published_at: now - HOUR, window_from_ms: now - 14*86400000, s0_to_ms: now - HOUR, used_by_alarm: false, never_training_label: true,
        naps: [nap(A, B), nap(C, D), nap(Lv - 2*MIN, now - 3*MIN, { end_open: true, ongoing_at_run: true })] };
      ok('7. a doc that says used_by_alarm true / wrong schema is ignored', napsValid({ ...doc, used_by_alarm: true }) === null && napsValid({ ...doc, schema: 'x' }) === null);
      ok('…an item with a bad id is dropped', napsValid({ ...doc, naps: [{ ...nap(A, B), id: 'zz' }] }).naps.length === 0);
      CAM_NAPS = napsValid(doc);
      seed(A < now && C < now ? [{ ...K0, k:'sleep', t: C + 5*MIN, end: D - 5*MIN }] : []);
      setCam(now, SE(now, { current_nap: { id: 'rn_' + Lv, onset_est: Lv, onset_lo: Lv - 60000, onset_hi: Lv, end_open: true, live: true, state: 'probable_sleep', confirmed: false } }));
      const all = napsAll(p, now);
      ok('…the live nap wins over the overlapping daily one (one nap, the live id) ' + JSON.stringify(all.map(x => x.id)), all.filter(x => x.a >= now - 15*MIN).length === 1 && all.some(x => x.id === 'rn_' + Lv && x.live));
      if(C < now){
        ok('…a nap overlapping her own sleep entry is hers (annotation only)', all.find(x => x.id === 'rn_' + C).own === true && all.find(x => x.id === 'rn_' + A).own === false);
        const P = sleepSumParts(p, d0, now, now), m = (a, b) => P.ax.segs.filter(g => g.k === 'scam' && g.a < b && g.b > a).reduce((n, g) => n + Math.min(g.b, b) - Math.max(g.a, a), 0);
        const o = (a, b) => P.ax.segs.filter(g => g.k === 'own' && g.a < b && g.b > a).reduce((n, g) => n + Math.min(g.b, b) - Math.max(g.a, a), 0);
        ok('…summary: the reconstructed 09:00 nap counts as camera sleep (40 min)', Math.abs(m(A, B) - 40*MIN) < 2000);
        ok('…summary: during her own sleep the minutes are hers, never also the camera\'s (no double count)', m(C + 5*MIN, D - 5*MIN) === 0 && Math.abs(o(C + 5*MIN, D - 5*MIN) - 20*MIN) < 2000);
      }
      ok('…nothing written', !state.log.some(e => /^rn_|^cam/.test(e.id || '')) && state.log.length === (C < now ? 1 : 0));
      CAM_NAPS = null; }
    // 8. LIVE 05.12 ~11:35 replica (times only): status written 268 s ago, capture 13.6 s before the write, the estimate 20.7 s before it;
    // SLEEP's rule confirmed the nap; current_nap onset 10:39 (56 min ago), onset_ms 10 min later. Phone and desktop must say "ישנה מ־<nap onset>".
    for(const phone of [true, false]){
      reset(); FAKE_PHONE = phone; FOLD.clear(); CALM_DETAIL = false; const now = Date.now(), w = now - 268000, on = now - 56*MIN;
      seed([{ ...K0, k:'pee', t: now - 70*MIN, w:'gravel' }, { ...K0, k:'food', t: now - 80*MIN }]);
      const v = camjValid({ schema: 'cam-events/1', events: [E('e1', 'crate_entry', now - 58*MIN)], coverage: [{ from: now - 30*HOUR, to: now }], door_spans: [] });
      CAMJ.ev0 = v.ev; CAMJ.cov = v.cov; CAMJ.doors = v.doors; CAMJ.ready = true; CAMJ.fb = {}; CAMJ.fbLocal = {}; CAMJ.sev = []; CAMJ.sready = false; camjMerge();
      CAMS.cnD = null; CAMS.status = { checked_at: w, published_at: w, crate_now: { status: 'positive', capture_ts: w - 13561, confidence: 0.9998,
        sleep_estimate: { state: 'probable_sleep', onset_ms: on + 10*MIN, onset_basis: 'S0', settled_since_ms: on + 10*MIN, stay_since_ms: on + 10*MIN, confirmed: true, basis: 'camera_rule_confirmed', light: 'day', at: w - 20656,
          current_nap: { id: 'rn_' + on, onset_est: on, onset_lo: on - 30060, onset_hi: on, end_open: true, live: true, state: 'probable_sleep', confirmed: true, minutes_so_far: 45.1 } } } };
      setState(state); render();
      const tag = '8. live 11:35 ' + (phone ? 'phone' : 'desktop') + (V2 ? ' v2' : ' v1') + ': ';
      ok(tag + '"ישנה מ־' + clock(on) + '" from the nap onset, said as the camera\'s rule (' + sleepTxt().slice(0, 120) + ')', sleepTxt().includes('ישנה') && sleepTxt().includes(clock(on)) && !sleepTxt().includes('כנראה ישנה') && screen().includes('לפי כלל השינה של המצלמה, לא נרשם ביומן'));
      ok(tag + '…never "לא ידוע אם ישנה" / "אולי בכלוב"', !/לא ידוע אם ישנה|אולי בכלוב/.test(screen()));
    }
    // 9. LIVE 05.12 11:45 nap doc replica (times only): today's daily naps 06:44–07:00, 09:18–09:33 and 10:39–10:53 (the run's cut), the
    // 10:39 one SAME id as the live open nap → one nap, the live one, running; the summary counts each minute once, on phone and desktop.
    for(const phone of [true, false]){
      reset(); FAKE_PHONE = phone; const now = Date.now(), d0 = sod(now).getTime(), on = now - 56*MIN;
      if(on - 4*HOUR < d0) continue;   // needs the morning on the same day (the noon clock)
      const nap = (a, b, o = {}) => ({ id: 'rn_' + a, onset_est: a, onset_lo: a - 30000, onset_hi: a, end_est: b, end_lo: b, end_hi: b + 60000, end_open: false, status: 'reconstructed_only', owner_entries: [], ...o });
      const n1 = on - 235*MIN, n2 = on - 81*MIN;
      CAM_NAPS = napsValid({ schema: 'sleep-naps-estimated/1', published_at: now - 9*MIN, window_from_ms: now - 14*86400000, s0_to_ms: now - 9*MIN, used_by_alarm: false, never_training_label: true,
        naps: [nap(n1, n1 + 16*MIN), nap(n2, n2 + 15*MIN, { status: 'owner_confirmed' }), nap(on, on + 14*MIN, { ongoing_at_run: true })] });
      seed([{ ...K0, k:'pee', t: now - 70*MIN, w:'gravel' }, { ...K0, k:'sleep', t: n2, end: n2 + 15*MIN }]);   // owner_confirmed = SLEEP matched her own entry
      setCam(now, SE(now, { confirmed: true, basis: 'camera_rule_confirmed', current_nap: { id: 'rn_' + on, onset_est: on, onset_lo: on - 30060, onset_hi: on, end_open: true, live: true, state: 'probable_sleep', confirmed: true } }));
      const all = napsAll(p, now), tag = '9. nap doc ' + (phone ? 'phone' : 'desktop') + (V2 ? ' v2' : ' v1') + ': ';
      ok(tag + 'three naps today, the 10:39 one once and live (running)', all.filter(x => x.a >= d0).length === 3 && all.filter(x => x.id === 'rn_' + on).length === 1 && all.find(x => x.id === 'rn_' + on).live);
      const P = sleepSumParts(p, d0, now, now), m = (a, b) => P.ax.segs.filter(g => g.k === 'scam' && g.a < b && g.b > a).reduce((s, g) => s + Math.min(g.b, b) - Math.max(g.a, a), 0);
      const o = (a, b) => P.ax.segs.filter(g => g.k === 'own' && g.a < b && g.b > a).reduce((s, g) => s + Math.min(g.b, b) - Math.max(g.a, a), 0);
      ok(tag + 'summary: 16 min of camera sleep, the owner-confirmed 15 min as HER sleep (never also the camera\'s), the live nap to now, each minute once',
        Math.abs(m(n1, n1 + 16*MIN) - 16*MIN) < 2000 && m(n2, n2 + 15*MIN) === 0 && Math.abs(o(n2, n2 + 15*MIN) - 15*MIN) < 2000 && m(on, now) > 50*MIN && m(d0, now) <= 16*MIN + 56*MIN + 2000);
      CAM_NAPS = null;
    }
    CAMS.status = null;
    done();
  } catch(e){ crashed(e); }
})();
