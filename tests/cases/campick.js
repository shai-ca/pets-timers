// @calm
// The picture must fit what the list says now. Regression: 30.11, 14:42 crate frame shown at 14:47 during a gravel outing
// while CAM 3 had seen a dog on the gravel less than a minute before. Invented data, no real pictures.
(async function(){ try {
  const KEEP = () => { FOLD.clear(); CALM_DETAIL = false; render(); };
  const T = Date.now(), PX = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';
  const img = (cam, loc, ago, dog, src) => ({ view:'full', w:640, h:360, image: PX, b64:'R0lGODlhAQABAAAAACw=', image_type:'image/jpeg', capture_ts: T - ago*MIN, published_at: T - ago*MIN, detection:{ status:'positive', capture_ts: T - ago*MIN }, model_version:'t',
    note: `cam=${cam}|loc=${loc}${dog ? '|dog=' + dog : ''}${src ? '|src=' + src : ''}; experimental` });
  const crateImg = () => img('cam1', 'crate', 5, 'kishmish', 'cam1_live');
  function scene(log, docs){
    reset('shai', 'kishmish'); KEEP(); seed(log.map(([k, a, b, x]) => ({ p:'kishmish', k, t: T - a*MIN, ...(b != null ? { end: T - b*MIN } : {}), ...(x || {}) })));
    fb = { auth:{ currentUser:{ uid:'t' } }, camDoc: () => () => {}, camGet: async () => null, camMerge: async () => {} }; obsReset(); CAMS.doc = null; CAMS.denied = false; CAMS.snap = null;
    for(const d of docs){ obsTake(d); CAMS.doc = d; } render();
  }
  // 14:42 crate picture · out of the crate 14:43 · outing from 14:45 · 14:47 now
  const incident = [['crate', 60, 4], ['gravel', 2]];
  scene(incident, [crateImg()]);
  CAM_PRES = camjValid({ events:[{ event_id:'gp_t', kind:'gravel_presence', status:'active', lo: T - 2*MIN, hi: T - 20000, open:true, view:'unverified' }] }).pres; render();
  let none = camNoCurrent('kishmish');
  ok('incident: the crate picture is not the current one', !!none && none.loc === 'gravel');
  // LOGIC 35: her running outing places her (the journal), the crate picture does not
  ok('incident: the crate picture does not place her', dogLoc('kishmish').basis === 'journal' && dogLoc('kishmish').loc === 'gravel');
  const row = crateCamRowHTML('kishmish', 'img');
  ok('incident: the card says there is no recent picture of hers', row.includes('אין תמונה שלה מהדקות האחרונות'));   // LOGIC 35 (was: "אין תמונה עדכנית מהחצץ" over the folded crate frame)
  // 30.11 18:44 (owner): her running gravel timer and none for Kochik -> "probably Kishmish", said as the list's inference
  ok(`incident: CAM 3 presence names her only from the list, never as recognised ("${row.replace(/<[^>]+>/g, '').slice(0, 220)}")`, row.includes('לפי הרישום') && row.includes('לא זוהה איזו מהן') && !row.includes('כנראה קישמיש'));   // LOGIC 35: the journal places her, CAM3's dog stays unidentified
  const box = document.createElement('div'); box.innerHTML = row;
  // LOGIC 35 (owner + CAMERA 02.12): a camera/latest frame is never her photo; one her journal has since contradicted is not shown at all (was: kept, folded)
  ok('incident: the contradicted crate frame is not shown as hers', !box.querySelector('img') && camsShown() === null);
  // the same moment once a CAM 3 picture exists: it is the current one, and it names nobody
  scene(incident, [img('cam3', 'gravel', 1, null, 'cam3_live'), crateImg()]);
  // LOGIC 35 (owner 02.12): an unnamed CAM 3 frame is never hers, even during her outing (was: "a fitting CAM 3 picture becomes the current one")
  ok('an unnamed CAM 3 picture during her outing is not hers', !obsList('kishmish').some(d => camsMeta(d).cam === 'cam3') && !(camsShown() && camsShown().note && camsMeta(camsShown()).cam === 'cam3'));
  // LOGIC 35 (owner 02.12, adjustment 6; was: journal + camera disagree -> 'conflict'): a NEWER, RELIABLE camera sighting overrides the logged place, the journal is history
  ok('...a newer named crate frame (attributed source) during the running outing: the camera\'s place wins, the journal is history in the fold', (() => { obsTake(img('cam1', 'crate', 0, 'kishmish', 'cam1_live')); render(); const r = dogLoc('kishmish'), tx = dogLocText('kishmish');
    return r.status === 'seen' && r.loc === 'crate' && r.basis !== 'journal' && !!r.jh && /<b>בכלוב<\/b>/.test(tx) && /<details[^>]*>.*ברישום/s.test(tx) && !/<\/summary>.*<\/details>.*ברישום/s.test(tx.replace(/<details.*<\/details>/s, '')); })());
  // WEAK evidence never overrides the journal because it is newer: the identity model's probable, a journal echo, an unattributed frame
  scene(incident, [crateImg()]);
  ok('...a newer model_probable record does not override her running outing', (() => { LREC.rec = { loc:'crate', cam:'cam1', t: T, assumed:true, model:true, echo:false, src:'x', idc:.9, lc:.9 }; render(); const r = dogLoc('kishmish'); LREC.rec = null; return r.basis === 'journal' && r.loc === 'gravel'; })());
  ok('...nor a newer journal_match echo', (() => { LREC.rec = { loc:'crate', cam:'cam1', t: T, assumed:true, model:false, echo:true, src:'x', idc:.9, lc:.9 }; render(); const r = dogLoc('kishmish'); LREC.rec = null; return r.basis === 'journal' && r.loc === 'gravel'; })());
  ok('...nor a newer cam1_live_unattributed frame', (() => { obsTake(img('cam1', 'crate', 0, 'kishmish', 'cam1_live_unattributed')); render(); const r = dogLoc('kishmish'); return r.basis === 'journal' && r.loc === 'gravel'; })());
  scene(incident, [crateImg(), img('cam3', 'gravel', 1, null, 'cam3_live')]);   // the later assertions need the original scene
  obsTake(img('cam1', 'crate', 0, 'kishmish', 'cam1_live')); render();
  ok('...and the CAM3 frame stays unidentified', obsIdText(camsMeta(img('cam3', 'gravel', 1, null, 'cam3_live'))) === 'לא ידוע איזו כלבה זו');
  // an unidentified gravel picture with no outing logged places nobody
  scene([['food', 90]], [img('cam3', 'gravel', 1, null, 'cam3_live')]);
  ok('no outing: an unidentified gravel picture does not place her — and since 01.12 is not her picture at all', dogLoc('kishmish').loc === null && !obsList('kishmish').some(d => camsMeta(d).cam === 'cam3'));
  // in the crate: the crate camera comes first
  scene([['crate', 8]], [img('cam2', 'puppy_pen', 1, 'kishmish', 'cam2_yolo'), img('cam1', 'crate', 3, 'kishmish', 'cam1_live')]);
  ok('crate stay: CAM1 first even though the pen picture is newer', camNoCurrent('kishmish') === null && camsMeta(obsLast('kishmish')).cam === 'cam1');
  scene([['pen', 8]], [img('cam1', 'crate', 1, 'kishmish', 'cam1_live'), img('cam2', 'puppy_pen', 3, 'kishmish', 'cam2_yolo')]);
  ok('pen time: CAM2 first', camNoCurrent('kishmish') === null && camsMeta(obsLast('kishmish')).cam === 'cam2');
  scene([['crate', 30]], [img('cam2', 'puppy_pen', 2, 'kishmish', 'cam2_yolo')]);
  ok('a fresh picture from elsewhere taken during the crate stay stays visible (it disagrees with the list)', camNoCurrent('kishmish') === null && camsMeta(obsLast('kishmish')).loc === 'puppy_pen');
  // nothing logged, nothing retired: as before, newest first
  scene([['food', 90]], [img('cam1', 'crate', 6, 'kishmish', 'cam1_live'), img('cam2', 'puppy_pen', 2, 'kishmish', 'cam2_yolo')]);
  ok('nothing logged: the newest sighting, as before', camNoCurrent('kishmish') === null && camsMeta(obsLast('kishmish')).cam === 'cam2' && dogLoc('kishmish').loc === 'puppy_pen');
  scene([['food', 90]], [img('cam1', 'crate', 40, 'kishmish', 'cam1_live')]);
  ok('merely old and not contradicted: still shown, with the old mark', camNoCurrent('kishmish') === null && dogLoc('kishmish').status === 'stale');
  // ---- the outing's plain CAM 3 picture (30.11): no detection, no identity, both dogs ----
  const IMG = '/9j/' + 'A'.repeat(96), BYTES = { toBase64: () => IMG, toUint8Array: () => ({ length: 75 }) };
  const raw = (o = {}) => ({ schema:'cam-snapshot/1', image: BYTES, image_type:'image/jpeg', view:'full', w:640, h:360, bytes:75, capture_ts: T - 20000, published_at: T - 15000, ir:false, trigger:'periodic', request_ts:0, sha256_16:'0123456789abcdef', ...o });
  ok('validator: the old 13 fields, and an optional camera of cam1 / cam3 only', !!camsSnapValid(raw()) && !!camsSnapValid(raw({ camera:'cam3' })) && !!camsSnapValid(raw({ camera:'cam1' })) && !camsSnapValid(raw({ camera:'cam9' })) && !camsSnapValid(raw({ other: 1 })));
  const withSnap = (s, log, docs = []) => { scene(log, docs); CAMS.snap = s && camsSnapValid(s); render(); };
  withSnap(raw({ camera:'cam3' }), incident, [crateImg()]);
  let h = crateCamRowHTML('kishmish', 'img');
  ok('Kishmish outing: the plain CAM 3 picture is the card picture', camsFor('kishmish') === CAMS.snap && camNoCurrent('kishmish') === null && h.includes(IMG));
  ok('...said as a plain picture, not a sighting, without the old crate words under it', h.includes('צילום רגיל, בלי זיהוי') && h.includes('CAM3') && !h.includes('class="obs'));
  ok('...and it places nobody (her running outing — the journal — is what places her, LOGIC 35)', dogLoc('kishmish').basis === 'journal');
  withSnap(raw({ camera:'cam3' }), [['gravel', 90]], []);
  ok('a long outing (90 min) keeps its picture', camsFor('kishmish') === CAMS.snap);
  withSnap(raw({ camera:'cam3' }), incident, [img('cam3', 'gravel', 0.1, null, 'cam3_live')]);
  // LOGIC 35 (owner 02.12): an unnamed CAM 3 observation is never hers, so it does not displace the outing's plain picture (was: it came first)
  ok('a newer unnamed CAM 3 dog observation does not replace the plain picture', camsFor('kishmish') === CAMS.snap);
  withSnap(raw({ camera:'cam3', capture_ts: T - 4*MIN, published_at: T - 4*MIN }), [['gravel', 30]], []);
  ok('a plain picture older than 3 minutes is not shown as the current one', !camPlain('kishmish') && !!camNoCurrent('kishmish'));
  withSnap(raw(), incident, [crateImg()]);
  ok('an unlabelled snapshot is never taken for the gravel picture', !camPlain('kishmish') && !!camNoCurrent('kishmish'));
  // return indoors: the timer ended
  withSnap(raw({ camera:'cam3' }), [['gravel', 10, 1]], [crateImg()]);
  // LOGIC 35: the 5-min-old crate frame predates the outing's end in her journal → not her picture either (was: the crate frame came back)
  ok('after the outing the plain CAM 3 picture leaves the card', !camPlain('kishmish') && !(camsFor('kishmish') && camsFor('kishmish').snap) && !camsFor('kishmish'));
  withSnap(raw({ camera:'cam3' }), [['food', 90]], []);
  ok('no outing: a CAM 3 plain frame is not the card picture at all', !(camsShown() || {}).snap);
  withSnap(raw({ camera:'cam1' }), [['food', 90]], []);
  // 02.12: with no known place of hers it is still shown, under its old title, now naming the crate camera and that she may not be in it
  ok('the indoor plain picture works as before, under its old title', camsFor('kishmish').capture_ts === CAMS.snap.capture_ts && camsFor('kishmish').snap && camsCardHTML().includes('תמונה עדכנית מהמצלמה') && camsCardHTML().includes('לא ידוע אם היא בתמונה'));
  // Kochik
  const koch = (s, log, docs = []) => { scene([], []); reset('shai', 'kochik'); KEEP(); seed(log.map(([k, a, b]) => ({ p:'kochik', k, t: T - a*MIN, ...(b != null ? { end: T - b*MIN } : {}) }))); pet = 'kochik'; obsReset(); CAMS.doc = null; for(const d of docs){ obsTake(d); CAMS.doc = d; } fb.camReq = async () => {}; CAMS.snap = s && camsSnapValid(s); render(); };
  koch(null, [['gravel', 2]]);
  ok('Kochik outing: her card watches for the picture even before one exists', camCardHTML('kochik').includes('cams-slot'));
  koch(raw({ camera:'cam3' }), [['gravel', 2]]);
  h = camCardHTML('kochik');
  ok('Kochik outing: the plain CAM 3 picture is on her screen, not a sighting', h.includes(IMG) && h.includes('צילום רגיל, בלי זיהוי') && h.includes('data-act="camreq"') && dogLoc('kochik').loc === null);
  koch(null, [['gravel', 2]], [img('cam3', 'gravel', 1, null, 'cam3_live')]);
  ok('Kochik outing: an unnamed CAM 3 dog picture is on her screen, identity unknown', camCardHTML('kochik').includes('<img') && obsHTML('kochik').includes('לא ידוע איזו כלבה זו'));
  koch(raw({ camera:'cam3' }), [['gravel', 20, 5]], [img('cam3', 'gravel', 6, null, 'cam3_live')]);
  ok('Kochik after her outing: neither picture stays', !camCardHTML('kochik').includes('<img'));
  koch(raw({ camera:'cam3' }), [['food', 30]], [img('cam3', 'gravel', 1, null, 'cam3_live')]);
  ok('Kochik with no outing: unnamed gravel pictures never reach her screen', camCardHTML('kochik') === '');
  pet = 'kishmish';
  // brightening: on this device only
  let asked = 0; withSnap(raw({ camera:'cam3' }), incident, []); fb.camReq = async () => { asked++; };
  try { localStorage.removeItem(CAMS_BRIGHT_KEY); } catch(e){} camsBrightApply();
  const bb = document.createElement('div'); bb.innerHTML = camsBrightBtn(); document.body.appendChild(bb); bb.firstElementChild.click();
  ok('brightening: a class on this device, remembered, and no camera request', document.body.classList.contains('cam-bright') && camsBright() && asked === 0);
  bb.firstElementChild.click(); ok('...and off again', !document.body.classList.contains('cam-bright') && !camsBright()); bb.remove();
  ok('logging did not change', state.log.every(e => e.k !== 'camera'));
  CAM_PRES = []; done();
} catch(e){ ok('ran to the end: ' + (e && e.stack || e), false); done(); } })();
