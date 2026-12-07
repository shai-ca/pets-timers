// @calm
// @window 520,900
// @phone true
// Owner 02.12 ("Kishmish's current photo is an arbitrary old image"). Reproduced with production documents: on a fresh load the
// card showed the periodic CAM1 crate frame (camera/snapshot, 12:53) as "תמונה עדכנית מהמצלמה", while her location record had
// her in the puppy pen at 12:50 — an empty crate shown as her current photo. Rules: her picture is the newest picture
// ATTRIBUTED to her by capture time; a plain crate frame is hers only when her newest known place is the crate; with her
// known to be elsewhere there is no picture and the block says where and when she was last seen; with no known place the
// frame is captioned as the crate camera's, "לא ידוע אם היא בתמונה". Synthetic only.
(async function(){ try {
  const T = Date.now(), IMG = '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/yQALCAABAAEBAREA/8wABgAQEAX/2gAIAQEAAD8A0s8g/9k=', NB = 125;
  const BYTES = () => ({ toBase64: () => IMG, toUint8Array: () => ({ length: NB }) });
  const SNAP = ago => camsSnapValid({ schema:'cam-snapshot/1', image: BYTES(), image_type:'image/jpeg', view:'full', w: 800, h: 450, bytes: NB,
    capture_ts: T - ago*MIN, published_at: T - ago*MIN + 1000, ir: false, trigger:'periodic', request_ts: 0, sha256_16:'0123456789abcdef' });
  const SEEN = (cam, loc, ago, src) => ({ view:'full', w: 800, h: 450, image: BYTES(), b64: IMG, image_type:'image/jpeg', bytes: NB, capture_ts: T - ago*MIN, published_at: T - ago*MIN,
    detection:{ status:'positive', confidence: 0.9, capture_ts: T - ago*MIN }, model_version:'t', validated:false, experimental:true, sha256_16:'abcdabcdabcdabcd', note:`cam=${cam}|loc=${loc}|dog=kishmish|src=${src}; experimental` });
  const REC = (cam, loc, ago) => locValid({ schema:'dog-location/1', dog:'kishmish', cam, loc, src: cam === 'cam1' ? 'cam1_live' : 'cam2_presence', identity_basis:'camera_access',
    identity_confidence: 0.9, location_confidence: 0.9, observed_at: T - ago*MIN, published_at: T - ago*MIN });
  function scene(log, { snap = null, seen = [], rec = null } = {}){
    reset('shai', 'kishmish'); FOLD.clear(); CALM_DETAIL = false;
    seed(log.map(([k, a, b]) => ({ p:'kishmish', k, t: T - a*MIN, ...(b != null ? { end: T - b*MIN } : {}) })));
    fb = { auth:{ currentUser:{ uid:'t' } }, camDoc: () => () => {}, camGet: async () => null, camMerge: async () => {} };
    obsReset(); CAMS.doc = null; CAMS.denied = false; CAMS.snapDenied = false; CAMS.snap = snap; LREC.rec = rec;
    for(const d of seen){ obsTake(d); CAMS.doc = d; } pet = 'kishmish'; view = 'now'; render();
  }
  const txt = () => crateCamRowHTML('kishmish', 'img').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  const L0 = [['pee', 60]];
  reset('shai', 'kishmish');   // the fixtures are pre-migration documents: check them under reset's pinned camera roles (a CAM2 pen record is invalid after PEN_RETIRED, 06.12 13:30)
  ok('sanity: the fixtures are valid documents', !!SNAP(1) && !!REC('cam2', 'puppy_pen', 1));

  // 1. the incident: seen in the pen 3 min before a periodic crate frame
  scene(L0, { snap: SNAP(8), rec: REC('cam2', 'puppy_pen', 11) });
  ok('incident: the crate frame is not her picture', camsShown() === null);
  ok('incident: the block says where she was last seen, and that there is no picture of her (' + txt().slice(0, 200) + ')', txt().includes('גדר הגורים') && txt().includes('אין תמונה שלה'));
  ok('incident: no "תמונה עדכנית מהמצלמה" on screen', ![...document.querySelectorAll('.crcam, .camc')].some(e => e.textContent.includes('תמונה עדכנית מהמצלמה')));
  ok('incident: nothing written', state.log.length === 1);

  // 2. her newest place is the crate: the crate frame is her picture, captioned with its camera
  scene(L0, { snap: SNAP(2), rec: REC('cam1', 'crate', 5) });
  { const d = camsShown(); ok('in the crate by her record (no picture of hers): the newer crate frame is the picture', !!d && d.snap && d.capture_ts === T - 2*MIN); }
  ok('…its caption names the crate camera (' + txt().slice(0, 160) + ')', txt().includes('מצלמת הכלוב (CAM1)') && !txt().includes('לא ידוע אם היא בתמונה'));

  // 3. her own sightings: the newest attributed picture wins by capture time, whatever the camera
  scene(L0, { seen: [SEEN('cam1', 'crate', 40, 'cam1_live'), SEEN('cam2', 'puppy_pen', 6, 'cam2_presence')] });
  ok('two sightings: the newer pen picture is shown, not the older crate one', camsMeta(camsShown()).cam === 'cam2');
  scene(L0, { seen: [SEEN('cam2', 'puppy_pen', 6, 'cam2_presence')], snap: SNAP(1) });
  ok('a pen sighting + a newer crate frame: still her pen picture', !!camsShown() && !camsShown().snap && camsMeta(camsShown()).cam === 'cam2');

  // 4. location changed after her last picture: the old picture is not presented as now
  scene(L0, { seen: [SEEN('cam1', 'crate', 30, 'cam1_live')], rec: REC('cam2', 'puppy_pen', 4) });
  ok('moved to the pen after her crate picture: the crate frame is never "current"', !txt().includes('תמונה עדכנית מהמצלמה'));
  ok('…and the place shown is the newer one (pen)', dogLoc('kishmish').last === 'puppy_pen');

  // 5. no known place: the crate frame is shown as the crate camera's, not as hers
  scene(L0, { snap: SNAP(2) });
  { const d = camsShown(); ok('no known place: the crate frame is shown, marked as not necessarily her', !!d && d.notHers && txt().includes('לא ידוע אם היא בתמונה') && txt().includes('מצלמת הכלוב (CAM1)')); }

  // 6. Kochik's screen: no crate frame of Kishmish's, her potty evidence untouched (camsFor unchanged)
  scene(L0, { snap: SNAP(2), rec: REC('cam1', 'crate', 5) }); pet = 'kochik'; render();
  ok('Kochik: never Kishmish\'s crate frame', camsFor('kochik') === null || !camsFor('kochik').snap);
  fb = null; done();
} catch(e){ crashed(e); } })();
