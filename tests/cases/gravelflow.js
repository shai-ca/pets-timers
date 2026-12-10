// Owner 01.12 (final product scope + CAM3 identity safeguards). Different gravel workflows per dog, wired to the EXISTING
// paths (camera/events gravel_presence — camera/gravel_live is no longer read, 04.12 — potty_visit items in camera/suggestions, the per-dog sighting row):
//  - Kishmish: her gravel timer starts from a visit the camera names as hers RELIABLY, tolerates gaps, and a reliable
//    close writes ONE gravel outing (start, end); an uncertain close / a visit that just disappears writes nothing.
//  - Kochik: ONE "מה היה?" after a reliable completed visit of hers; no timer; only the owner's answer writes.
//  - Unknown / uncertain identity: no dog-specific timer, no question, no journal entry (shown only as "כלב בחצץ, לא ידוע").
//  - Kishmish's location record camera/loc_kishmish: CAM1/CAM2 camera access, CAM3 journal match = "כנראה"; never older
//    over newer; stale = unknown. Household scenarios are expressed as what the camera publishes under the owner's rule
//    (no identity by exclusion alone): they arrive as dog:null / 'ask' and must stay unassigned. Synthetic only.
(async function(){
  const TOK0 = CAMJ_TEST_OK;
  try {
    const subs = {}, merged = [];
    let T = Date.now(), SUG = [], GLD = null;
    const PV = (dog, ts, te, o = {}) => ({ id: `pv_cam3_${ts}_${dog || 'unknown'}`, kind: 'potty_visit', status: 'active', validated: false, source: 'camera_visit', camera: 'cam3',
      visit_id: 'v3_' + ts, visit_ids: ['v3_' + ts], outing_id: 'o3_' + ts, dog, identity_confidence: dog ? 'reliable' : 'ask', identity: { method: dog ? 'direct' : null, n_samples: 9, note: '' },
      ts, lo: ts, hi: te, t_start: ts, t_end: te, duration_s: (te - ts) / 1000, onset_ts: null, clip: { cam: 'cam3', t: ts, before: 15, after: (te - ts) / 1000 + 10 },
      ir: false, uncertain: false, lighting: 'day', options: ['pee', 'poop', 'both', 'none', 'not_visit', 'unsure', 'dismiss'], confidence: null, model_version: 'cam3-live-1',
      exclude_from_metrics: false, evidence: { basis: 'automatic_visit_detection' }, note: 'synthetic', ...o });
    // 04.12 (owner, audit D-03): the former gravel_live visits are camera/events gravel_presence items. A CLOSED visit is shifted
    // back by SH so that the camera's 5 min of absence (GRAVEL_ABSENT) has passed; times below are the old ones minus SH.
    const SH = 5*MIN;
    const GV = (o = {}) => { const v = { visit_id: 'g1', status: 'open', t_start: T - 4*MIN, last_seen: Date.now() - 5000, t_end: null, dog: 'kishmish', identity_confidence: 'reliable', ir: false, uncertain: false, ...o }, cl = v.status === 'closed';
      return { event_id: v.visit_id.replace(/^v3_/, ''), kind: 'gravel_presence', lo: cl ? v.t_start - SH : v.t_start, hi: cl ? v.t_end - SH : v.last_seen, open: !cl, view: 'unverified', ir: v.ir, dog: v.dog,
        identity_basis: v.dog && v.identity_confidence === 'reliable' ? 'direct_validated' : null, source: 'live_model', status: 'active', ...(cl ? { occupancy: 'confirmed', end: v.uncertain ? 'disappeared' : 'departed' } : {}) }; };
    const GDOC = (vs, o = {}) => { const rec = o.coverage && o.coverage.recorder_ok === false; return { schema: 'cam-events/1', events: vs, coverage: [{ from: Date.now() - 30*HOUR, to: Date.now() }], door_spans: [], published_at: Date.now(), ...(rec ? { camera_validity: { cam3: { state: 'down', at: Date.now() - MIN } } } : {}) }; };
    const send = async () => { if(subs[camjSugDoc()]) subs[camjSugDoc()]({ schema: 'cam-suggestions/1', suggestions: SUG, published_at: Date.now(), enabled: true }, false); await wait(3);
      if(GLD && subs[camjDoc()]) subs[camjDoc()](GLD, false); await wait(3); render(); await wait(2); };
    const fresh = async (mk, p = 'kishmish') => { reset('shai'); close(); document.getElementById('toast').classList.remove('show');
      fb = { auth: { currentUser: { uid: 'U1' } }, camDoc: (n, on) => { subs[n] = on; return () => { delete subs[n]; }; }, camGet: async () => null, camMerge: async (n, d) => { merged.push([n, d]); } };
      CAMJ.fbLocal = {}; CAMJ.fb = {}; CAMJ.ev0 = []; CAMJ.sev = []; CAMJ.ev = []; CAMJ.pv = []; CAMJ.ready = CAMJ.sready = false; CAMJ.unsub = CAMJ.unsubS = CAMJ.unsubF = null;
      CAM_PRES = []; merged.length = 0;
      locStop(); LREC.rec = null; LREC.denied = false; LREC.retryAt = 0;
      T = Date.now(); SUG = []; GLD = null; seed(mk ? mk() : []); serverSeen = true; pet = p; view = 'now'; render(); await wait(2); };
    const q = () => $q('.pvq');
    const gl = () => state.log.filter(e => e.k === 'gravel');
    const D = V2 ? 'v2: ' : 'v1: ';
    CAMJ_TEST_OK = true;   // gravelPresAuto writes only in live mode or inside a harness

    // ---------- Kochik: the question, once, only on a reliable identity ----------
    { await fresh(null, 'kochik'); const t0 = T - 20*MIN, it = PV('kochik', t0, t0 + 2*MIN); SUG = [it]; await send();
      ok(D + 'Kochik reliable completed visit: ONE "מה היה?" on her screen', document.querySelectorAll('.pvq').length === 1 && q().textContent.includes('מה היה?') && !!$q('.pvq [data-dog=kochik]'));
      ok('…the answers: Pee / Poop / Both / Nothing / Not sure among them', ['pee', 'poop', 'both', 'none', 'unsure'].every(a => !!$q(`.pvq [data-pv="${a}"]`)));
      ok('…no timer for her, nothing written before the answer', !gl().length && !state.log.some(e => /pv_cam3/.test(e.id || '')));
      SUG = [it, { ...it }]; await send(); ok('…the same item twice: still one question', document.querySelectorAll('.pvq').length === 1 && pvRows('kochik').length === 1);
      const KP0 = JSON.stringify(V.kochik.poop), KE0 = JSON.stringify(V.kochik.pee);
      ok('D1: before her answer, her poop / pee timers do not move', JSON.stringify(V.kochik.poop) === KP0 && JSON.stringify(V.kochik.pee) === KE0 && !state.log.some(e => e.p === 'kochik'));
      $q('.pvq [data-pv="poop"]').click(); await wait(3); close(); render(); await wait(2);
      const e = state.log.find(x => x.id === `cam:sug:${it.id}:kochik:poop`);
      ok('owner "Poop": her poop on the gravel at the visit, no gravel outing, the question gone', !!e && e.p === 'kochik' && e.w === 'gravel' && !gl().length && !q());
      ok('D1: only the confirmed answer moved her poop timer (to the camera\'s time), not her pee timer', JSON.stringify(V.kochik.poop) !== KP0 && +V.kochik.poop === e.t && JSON.stringify(V.kochik.pee) === KE0);
      ok('…the decision is hers, and nothing for Kishmish', camjDec('sug:' + it.id).dog === 'kochik' && !state.log.some(x => x.p === 'kishmish'));
      await send(); ok('…re-published: not asked again', !q()); }
    { await fresh(null, 'kochik'); const t0 = T - 20*MIN; SUG = [PV('kochik', t0, t0 + MIN, { identity_confidence: 'ask' })]; await send();
      ok('Kochik with an uncertain identity ("ask"): no question', !q() && !pvRows('kochik').length); }
    { await fresh(null, 'kochik'); const t0 = T - 20*MIN; SUG = [PV(null, t0, t0 + MIN)]; await send();
      ok(D + 'unknown identity: no question on Kochik\'s screen', !q());
      pet = 'kishmish'; render(); await wait(2);
      ok(D + '…and none on Kishmish\'s', !q() && !pvRows('kishmish').length && !pvRows('kochik').length);
      ok('…no journal entry for either dog', !state.log.length); }
    // owner 02.12: both dogs are asked about a reliably attributed visit (incl. an unlogged one: uncertain:true + reasons)
    { await fresh(); const t0 = T - 20*MIN, it = PV('kishmish', t0, t0 + MIN, { uncertain: true, uncertain_reasons: ['unlogged visit: no journal entry of either dog'] }); SUG = [it]; await send();
      ok(D + 'Kishmish reliable unlogged visit: ONE "מה היה?" on her screen, nothing written', q() && q().dataset.pvq === it.id && pvRows('kishmish').length === 1 && !!$q('.pvq [data-dog=kishmish]') && !state.log.length);
      SUG = [it, { ...it }]; await send(); ok('…the same item twice: still one question', document.querySelectorAll('.pvq').length === 1);
      pet = 'kochik'; render(); await wait(2); ok('…and not shown to Kochik (no cross-dog)', !q() && !pvRows('kochik').length);
      pet = 'kishmish'; render(); await wait(2); $q('.pvq [data-pv="pee"]').click(); await wait(3); close(); render(); await wait(2);
      ok('…her "פיפי": one gravel outing + a pee on the gravel at the camera\'s time, question gone', gl().length === 1 && state.log.filter(e => e.k === 'pee' && e.p === 'kishmish' && e.w === 'gravel').length === 1 && !q() && camjDec('sug:' + it.id).dog === 'kishmish');
      await send(); ok('…re-published: not asked again', !q()); }
    { await fresh(); const t0 = T - 20*MIN; SUG = [PV('kishmish', t0, t0 + MIN, { identity_confidence: 'ask' }), PV(null, t0 - 30*MIN, t0 - 29*MIN)]; await send();
      ok(D + 'uncertain / unknown identity: no question on Kishmish\'s screen', !q() && !pvRows('kishmish').length);
      pet = 'kochik'; render(); await wait(2); ok('…nor on Kochik\'s', !q() && !pvRows('kochik').length);
      const u = pvUnsure(); ok('…kept answerable: 3 review rows (her "ask" item; the unknown one for each dog)', u.length === 3 && u.filter(r => r.d === 'kishmish').length === 2 && u.filter(r => r.d === 'kochik').length === 1);
      camjReview(); await wait(2); const f = $q('details[data-cjd="pvu"]');
      ok('…in a folded review section with the usual answer buttons', !!f && !f.open && f.querySelectorAll('[data-pv="pee"]').length === 3 && !state.log.length);
      f.querySelector('[data-pv="poop"][data-dog="kochik"]').click(); await wait(3); close(); render(); await wait(2);
      ok('…answered there for Kochik: her poop on the gravel, that row gone, the rest still there, nothing for Kishmish', state.log.filter(e => e.p === 'kochik' && e.k === 'poop' && e.w === 'gravel').length === 1 && !state.log.some(e => e.p === 'kishmish') && pvUnsure().length === 2);
      const t1 = T - 8*24*3600000; SUG = [PV(null, t1, t1 + MIN)]; await send(); ok('…an expired one (> 7 days, owner 10.12) is not listed', !pvUnsure().length); }

    // ---------- Kishmish: her timer from a reliable visit ----------
    { await fresh(); GP_AUTO_FROM = Infinity; const L0 = JSON.stringify(state.log);   // the clock only (auto outing off)
      ok('camera/gravel_live is never subscribed', !subs.gravel_live && !subs.gravel_live_preview);
      GLD = GDOC([GV()]); await send();
      ok(D + 'her reliable open visit: the camera clock runs from the camera\'s start', !!$q('.gravel.glive') && $q('.gravel.glive').textContent.includes('בחצץ לפי המצלמה') && +$q('.gravel.glive [data-since]').dataset.since === T - 4*MIN);
      ok('…nothing written while open', JSON.stringify(state.log) === L0);
      GLD = GDOC([GV({ t_start: T - 12*MIN, last_seen: Date.now() - 6*MIN })]); await send();
      ok('not refreshed for 6 min (PRES_FRESH 5): no clock — unknown, nothing written (the old 10-min gap allowance is gone with gravel_live)', !$q('.gravel.glive') && JSON.stringify(state.log) === L0);
      GLD = GDOC([GV({ dog: null, identity_confidence: 'ask' })]); await send();
      ok('identity flickers to unknown for a moment: shown only as "כלב בחצץ, לא ידוע", nothing written', !!$q('.gravel.glive') && $q('.gravel.glive').textContent.includes('לא ידוע איזו כלבה') && JSON.stringify(state.log) === L0);
      GLD = GDOC([GV()]); await send(); ok('…back to her: the clock again, hers', !!$q('.gravel.glive') && glOpen('kishmish').dog === 'kishmish');
      GP_AUTO_FROM = -Infinity; render(); await wait(2);
      ok('…with automatic outings on, her reliable open visit is her running outing (gp:g1), the camera clock steps aside', !$q('.gravel.glive') && !!state.log.find(e => e.id === 'gp:g1' && e.end == null)); }
    { await fresh(); const L0 = JSON.stringify(state.log);
      GLD = GDOC([GV({ status: 'closed', t_end: T - MIN, last_seen: T - MIN })]); await send();
      const g = gl();
      ok('a reliable exit: ONE gravel outing with the camera\'s start and end', g.length === 1 && g[0].p === 'kishmish' && g[0].t === T - 4*MIN - SH && g[0].end === T - MIN - SH && g[0].id === 'gp:g1' && g[0].cam.src === 'gravel_presence' && g[0].cam.vis === 'g1');
      ok('…duration = 3 min, said as closed by the camera', g[0].end - g[0].t === 3*MIN && camjNote(g[0]).includes('לפי המצלמה'));
      ok('…no pee / poop inferred from presence', !state.log.some(e => e.k === 'pee' || e.k === 'poop' || e.k === 'none'));
      ok('…a feedback marker gp:<visit> so another phone / a deletion never writes it again', camjDec('gp:g1') && camjDec('gp:g1').d === 'auto_timer' && merged.some(([n, d]) => n === 'feedback' && d.decisions['gp:g1']) || (MODE !== 'live' && camjDec('gp:g1')));
      await send(); await send(); ok('re-published closed visit: still one outing', gl().length === 1);
      state.log = state.log.filter(e => e.id !== 'gp:g1'); setState(state); await send();
      ok('the owner deletes it: it is NOT written again (the marker)', !gl().length); }
    // ---------- D1 (owner 01.12): presence = an outing only; never a pee / poop, never her potty timers ----------
    { await fresh(() => [{ p: 'kishmish', k: 'pee', t: T - 2*HOUR, w: 'gravel' }, { p: 'kishmish', k: 'poop', t: T - 3*HOUR, w: 'gravel' }]);
      const P0 = JSON.stringify(V.kishmish.pee), Q0 = JSON.stringify(V.kishmish.poop), n0 = state.log.filter(e => e.k === 'pee' || e.k === 'poop').length;
      GLD = GDOC([GV({ status: 'closed', t_end: T - MIN, last_seen: T - MIN })]); await send();
      const g = gl();
      ok(D + 'D1: a reliable completed visit → one outing with start, end and duration', g.length === 1 && g[0].t === T - 4*MIN - SH && g[0].end === T - MIN - SH && g[0].end - g[0].t === 3*MIN);
      ok('D1: no pee / poop / "לא עשתה" inferred from presence', state.log.filter(e => e.k === 'pee' || e.k === 'poop').length === n0 && !state.log.some(e => e.k === 'none'));
      ok('D1: her last pee and poop timers unchanged by presence alone', JSON.stringify(V.kishmish.pee) === P0 && JSON.stringify(V.kishmish.poop) === Q0 && +V.kishmish.pee === T - 2*HOUR);
      ok('D1: nothing for Kochik from her visit', !state.log.some(e => e.p === 'kochik')); }
    { await fresh(); GLD = GDOC([GV({ status: 'closed', t_end: T - MIN, uncertain: true })]); await send();
      // owner 05.12 13:02 (supersedes): a visit CAM3 closed without a seen departure ends the camera-started outing at the LAST SIGHTING
      // 2 min after it — never a later invented time, the exit said as not observed (xs 'gap')
      ok('an uncertain exit: the outing ends at the last sighting, exit not observed (owner 05.12)', gl().length <= 1 && gl().every(e => e.end === T - MIN - SH && e.xs === 'gap')); }
    { await fresh(); GLD = GDOC([GV({ status: 'closed', t_end: T - MIN, ir: true, identity_confidence: 'ask' })]); await send();
      ok('an IR close: nothing written', !gl().length); }
    { await fresh(); GLD = GDOC([GV()]); await send(); GLD = GDOC([]); await send();
      ok('an open visit that just disappears from the doc: no exit invented (the outing written at first sight runs on)', gl().every(e => e.end == null)); }
    { await fresh(); GLD = GDOC([GV({ status: 'closed', t_end: T - MIN })], { coverage: { recorder_ok: false, status_age_s: 90, live_file_age_s: null, reason: 'status_stale' } }); await send();
      ok('CAM3 down (camera_validity): no CAM3-only close invented', gl().every(e => e.end == null)); }
    { await fresh(() => [{ p: 'kishmish', k: 'gravel', t: T - 10*MIN, end: T - 30000, id: 'man_g' }]); GLD = GDOC([GV({ status: 'closed', t_end: T - MIN })]); await send();
      ok('her manual outing overlapping the visit wins: no second outing', gl().length === 1 && gl()[0].id === 'man_g'); }
    { await fresh(); GLD = GDOC([GV({ status: 'closed', t_end: T - MIN, dog: 'kochik' })]); await send();
      ok('Kochik\'s reliable closed visit: NO gravel timer / outing for anyone', !gl().length && !$q('.gravel.glive')); }
    { await fresh(); GLD = GDOC([GV({ status: 'closed', t_end: T - MIN, dog: null, identity_confidence: 'ask' })]); await send();
      ok('unknown identity closed visit: no outing for either dog', !gl().length && !state.log.length); }
    { await fresh(); CAMJ_TEST_OK = false; const m0 = MODE; if(MODE === 'live'){ CAMJ_TEST_OK = true; }
      if(MODE !== 'live'){ GLD = GDOC([GV({ status: 'closed', t_end: T - MIN })]); await send(); ok('preview / sandbox mode (not the harness): the trial doc never writes her journal', !gl().length); }
      else ok('(live mode harness: the preview guard is covered in sandbox runs)', true);
      CAMJ_TEST_OK = true; }

    // ---------- household scenarios (what the camera publishes under the owner's identity rule) ----------
    // Kishmish playing in the house while the owner handles Kochik on the gravel; Kishmish seen on CAM2 earlier (not
    // simultaneously); a stale sighting; contradictory boxes: the camera has no direct CAM3 identity → dog:null, 'ask'.
    for(const [name, v, it] of [
      ['Kishmish playing elsewhere while the owner handles Kochik', GV({ dog: null, identity_confidence: 'ask', status: 'closed', t_end: T - MIN }), PV(null, T - 4*MIN, T - MIN)],
      ['Kishmish seen on CAM2 10 min earlier (not simultaneous)', GV({ dog: null, identity_confidence: 'ask', status: 'closed', t_end: T - MIN }), PV(null, T - 4*MIN, T - MIN)],
      ['contradictory detections (two dogs / flicker)', GV({ dog: null, identity_confidence: 'ask', uncertain: true, status: 'closed', t_end: T - MIN }), PV(null, T - 4*MIN, T - MIN, { uncertain: true })]]){
      await fresh(); GLD = GDOC([v]); SUG = [it]; await send();
      const k1 = !q() && !gl().length && !state.log.length; pet = 'kochik'; render(); await wait(2);
      ok(D + name + ': UNKNOWN — no Kishmish timer entry, no Kochik question, no journal entry', k1 && !q() && !state.log.length); }

    // ---------- Kishmish's location record (camera/loc_kishmish) ----------
    { await fresh(); const LD = (cam, ago, o = {}) => ({ schema: 'dog-location/1', dog: 'kishmish', loc: OBS_CAM[cam], cam, src: cam === 'cam3' ? 'cam3_matched' : cam === 'cam1' ? 'cam1_live' : 'cam2_presence', observed_at: Date.now() - ago,
        identity_basis: cam === 'cam3' ? 'journal_match' : 'camera_access', identity_confidence: cam === 'cam3' ? 0.7 : 1, location_confidence: 0.9, published_at: Date.now(), ...o });
      render(); await wait(2);
      ok('the location listener opens camera/loc_kishmish', !!subs['loc_kishmish']);
      const put = async d => { subs['loc_kishmish'](d, false); await wait(3); render(); await wait(2); };
      await put(LD('cam1', 2*MIN)); ok('CAM1 (camera access): "בכלוב" by CAM1, not "כנראה"', dogLocText('kishmish').includes('בכלוב') && dogLocText('kishmish').includes('CAM1') && !dogLocText('kishmish').includes('כנראה'));
      await put(LD('cam2', MIN)); ok('CAM2 newer: "בגדר הגורים" by CAM2', dogLocText('kishmish').includes('בגדר הגורים') && dogLocText('kishmish').includes('CAM2'));
      await put(LD('cam1', 5*MIN)); ok('an older reading arriving late never replaces the newer one', dogLocText('kishmish').includes('בגדר הגורים'));
      await put(LD('cam3', 30000)); ok('CAM3 journal match: "בחצץ (לפי הרישום שלך)" — the journal echoed, never CAM3 evidence (LOGIC 35; was "כנראה בחצץ")', dogLocText('kishmish').includes('בחצץ') && dogLocText('kishmish').includes('לפי הרישום') && !dogLocText('kishmish').includes('CAM3') && !dogLocText('kishmish').includes('כנראה'));
      const echo = () => dogLoc('kishmish').basis === 'journal' && dogLoc('kishmish').loc === 'gravel';
      await put(LD('cam1', 20000, { identity_basis: 'journal_match' })); ok('a CAM1 record not by camera access: refused (the previous one stays)', echo());
      await put(LD('cam3', 10000, { identity_basis: 'camera_access' })); ok('a CAM3 record claiming camera access: refused', dogLoc('kishmish').t < Date.now() - 20000);
      await put(LD('cam2', 5000, { dog: 'kochik' })); ok('a record for Kochik: refused (Kishmish only)', echo() && dogLoc('kochik').status === 'none');
      LREC.rec = null; await put(LD('cam2', 15*MIN)); ok('15 min old: "מיקום לא ידוע" + last seen (stale, never current presence)', dogLoc('kishmish').status === 'stale' && dogLocText('kishmish').includes('מיקום לא ידוע') && dogLocText('kishmish').includes('נצפתה לאחרונה'));
      LREC.rec = null; render(); ok('no record and no sighting: nothing claimed', dogLoc('kishmish').status === 'none');
      ok('Kochik has no location row from the record', !dogLocText('kochik').includes('CAM')); }
    fb = null; locStop(); CAMJ.pv = []; CAMJ.ready = CAMJ.sready = false; CAMJ_TEST_OK = TOK0; LREC.rec = null; setState(state); render();
    done();
  } catch(e){ CAMJ_TEST_OK = TOK0; crashed(e); }
})();
