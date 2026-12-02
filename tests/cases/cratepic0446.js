// @window 520,1000
// Live iPhone incident 01.12 04:46 (7eba118): her pen sighting 04:29 (CAM2), her crate sleep logged 04:34 (running), a
// periodic IR CAM1 frame 04:41:25, now 04:46. The screen said "אין תמונה עדכנית מהכלוב · תמונה קודמת: גדר הגורים 04:29"
// beside the 04:41 picture. The fresh CAM1 frame IS the crate's current picture; its caption is its own (crate camera +
// 04:41), never the pen; the sighting is one separate short line; no occupancy claim; the manual entry untouched.
// Negatives: a frame from before the timer, a CAM3 frame, a stale frame. Times relative to now (now = "04:46").
(async function(){ try {
  const now = Date.now(), A = m => now - m*60000;
  const IMG = '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/yQALCAABAAEBAREA/8wABgAQEAX/2gAIAQEAAD8A0s8g/9k=', BY = { toBase64: () => IMG, toUint8Array: () => ({ length: 125 }) };
  const PEN = { view:'full', w: 800, h: 450, image: BY, image_type:'image/jpeg', bytes: 125, capture_ts: A(17), published_at: A(17), detection:{ status:'positive', capture_ts: A(17) }, sha256_16:'pen0pen0pen0pen0', note:'cam=cam2|loc=puppy_pen|dog=kishmish|src=cam2_presence; experimental, not validated' };   // LOGIC 35: a named frame carries a known basis (cam2_live is none)
  const SNAP = (t, o = {}) => ({ schema:'cam-snapshot/1', image: BY, image_type:'image/jpeg', view:'full', w: 800, h: 450, bytes: 125, capture_ts: t, published_at: t + 4000, ir: true, trigger:'periodic', request_ts: 0, sha256_16: ('s' + t + '00000000').slice(0, 16), ...o });
  const subs = {};
  const scene = async (snap, st) => {
    reset(); ['pets-timers-v1-camb'].forEach(k => localStorage.removeItem(k)); obsReset();
    seed([{ id:'k-c', p:'kishmish', k:'crate', t: A(16), c:'mesh' }, { id:'k-s', p:'kishmish', k:'sleep', t: A(12) }]);
    fb = { auth:{ currentUser:{ uid:'U1', getIdToken: async () => 'T' } }, camDoc: (n, on) => { subs[n] = on; return () => {}; }, camGet: async () => null, camReq: async () => {} };
    pet = 'kishmish'; view = 'now'; render(); await wait(3);
    { const c0 = document.querySelector('.camc'); if(c0){ c0.scrollIntoView(); render(); await wait(3); } }   // Logic 35: on a phone the photo block is below the routine rows, so it is watched once it is on screen
    subs.latest(PEN, false); subs.status(st || { checked_at: Date.now() - 20000, service:'ok', crate_now:{ status:'uncertain', capture_ts: Date.now() - 60000 } }, false);
    if(snap) subs.snapshot(snap, false);
    render(); await wait(3);
  };
  const row = () => document.querySelector('#side .crcam'), rt = () => (row() ? row().textContent : '').replace(/\s+/g, ' ');
  const cap = () => { const o = row() && row().querySelector('.crcam-ov'); return o ? o.textContent.replace(/\s+/g, ' ').trim() : ''; };
  const S0 = () => JSON.stringify(state.log.filter(e => e.k === 'sleep' || e.k === 'crate'));
  const F = SNAP(A(4.6), { camera:'cam1' });   // 04:41:25 at 04:46
  await scene(F); const before = S0();
  ok('the 04:41 CAM1 frame is the crate\'s current picture', camPlain('kishmish') === CAMS.snap && camNoCurrent('kishmish') === null);
  ok('no "אין תמונה עדכנית" while it is shown: ' + rt().slice(0, 120), !/אין תמונה עדכנית/.test(rt()) && !!row().querySelector('img'));
  ok('its caption: the crate camera + ' + clock(F.capture_ts) + ' (' + cap() + ')', cap().includes('ממצלמת הכלוב') && cap().includes(clock(F.capture_ts)) && !/גדר/.test(cap()));
  ok('no "תמונה קודמת" for the pen as the crate\'s state', !/תמונה קודמת/.test(rt()));
  const one = row().querySelector('.obs1');
  ok('the pen sighting is ONE separate short line, never "now": ' + (one ? one.textContent : '-'), !!one && /בגדר הגורים/.test(one.textContent) && one.textContent.includes(clock(PEN.capture_ts)) && !/עכשיו/.test(one.textContent) && !row().querySelector('.obs'));
  ok('no occupancy or identity claim from the plain frame', !/(נראית|היא) בכלוב/.test(cap()) && !/קישמיש/.test(cap()));
  ok('the manual sleep and crate entries are unchanged', S0() === before && state.log.length === 2);
  await scene(SNAP(A(4.6)));   // camera field absent = CAM1
  ok('camera field absent counts as CAM1', camPlain('kishmish') === CAMS.snap && !/אין תמונה עדכנית/.test(rt()));
  // negatives
  await scene(SNAP(A(19), { camera:'cam1' }));   // before the crate timer (and older than the window)
  // LOGIC 35: the pen sighting predates her logged crate entry and a camera/latest frame is never her photo, so no picture of hers
  // stands at all (was: the "אין תמונה עדכנית" block over the folded pen picture); the early frame is still not the crate's picture
  ok('a frame from before the timer started: not the crate picture, and nothing shown as hers', camPlain('kishmish') === null && !(camsShown() && camsShown().snap) && !/ממצלמת הכלוב/.test(rt()));
  await scene(SNAP(A(4.6), { camera:'cam3' }));
  ok('a CAM3 frame is never a crate picture', camPlain('kishmish') === null && !/ממצלמת הכלוב/.test(rt()));
  reset(); seed([{ id:'k-c', p:'kishmish', k:'crate', t: A(30), c:'mesh' }]);
  CAMS.snap = SNAP(A(13), { camera:'cam1' });
  ok('a stale frame (13 min, past the 12-min window) makes no claim', camPlain('kishmish') === null);
  fb = null; CAMS.snap = null; CAMS.doc = null; CAMS.status = null; obsReset();
  done();
} catch(e){ crashed(e); } })();
