// Owner 04.12 21:25 ("the photo is not working again"): in the crate, an OLDER periodic crate frame (camera/snapshot 21:18)
// replaced her own newer photo (camera/obs_kishmish_latest 21:23) — the plain-frame rule only looked at camera/latest
// sightings, which are unattributed now. Her own photo at least as new as the frame is shown. Synthetic only.
(async function(){
  try {
    const P = 'kishmish', now = Date.now();
    reset(); ['pets-timers-v1-cam', 'pets-timers-v1-camb', 'pets-timers-v1-camr'].forEach(k => localStorage.removeItem(k));
    seed([{ p: P, k: 'crate', t: now - 30*MIN }]);
    const IMG = '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/yQALCAABAAEBAREA/8wABgAQEAX/2gAIAQEAAD8A0s8g/9k=';
    const BYTES = { toBase64: () => IMG, toUint8Array: () => ({ length: 125 }) };
    const SNAP = ago => ({ schema:'cam-snapshot/1', image: BYTES, image_type:'image/jpeg', view:'full', w: 800, h: 450, bytes: 125, capture_ts: Date.now() - ago, published_at: Date.now() - ago + 500, ir: false, trigger:'periodic', request_ts: 0, sha256_16:'0123456789abcdef' });
    const OBSKD = ago => ({ schema:'cam-obs-latest/1', dog: P, cam:'cam1', loc:'crate', src:'crate_state', identity_basis:'camera_access', capture_ts: Date.now() - ago, ir: false, published_at: Date.now() - ago + 20000, image: BYTES, image_type:'image/jpeg', bytes: 125, w: 640, h: 360, sha256_16:'fedcba9876543210' });
    const subs = {};
    fb = { auth:{ currentUser:{ uid:'U1' } }, camDoc: (n, on) => { subs[n] = on; return () => { delete subs[n]; }; }, camGet: async () => null, camReq: async () => {}, camMerge: async () => {} };
    pet = P; view = 'now'; render();
    const feed = async (n, d) => { for(let i = 0; i < 4 && !subs[n]; i++){ document.querySelectorAll('.camc, .cams-slot').forEach(e => e.scrollIntoView()); await wait(3); render(); } subs[n](d, false); await wait(2); render(); await wait(2); };
    await feed('status', { checked_at: Date.now(), service:'ok', crate_now:{ status:'positive', capture_ts: Date.now() - 10000 } });
    await feed('snapshot', SNAP(7*MIN));
    ok('in the crate with only a crate frame: the frame stands in', camsShown() && camsShown().snap && !camsShown().obsk);
    await feed('obs_kishmish_latest', OBSKD(2*MIN));
    ok('her own photo newer than the crate frame: HER photo is shown, not the older frame', obskPic() && camsShown() && camsShown().obsk === true && camPlain(P) === null);
    { const T = OBSK.doc.capture_ts, sn = SNAP(0); sn.capture_ts = T; sn.published_at = T + 500; await feed('snapshot', sn); }
    ok('…a frame from the same moment: still her photo', camsShown() && camsShown().obsk === true);
  } catch(e){ ok('no exception: ' + (e && e.stack || e), false); }
  done();
})();
