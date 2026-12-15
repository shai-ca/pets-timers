// @window 520,1000
// Logic 20 (owner 01.12), which picture is hers. Her card shows the NEWEST genuinely-hers picture: a plain CAM 1 frame,
// her own CAM 1 sighting, or the picture of HER OWN gravel event (exact journal entry id AND dog id, never by time).
// During her running gravel outing the plain gravel frame comes first. Kochik's picture, or a claim of his entry, is
// never hers. The picture (source + capture time), her last sighting (its own time) and her state stay separate, and a
// past gravel picture never says "now" or "in the crate". Invented ids and 1-pixel images.
(async function(){
  try {
    reset(); ['pets-timers-v1-cam', 'pets-timers-v1-camb', 'pets-timers-v1-camr'].forEach(k => localStorage.removeItem(k));
    const now = Date.now(), K = { p:'kishmish' }, O = { p:'kochik' };
    const L = [{ ...K, id:'t-kc', k:'crate', t: now - 5*HOUR, end: now - 4*HOUR }, { ...K, id:'t-kg', k:'gravel', t: now - 40*MIN, end: now - 35*MIN },
      { ...K, id:'t-kp', k:'pee', t: now - 38*MIN, w:'gravel' }, { ...O, id:'t-op', k:'poop', t: now - 30*MIN, w:'gravel' }];
    const IT = o => ({ evidence_id:'ev:kochik/verified/v3_t_op_kochik_poop', entry_id:'t-op', dog:'kochik', kind:'poop', tier:'verified', provenance:'owner_observed', camera:'cam3', primary:true, ...o });
    const HIS = IT(), FORGED = IT({ evidence_id:'ev:kishmish/verified/v3_t_forged_kishmish_poop', dog:'kishmish' }),   // claims HIS entry for her
      HERS = IT({ evidence_id:'ev:kishmish/uncertain/v3_t_kp_kishmish_pee', entry_id:'t-kp', dog:'kishmish', kind:'pee', tier:'uncertain', provenance:'uncertain', identity_basis:'camera_access' });   // Logic 35: HER photo needs the camera's identity on the image itself
    const imgs = []; const rq = camReq, ri = camImage, rb = camBase;
    let ITEMS_ = [HIS, FORGED, HERS];
    camReq = async path => path === '/api/evidence' ? { ok: true, json: { schema:'evidence-index/1', items: ITEMS_ } } : { ok: false, status: 404 };
    camImage = async path => { imgs.push(path); return { ok: true, url: 'data:image/gif;base64,R0lGODlhAQABAAAAACw=#' + encodeURIComponent(path) }; };
    camBase = () => 'http://127.0.0.1:8787';
    const IMG = '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/yQALCAABAAEBAREA/8wABgAQEAX/2gAIAQEAAD8A0s8g/9k=';
    const SNAP = (t, o = {}) => ({ schema:'cam-snapshot/1', b64: IMG, image_type:'image/jpeg', view:'full', w: 800, h: 450, bytes: 125, capture_ts: t, published_at: t + 1000, ir: false, trigger:'periodic', sha256_16:'ab' + t, camera:'cam1', snap: true, ...o });
    fb = { auth:{ currentUser:{ uid:'U1', getIdToken: async () => 'T' } }, camDoc: () => () => {}, camGet: async () => null, camReq: async () => {} };
    const load = async () => { EVID.at = 0; EVID.by = new Map(); CAMJ.imgs = {}; render(); await wait(4); render(); await wait(4); };
    const card = () => $q('.card.cams'), txt = () => (card() || {}).textContent || '', src = () => ((card() || {}).querySelector ? (card().querySelector('img') || {}).src || '' : '');
    const noNow = s => !/עכשיו|בכלוב|כרגע/.test(s);
    try {
      reset('shai', 'kishmish'); CAM.st = 'ok'; seed(L.map(e => ({ ...e }))); pet = 'kishmish'; view = 'now';
      CAMS.snap = SNAP(now - 50*MIN); await load();
      // 1. her own gravel event picture, newer than the plain frame, is the picture
      let d = camsShown();
      ok('her own gravel event picture is selected (exact entry id + dog)', !!d && d.ev && d.entry === 't-kp' && d.evx.dog === 'kishmish' && d.evx.evidence_id === HERS.evidence_id);
      // LOGIC 35 (owner 02.12, adjustment 5): a linked journal entry alone is NOT enough — the same item without the camera's identity is not her photo
      ITEMS_ = [HIS, FORGED, { ...HERS, identity_basis: undefined }]; await load();
      ok('an event picture with only a journal link (no camera identity) is not her photo', !(camsShown() || {}).ev && !evidPic('kishmish'));
      ITEMS_ = [HIS, FORGED, HERS]; await load(); d = camsShown();
      ok('at home too her own event picture is the card (the private card gives way to it)', !camPrivWins() && card() && card().classList.contains('cams-snap'));
      ok('the card shows it, fetched by its evidence id', src().includes(encodeURIComponent(encodeURIComponent(HERS.evidence_id))) && imgs.includes('/img?id=' + encodeURIComponent(HERS.evidence_id)));
      const lab = camsSnapWhen(d, Date.now());
      ok('its label: from the gravel + its own time + kind/provenance (' + lab.replace(/<[^>]+>/g, '') + ')', /מהחצץ/.test(lab) && lab.includes(clock(now - 38*MIN)) && lab.includes('זוהה במצלמה · לא אושר'));
      // LOGIC 35 (adjustment 7): the caption's time is the photo's own capture_ts, not the journal entry's time
      ITEMS_ = [HIS, FORGED, { ...HERS, capture_ts: now - 41*MIN }]; await load(); { const d2 = camsShown(), l2 = d2 ? camsSnapWhen(d2, Date.now()) : '';
        ok('the caption shows the photo\'s capture_ts (not the entry time)', !!d2 && l2.includes(clock(now - 41*MIN)) && !l2.includes(clock(now - 38*MIN))); }
      ITEMS_ = [HIS, FORGED, HERS]; await load();
      ok('a past gravel picture never says now / in the crate', noNow(lab.replace(/<[^>]+>/g, '')) && noNow(camsSnapTitle(d)));
      // 2. Kochik's picture is never hers: neither his own item nor a "kishmish" claim of his entry
      ok('Kochik\'s image is never fetched or shown on her screen', !imgs.some(p => p.includes('kochik')) && !document.querySelector('#main img[src*="kochik"], #side img[src*="kochik"]') && !src().includes('forged'));
      ITEMS_ = [HIS, FORGED]; await load();
      d = camsShown();
      ok('without her own item: no event picture (his and the forged claim are rejected)', evidPic('kishmish') === null && !(d && d.ev) && !src().includes('kochik') && !src().includes('forged'));
      ok('…and the plain CAM 1 frame stays the picture', !!d && d.snap && d.camera === 'cam1');
      ok('…while at home the private card keeps its place (no event picture forces the shared card)', camPrivWins() === camsPriv());
      ok('no time-only matching: an item of her dog id on an entry that is not hers is ignored', evidOf({ id:'t-op', p:'kochik', k:'poop' }).dog === 'kochik' && evidPic('kishmish') === null);
      // 3. a newer plain CAM 1 frame wins over the older event picture
      ITEMS_ = [HIS, FORGED, HERS]; CAMS.snap = SNAP(now - 2*MIN); await load();
      d = camsShown();
      // owner 02.12: a plain crate frame shows a PLACE; her newest known place is the gravel (her event), so her event picture stays
      ok('a fresh CAM 1 frame newer than her gravel event does not replace her own picture (02.12)', !!d && !!d.ev && !d.notHers);
      // 4. picture freshness vs observation freshness: two separate times
      const pic = { view:'full', w:640, h:360, b64: IMG, image: 'data:image/jpeg;base64,' + IMG, image_type:'image/jpeg', capture_ts: now - 60*MIN, published_at: now - 60*MIN, detection:{ status:'positive', capture_ts: now - 60*MIN }, note:'cam=cam1|loc=crate|dog=kishmish|src=cam1_live; experimental' };
      CAM.st = 'off'; camBase = () => '';   // away from home (no private service): the shared card, as on her phone outside
      CAMJ.imgs = {}; render(); await wait(3);
      ok('away from home, no image source: her event entry says one short label, nothing else', (() => { const h = evidHTML(state.log.find(e => e.id === 't-kp')); return h.includes('אין תמונה זמינה כרגע') && !/גישה למצלמה|camBase|tailscale|http|ev:kishmish\/[^"]*</i.test(h.replace(/data-evid="[^"]*"/, '')); })());
      ok('…and no event picture is forced onto the card (the newest other picture stands)', evidPic('kishmish') === null && !(camsShown() || {}).ev);
      obsTake(pic); CAMS.doc = pic; render(); await wait(3);
      d = camsShown();
      // owner 02.12 (replaces the earlier rule): a plain frame, however fresh, never replaces her own picture
      // LOGIC 35 (owner + CAMERA 02.12): a camera/latest frame is never her photo, and this one (crate, 60 min ago) is contradicted by
      // her gravel outing 40 min ago; her last known place is the gravel, so the fresh crate frame does not stand in either
      // (was: the 60-min sighting stayed the picture)
      ok('a contradicted camera/latest frame is not her picture, and the fresh crate frame does not replace it as hers', !(d && d.note) && !(d && d.snap && !d.ev));
      ok('the card carries neither the frame\'s time ' + clock(now - 60*MIN) + ' as hers nor "תמונה עדכנית מהמצלמה"', !txt().includes(clock(now - 60*MIN)) && !txt().includes('תמונה עדכנית מהמצלמה'));
      // 5. her running outing: owner 15.12 (Kochik on the gravel shown as hers) — a CAM3 frame is never her picture
      state.log.push({ ...K, id:'t-kg2', k:'gravel', t: Date.now() - 3*MIN }); CAMS.snap = SNAP(Date.now() - 60000, { camera:'cam3' }); render(); await wait(4);
      d = camsShown();
      ok('during her outing a CAM3 gravel frame is never her picture', !(d && d.snap && d.camera === 'cam3'));
      state.log = state.log.filter(e => e.id !== 't-kg2'); render(); await wait(3);
      d = camsShown();
      ok('outside her outing an unnamed CAM 3 frame is not hers', !(d && d.snap && d.camera === 'cam3'));
      ok('no pipeline/debug words on the card (the camera badge is the source label): ' + (txt().match(/.{0,40}(sha|ev:|model|pipeline|shadow|evidence|debug|undefined|null|NaN|מודל|ניסיוני).{0,40}/i) || [''])[0], !/sha|ev:|model|pipeline|shadow|evidence|debug|undefined|null|NaN|מודל|ניסיוני/i.test(txt()));
    } finally {
      camReq = rq; camImage = ri; camBase = rb; CAM.st = 'off'; EVID.by = new Map(); EVID.at = 0; CAMS.snap = null; CAMS.doc = null; fb = null;
    }
    done();
  } catch(e){ crashed(e); }
})();
