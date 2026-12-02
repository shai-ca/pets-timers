// @calm
// @window 390,844
// Owner 01.12: "the image container does not preserve the actual image dimensions". The picture on each dog's card must keep
// the source image's own proportions (naturalWidth / naturalHeight): never stretched, never cropped, no empty bars inside
// the frame, never wider than the screen. Checked for BOTH dogs, a 16:9 CAM3 frame and a 4:3 frame. The same file runs on
// the classic and the new design (.v2); camaspect_calm.js (calm home) and camaspect_desktop.js (1440x900) share the body.
// Invented ids and tiny generated GIFs (32x18 and 24x18).
window.CAMASPECT = async function(tag){
  try {
    reset(); ['pets-timers-v1-cam', 'pets-timers-v1-camb', 'pets-timers-v1-camr'].forEach(k => localStorage.removeItem(k));
    const now = Date.now(), K = { p:'kishmish' }, O = { p:'kochik' };
    const L = [{ ...K, id:'a-kg', k:'gravel', t: now - 180*MIN, end: now - 177*MIN }, { ...K, id:'a-kp', k:'pee', t: now - 179*MIN, w:'gravel' },
      { ...K, id:'a-kc', k:'crate', t: now - 176*MIN, end: now - 40*MIN }, { ...O, id:'a-op', k:'pee', t: now - 165*MIN, w:'gravel' },
      { ...K, id:'a-kc2', k:'crate', t: now - 25*MIN }];
    const IMG = { w169: ['R0lGODdhIAASAIEAAHh4eAAAAAAAAAAAACwAAAAAIAASAEAIKQABCBxIsKDBgwgTKlzIsKHDhxAjSpxIsaLFixgzatzIsaPHjyBDPgwIADs=', 32, 18],
      w43: ['R0lGODdhGAASAIEAAHh4eAAAAAAAAAAAACwAAAAAGAASAEAIIwABCBxIsKDBgwgTKlzIsKHDhxAjSpxIsaLFixgzatzIUWNAADs=', 24, 18] };
    const IT = (dog, entry) => ({ evidence_id:`ev:${dog}/uncertain/v3_${entry}_${dog}_pee`, entry_id: entry, dog, kind:'pee', tier:'uncertain', provenance:'uncertain', camera:'cam3', primary:true, ...(dog === 'kishmish' ? { identity_basis:'camera_access' } : {}) });
    const rq = camReq, ri = camImage, rb = camBase; let shape = 'w169';
    camReq = async path => path === '/api/evidence' ? { ok: true, json: { schema:'evidence-index/1', items: [IT('kochik', 'a-op'), IT('kishmish', 'a-kp')] } } : { ok: false, status: 404 };
    camImage = async path => ({ ok: true, url: 'data:image/gif;base64,' + IMG[shape][0] + '#' + encodeURIComponent(path) });
    camBase = () => 'http://127.0.0.1:8787';
    fb = { auth:{ currentUser:{ uid:'U1', getIdToken: async () => 'T' } }, camDoc: () => () => {}, camGet: async () => null, camReq: async () => {} };
    try {
      for(const p of ['kochik', 'kishmish']) for(const s of ['w169', 'w43']){
        shape = s; reset('shai', p); CAM.st = 'ok'; seed(L.map(e => ({ ...e }))); obsReset(); CAMS.snap = null; CAMS.doc = null; pet = p; view = 'now';
        EVID.at = 0; EVID.by = new Map(); CAMJ.imgs = {}; render(); await wait(4); render(); await wait(6);
        const img = [...document.querySelectorAll('#main .cam-th img, #side .cam-th img')].find(i => (i.src || '').includes(encodeURIComponent(encodeURIComponent('ev:' + p + '/'))));
        const at = `${tag} ${p} ${s}`;
        ok(at + ': her own event picture is on her card and loaded', !!img && img.complete && img.naturalWidth === IMG[s][1] && img.naturalHeight === IMG[s][2]);
        if(!img) continue;
        const r = img.getBoundingClientRect(), nat = img.naturalWidth / img.naturalHeight, box = r.width / Math.max(1, r.height);
        const cs = getComputedStyle(img), th = img.parentElement.getBoundingClientRect();
        ok(at + `: drawn box keeps the image's proportions (box ${box.toFixed(3)} vs image ${nat.toFixed(3)})`, r.height > 20 && Math.abs(box - nat) / nat < 0.03);
        ok(at + ': not cropped (no object-fit cover) and not stretched (object-fit is not fill when the box differs)', cs.objectFit !== 'cover' && !(cs.objectFit === 'fill' && Math.abs(box - nat) / nat >= 0.03));
        ok(at + `: no empty bars: the frame around it is the picture's own height (frame ${th.height.toFixed(1)} vs picture ${r.height.toFixed(1)})`, Math.abs(th.height - r.height) <= 2);
        ok(at + ': never wider than the screen', r.right <= innerWidth + 0.5 && r.left >= -0.5 && document.documentElement.scrollWidth <= innerWidth + 1);
        ok(at + ': no other dog\'s picture on this screen', ![...document.querySelectorAll('#main img, #side img')].some(i => (i.src || '').includes(encodeURIComponent(encodeURIComponent('ev:' + (p === 'kochik' ? 'kishmish' : 'kochik') + '/')))));
      }
    } finally {
      camReq = rq; camImage = ri; camBase = rb; CAM.st = 'off'; EVID.by = new Map(); EVID.at = 0; CAMS.snap = null; CAMS.doc = null; fb = null; obsReset();
    }
    done();
  } catch(e){ crashed(e); }
};
CAMASPECT('calm-phone');
