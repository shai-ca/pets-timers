// The owner's 29.11 bug: the app alternated between Kishmish's real place (CAM2 pen sighting) and an empty CAM1 crate
// picture. Per-camera sightings, one consolidated reading per dog, no empty frame ever replaces a sighting. Synthetic only.
(async function(){
  try {
    const pause = ms => new Promise(r => setTimeout(r, ms)), P = 'kishmish';
    reset(); ['pets-timers-v1-cam', 'pets-timers-v1-camb', 'pets-timers-v1-camr'].forEach(k => localStorage.removeItem(k));
    const now = Date.now(), K0 = { p: P };
    seed([{ ...K0, k:'pee', t: now - 50*MIN, w:'gravel' }, { ...K0, k:'food', t: now - 2*HOUR }]);
    const IMG = '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/yQALCAABAAEBAREA/8wABgAQEAX/2gAIAQEAAD8A0s8g/9k=';
    const BYTES = { toBase64: () => IMG, toUint8Array: () => ({ length: 125 }) };
    const DOC = (cam, loc, ago, o = {}) => ({ view:'full', w: 800, h: 450, image: BYTES, image_type:'image/jpeg', capture_ts: Date.now() - ago, published_at: Date.now() - ago,
      detection:{ status:'positive', confidence: .9, capture_ts: Date.now() - ago }, note:`cam=${cam}|loc=${loc}|dog=${o.dog || 'kishmish'}|src=${o.src || {cam1:'cam1_live', cam2:'cam2_yolo', cam3:'cam3_matched'}[cam]}; experimental` });
    const SNAP = ago => ({ schema:'cam-snapshot/1', image: BYTES, image_type:'image/jpeg', view:'full', w: 800, h: 450, bytes: 125, capture_ts: Date.now() - ago, published_at: Date.now() - ago + 500, ir: false, trigger:'periodic', request_ts: 0, sha256_16:'0123456789abcdef' });
    const subs = {};
    fb = { auth:{ currentUser:{ uid:'U1' } }, camDoc: (n, on) => { subs[n] = on; return () => { delete subs[n]; }; }, camGet: async () => null, camReq: async () => {}, camMerge: async () => {} };
    const settle = async () => { const el = $q('.camc'); if(el) el.scrollIntoView(); await pause(60); await wait(3); };
    pet = P; view = 'now'; render(); await settle();
    const give = async (n, d) => { subs[n](d, false); await wait(2); render(); await settle(); };
    const where = () => (($q('#side .nowtop [data-dloc]') || {}).textContent || ''), card = () => $q('.card.cams'), snapShown = () => !!card() && card().classList.contains('cams-snap');
    const log0 = JSON.stringify(state.log), cr0 = JSON.stringify(V[P].crate), sl0 = JSON.stringify(V[P].sleep);

    await give('status', { checked_at: Date.now(), service:'ok' });
    await give('latest', DOC('cam2', 'puppy_pen', 2*MIN));
    ok('the current-state card says where she is: the pen, by CAM2, assumed identity', where().includes('כנראה') && where().includes('בגדר הגורים') && where().includes('CAM2') && dogLoc(P).loc === 'puppy_pen');
    const seq = [];
    for(let i = 0; i < 4; i++){
      await give('snapshot', SNAP(30*1000 - i*1000));   // a NEWER plain CAM1 frame (the empty crate), again and again
      seq.push([snapShown(), dogLoc(P).loc, where().includes('בגדר הגורים')].join());
      await give('status', { checked_at: Date.now(), service:'ok', crate_now:{ status:'negative', capture_ts: Date.now() - 5000 } });   // CAM1: crate empty
      seq.push([snapShown(), dogLoc(P).loc, where().includes('בגדר הגורים')].join());
    }
    ok('the exact scenario: newer empty CAM1 frames and "crate empty" never replace the CAM2 sighting — no oscillation', seq.every(x => x === 'false,puppy_pen,true'));
    ok('the picture stays the sighting, with the pen on it', !!card() && !snapShown() && card().textContent.includes('בגדר הגורים') && !card().textContent.includes('תמונה עדכנית מהמצלמה'));

    await give('latest', DOC('cam1', 'crate', 8*MIN));   // a late, older document
    ok('a stale (older) document never overwrites a newer sighting', dogLoc(P).loc === 'puppy_pen' && where().includes('בגדר הגורים'));
    await give('latest', DOC('cam1', 'crate', 1000, { dog:'kochik', src:'cam1_live' }));
    ok('the other dog\'s sighting (one shared document) does not erase hers', dogLoc(P).loc === 'puppy_pen' && dogLoc('kochik').loc === 'crate');
    await give('latest', null);
    ok('an empty / negative document is not a sighting', dogLoc(P).loc === 'puppy_pen');

    obsReset(); await give('latest', DOC('cam2', 'puppy_pen', 100*1000)); await give('latest', DOC('cam1', 'crate', 70*1000));
    ok('two cameras within a minute, two places: uncertainty, neither place claimed', dogLoc(P).status === 'conflict' && dogLoc(P).loc === null && where().includes('מיקום לא ידוע') && where().includes('לא מסכימות'));
    obsReset(); await give('latest', DOC('cam2', 'puppy_pen', 100*1000));
    await give('status', { checked_at: Date.now(), service:'ok', crate_now:{ status:'positive', capture_ts: Date.now() - 20*1000 } });
    ok('CAM1 positively sees a dog in the crate after the pen sighting: uncertainty', dogLoc(P).status === 'conflict' && dogLoc(P).loc === null);
    obsReset(); await give('latest', DOC('cam2', 'puppy_pen', 25*MIN)); await give('snapshot', SNAP(1000));
    await give('status', { checked_at: Date.now(), service:'ok', crate_now:{ status:'negative', capture_ts: Date.now() - 1000 } });
    ok('a stale sighting says unknown and when / where she was last seen; a fresh crate frame is not shown as hers while her last known place is the pen (02.12)', dogLoc(P).status === 'stale' && dogLoc(P).loc === null && where().includes('מיקום לא ידוע') && where().includes('בגדר הגורים') && !snapShown());
    obsReset(); await give('latest', DOC('cam1', 'crate', 6*MIN));
    ok('a crate sighting the crate camera no longer supports: unknown, not "in the crate"', dogLoc(P).status === 'left' && dogLoc(P).loc === null && where().includes('כבר לא מזהה'));
    await give('latest', DOC('cam2', 'puppy_pen', 30*1000));
    ok('a newer positive sighting elsewhere then supports the pen', dogLoc(P).loc === 'puppy_pen');
    obsReset(); await give('latest', DOC('cam2', 'puppy_pen', MIN));
    CAMS.req = { at: Date.now() - 5000, st: 'pending' }; await give('snapshot', Object.assign(SNAP(1000), { trigger:'on_demand', request_ts: Date.now() - 4000, published_at: Date.now() }));
    ok('a frame she asked for is shown beside the sighting, labelled, never instead of it', !!$q('.cam-asked') && $q('.cam-asked').textContent.includes('התמונה שביקשת') && !snapShown() && dogLoc(P).loc === 'puppy_pen');
    CAMS.req = { at: 0, st: '' };
    localStorage.setItem('pets-timers-v1-cam', 'http://127.0.0.1:8787'); CAM.st = 'ok';
    ok('the direct crate-camera card never covers a fresh sighting outside the crate', camPrivWins() === false);
    obsReset(); await give('latest', DOC('cam1', 'crate', MIN)); CAM.st = 'ok';
    ok('…and still wins for a crate sighting', camPrivWins() === true);
    // 04.12 20:55 (owner: "where did the last photo go?"): the direct card wins for a crate sighting but has no picture of her
    // (no attributed thumb) → her own latest photo (obs_kishmish_latest) is shown instead of a crate icon
    { const d0 = CAM.data, t0 = CAM.thumb;
      OBSK.doc = { dog: 'kishmish', cam: 'cam1', loc: 'crate', ir: false, basis: 'camera_access', capture_ts: Date.now() - 4*MIN, w: 640, h: 480, sha: '0123456789abcdef', url: 'data:image/jpeg;base64,/9j/' };
      CAM.data = { ls: { cam: 'cam1' } }; CAM.thumb = null;
      ok('the direct card without a picture of her gives way to her own latest photo', camPrivWins() === true && camsShown() && camCardHTML(P) === camsCardHTML() && camCardHTML(P) !== camPrivHTML(P));
      CAM.data = { ls: { cam: 'cam1', photo_attributed: true } }; CAM.thumb = 'blob:x';
      ok('…while a direct sighting with her attributed picture keeps the direct card', camCardHTML(P) === camPrivHTML(P));
      CAM.data = d0; CAM.thumb = t0; OBSK.doc = null; }
    localStorage.removeItem('pets-timers-v1-cam'); CAM.st = 'off';
    obsReset(); await give('latest', null); render(); await settle();
    ok('with no sighting at all the plain frame may be shown, with no location claim', snapShown() && where() === '' && dogLoc(P).status === 'none');
    ok('no journal write, and crate record and sleep are untouched', JSON.stringify(state.log) === log0 && JSON.stringify(V[P].crate) === cr0 && JSON.stringify(V[P].sleep) === sl0);
  } catch(e){ ok('no exception: ' + (e && e.stack || e), false); }
  done();
})();
