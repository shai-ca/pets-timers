// END-TO-END wiring (owner 01.12): the documents below were produced by the REAL camera code (pets-camera tools/gravel_live.py; 04.12: the app no longer reads camera/gravel_live, so each doc's visits are re-published as camera/events gravel_presence items, same ids and times
// step + tools/gravel_identity.py identity / suggest_tick, via tools/gen_gravel_e2e_fixture.py) from synthetic CAM3 visits with
// SIMULATED validated direct identity — no real identity source exists. They are fed, in order, into the real app page.
// This proves the wiring camera code → app, NOT that CAM3 can tell the dogs apart. Times are shifted uniformly to "now".
(async function(){
  const FX = /*FIXTURE-BEGIN*/{"base_ms":1796200000000,"gravel_docs":[{"label":"kishmish open","doc":{"schema":"cam-gravel-live/1","camera":"cam3","published_at":1796200091000,"model_version":"cam3rec","coverage":{"recorder_ok":true,"status_age_s":0,"live_file_age_s":0,"reason":null},"visits":[{"visit_id":"v3_e2e_kish","kind":"gravel_live","status":"open","t_start":1796200060000,"last_seen":1796200090000,"t_end":null,"opened_at":1796200061000,"dog":"kishmish","identity_confidence":"reliable","ir":false,"uncertain":false}]}},{"label":"kishmish open after a gap","doc":{"schema":"cam-gravel-live/1","camera":"cam3","published_at":1796200331000,"model_version":"cam3rec","coverage":{"recorder_ok":true,"status_age_s":0,"live_file_age_s":0,"reason":null},"visits":[{"visit_id":"v3_e2e_kish","kind":"gravel_live","status":"open","t_start":1796200060000,"last_seen":1796200330000,"t_end":null,"opened_at":1796200061000,"dog":"kishmish","identity_confidence":"reliable","ir":false,"uncertain":false}]}},{"label":"kishmish closed (reliable exit)","doc":{"schema":"cam-gravel-live/1","camera":"cam3","published_at":1796200410000,"model_version":"cam3rec","coverage":{"recorder_ok":true,"status_age_s":0,"live_file_age_s":0,"reason":null},"visits":[{"visit_id":"v3_e2e_kish","kind":"gravel_live","status":"closed","t_start":1796200060000,"last_seen":1796200400000,"t_end":1796200400000,"opened_at":1796200061000,"dog":"kishmish","identity_confidence":"reliable","ir":false,"uncertain":false}]}},{"label":"kochik open","doc":{"schema":"cam-gravel-live/1","camera":"cam3","published_at":1796200641000,"model_version":"cam3rec","coverage":{"recorder_ok":true,"status_age_s":0,"live_file_age_s":0,"reason":null},"visits":[{"visit_id":"v3_e2e_kish","kind":"gravel_live","status":"closed","t_start":1796200060000,"last_seen":1796200400000,"t_end":1796200400000,"opened_at":1796200061000,"dog":"kishmish","identity_confidence":"reliable","ir":false,"uncertain":false},{"visit_id":"v3_e2e_koch","kind":"gravel_live","status":"open","t_start":1796200600000,"last_seen":1796200640000,"t_end":null,"opened_at":1796200601000,"dog":"kochik","identity_confidence":"reliable","ir":false,"uncertain":false}]}},{"label":"kochik closed","doc":{"schema":"cam-gravel-live/1","camera":"cam3","published_at":1796200790000,"model_version":"cam3rec","coverage":{"recorder_ok":true,"status_age_s":0,"live_file_age_s":0,"reason":null},"visits":[{"visit_id":"v3_e2e_kish","kind":"gravel_live","status":"closed","t_start":1796200060000,"last_seen":1796200400000,"t_end":1796200400000,"opened_at":1796200061000,"dog":"kishmish","identity_confidence":"reliable","ir":false,"uncertain":false},{"visit_id":"v3_e2e_koch","kind":"gravel_live","status":"closed","t_start":1796200600000,"last_seen":1796200780000,"t_end":1796200780000,"opened_at":1796200601000,"dog":"kochik","identity_confidence":"reliable","ir":false,"uncertain":false}]}},{"label":"unknown open","doc":{"schema":"cam-gravel-live/1","camera":"cam3","published_at":1796200951000,"model_version":"cam3rec","coverage":{"recorder_ok":true,"status_age_s":0,"live_file_age_s":0,"reason":null},"visits":[{"visit_id":"v3_e2e_koch","kind":"gravel_live","status":"closed","t_start":1796200600000,"last_seen":1796200780000,"t_end":1796200780000,"opened_at":1796200601000,"dog":"kochik","identity_confidence":"reliable","ir":false,"uncertain":false},{"visit_id":"v3_e2e_unk","kind":"gravel_live","status":"open","t_start":1796200900000,"last_seen":1796200950000,"t_end":null,"opened_at":1796200901000,"dog":null,"identity_confidence":"ask","ir":false,"uncertain":false}]}},{"label":"unknown closed","doc":{"schema":"cam-gravel-live/1","camera":"cam3","published_at":1796201010000,"model_version":"cam3rec","coverage":{"recorder_ok":true,"status_age_s":0,"live_file_age_s":0,"reason":null},"visits":[{"visit_id":"v3_e2e_koch","kind":"gravel_live","status":"closed","t_start":1796200600000,"last_seen":1796200780000,"t_end":1796200780000,"opened_at":1796200601000,"dog":"kochik","identity_confidence":"reliable","ir":false,"uncertain":false},{"visit_id":"v3_e2e_unk","kind":"gravel_live","status":"closed","t_start":1796200900000,"last_seen":1796201000000,"t_end":1796201000000,"opened_at":1796200901000,"dog":null,"identity_confidence":"ask","ir":false,"uncertain":false}]}}],"suggestions_doc":{"schema":"cam-suggestions/1","enabled":true,"disabled":false,"lighting":{"cam1":"day","cam2":"day"},"suggestions":[{"id":"pv_cam3_1796200600000_kochik","kind":"potty_visit","status":"active","validated":false,"source":"camera_visit","camera":"cam3","visit_id":"v3_e2e_koch","visit_ids":["v3_e2e_koch"],"outing_id":null,"dog":"kochik","identity_confidence":"reliable","identity":{"method":"direct","basis":"direct:SIMULATED_for_wiring_test+cam1_crate_simultaneous","note":""},"ts":1796200600000,"lo":1796200600000,"hi":1796200780000,"t_start":1796200600000,"t_end":1796200780000,"duration_s":180.0,"onset_ts":null,"clip":{"cam":"cam3","t":1796200600000,"before":15,"after":190},"ir":false,"uncertain":false,"lighting":"day","options":["pee","poop","both","none","not_visit","unsure","dismiss"],"confidence":null,"model_version":"gravel_identity/2","exclude_from_metrics":false,"evidence":{"basis":"automatic_visit_detection"},"created_at":1796201011000,"note":"the camera saw Kochik's gravel visit; it does NOT know what happened"}],"note":"e2e fixture","published_at":1796201011000,"model_version":"sug-v0.1-unvalidated"},"expect":{"kishmish_visit":"v3_e2e_kish","kishmish_start":1796200060000,"kishmish_end":1796200400000,"kochik_item":"pv_cam3_1796200600000_kochik","unknown_visit":"v3_e2e_unk"}}/*FIXTURE-END*/;
  const TOK0 = CAMJ_TEST_OK;
  try {
    if(!FX){ ok('fixture embedded (run tools/gen_gravel_e2e_fixture.py)', false); done(); return; }
    const delta = (Date.now() - 20*60000) - FX.base_ms;   // the scenario ended a few minutes ago
    const TK = new Set(['t_start', 'last_seen', 't_end', 'opened_at', 'closed_at', 'published_at', 'ts', 'lo', 'hi', 'created_at']);
    const shiftBy = (o, dl) => Array.isArray(o) ? o.map(x => shiftBy(x, dl)) : o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).map(([k, v]) =>
      [k, TK.has(k) && typeof v === 'number' ? v + dl : k === 'clip' && v ? { ...v, t: v.t + dl } : k === 'id' && typeof v === 'string' && /^pv_cam3_\d+_/.test(v) ? v.replace(/^pv_cam3_(\d+)_/, (m, t) => `pv_cam3_${+t + dl}_`) : shiftBy(v, dl)])) : o;
    const shift = o => shiftBy(o, delta);
    const docs = shift(FX.gravel_docs), sug = shift(FX.suggestions_doc), E = FX.expect;
    const kStart = E.kishmish_start + delta, kEnd = E.kishmish_end + delta, kItem = E.kochik_item.replace(/^pv_cam3_(\d+)_/, (m, t) => `pv_cam3_${+t + delta}_`);
    const subs = {}, merged = [];
    const fresh = async () => { reset('shai'); close();
      fb = { auth: { currentUser: { uid: 'U1' } }, camDoc: (n, on) => { subs[n] = on; return () => { delete subs[n]; }; }, camGet: async () => null, camMerge: async (n, d) => { merged.push([n, d]); } };
      CAMJ.fbLocal = {}; CAMJ.fb = {}; CAMJ.ev0 = []; CAMJ.sev = []; CAMJ.ev = []; CAMJ.pv = []; CAMJ.ready = CAMJ.sready = false; CAMJ.unsub = CAMJ.unsubS = CAMJ.unsubF = null;
      CAM_PRES = []; merged.length = 0;
      seed([]); serverSeen = true; pet = 'kishmish'; view = 'now'; render(); await wait(2); };
    // a doc as the listener receives it: published "now" (the heartbeat), visits at their shifted times
    const toEv = v => ({ event_id: v.visit_id, kind: 'gravel_presence', lo: v.t_start, hi: v.status === 'closed' ? v.t_end : v.last_seen, open: v.status === 'open', view: 'unverified', ir: v.ir, dog: v.dog || null,
      identity_basis: v.dog && v.identity_confidence === 'reliable' ? 'direct_validated' : null, source: 'live_model', status: 'active', ...(v.status === 'closed' ? { occupancy: 'confirmed', end: v.uncertain ? 'disappeared' : 'departed' } : {}) });
    const feedGL = async d => { subs[camjDoc()] && subs[camjDoc()]({ schema: 'cam-events/1', events: d.visits.map(toEv), coverage: [{ from: Date.now() - 30*HOUR, to: Date.now() }], door_spans: [], published_at: Date.now() }, false); await wait(3); render(); await wait(2); };
    const feedSug = async () => { subs[camjSugDoc()] && subs[camjSugDoc()]({ ...sug, published_at: Date.now() }, false); await wait(3); render(); await wait(2); };
    const D = V2 ? 'v2: ' : 'v1: ';
    CAMJ_TEST_OK = true;
    ok('fixture: ' + docs.length + ' gravel docs from the real camera code, ≤ 2 visits each, coverage on each', docs.length >= 5 && docs.every(x => x.doc.visits.length <= 2 && x.doc.coverage && typeof x.doc.coverage.recorder_ok === 'boolean'));
    ok('fixture: the camera\'s suggestion items are the app\'s exact ids (pv_cam3_<t_start>_kochik)', sug.suggestions.length === 1 && sug.suggestions[0].id === kItem);

    await fresh();
    ok('listeners open: camera events + suggestions; gravel_live never subscribed', !!subs[camjDoc()] && !!subs[camjSugDoc()] && !subs.gravel_live && !subs.gravel_live_preview);
    // ---- Kishmish: her timer, then exactly one outing ----
    { const raw = FX.gravel_docs[1].doc, live = shiftBy(raw, Date.now() - 5000 - raw.visits[0].last_seen);   // "her open visit after a gap", as if happening now
      GP_AUTO_FROM = Infinity; await feedGL(live);   // the clock only; the automatic outing is checked below
      ok(D + '[' + FX.gravel_docs[1].label + '] her reliable open visit: her timer runs from the camera\'s start', !!$q('.gravel.glive') && +$q('.gravel.glive [data-since]').dataset.since === live.visits[0].t_start && $q('.gravel.glive').textContent.includes('בחצץ לפי המצלמה ·'));
      ok('…nothing written while open', !state.log.length);
      const un = shiftBy(FX.gravel_docs[5].doc, Date.now() - 5000 - FX.gravel_docs[5].doc.visits[1].last_seen); await feedGL({ ...un, visits: [un.visits[1]] });
      ok(D + '[unknown open] shown only as "כלב בחצץ … לא ידוע", nothing written', !!$q('.gravel.glive') && $q('.gravel.glive').textContent.includes('לא ידוע איזו כלבה') && !state.log.length);
      await feedGL({ visits: [] }); GP_AUTO_FROM = -Infinity; render(); await wait(2); }
    for(const x of docs) await feedGL(x.doc);
    let g = state.log.filter(e => e.k === 'gravel');
    ok('Kishmish reliable visit → exactly ONE gravel outing, the camera\'s start and end', g.length === 1 && g[0].p === 'kishmish' && g[0].t === kStart && g[0].end === kEnd && g[0].cam && g[0].cam.vis === E.kishmish_visit);
    ok('…no pee / poop inferred, no question for her', !state.log.some(e => e.k === 'pee' || e.k === 'poop' || e.k === 'none') && !pvRows('kishmish').length);
    for(const x of docs) await feedGL(x.doc); for(const x of docs) await feedGL(x.doc);
    ok('the whole feed repeated twice → still ONE outing (no duplicate journal entry)', state.log.filter(e => e.k === 'gravel').length === 1);
    ok('Kochik\'s reliable closed visit in the feed → no timer / outing for anyone', !state.log.some(e => e.p === 'kochik') && !state.log.some(e => e.cam && e.cam.vis === 'v3_e2e_koch'));
    ok('unknown visit in the feed → no outing, no entry', !state.log.some(e => e.cam && e.cam.vis === E.unknown_visit));
    // ---- Kochik: exactly one question ----
    await feedSug(); await feedSug();
    ok(D + 'Kishmish\'s screen: no question', !$q('.pvq'));
    pet = 'kochik'; render(); await wait(2);
    ok(D + 'Kochik reliable completed visit → exactly ONE "מה היה?" on his screen', document.querySelectorAll('.pvq').length === 1 && $q('.pvq').dataset.pvq === kItem && pvRows('kochik').length === 1);
    { const dup = { ...sug, suggestions: [...sug.suggestions, ...sug.suggestions] }; subs[camjSugDoc()](dup, false); await wait(3); render(); await wait(2);
      ok('duplicate items in the doc → still one question', document.querySelectorAll('.pvq').length === 1 && CAMJ.pv.length === 1); }
    ok('unknown visit → no question for either dog', !CAMJ.pv.some(x => x.visit_id === E.unknown_visit) && !pvRows('kishmish').length);
    $q('.pvq [data-pv="pee"]').click(); await wait(3); close(); render(); await wait(2);
    const own = () => state.log.filter(e => (e.id || '').startsWith(`cam:sug:${kItem}:kochik:`));
    ok('owner answers "פיפי" → one pee for Kochik on the gravel, the question gone', own().length === 1 && own()[0].k === 'pee' && own()[0].w === 'gravel' && !$q('.pvq'));
    await feedSug(); await feedSug(); for(const x of docs) await feedGL(x.doc);
    ok('repeated feed after the answer → no duplicate entry, no question back, still one Kishmish outing', own().length === 1 && !$q('.pvq') && state.log.filter(e => e.k === 'gravel').length === 1);
    ok('nothing written for the unknown visit, ever', !state.log.some(e => (e.cam && e.cam.vis === E.unknown_visit) || (e.id || '').includes(E.unknown_visit)));
    fb = null; CAMJ.pv = []; CAMJ.ready = CAMJ.sready = false; CAMJ_TEST_OK = TOK0; setState(state); render();
    done();
  } catch(e){ CAMJ_TEST_OK = TOK0; crashed(e); }
})();
