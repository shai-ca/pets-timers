// @dayonly
// @window 390,844
// @phone true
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
    const camSet = (ev, cn, dec) => {
      const v = camjValid({ schema: 'cam-events/1', events: ev, coverage: [{ from: now - 30*HOUR, to: Date.now() }], door_spans: [], published_at: Date.now() - 20000 });
      CAMJ.ev0 = v.ev; CAMJ.cov = v.cov; CAMJ.evAt = v.pub || 0; CAMJ.cam3 = v.cam3 || null; CAMJ.doors = v.doors; CAMJ.ready = true; CAM_MOVES = v.moves || []; CAM_PRES = v.pres || []; CAM_PEN = v.pen || []; CAM_CPRES = v.cpres || [];
      CAMJ.fb = { ...(dec || {}) }; CAMJ.fbLocal = { ...(dec || {}) }; CAMJ.sev = []; CAMJ.sready = false; camjMerge();
      LREC.rec = window.__locRec || null;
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
    // 8. LIVE 05.12 13:02 (owner): a camera-started outing gp:… ran 40 min after CAM3 last saw her ("occluded", 4.5 min visit) while she
    // played out of view; a pee 37 min after it (place unmarked) had been attached to it. Now: closed at the last sighting, exit not
    // observed, no running clock, the late pee is not the outing's; a NEW such visit + a late pee writes no outing at all.
    for(const calm of [true, false]){
      reset('shai', p); CAMJ_TEST_OK = true; pet = p; view = 'now';
      FREE_OUT_ON = true; window.__locRec = { loc: 'crate', cam: 'cam1', t: T(70), assumed: false, model: false, echo: false, src: 'crate_state', idc: 0.95, lc: 0.9 };   // production: her last CAM1 location record, older than the outing
      const G0 = T(43), G1 = G0 + 274000, PEE = T(1);
      seed([...J, { ...K0, id: 'gp:gp_live', k: 'gravel', t: G0, cam: { src: 'gravel_presence', vis: 'gp_live', it: G0, ilo: G0, ihi: G1, ok: 'result' } }, { ...K0, k: 'pee', t: PEE, by: 'shai' }]);
      CALM_DETAIL = !calm; camSet([GP('gp_live', G0, G1, { end: 'occluded' })], 'negative'); await wait(3);
      const o = state.log.find(e => e.id === 'gp:gp_live'), tag = '8. live 13:02 ' + (calm ? 'calm' : 'full') + (V2 ? ' v2' : ' v1') + ': ', sc = screen(), loc = T0(dogLocParts(p).main.replace(/<[^>]+>/g, ''));
      ok(tag + 'the stuck camera timer is closed at the last sighting (' + (o && o.end ? clock(o.end) : 'running') + '), exit not observed [' + JSON.stringify(o && { e: o.end === G1, xs: o.xs, xu: o.xu && o.xu.map(clock) }) + ' / ' + (sc.match(/.{0,50}לא נצפתה.{0,30}/) || ['no text'])[0] + ']', !!o && o.end === G1 && o.xs === 'gap' && sc.includes('היציאה לא נצפתה'));
      ok(tag + '…no running gravel clock ("בחצץ כבר" / "קישמיש בחצץ לפי המצלמה") [' + (sc.match(/.{0,60}(בחצץ כבר|קישמיש בחצץ לפי המצלמה).{0,40}/) || ['-'])[0] + ']', !(V[p].gravel || {}).start && !/בחצץ כבר|קישמיש בחצץ לפי המצלמה/.test(sc));
      ok(tag + '…the pee 37 min later is not the outing\'s', gravelOf(state.log.find(e => e.k === 'pee' && e.t === PEE)) !== o);
      ok(tag + '…location UNKNOWN, gravel the last place SEEN, said as the camera\'s — never her journal (' + loc.slice(0, 90) + ') [' + (sc.match(/.{0,60}(לפי הרישום שלך|לפי הרשימה: בחצץ).{0,40}/) || ['-'])[0] + ']', /^מחוץ לכלוב, זמן חופשי/.test(loc) && dogLocParts(p).det.some(x => /נצפתה לאחרונה בחצץ/.test(x)) && !/לפי הרישום שלך|לפי הרשימה: בחצץ/.test(sc));   // owner 07.12: the crate seen empty now + not on the gravel = free time (the gravel sighting in the details)
      { const c0 = CAMS.status; CAMS.status = c0 ? { ...c0, crate_now: { ...c0.crate_now, status: 'uncertain' } } : c0; setState(state); render(); await wait(1);
        const l2 = T0(dogLocParts(p).main.replace(/<[^>]+>/g, ''));
        ok(tag + '…without a current EMPTY crate reading: still UNKNOWN, gravel the last place seen by the camera (' + l2.slice(0, 90) + ')', /^מיקום לא ידוע · נצפתה לאחרונה בחצץ לפי המצלמה/.test(l2) && !freeOut(p));
        CAMS.status = c0; setState(state); render(); await wait(1); }
      // while such a camera-started outing RUNS (within 2 min of the last sighting) it is the camera's too, not "her journal"
      seed([...J, { ...K0, id: 'gp:gp_run', k: 'gravel', t: T(3), cam: { src: 'gravel_presence', vis: 'gp_run', it: T(3), ilo: T(3), ihi: T(1), ok: 'result' } }]); camSet([GP('gp_run', T(3), now - 30000, { end: 'occluded' })], 'negative'); await wait(2);
      ok(tag + '…a running camera-started outing is attributed to the camera (' + T0(dogLocParts(p).main.replace(/<[^>]+>/g, '')).slice(0, 60) + ')', /לפי המצלמה/.test(T0(dogLocParts(p).main.replace(/<[^>]+>/g, ''))) && !/לפי הרישום שלך|לפי הרשימה: בחצץ/.test(screen()));
      // a new occluded visit, and her pee long after it: no outing written
      seed([...J, { ...K0, k: 'pee', t: PEE, by: 'shai' }]); camSet([GP('gp_n2', G0, G1, { end: 'occluded' })], 'negative'); await wait(3);
      ok(tag + 'a closed visit owns no result 37 min after its last sighting: no outing written', !state.log.some(e => e.id === 'gp:gp_n2'));
    }
    // 9. LIVE 05.12 13:10 (owner): she is in the crate; on refresh the app went back to the 12:19 automatic outing and a gravel photo.
    // A newer reliable CAM1 crate observation closes a camera-started outing at once (even within the 2-min gap); her photo context
    // never comes from a camera-started outing; her own manual outing is not closed by it.
    for(const calm of [true, false]){
      reset('shai', p); CAMJ_TEST_OK = true; pet = p; view = 'now'; CALM_DETAIL = !calm;
      const tag = '9. live 13:10 ' + (calm ? 'calm' : 'full') + (V2 ? ' v2' : ' v1') + ': ', A = T(4), B = now - 60000;
      window.__locRec = { loc: 'crate', cam: 'cam1', t: now - 20000, assumed: false, model: false, echo: false, src: 'crate_state', idc: 0.95, lc: 0.9 };
      // the journal arrives first (camera docs not in yet): the running automatic outing is not her photo context
      seed([...J, { ...K0, id: 'gp:gp_c', k: 'gravel', t: A, cam: { src: 'gravel_presence', vis: 'gp_c', it: A, ilo: A, ihi: B, ok: 'result' } }]); await wait(1);
      ok(tag + 'a running camera-started outing is no photo context (' + JSON.stringify(camContext(p)) + ')', !camContext(p) || camContext(p).loc !== 'gravel');
      camSet([GP('gp_c', A, B, { end: 'occluded' })], 'negative'); await wait(3);
      const o = state.log.find(e => e.id === 'gp:gp_c'), loc = T0(dogLocParts(p).main.replace(/<[^>]+>/g, ''));
      ok(tag + 'CAM1 saw her in the crate 20 s ago: the automatic outing is closed at once (' + JSON.stringify(o && { end: o.end && clock(o.end), xs: o.xs }) + ')', !!o && o.end != null && o.end <= B + 1000 && o.xs === 'cam1' && !(V[p].gravel || {}).start);
      ok(tag + '…the location is the crate, not the gravel (' + loc.slice(0, 60) + ')', /בכלוב/.test(loc) && !/בחצץ כבר/.test(screen()));
      // her OWN manual outing is not closed by the location record
      seed([...J, { ...K0, id: 'mine1', k: 'gravel', t: A, by: 'shai' }]); camSet([GP('gp_c', A, now - 20000, { open: true })], 'negative'); await wait(3);
      ok(tag + 'her own manual outing is not closed by it', state.log.find(e => e.id === 'mine1').end == null);
      window.__locRec = null;
    }
    // 10. LIVE 05.12 13:15 (owner's screen): CAM1's location record has her in the crate 2 min ago, no crate entry in the journal,
    // crate_now not observed-positive: the headline said "ערה, מחוץ לכלוב" under "כנראה בכלוב · לפי CAM1" and the crate row "יצאה לפני…".
    // One resolved state now: in the crate (camera, not recorded), the rows say so, nothing written.
    for(const calm of [true, false]){
      reset('shai', p); CAMJ_TEST_OK = true; pet = p; view = 'now'; CALM_DETAIL = !calm;
      const tag = '10. live 13:15 ' + (calm ? 'calm' : 'full') + (V2 ? ' v2' : ' v1') + ': ';
      window.__locRec = { loc: 'crate', cam: 'cam1', t: T(2), assumed: false, model: false, echo: false, src: 'crate_state', idc: 0.95, lc: 0.9 };
      seed([...J, { ...K0, k: 'pee', t: T(12), by: 'shai' }]); const n0 = state.log.length;
      camSet([], null); CAMS.status = { checked_at: now - 20000, published_at: now - 20000, crate_now: { status: 'uncertain', capture_ts: now - 30000, occupancy: 'unknown', basis: 'unknown' } }; render(); await wait(2);
      const cs = currentState(p), sc = screen();
      ok(tag + 'the resolved state is in the crate (' + cs.state + ' / ' + cs.basis + ')', cs.state === 'in_crate' && cs.occ === 'in' && cs.basis === 'camera-unconfirmed');
      ok(tag + '…never "ערה, מחוץ לכלוב"; the crate row says she is in the crate (camera), nothing written', !/ערה, מחוץ לכלוב/.test(sc) && !!crateHere(p) && /בכלוב/.test(sc) && state.log.length === n0);
      // a newer list "out" (her gravel pee after it) wins over the older CAM1 record
      seed([...J, { ...K0, k: 'gravel', t: T(1), end: now - 20000, by: 'shai' }]); render(); await wait(1);
      ok(tag + '…a newer "out" in her list wins over the older CAM1 record', currentState(p).state !== 'in_crate');
      window.__locRec = null;
    }
    // 11. LIVE 05.12 13:20: the previous build had already CLOSED gp:…121959 at 13:01:15 (the late pee) with xu 13:01–13:09. Existing
    // stuck outings are corrected too: back to the last sighting, exit not observed; her own outing and a departed visit untouched.
    { reset('shai', p); CAMJ_TEST_OK = true; pet = p; view = 'now';
      const G0 = T(60), G1 = G0 + 274000, PE = T(18), X1 = PE + 8*MIN;
      seed([...J, { ...K0, id: 'gp:gp_old', k: 'gravel', t: G0, end: PE, xu: [PE, X1], xs: 'cam1', cam: { src: 'gravel_presence', vis: 'gp_old', it: G0, ilo: G0, ihi: G1, ok: 'result' } },
        { ...K0, id: 'mine2', k: 'gravel', t: G0, end: PE, xu: [PE, X1], xs: 'cam1', by: 'shai' }, { ...K0, k: 'pee', t: PE, by: 'shai' }]);
      camSet([GP('gp_old', G0, G1, { end: 'occluded' }), GP('gp_dep', T(40), T(40) + 60000, { end: 'departed' })], 'negative'); await wait(3);
      const o = state.log.find(e => e.id === 'gp:gp_old'), m = state.log.find(e => e.id === 'mine2');
      ok('11. an already-closed, over-stretched camera outing is corrected to the last sighting (' + JSON.stringify(o && { end: clock(o.end), xs: o.xs }) + ')', o.end === G1 && o.xs === 'gap' && gravelOf(state.log.find(e => e.k === 'pee' && e.t === PE)) !== o);
      ok('…her own outing of the same shape is untouched', m.end === PE && m.xs === 'cam1'); }
    // 12. LIVE 05.12 13:37 (owner's screen after the 13:20 build): CAM1 saw her in the crate 21 min ago, the crate still reads occupied, no
    // exit since; she ate in the crate; her 13:01 pee fell 17 s after a 13:00 visit that the old build had marked "done" in the same
    // commit as the 12:19 outing (then stretched over it) and never written. One resolved state: in the crate everywhere, no "to the
    // crate", no awake clock carried in from before the stay; the 13:00 visit becomes her outing with the pee.
    for(const calm of [true, false]){
      reset('shai', p); pet = p; view = 'now'; CALM_DETAIL = !calm; GP_DECFIX = Date.now() + HOUR;
      const tag = '12. live 13:37 ' + (calm ? 'calm' : 'full') + (V2 ? ' v2' : ' v1') + ': ';
      const G0 = T(78), G1 = T(73), V0 = T(37), V1 = V0 + 30000, PE = V1 + 17000, A = PE + 1000;
      window.__locRec = { loc: 'crate', cam: 'cam1', t: T(21), assumed: false, model: false, echo: false, src: 'crate_state', idc: 0.95, lc: 0.9 };
      seed([...J, { ...K0, k: 'crate', t: T(190), end: T(105), by: 'shai' },
        { ...K0, id: 'gp:g3', k: 'gravel', t: G0, end: G1, xu: [G1, T(28)], xs: 'gap', xv: 'g3', cam: { src: 'gravel_presence', vis: 'g3', it: G0, ilo: G0, ihi: G1, ok: 'result' } },
        { ...K0, k: 'pee', t: PE, by: 'shai' }, { ...K0, k: 'water', t: T(23), by: 'shai' }, { ...K0, k: 'food', t: T(21), m: 'meal', by: 'shai' }]);
      camSet([GP('g3', G0, G1, { end: 'occluded' }), GP('g4', V0, V1, { end: 'occluded' })], 'positive', { 'gp:g3': { d: 'auto_timer', at: A, by: 'shai' }, 'gp:g4': { d: 'auto_timer', at: A, by: 'shai' } });
       await wait(3);
      const g4 = state.log.find(e => e.id === 'gp:g4'), pee = state.log.find(e => e.k === 'pee' && e.t === PE);
      ok(tag + 'the 13:00 visit is written as her outing and owns the 13:01 pee (' + JSON.stringify(g4 && { t: clock(g4.t), end: clock(g4.end), xs: g4.xs }) + ')', !!g4 && gravelOf(pee) && gravelOf(pee).id === 'gp:g4' && /פיפי/.test(lastOuting(p).text || ''));
      const cs = currentState(p), sc = screen(), nw = nowWhat(p);
      ok(tag + 'one resolved state: in the crate since her CAM1 sighting (' + cs.state + ' / ' + cs.src + ' / ' + clock(cs.since) + ')', cs.state === 'in_crate' && cs.src === 'loc' && cs.since === T(21) && !!crateHere(p));
      ok(tag + '…no "to the crate" recommendation (' + nw.t + ')', nw.t !== 'לכלוב' && !/לנוח, בכלוב או בגדר/.test(sc) && !/לכלוב לישון/.test(sc));
      ok(tag + '…no awake clock carried in from before the stay, location is the crate', !/ערה כבר|ערה, מחוץ לכלוב/.test(sc) && !/מיקום לא ידוע/.test(sc) && /בכלוב/.test(sc));
      // her deletion stays final: a decision with no sibling of the same time is never re-written; nor one taken after the fix
      reset('shai', p); pet = p; view = 'now'; CALM_DETAIL = !calm; GP_DECFIX = Date.now() + HOUR; seed([...J, { ...K0, k: 'pee', t: PE, by: 'shai' }]); camSet([GP('g5', V0, V1, { end: 'occluded' })], 'positive', { 'gp:g5': { d: 'auto_timer', at: A, by: 'shai' } });
       await wait(2);
      ok(tag + '…a deleted automatic outing (no sibling decision) is not written again', !state.log.some(e => e.id === 'gp:g5'));
      reset('shai', p); pet = p; view = 'now'; CALM_DETAIL = !calm; GP_DECFIX = A - 1; seed([...J, { ...K0, id: 'gp:g7', k: 'gravel', t: G0, end: G1, xs: 'gap', cam: { src: 'gravel_presence', vis: 'g7' } }, { ...K0, k: 'pee', t: PE, by: 'shai' }]);
      camSet([GP('g7', G0, G1, { end: 'occluded' }), GP('g6', V0, V1, { end: 'occluded' })], 'positive', { 'gp:g7': { d: 'auto_timer', at: A }, 'gp:g6': { d: 'auto_timer', at: A } });
       await wait(2);
      ok(tag + '…decisions taken after the fix are final', !state.log.some(e => e.id === 'gp:g6'));
      window.__locRec = null;
    }
    // §13 live 14:35 (owner 05.12): her 14:28:56 outing (Shai's tap) was closed at 14:31:00 by CAM2's pen sighting, exit window to
    // 14:33:01; CAM3's visit 14:28:35 then grew to its departure at 14:32:02, CAM2 had her in the pen from 14:32:34. The stored end
    // must not precede a valid sighting of the same visit: end → 14:32:02, window [14:32:02, 14:32:34]; never reopened, no new
    // outing, her start and id untouched; a manual end of hers is never moved.
    for(const calm of [true, false]){
      reset('shai', p); pet = p; view = 'now'; CALM_DETAIL = !calm;
      CAM_PRES = []; CAM_PEN = [];
      const tag = '13. live 14:35 ' + (calm ? 'calm' : 'full') + (V2 ? ' v2' : ' v1') + ': ';
      const S0 = now - 364000, V0 = now - 385000, E0 = now - 240000, VH = now - 178000, P0 = now - 146000, X1 = now - 119000;
      const PEN = (id, lo, hi, open) => ({ event_id: id, kind: 'pen_presence', status: 'active', source: 'live_model', ts: lo, lo, hi, open, dog: 'kishmish', basis: 'camera_access', conf: 0.9, still_from: null, ir: false });
      seed([...J, { ...K0, id: 'g1428', k: 'gravel', t: S0, end: E0, xu: [E0, X1], xs: 'cam2', by: 'shai' },
        { ...K0, id: 'gmine', k: 'gravel', t: T(60), end: T(58), by: 'shai' }]);
      const n0 = state.log.length;
      const ev = [GP('gp_v3_142835', V0, VH, { end: 'departed', identity_p: 0.18 }), PEN('pp_a', now - 742000, now - 421000, false), PEN('pp_b', P0, now - 116000, false), PEN('pp_c', now - 95000, now - 59000, true)];
      camSet(ev, 'negative'); await wait(3); camSet(ev, 'negative'); await wait(2);
      const g = state.log.find(e => e.id === 'g1428'), mine = state.log.find(e => e.id === 'gmine');
      ok(tag + 'the end follows CAM3\'s last sighting 14:32:02, exit window to the first pen sighting 14:32:34 (' + JSON.stringify(g && { t: clock(g.t), end: g.end && clock(g.end), xu: g.xu && g.xu.map(clock), xs: g.xs }) + ')',
        !!g && g.t === S0 && g.end === VH && g.xu[0] === VH && g.xu[1] === P0 && g.xs === 'cam2' && !g.xv);
      ok(tag + '…not reopened, no new or duplicate outing, her own outing untouched', state.log.length === n0 && state.log.filter(e => e.k === 'gravel').length === 2 && !state.log.some(e => e.k === 'gravel' && e.end == null) && mine.end === T(58) && !mine.xu);
      ok(tag + '…the screen says she left between 14:32 and 14:33, never a running gravel clock', !/בחצץ כבר/.test(screen()));
      // a visit still open: the end waits (never reopened by this rule)
      reset('shai', p); pet = p; view = 'now'; CALM_DETAIL = !calm; CAM_PRES = []; CAM_PEN = [];
      seed([...J, { ...K0, id: 'g1428', k: 'gravel', t: S0, end: E0, xu: [E0, X1], xs: 'cam2', by: 'shai' }]);
      camSet([GP('gp_v3_142835', V0, VH, { open: true, end: null }), PEN('pp_b', P0, now - 116000, false)], 'negative'); await wait(2);
      const g2 = state.log.find(e => e.id === 'g1428');
      ok(tag + '…an open visit moves nothing yet and reopens nothing', g2.end === E0 && g2.xu[0] === E0);
    }
    CAMS.status = null; CAM_PRES = []; CAM_CPRES = []; LREC.rec = null; window.__locRec = null;
    done();
  } catch(e){ crashed(e); }
})();
