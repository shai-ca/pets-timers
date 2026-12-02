// "נצפתה לאחרונה" (owner, 29.11): the camera card said nothing about WHERE, sat in the crate card, and at 17:02 she was
// plainly in the puppy pen. The section now names the place from camera/latest's own note, never defaults to the crate,
// never calls an identity confirmed, and only a CRATE sighting is crate evidence. Synthetic only.
(async function(){
  try {
    const pause = ms => new Promise(r => setTimeout(r, ms)), P = 'kishmish';
    reset(); localStorage.removeItem('pets-timers-v1-cam'); localStorage.removeItem('pets-timers-v1-camb');
    const now = Date.now(), K0 = { p: P };
    seed([{ ...K0, k:'pee', t: now - 50*MIN, w:'gravel' }, { ...K0, k:'food', t: now - 2*HOUR }]);
    const IMG = '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/yQALCAABAAEBAREA/8wABgAQEAX/2gAIAQEAAD8A0s8g/9k=';
    const NOTE = (cam, loc, src, dog = 'kishmish') => `cam=${cam}|loc=${loc}|dog=${dog}|src=${src}; experimental, not validated`;
    const DOC = (note, o = {}) => ({ view:'full', w: 800, h: 450, image: IMG, image_type:'image/jpeg', capture_ts: now - 3*MIN, published_at: now - 3*MIN, detection:{ status:'positive', confidence: .9, capture_ts: (o.capture_ts || now - 3*MIN) }, model_version:'t', ...(note == null ? {} : { note }), ...o });
    const subs = {};
    fb = { auth:{ currentUser:{} }, camDoc: (n, on) => { subs[n] = on; return () => { delete subs[n]; }; }, camGet: async () => null, camMerge: async () => {} };
    const settle = async () => { const el = $q('.camc'); if(el) el.scrollIntoView(); await pause(60); await wait(3); };
    render(); await settle();
    const give = async d => { obsReset(); subs.latest(d, false); await wait(2); render(); await wait(2); };
    // what she can SEE (in the image row the card's own text is hidden by CSS)
    const sec = () => [...document.querySelectorAll('.obs')].find(x => !sh.contains(x) && x.offsetParent !== null), txt = () => (sec() || {}).textContent || '';
    const where = () => sec() ? sec().querySelector('.obs-w').textContent : '', idt = () => sec() ? sec().querySelector('.obs-id').textContent : '';
    const shown = () => [...document.querySelectorAll('.obs')].filter(x => !sh.contains(x) && x.offsetParent !== null).length;
    const log0 = JSON.stringify(state.log);

    for(const [name, note, w, why] of [
      ['CAM1 crate', NOTE('cam1', 'crate', 'cam1_live'), 'בכלוב', 'זה הכלוב של קישמיש'],
      ['CAM2 pen (presence)', NOTE('cam2', 'puppy_pen', 'cam2_yolo'), 'בגדר הגורים', 'כל כלבה בגדר נחשבת קישמיש'],
      ['CAM2 pen (eating source)', NOTE('cam2', 'puppy_pen', 'cam2_eating'), 'בגדר הגורים', 'כל כלבה בגדר נחשבת קישמיש'],
      ['CAM2 pen (presence, moving)', NOTE('cam2', 'puppy_pen', 'cam2_presence'), 'בגדר הגורים', 'כל כלבה בגדר נחשבת קישמיש'],
      ['CAM2 pen (presence, still)', NOTE('cam2', 'puppy_pen', 'cam2_presence_still'), 'בגדר הגורים', 'כל כלבה בגדר נחשבת קישמיש'],
      ['CAM3 gravel', NOTE('cam3', 'gravel', 'cam3_matched'), 'בחצץ', 'לפי רישום ידני בזמן קרוב'],
      ['the crate-entry frame', 'frame of live crate_entry ce_cam1_123 awaiting approval; experimental, not validated', 'בכלוב', 'זה הכלוב של קישמיש']]){
      await give(DOC(note));
      ok(`${name}: one "נצפתה לאחרונה" section, location "${w}"`, shown() === 1 && txt().includes('נצפתה לאחרונה') && where() === w);
      ok(`${name}: the identity is said to be assumed (and how), never confirmed`, idt() === `כנראה קישמיש · הנחה, לא זוהתה בתמונה (${why})` && !/מאומת|אושר|ודאי/.test(idt()));
      ok(`${name}: time and age, and no claim about now`, txt().includes(clock(now - 3*MIN)) && txt().includes('לפני') && !!sec().querySelector('[data-words]') && txt().includes('לא בהכרח עכשיו') && !txt().includes('לא עדכני'));
    }

    for(const [name, note] of [['no note', null], ['an empty note', ''], ['free text', 'a picture; experimental, not validated'], ['an unknown location', NOTE('cam2', 'sofa', 'cam2_yolo')],
      ['an unknown camera', NOTE('cam9', 'crate', 'cam1_live')], ['camera and location disagree', NOTE('cam2', 'crate', 'cam2_yolo')], ['a location without a camera', 'loc=crate|dog=kishmish; x'],
      ['a camera without a location', 'cam=cam1|dog=kishmish; x'], ['a prototype key', 'cam=constructor|loc=crate; x'], ['junk after the value', 'cam=cam1|loc=crate extra|dog=kishmish; x']]){
      await give(DOC(note));
      // LOGIC 35 (owner 02.12): a frame that does not name her with a known source is nobody's — not her "last seen" (was: shown as "מיקום לא ידוע")
      ok(`${name}: "מיקום לא ידוע", never the crate — and not on her screen at all`, camsMeta(DOC(note)).where === 'מיקום לא ידוע' && (camsMeta(DOC(note)).dog && camsMeta(DOC(note)).src ? shown() === 1 && where() === 'מיקום לא ידוע' : shown() === 0) && !/נצפתה לאחרונה בכלוב/.test(document.body.innerText));
    }
    // LOGIC 35: with no known basis the identity is unknown — and such a frame is not her sighting (no section on her screen)
    const unk = n => obsIdText(camsMeta(DOC(n))) === 'לא ידוע איזו כלבה זו';
    await give(DOC(null)); ok('no metadata: the dog is unknown too', unk(null) && shown() === 0);
    await give(DOC('cam=cam2|loc=puppy_pen|dog=kishmish; x')); ok('no source: the place stands, the identity is unknown', camsMeta(DOC('cam=cam2|loc=puppy_pen|dog=kishmish; x')).where === 'בגדר הגורים' && unk('cam=cam2|loc=puppy_pen|dog=kishmish; x') && shown() === 0);
    await give(DOC(NOTE('cam1', 'crate', 'cam2_presence'))); ok('a pen presence source on CAM1: the identity stays unknown', unk(NOTE('cam1', 'crate', 'cam2_presence')) && shown() === 0);
    await give(DOC(NOTE('cam2', 'puppy_pen', 'cam3_matched'))); ok('a source of another camera: identity unknown', unk(NOTE('cam2', 'puppy_pen', 'cam3_matched')) && shown() === 0);

    // staleness and the observation's own time
    await give(DOC(NOTE('cam2', 'puppy_pen', 'cam2_yolo'), { capture_ts: now - 25*MIN }));
    ok('25 minutes old: marked not current, "unknown where she is now"', sec().classList.contains('old') && txt().includes('לא עדכני') && txt().includes('לא ידוע איפה היא עכשיו') && where() === 'בגדר הגורים' && txt().includes(clock(now - 25*MIN)));
    await give(DOC(NOTE('cam1', 'crate', 'cam1_live'), { capture_ts: now - MIN, detection:{ status:'positive', capture_ts: now - 40*MIN } }));
    ok('a picture grabbed after the sighting: the age is the SIGHTING\'s (stale), the picture\'s time is said apart', sec().classList.contains('old') && txt().includes(clock(now - 40*MIN)) && txt().includes('התמונה עצמה מ־' + clock(now - MIN)));

    // separate from the crate card
    await give(DOC(NOTE('cam2', 'puppy_pen', 'cam2_yolo')));
    ok('the section and the picture are their own block, not inside the crate card', !$q('#sec-crate .obs') && !$q('#sec-crate .cam-th') && !!$q('#side > .crcam.crtop .obs'));
    ok('nothing calls a pen sighting "seen in the crate", anywhere on the page', !/נראתה בכלוב|נצפתה לאחרונה בכלוב|נראתה לאחרונה/.test(document.body.innerText) && !/נראתה/.test(($q('.crcam-ov') || {}).textContent || ''));
    ok('prominent: the place is the largest text of the section', parseFloat(getComputedStyle(sec().querySelector('.obs-w')).fontSize) > parseFloat(getComputedStyle(sec().querySelector('.cam-t')).fontSize) + 6);
    camsPaint(); subs.latest(DOC(NOTE('cam3', 'gravel', 'cam3_matched'), { capture_ts: now - 2*MIN }), false); await wait(3);
    ok('a live repaint (no full render) updates the place in the image row', shown() === 1 && where() === 'בחצץ');
    $q('.card.cams').click(); await wait(2);
    ok('the enlarged view: the same section and place, nothing "verified"', bg.classList.contains('show') && sh.textContent.includes('נצפתה לאחרונה') && sh.textContent.includes('בחצץ') && !sh.textContent.includes('התמונה המאומתת') && sh.textContent.includes('לא נכנס ליומן')); close();

    // a plain frame clearly newer than the sighting is the PICTURE (owner 01.12 02:3x: a 28-min-old sighting hid the 02:30
    // frame); the sighting stays the evidence for where she was, with its own place and time (29.11: never "in the crate"
    // from an empty frame)
    await give(DOC(NOTE('cam2', 'puppy_pen', 'cam2_yolo'), { capture_ts: now - 9*MIN }));
    CAMS.snap = { snap: true, b64: IMG, w: 800, h: 450, capture_ts: now - MIN, trigger: 'periodic', ir: false }; render(); await wait(2);
    // owner 02.12: she was last seen in the pen, so a newer CRATE frame is not her picture; her pen sighting stays, with its place and time
    ok('with a crate snapshot 8 min newer, her pen sighting stays the picture; it keeps its own place and time', !$q('.cams-snap') && where() === 'בגדר הגורים' && txt().includes(clock(now - 9*MIN)) && dogLoc('kishmish').loc !== 'crate');
    CAMS.snap = { ...CAMS.snap, capture_ts: now - 7*MIN }; render(); await wait(2);
    ok('…a snapshot only 2 min newer never replaces the sighting picture (29.11)', !$q('.cams-snap') && shown() === 1 && where() === 'בגדר הגורים' && txt().includes(clock(now - 9*MIN)) && !$q('.crcam-ov').textContent.includes('תמונה עדכנית מהמצלמה'));
    CAMS.snap = null;

    // ---------- crate evidence ----------
    const status = async (st, t) => { subs.status({ checked_at: Date.now(), crate_now: { status: st, confidence: .9, capture_ts: t } }, false); await wait(2); render(); await wait(2); };
    CAMS.doc = null; CAMS.cnD = null; await status('negative', now - 4*MIN);
    const snapKey = () => JSON.stringify([camCN() && camCN().status, camNowReading() && camNowReading().occ, currentState(P).state, currentState(P).occ, routine(P), V[P].spans, V[P].crate, V[P].sleep, awakeSince(P), alerts(P).map(a => a.k)]);
    const s0 = snapKey();
    ok('setup: the camera reads "not in the crate"', camCN().status === 'negative' && camNowReading().occ === 'out');
    for(const [name, note] of [['CAM2', NOTE('cam2', 'puppy_pen', 'cam2_yolo')], ['CAM2 eating', NOTE('cam2', 'puppy_pen', 'cam2_eating')], ['CAM3', NOTE('cam3', 'gravel', 'cam3_matched')], ['unknown metadata', null], ['another dog', NOTE('cam1', 'crate', 'cam1_live', 'kochik')]]){
      await give(DOC(note, { capture_ts: now - MIN }));
      ok(`a newer positive ${name} picture changes no crate reading, occupancy, sleep or routine`, snapKey() === s0);
    }
    await give(DOC(NOTE('cam1', 'crate', 'cam1_live'), { capture_ts: now - MIN }));
    ok('a newer CRATE sighting still supersedes the older "negative", as before (no reading, nothing made up)', camCN() === null && !V[P].crate.start && !V[P].sleep.start);
    await give(DOC(NOTE('cam2', 'puppy_pen', 'cam2_yolo'))); ok('"נראתה בכלוב" time exists only for a crate sighting', camsCrateShot() === null);

    // ---------- the other dog ----------
    CAMS.status = null; await give(DOC(NOTE('cam3', 'gravel', 'cam3_matched', 'kochik'), { capture_ts: now - 2*MIN }));
    ok('Kochik\'s sighting: nothing of it on Kishmish\'s screen (the slot stays watched, so the next one still arrives)', shown() === 0 && !$q('.card.cams img') && !!$q('.cams-slot'));
    await give(DOC('cam=??|dog=kochik')); ok('a garbled note that names Kochik: still never on Kishmish', shown() === 0 && !$q('.card.cams img'));
    await give(DOC(NOTE('cam3', 'gravel', 'cam3_matched', 'kochik'), { capture_ts: now - 2*MIN }));
    pet = 'kochik'; render(); await wait(2);
    ok('on Kochik\'s screen: her section, "בחצץ", identity assumed from a nearby manual entry', shown() === 1 && where() === 'בחצץ' && idt() === 'כנראה קוצ׳יק · הנחה, לא זוהתה בתמונה (לפי רישום ידני בזמן קרוב)');
    CAMS.snap = { snap: true, b64: IMG, w: 800, h: 450, capture_ts: now - MIN, trigger: 'periodic', ir: false }; render(); await wait(2);
    ok('a newer crate snapshot neither hides hers nor appears on her screen', shown() === 1 && where() === 'בחצץ' && !$q('.cams-snap') && !$q('.card.cams').textContent.includes('תמונה עדכנית מהמצלמה'));
    $q('.card.cams').click(); await wait(2); ok('…nor in her enlarged view', sh.textContent.includes('בחצץ') && !sh.textContent.includes('תמונה עדכנית מהמצלמה')); close(); CAMS.snap = null;
    for(const note of [NOTE('cam2', 'puppy_pen', 'cam2_yolo'), null]){ obsReset(); CAMS.doc = camsValid(DOC(note)); render(); await wait(2);
      ok('Kochik never shows a sighting that does not name her' + (note ? '' : ' (no metadata)'), shown() === 0 && !$q('.card.cams')); }
    pet = P;
    ok('shadow: the list is unchanged (no new logging)', JSON.stringify(state.log) === log0);
    camsUnsub(); fb = null; CAMS.doc = null; CAMS.snap = null; CAMS.status = null; CAMS.cnD = null;
    done();
  } catch(e){ crashed(e); }
})();
