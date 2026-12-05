// @dayonly
// @window 1280,900
// @phone false
// Owner 05.12 12:12 (direct): camera-observed crate stays and gravel outings are SHOWN without her confirming them, said as the
// camera's, never written to her journal (the wake alarm reads it), the potty outcome never assumed. Times-only replica of her
// 10:30–11:53 crate stay (CAM1 entry, crate_presence high; the 11:53 exit is CAM3's, uncertain) and the 11:53:07–11:54:38 CAM3 visit
// (confirmed, model names her, end feed_gap). Her journal's last stay was 09:55–10:00.
(async function(){
  try {
    const p = 'kishmish', K0 = { p }, now = Date.now(), T = m => now - m*MIN;
    const E = (id, kind, ts, o = {}) => ({ event_id: id, kind, ts, lo: ts - 30000, hi: ts, source: 'live_model', confidence: 0.99, status: 'active', model_version: 't', ...o });
    const GP = (id, lo, hi, o = {}) => ({ event_id: id, kind: 'gravel_presence', status: 'active', lo, hi, ts: lo, open: false, view: 'aligned', roi: 'gravel', occupancy: 'confirmed', short: false, end: 'feed_gap', dog: 'kishmish', identity_basis: 'model_probable', ...o });
    const IN = T(102), OUT = T(19), V0 = OUT, V1 = OUT + 91000;   // 10:30 → 11:53 (83 min), visit 91 s, "now" ≈ 12:12
    const camSet = (ev, cn) => {
      const v = camjValid({ schema: 'cam-events/1', events: ev, coverage: [{ from: now - 30*HOUR, to: Date.now() }], door_spans: [], published_at: Date.now() - 20000 });
      CAMJ.ev0 = v.ev; CAMJ.cov = v.cov; CAMJ.evAt = v.pub || 0; CAMJ.cam3 = v.cam3 || null; CAMJ.doors = v.doors; CAMJ.ready = true; CAM_MOVES = v.moves || []; CAM_PRES = v.pres || []; CAM_PEN = v.pen || []; CAM_CPRES = v.cpres || [];
      CAMJ.fb = {}; CAMJ.fbLocal = {}; CAMJ.sev = []; CAMJ.sready = false; camjMerge();
      CAMS.status = cn ? { checked_at: Date.now() - 20000, published_at: Date.now() - 20000, crate_now: { status: cn, capture_ts: Date.now() - 30000, confidence: 0.95, occupancy: cn === 'positive' ? 'occupied' : 'empty', basis: 'frames' } } : null;
      setState(state); render(); };
    const T0 = s => (s || '').replace(/\s+/g, ' ');
    const screen = () => T0((b => { b.querySelectorAll('script,style,template,[hidden]').forEach(x => x.remove()); return b.textContent; })(document.body.cloneNode(true)));
    const J = [{ ...K0, k: 'crate', t: T(137), end: T(131), by: 'shai' }, { ...K0, k: 'pee', t: T(138), w: 'gravel', by: 'shai' }];
    const STAY = [E('ce_in', 'crate_entry', IN), E('ce_out', 'crate_exit', OUT, { basis: 'cam3', uncertain: true }), { event_id: 'cp_1', kind: 'crate_presence', status: 'active', dog: 'kishmish', lo: IN, hi: OUT, open: false, conf: 'high' }];
    for(const calm of [true, false]){
      reset('shai', p); CAMJ_TEST_OK = true; CALM_DETAIL = !calm; pet = p; view = 'now';
      const tag = (calm ? 'calm' : 'full') + (V2 ? ' v2' : ' v1') + ': ';
      seed(J); CALM_DETAIL = !calm; render(); const n0 = state.log.length;
      camSet([...STAY, GP('gp_v', V0, V1)], 'negative'); await wait(2);
      const sc = screen();
      ok(tag + '1. the crate row shows the CAMERA\'s stay 10:30–11:53 (' + words(OUT - IN) + '), said as the camera\'s, not the journal\'s 6 min', sc.includes(clock(IN) + '–' + clock(OUT)) && sc.includes(words(OUT - IN)) && sc.includes('לפי המצלמה, לא נרשם ביומן'));
      ok(tag + '2. the 11:53 visit is her latest gravel visit after it ended, as the camera\'s model identification, outcome not assumed [' + (sc.match(/.{0,80}ניסיון אחרון.{0,80}/) || ['NONE: ' + (sc.match(/.{0,60}חצץ.{0,60}/g) || []).slice(0, 4).join(' ## ')])[0] + ' / ' + camOuts(p).length + ' / ' + T0(((lastOuting(p) || {}).text || '').replace(/<[^>]+>/g, '')) + ']', sc.includes('ניסיון אחרון: בחצץ ' + clock(V0) + '–' + clock(V1)) && sc.includes('לא נרשם מה יצא'));
      ok(tag + '3. nothing written: no crate, gravel, pee or poop entry', state.log.length === n0 && !state.log.some(e => /^gp:|^cam/.test(e.id || '')));
      // an open visit the model names her, identity arriving mid-visit: start kept
      camSet([...STAY, GP('gp_o', T(2), now - 5000, { open: true, dog: null, identity_basis: null })], 'negative'); await wait(2);
      const h0 = T0(glHeadHTML(p).replace(/<[^>]+>/g, ''));
      camSet([...STAY, GP('gp_o', T(2), now - 5000, { open: true })], 'negative'); await wait(2);
      const h1 = T0(glHeadHTML(p).replace(/<[^>]+>/g, ''));
      ok(tag + '4. open visit: unknown dog first ("' + h0.slice(0, 40) + '"), then named when the model names her, from the SAME start ("' + h1.slice(0, 50) + '")', /לא ידוע איזו כלבה/.test(h0) && h1.startsWith(PETS[p].name + ' בחצץ לפי המצלמה') && h1.includes('מ־' + clock(T(2))) && h1.includes(OBS_MODEL) && state.log.length === n0);
      // what never makes a camera outing
      for(const [why, o] of [['Kochik named', { dog: 'kochik' }], ['short', { short: true }], ['full frame / unconfirmed', { roi: 'full_frame', occupancy: 'unconfirmed' }], ['under 20 s', { hi: V0 + 15000 }], ['no dog', { dog: null, identity_basis: null }]]){
        camSet([...STAY, GP('gp_x', V0, o.hi || V1, o)], 'negative'); await wait(1);
        ok(tag + '5. ' + why + ': no camera outing', camOuts(p).length === 0 && !screen().includes('ניסיון אחרון: בחצץ')); }
      // her pee inside the visit: the existing gp: outing (journal) as before, and the camera's is not said twice
      camSet([...STAY], 'negative'); seed([...J, { ...K0, k: 'pee', t: V0 + 33000, w: 'gravel', by: 'shai' }]); camSet([...STAY, GP('gp_v', V0, V1, { end: 'departed' })], 'negative'); await wait(3);
      ok(tag + '6. her own pee in the visit: her gp: outing as before, the camera outing steps aside [' + state.log.map(e => e.id + ':' + e.k).join(',') + ' / ' + camOuts(p).length + ' / ' + T0(((lastOuting(p) || {}).text || '').replace(/<[^>]+>/g, '')) + ']', state.log.some(e => e.id === 'gp:gp_v') && camOuts(p).length === 0 && /^ניסיון אחרון: פיפי/.test((lastOuting(p) || {}).text || ''));
      // her journal stay is newer than the camera's: hers
      seed([...J, { ...K0, k: 'crate', t: T(10), end: T(5), by: 'shai' }]); camSet([...STAY], 'negative'); await wait(1);
      ok(tag + '7. a newer journal stay wins: no camera stay line', camStayLast(p) === null && !screen().includes('לפי המצלמה, לא נרשם ביומן'));
    }
    CAMS.status = null; CAM_PRES = []; CAM_CPRES = [];
    done();
  } catch(e){ crashed(e); }
})();
