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
  ok('incident: the crate picture does not place her', dogLoc('kishmish').status !== 'seen' && !dogLoc('kishmish').loc);
  const row = crateCamRowHTML('kishmish', 'img');
  ok('incident: the card says there is no current gravel picture', row.includes('אין תמונה עדכנית מהחצץ'));
  ok('incident: CAM 3 presence is said with the dog unidentified', row.includes('לא זוהה איזו מהן'));
  const box = document.createElement('div'); box.innerHTML = row;
  ok('incident: the earlier picture is kept, folded, below', !!box.querySelector('details.cam-hist img') && !box.querySelector('details.cam-hist[open]') && !box.querySelector('.crcam-none > .crcam-img'));
  // the same moment once a CAM 3 picture exists: it is the current one, and it names nobody
  scene(incident, [img('cam3', 'gravel', 1, null, 'cam3_live'), crateImg()]);
  ok('a fitting CAM 3 picture becomes the current one', camNoCurrent('kishmish') === null && camsMeta(obsLast('kishmish')).cam === 'cam3');
  ok('...even when a newer picture from another camera arrives', (() => { obsTake(img('cam1', 'crate', 0, 'kishmish', 'cam1_live')); render(); return camsMeta(obsLast('kishmish')).cam === 'cam3' && camNoCurrent('kishmish') === null; })());
  ok('...and stays unidentified (the open tab and the outing name nobody)', !camsMeta(obsLast('kishmish')).dog && obsHTML('kishmish').includes('לא ידוע איזו כלבה זו'));
  // an unidentified gravel picture with no outing logged places nobody
  scene([['food', 90]], [img('cam3', 'gravel', 1, null, 'cam3_live')]);
  ok('no outing: an unidentified gravel picture does not place her', dogLoc('kishmish').loc === null && !!camNoCurrent('kishmish'));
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
  ok('logging did not change', state.log.every(e => e.k !== 'camera'));
  CAM_PRES = []; done();
} catch(e){ ok('ran to the end: ' + (e && e.stack || e), false); done(); } })();
