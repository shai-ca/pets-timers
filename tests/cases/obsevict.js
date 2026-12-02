// @window 520,1000
// Owner report 01.12 04:5x ("Kishmish's picture is stale"): the night's real sequence. Her named CAM 3 outing pictures
// (04:27-04:28, dog=kishmish), then at 04:42-04:43 unnamed CAM 3 frames of KOCHIK's visit (his 04:42:45 pee, gravel
// presence 04:42:36-04:43:27). The unnamed frame must not evict her own named picture; it is never hers; on his
// screen it is his by his entry. Invented 1-pixel images; times as on the night, relative to now.
(async function(){ try {
  const now = Date.now(), A = m => now - m*MIN;
  const IMG = '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/yQALCAABAAEBAREA/8wABgAQEAX/2gAIAQEAAD8A0s8g/9k=', BY = { toBase64: () => IMG, toUint8Array: () => ({ length: 125 }) };
  const DOC = (t, cam, loc, dog) => ({ view:'full', w: 800, h: 450, image: BY, image_type:'image/jpeg', bytes: 125, capture_ts: t, published_at: t + 3000, detection:{ status:'positive', capture_ts: t }, sha256_16: ('x' + t).slice(0, 16),
    note: 'cam=' + cam + '|loc=' + loc + '|' + (dog ? 'dog=' + dog + '|src=' + ({ cam3:'cam3_matched', cam2:'cam2_yolo', cam1:'cam1_live' })[cam] : 'src=' + cam + '_live') + '; experimental, not validated' });   // LOGIC 35: a named frame carries a known basis
  reset(); seed([{ id:'k-g', p:'kishmish', k:'gravel', t: A(30), end: A(27) }, { id:'k-pe', p:'kishmish', k:'pee', t: A(29), w:'gravel' }, { id:'k-po', p:'kishmish', k:'poop', t: A(28), w:'gravel' },
    { id:'k-c', p:'kishmish', k:'crate', t: A(26) }, { id:'o-pe', p:'kochik', k:'pee', t: A(13.5), w:'gravel' }]);
  const subs = {}; fb = { auth:{ currentUser:{ uid:'U1', getIdToken: async () => 'T' } }, camDoc: (n, on) => { subs[n] = on; return () => {}; }, camGet: async () => null, camReq: async () => {} };
  CAM_PRES = camjValid({ events: [{ event_id:'gp_a', kind:'gravel_presence', status:'active', lo: A(29.6), hi: A(27.4), open: false, view:'unverified' },
    { event_id:'gp_b', kind:'gravel_presence', status:'active', lo: A(13.7), hi: A(12.8), open: false, view:'unverified' }] }).pres;
  pet = 'kishmish'; view = 'now'; render(); await wait(3); { const c0 = document.querySelector('.camc'); if(c0) c0.scrollIntoView(); await new Promise(r => setTimeout(r, 150)); await wait(3); }   // Logic 35: photo block below the fold on a phone; listening starts when on screen
  const HERS = DOC(A(28.2), 'cam3', 'gravel', 'kishmish');
  for(const d of [DOC(A(29.4), 'cam3', 'gravel', 'kishmish'), HERS, DOC(A(26.5), 'cam2', 'puppy_pen', 'kishmish'), DOC(A(13.6), 'cam3', 'gravel', null), DOC(A(12.8), 'cam3', 'gravel', null)]){ subs.latest(d, false); await wait(1); }
  const her = obsList('kishmish'), his = obsList('kochik');
  ok('her own named 04:28 gravel picture is kept after his unnamed frames', her.some(d => camsMeta(d).cam === 'cam3' && camsMeta(d).dog === 'kishmish' && obsT(d) === A(28.2)));
  ok('his unnamed frames are never on her screen', !her.some(d => camsMeta(d).cam === 'cam3' && !camsMeta(d).dog));
  ok('on his screen the newest unnamed frame is his (his entry inside its visit)', his.length >= 1 && obsT(his[0]) === A(12.8) && camsMeta(his[0]).cam === 'cam3');
  ok('her picture never reaches his screen', !his.some(d => camsMeta(d).dog === 'kishmish'));
  // an unnamed frame of HER visit (no outing timer, her entry inside it) still counts as hers on her screen
  obsReset(); state.log.push({ id:'k-pe2', p:'kishmish', k:'pee', t: A(6), w:'gravel' }); setState(state);
  CAM_PRES = CAM_PRES.concat(camjValid({ events: [{ event_id:'gp_c', kind:'gravel_presence', status:'active', lo: A(6.3), hi: A(5.5), open: false, view:'unverified' }] }).pres);
  subs.latest(HERS, false); await wait(1); subs.latest(DOC(A(5.8), 'cam3', 'gravel', null), false); await wait(1);
  // LOGIC 35 (owner 02.12): an unnamed CAM 3 frame is never hers, even inside a visit her journal places her in (was: counted as hers)
  ok('an unnamed frame of HER own visit is NOT hers (her journal places her, not the picture)', obsList('kishmish').filter(d => camsMeta(d).cam === 'cam3').length === 1 && !obsList('kochik').length);
  // live check 01.12 06:4x: an unnamed frame that is NOBODY's (no entry inside its visit) must not evict his own frame
  obsReset(); state.log = state.log.filter(e => e.id !== 'k-pe2'); setState(state);
  subs.latest(DOC(A(12.8), 'cam3', 'gravel', null), false); await wait(1); subs.latest(DOC(A(2), 'cam3', 'gravel', null), false); await wait(1);
  const his2 = obsList('kochik');
  ok('an unowned newer unnamed frame does not evict his own frame', his2.length === 1 && obsT(his2[0]) === A(12.8));
  ok('…and never appears on either screen', !obsList('kishmish').some(d => obsT(d) === A(2)) && !his2.some(d => obsT(d) === A(2)));
  fb = null; CAMS.doc = null; obsReset();
  done();
} catch(e){ crashed(e); } })();
