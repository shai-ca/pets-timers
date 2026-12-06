// @window 520,1000
// Logic 20 (owner 01.12, "the picture still doesn't update"): the camera card must never freeze silently. A document
// version re-sent on a foreground resubscribe is counted once (100 foregrounds do not burn the daily budget); the daily
// pause ends with the day (it was a latch until reload); a listener error retries by itself; while paused the card says
// so with the picture's time. The displayed time advances with every new snapshot. Invented values.
(async function(){
  try {
    const now = Date.now(), K0 = { p:'kishmish' };
    reset(); ['pets-timers-v1-cam', 'pets-timers-v1-camb', 'pets-timers-v1-camr'].forEach(k => localStorage.removeItem(k));
    seed([{ ...K0, k:'crate', t: now - 3*HOUR, c:'mesh' }]);
    const IMG = '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/yQALCAABAAEBAREA/8wABgAQEAX/2gAIAQEAAD8A0s8g/9k=', NB = 125;
    const BYTES = s => ({ toBase64: () => s, toUint8Array: () => ({ length: NB }) });
    let n = 0; const SNAP = t => ({ schema:'cam-snapshot/1', image: BYTES(IMG), image_type:'image/jpeg', view:'full', w: 800, h: 450, bytes: NB, capture_ts: t, published_at: t + 1000, ir: true, trigger:'periodic', request_ts: 0, sha256_16: ('s' + (n++) + '0000000000000000').slice(0, 16), camera:'cam1' });
    const subs = {}, errs = {}; let opened = 0;
    fb = { auth:{ currentUser:{ uid:'U1', getIdToken: async () => 'T' } }, camDoc: (nm, on, er) => { opened++; subs[nm] = on; errs[nm] = er; return () => { if(subs[nm] === on) delete subs[nm]; }; }, camGet: async () => null, camReq: async () => {} };
    pet = 'kishmish'; view = 'now'; render(); await wait(3); { const c0 = document.querySelector('.camc'); if(c0) c0.scrollIntoView(); await new Promise(r => setTimeout(r, 150)); await wait(3); }   // Logic 35: photo block below the fold on a phone; listening starts when on screen
    const card = () => $q('.card.cams'), txt = () => (card() || {}).textContent || '';
    const used = () => camsUsed();
    const fg = async () => { camsUnsub(); camsSub(); await wait(1); };   // a foreground: the listeners are opened again
    let t = now - 45*MIN; let doc = SNAP(t);   // every capture stays in the past (a future capture_ts is rejected)
    subs.status({ checked_at: Date.now() - 20000, service:'ok' }, false);
    subs.snapshot(doc, false); render(); await wait(3);
    ok('a snapshot is on the card with its time', txt().includes(clock(t)));
    const u0 = used();
    for(let i = 0; i < 100; i++){ await fg(); subs.snapshot && subs.snapshot(doc, false); }
    ok('100 foregrounds re-sending the SAME version cost only their overhead (' + (used() - u0) + ' bytes)', used() - u0 <= 100 * 600 && !CAMS.stopped);
    t += 10*MIN - 60000; doc = SNAP(t); subs.snapshot(doc, false); render(); await wait(3);
    ok('a new version advances the shown time to ' + clock(t), txt().includes(clock(t)) && card().classList.contains('cams-snap'));
    // the budget is spent: the card says it is paused, with the picture's time — never a fresh-looking picture
    localStorage.setItem('pets-timers-v1-camb', JSON.stringify({ day: new Date().toDateString(), v: 2, bytes: CAMS_DAY_BYTES - 10 }));
    subs.snapshot(SNAP(t + 1000), false); render(); await wait(3);
    ok('over the daily cap: paused, said plainly with the picture time', CAMS.stopped && txt().includes('עדכון אוטומטי נעצר להיום') && txt().includes(clock(t + 1000)));
    // midnight: yesterday's spent budget does not keep the card frozen
    localStorage.setItem('pets-timers-v1-camb', JSON.stringify({ day: 'Thu Jan 01 1970', v: 2, bytes: CAMS_DAY_BYTES + 5 }));
    camsSnapSub(); await wait(2);
    ok('a new day (app left open) clears the pause in the subscribe path itself', !CAMS.stopped);
    camsSub(); await wait(2);
    ok('…and the listeners open again', !!subs.snapshot && !!subs.latest);
    const t2 = t + 10*MIN; subs.snapshot(SNAP(t2), false); render(); await wait(3);
    ok('…and the next snapshot shows its time ' + clock(t2), txt().includes(clock(t2)) && !txt().includes('עדכון אוטומטי נעצר להיום'));
    // a listener error: the card stays, a retry is scheduled by itself, and the next picture arrives after it
    errs.snapshot({ code: 'unavailable' }); render(); await wait(2);
    ok('error: the card stays on screen with its last picture and time', !!card() && txt().includes(clock(t2)));
    ok('error: a self-retry is scheduled within 60 s (no render or visibility change needed)', !!CAMS.retryT && CAMS_RETRY_MS <= 60000 && CAMS.snapRetry > Date.now() && CAMS.snapRetry - Date.now() <= CAMS_RETRY_MS);
    const tid = CAMS.retryT; for(let i = 0; i < 5; i++){ errs.snapshot({ code: 'unavailable' }); await wait(1); }
    ok('repeated errors reuse ONE retry timer', CAMS.retryT === tid);
    const o0 = opened; CAMS.snapRetry = 0; clearTimeout(CAMS.retryT); CAMS.retryT = null; camsWatch(); camsWatch(); camsSub(); camsSnapSub(); await wait(2);
    ok('the retry reopens the snapshot listener ONCE, however often it is triggered (' + (opened - o0) + ')', !!subs.snapshot && opened - o0 === 1);
    const t3 = t2 + 10*MIN; subs.snapshot(SNAP(t3), false); render(); await wait(3);
    ok('after recovery the time advances to ' + clock(t3), txt().includes(clock(t3)));
    // owner 06.12 ("the latest camera photo is still not updating"): state documents (camera/events ~200 KB a version, all day) never
    // spend the PICTURE budget — on a phone open since morning they had stopped the picture listeners by mid-afternoon
    { const b0 = camsUsed(); for(let i = 0; i < 400; i++) camsUseState(200000);
      ok('80 MB of state documents leave the picture budget untouched (' + camsUsed() + ' vs ' + b0 + ')', camsUsed() === b0 && camsUsed() < CAMS_DAY_BYTES);
      localStorage.setItem('pets-timers-v1-camb', JSON.stringify({ day: new Date().toDateString(), bytes: CAMS_DAY_BYTES + 5 }));
      ok('a pre-06.12 record (pictures + state mixed) starts again', camsUsed() === 0); }
    CAMS.snap = null; CAMS.doc = null; CAMS.status = null; camsUnsub(); fb = null;
    done();
  } catch(e){ crashed(e); }
})();
