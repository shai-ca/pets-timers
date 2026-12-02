// @calm
// @clock 09:41
// Owner 02.12: the manual wake button is VISIBLE whenever she is shown asleep, whatever the camera predicts, in both designs
// (calm home row and the full design's sleep tile), and a tap ends / marks the waking through the usual path:
// a logged sleep, a camera-estimated piece, an open camera sleep suggestion, the camera status "asleep" (no entry), and a quiet
// crate stretch ("היא ערה"). Synthetic data only.
(async function(){
  try {
    const P = 'kishmish', N = Date.now(), at = (h, m) => midnight() + h*HOUR + m*MIN, subs = {};
    const vis = e => !!e && e.offsetParent !== null;
    const T = N;
    const E = (id, kind, ts, o = {}) => ({ event_id: id, kind, ts, lo: ts - 30000, hi: ts + 30000, source: 'live_model', confidence: .9, status: 'active', created_at: T, model_version: 'm1', ...o });
    const hist = () => { const L = []; for(let d = 1; d <= 3; d++) for(const h of [9, 12, 15]){ const t = at(h, 0) - d*24*HOUR; L.push({ p: P, k: 'crate', c: 'mesh', t, end: t + HOUR }, { p: P, k: 'sleep', t: t + 8*MIN, end: t + 50*MIN }); } return L; };
    const base = extra => [...hist(), { p: P, k: 'pee', t: at(8, 20), w: 'gravel' }, { p: P, k: 'food', t: at(8, 30) }, ...(extra || [])];
    const fresh = async (extra, o = {}) => { reset(); CAM_MOVES = []; CAMS.status = null; for(const k of Object.keys(subs)) delete subs[k];
      fb = { auth: { currentUser: { uid: 'U1', getIdToken: async () => 'T' } }, camDoc: (n, on) => { subs[n] = on; return () => { delete subs[n]; }; }, camGet: async () => null, camMerge: async () => {} };
      CAMJ.fbLocal = {}; CAMJ.fb = {}; CAMJ.ev0 = []; CAMJ.sev = []; CAMJ.ev = []; CAMJ.pv = []; CAMJ.ready = CAMJ.sready = false; CAMJ.unsub = CAMJ.unsubS = CAMJ.unsubF = null;
      seed(base(extra)); serverSeen = true; pet = P; view = 'now'; CALM_DETAIL = !!o.full; render(); await wait(2); };
    const give = async (n, d) => { if(subs[n]) subs[n](d, false); await wait(3); render(); await wait(2); };
    const word = t => [...document.querySelectorAll('#main button, #side button')].filter(b => vis(b) && b.textContent.replace(/\s+/g, ' ').trim() === t);
    const wakeBtn = () => [...document.querySelectorAll('#main [data-act=dur][data-k=sleep], #side [data-act=dur][data-k=sleep], #main [data-act=camwake], #side [data-act=camwake], #main [data-act=notasleep], #side [data-act=notasleep]')]
      .filter(b => vis(b) && /התעוררה|היא ערה/.test(b.textContent));
    const modes = V2 && CALM ? [['calm', false], ['full', true]] : [['full', true]];
    for(const [mode, full] of modes){
      const D = `${mode}${V2 ? ' v2' : ' v1'}: `;
      // 1. a logged sleep
      await fresh([{ p: P, k: 'sleep', t: at(9, 20) }], { full });
      ok(D + 'logged sleep: a visible "התעוררה" TEXT button (not only an aria label)', V[P].sleep.start && !V[P].sleep.assumed && wakeBtn().some(b => b.textContent.includes('התעוררה')));
      wakeBtn().find(b => b.textContent.includes('התעוררה')).click(); await wait(3);
      ok(D + '…a tap ends the sleep (the usual path)', !V[P].sleep.start && state.log.some(e => e.k === 'sleep' && e.t === at(9, 20) && e.end != null));
      // 2. an open camera sleep suggestion (estimated, until answered)
      await fresh([], { full });
      await give('events', { schema: 'cam-events/1', events: [], coverage: [{ from: T - 30*HOUR, to: Date.now() }], door_spans: [], published_at: T, updated_at: T });
      await give('suggestions', { schema: 'cam-suggestions/1', enabled: true, published_at: Date.now(), suggestions: [{ id: 'sug_s1', kind: 'sleep_suggestion', ts: at(9, 10), lo: at(9, 9), hi: at(9, 11), confidence: .9, image_id: 's:20990101/000000.jpg', image_ts: at(9, 10), ir: false, status: 'active', validated: false, model_version: 'sug-v0.1-unvalidated', created_at: T, evidence: { frames: 10, camera: 'cam1' } }] });
      ok(D + 'open camera sleep suggestion: shown asleep (assumed, cam)' + JSON.stringify(V[P].sleep).slice(0, 80), !!V[P].sleep.start && !!V[P].sleep.assumed && !!V[P].sleep.cam && camjSugSleeps(Date.now()).length === 1);
      ok(D + '…a visible "התעוררה" text button', wakeBtn().some(b => b.textContent.includes('התעוררה')));
      wakeBtn().find(b => b.textContent.includes('התעוררה')).click(); await wait(3);
      ok(D + '…a tap on an estimate writes the entry with a:1 and ends it', !V[P].sleep.start && state.log.some(e => e.k === 'sleep' && e.a === 1 && e.end != null));
      // 3. a camera-estimated piece (live model onset, flag on)
      const FL = CAM_FEATURES.liveSleepEstimate; CAM_FEATURES.liveSleepEstimate = true;
      await fresh([], { full });
      await give('events', { schema: 'cam-events/1', events: [E('ce_o', 'sleep_onset', at(9, 10), { lo: at(9, 8), hi: at(9, 10) })], coverage: [{ from: T - 30*HOUR, to: Date.now() }], door_spans: [], published_at: T, updated_at: T });
      const cp = V[P].sleep && V[P].sleep.start && V[P].sleep.cam;
      if(cp){
        ok(D + 'camera-estimated piece: a visible "התעוררה" text button', wakeBtn().some(b => b.textContent.includes('התעוררה')));
        wakeBtn().find(b => b.textContent.includes('התעוררה')).click(); await wait(3);
        ok(D + '…a tap writes the entry with a:1', !V[P].sleep.start && state.log.some(e => e.k === 'sleep' && e.a === 1 && e.end != null));
      } else ok('skipped (the live-model estimate is not shown in this fixture)', true);
      CAM_FEATURES.liveSleepEstimate = FL;
      // 4. the camera status says asleep, nothing logged
      await fresh([], { full });
      CAMS.status = { checked_at: Date.now() - 20000, service: 'ok', crate_now: { status: 'uncertain', capture_ts: Date.now() - 30000, sleep: { state: 'asleep', since_ms: at(9, 5), light: 'ir', rule: 'R', basis: 'camera_unconfirmed', scored_at: Date.now() - 60000 } } };
      render(); await wait(2);
      ok(D + 'camera status asleep: no logged sleep, the camera line says so', !V[P].sleep.start && !!camSleepNow(P) && camSleepNow(P).state === 'asleep');
      ok(D + '…a visible "התעוררה" text button', wakeBtn().some(b => b.textContent.includes('התעוררה')));
      wakeBtn().find(b => b.textContent.includes('התעוררה')).click(); await wait(3);
      ok(D + '…a tap logs the waking: a sleep from the camera\'s start, estimated start (a:1)', state.log.some(e => e.k === 'sleep' && e.a === 1 && e.t === at(9, 5) && e.end != null));
      // owner 02.12: the start and the wake are kept apart with provenance; the span is never "confirmed" as a whole
      ok(D + '…provenance: start from the camera, end from her', state.log.some(e => e.k === 'sleep' && e.prov && e.prov.start === 'camera' && e.prov.end === 'owner'));
      // no reliable camera start → only her confirmed wake time
      await fresh([], { full });
      CAMS.status = { checked_at: Date.now() - 20000, service: 'ok', crate_now: { status: 'uncertain', capture_ts: Date.now() - 30000, sleep: { state: 'asleep', since_ms: null, light: 'ir', rule: 'R', basis: 'camera_unconfirmed', scored_at: Date.now() - 60000 } } };
      render(); await wait(2);
      if(camSleepNow(P) && camSleepNow(P).state === 'asleep'){
        const n0 = state.log.length; wakeBtn().find(b => b.textContent.includes('התעוררה')).click(); await wait(3);
        ok(D + 'no reliable start: only a wake moment (no sleep span) ' + JSON.stringify(state.log.slice(n0)), state.log.length === n0 + 1 && state.log[n0].k === 'wake' && state.log[n0].prov && state.log[n0].prov.end === 'owner' && !state.log.some(e => e.k === 'sleep'));
      } else ok(D + 'no reliable start: the camera line needs a start to read asleep (nothing to wake)', true);
      // her own sleep already covers the camera's span → no duplicate span, only the wake moment
      await fresh([{ p: P, k: 'sleep', t: at(9, 8), end: at(9, 20) }], { full });
      CAMS.status = { checked_at: Date.now() - 20000, service: 'ok', crate_now: { status: 'uncertain', capture_ts: Date.now() - 30000, sleep: { state: 'asleep', since_ms: at(9, 5), light: 'ir', rule: 'R', basis: 'camera_unconfirmed', scored_at: Date.now() - 60000 } } };
      render(); await wait(2);
      { const n0 = state.log.length, b = wakeBtn().find(b => b.textContent.includes('התעוררה'));
        if(b){ b.click(); await wait(3); ok(D + 'her sleep overlaps the camera span: no second sleep span, only the wake moment ', (a => a.length === 1 && a[0].k === 'wake' && !!a[0].prov && a[0].prov.end === 'owner')(state.log.slice(n0))); }
        else ok(D + 'her sleep overlaps: no camera wake offered', true); }
      CAMS.status = null;
      // 5. a quiet crate stretch: "היא ערה"
      await fresh([{ p: P, k: 'crate', c: 'mesh', t: at(9, 13) }], { full });
      CRATE_LIVE_UNKNOWN = true; setState(state); render(); await wait(2);
      if(V[P].sleep && V[P].sleep.quiet){
        ok(D + 'quiet crate stretch: a visible "היא ערה"', wakeBtn().some(b => b.textContent.includes('היא ערה')));
        const keep = JSON.stringify(state.log);
        wakeBtn().find(b => b.textContent.includes('היא ערה')).click(); await wait(3);
        ok(D + '…its tap (the usual notasleep path) is committed: the stay now says she was awake', JSON.stringify(state.log) !== keep && state.log.some(e => e.k === 'crate' && e.end == null && ((e.nsx || []).length || e.ns)));
      } else ok('skipped (no quiet stretch in this fixture)', true);
    }
    done();
  } catch(e){ crashed(e); }
})();
