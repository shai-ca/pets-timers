// @window 1440,900
// Owner report 01.12 07:3x: "Kochik's picture is still not visible in production" (deployed dce4bcb). The production case:
// the page was (re)loaded after the deploy, so it never received his 04:43 unnamed CAM 3 frame (camera/latest had long
// moved on to CAM 1 frames, and sightings are kept in memory only). His 04:42 pee entry has an indexed, preserved event
// picture (exact entry id + dog id), but on dce4bcb his card never consulted the evidence index (Kishmish only), so his
// screen showed no picture at all. His card now shows his OWN event picture; never hers, never a forged claim; her card
// is unchanged. Invented ids and 1-pixel images.
(async function(){
  try {
    reset(); ['pets-timers-v1-cam', 'pets-timers-v1-camb', 'pets-timers-v1-camr'].forEach(k => localStorage.removeItem(k));
    const now = Date.now(), K = { p:'kishmish' }, O = { p:'kochik' };
    const L = [{ ...K, id:'t-kg', k:'gravel', t: now - 180*MIN, end: now - 177*MIN }, { ...K, id:'t-kp', k:'pee', t: now - 179*MIN, w:'gravel' },
      { ...K, id:'t-kc', k:'crate', t: now - 176*MIN, end: now - 40*MIN }, { ...O, id:'t-op', k:'pee', t: now - 165*MIN, w:'gravel' },
      { ...K, id:'t-kc2', k:'crate', t: now - 25*MIN }];
    const IT = o => ({ evidence_id:'ev:kochik/uncertain/v3_t_op_kochik_pee', entry_id:'t-op', dog:'kochik', kind:'pee', tier:'uncertain', provenance:'uncertain', camera:'cam3', primary:true, ...o });
    const HIS = IT(), HERS = IT({ evidence_id:'ev:kishmish/uncertain/v3_t_kp_kishmish_pee', entry_id:'t-kp', dog:'kishmish', identity_basis:'camera_access' }),
      FORGED = IT({ evidence_id:'ev:kishmish/uncertain/v3_t_forged_kishmish_pee', dog:'kishmish' }),   // a "kishmish" item claiming HIS entry
      FORGED2 = IT({ evidence_id:'ev:kochik/uncertain/v3_t_forged2_kochik_pee', entry_id:'t-kp' });     // a "kochik" item claiming HER entry
    const imgs = []; const rq = camReq, ri = camImage, rb = camBase;
    let ITEMS_ = [HIS, HERS];
    camReq = async path => path === '/api/evidence' ? { ok: true, json: { schema:'evidence-index/1', items: ITEMS_ } } : { ok: false, status: 404 };
    camImage = async path => { imgs.push(path); return { ok: true, url: 'data:image/gif;base64,R0lGODlhAQABAAAAACw=#' + encodeURIComponent(path) }; };
    camBase = () => 'http://127.0.0.1:8787';
    fb = { auth:{ currentUser:{ uid:'U1', getIdToken: async () => 'T' } }, camDoc: () => () => {}, camGet: async () => null, camReq: async () => {} };
    const load = async () => { EVID.at = 0; EVID.by = new Map(); CAMJ.imgs = {}; render(); await wait(4); render(); await wait(4); };
    const card = () => $q('.card.cams'), src = () => ((card() || {}).querySelector ? (card().querySelector('img') || {}).src || '' : '');
    try {
      // 1. production: a fresh load, nothing of his in memory (obsReset), his indexed event picture available
      reset('shai', 'kochik'); CAM.st = 'ok'; seed(L.map(e => ({ ...e }))); obsReset(); CAMS.snap = null; CAMS.doc = null; pet = 'kochik'; view = 'now';
      await load();
      ok('fresh page, no in-memory frame of his: nothing in obsList (the dce4bcb path has nothing to show)', obsList('kochik').length === 0);
      const d = camsFor('kochik');
      ok('his card picture is his own event picture (exact entry id + his dog id)', !!d && d.ev && d.entry === 't-op' && d.evx.dog === 'kochik' && d.evx.evidence_id === HIS.evidence_id);
      ok('the live page requests it by his evidence id', imgs.includes('/img?id=' + encodeURIComponent(HIS.evidence_id)));
      ok('his card renders it', !!card() && src().includes(encodeURIComponent(encodeURIComponent(HIS.evidence_id))));
      ok('her picture is never requested for or shown on his card', !src().includes('kishmish') && !document.querySelector('#main img[src*="kishmish"]'));
      // 1b. owner 01.12 preview refresh: ONE render, then the picture arrives with no further render; it must still appear
      { EVID.at = 0; EVID.by = new Map(); CAMJ.imgs = {}; imgs.length = 0; render(); await wait(8);
        ok('after a single render the arriving picture is drawn on his card (no second render needed)', !!card() && src().includes(encodeURIComponent(encodeURIComponent(HIS.evidence_id)))); }
      // 2. forged claims never reach his card
      ITEMS_ = [FORGED, FORGED2, HERS]; imgs.length = 0; await load();
      ok('without any picture: his card HTML is empty (never a stray true/false)', camCardHTML('kochik') === '' && !/\b(true|false)\b/.test(($q('#main') || {}).textContent || ''));
      ok('without his own item: no picture on his card (a kishmish claim of his entry and a kochik claim of hers are rejected)', !(camsFor('kochik') || {}).ev && !imgs.some(p => p.includes('forged')) && !src().includes('forged'));
      // 3. a newer frame of his own, seen live, still wins over the older event picture
      ITEMS_ = [HIS, HERS]; await load();
      const IMG = '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/yQALCAABAAEBAREA/8wABgAQEAX/2gAIAQEAAD8A0s8g/9k=';
      const mine = { view:'full', w:640, h:360, b64: IMG, image_type:'image/jpeg', capture_ts: now - 3*MIN, published_at: now - 3*MIN, detection:{ status:'positive', capture_ts: now - 3*MIN }, note:'cam=cam3|loc=gravel|dog=kochik|src=cam3_live; experimental' };
      obsTake(mine); render(); await wait(3);
      const d2 = camsFor('kochik');
      ok('a newer named frame of his is the picture over the older event picture', !!d2 && !d2.ev && obsT(d2) === now - 3*MIN);
      obsReset();
      // 4. Kishmish independently: her card still shows HER own event picture only
      pet = 'kishmish'; imgs.length = 0; await load();
      const h = camsShown();
      ok('her card: her own event picture, unchanged', !!h && h.ev && h.entry === 't-kp' && h.evx.dog === 'kishmish');
      ok('his picture is never fetched or shown on her screen', !imgs.some(p => p.includes('kochik')) && !src().includes('kochik'));
    } finally {
      camReq = rq; camImage = ri; camBase = rb; CAM.st = 'off'; EVID.by = new Map(); EVID.at = 0; CAMS.snap = null; CAMS.doc = null; fb = null; obsReset();
    }
    done();
  } catch(e){ crashed(e); }
})();
