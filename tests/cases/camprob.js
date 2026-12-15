// @calm
// @window 520,900
// @phone true
// Owner 02.12: CAM 3 photos and gravel location work WITHOUT a timer or journal entry, from the frozen identity model,
// always said as PROBABLE ("זיהוי מודל, לא מאומת"), never as validated. Her journal wins when it names the visit; an
// abstained / mixed visit stays "a dog on the gravel". Never a pee / poop, nothing written. Synthetic only.
(async function(){ try {
  const T = Date.now(), IMG = '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/yQALCAABAAEBAREA/8wABgAQEAX/2gAIAQEAAD8A0s8g/9k=', NB = 125;
  const BYTES = () => ({ toBase64: () => IMG, toUint8Array: () => ({ length: NB }) });
  const OBSK0 = (o = {}) => ({ schema:'cam-obs-latest/1', dog:'kishmish', cam:'cam3', loc:'gravel', src:'cam3_model', identity_basis:'model_probable', capture_ts: T - 2*MIN, ir: false,
    published_at: T - 2*MIN, image: BYTES(), image_type:'image/jpeg', bytes: NB, w: 640, h: 360, sha256_16:'0123456789abcdef', ...o });
  const REC = (o = {}) => ({ schema:'dog-location/1', dog:'kishmish', cam:'cam3', loc:'gravel', src:'cam3_model', identity_basis:'model_probable',
    identity_confidence: 0.85, location_confidence: 0.9, observed_at: T - 2*MIN, published_at: T - 2*MIN, ...o });
  const GP = (lo, hi, o = {}) => ({ event_id:'gp_' + lo, kind:'gravel_presence', status:'active', lo: T - lo*MIN, hi: T - hi*MIN, open: hi === 0, view:'aligned', dog: null, identity_basis: null, identity_p: 0.5, ...o });
  const SEEN = (dog, src, ago) => ({ view:'full', w: 640, h: 360, image: BYTES(), b64: IMG, image_type:'image/jpeg', bytes: NB, capture_ts: T - ago*MIN, published_at: T - ago*MIN,
    detection:{ status:'positive', confidence: 0.9, capture_ts: T - ago*MIN }, model_version:'t', validated:false, experimental:true, sha256_16:'abcdabcdabcdabcd',
    note:`cam=cam3|loc=gravel${dog ? '|dog=' + dog : ''}|src=${src}; experimental, not validated` });
  function scene(log, { events = [], seen = [], rec = null, obsk = null } = {}){
    reset('shai', 'kishmish'); FOLD.clear(); CALM_DETAIL = false;
    seed(log.map(([p, k, a, b, x]) => ({ p, k, t: T - a*MIN, ...(b != null ? { end: T - b*MIN } : {}), ...(x || {}) })));
    fb = { auth:{ currentUser:{ uid:'t' } }, camDoc: () => () => {}, camGet: async () => null, camMerge: async () => {} };
    obsReset(); CAMS.doc = null; CAMS.denied = false; CAMS.snap = null; LREC.rec = rec ? locValid(rec) : null; OBSK.doc = obsk ? obskValid(obsk) : null;
    CAM_PRES = camjValid({ events }).pres || [];
    for(const d of seen){ obsTake(d); CAMS.doc = d; } pet = 'kishmish'; view = 'now'; render();
  }
  const L0 = [['kishmish', 'food', 120], ['kochik', 'food', 120]];

  // 1. her observation picture from CAM 3 by the model: valid, captioned as probable
  ok('obs_kishmish_latest with model_probable on CAM 3 is accepted', !!obskValid(OBSK0()));
  ok('…direct_validated is still accepted (reserved), journal_match / camera_access on CAM 3 are not', !!obskValid(OBSK0({ identity_basis:'direct_validated' })) && !obskValid(OBSK0({ identity_basis:'journal_match' })) && !obskValid(OBSK0({ identity_basis:'camera_access' })));
  ok('…CAM 3 + IR still refused', !obskValid(OBSK0({ ir: true })));
  scene(L0, { obsk: OBSK0() });
  { const d = camsShown(), h = camsSnapWhen(d, Date.now()); ok('no timer, no entry: her CAM 3 picture is the picture, said as probable (' + h.replace(/<[^>]+>/g, '').slice(0, 140) + ')', !!d && d.obsk && h.includes('זיהוי מודל, לא מאומת') && h.includes('כנראה קישמיש') && !h.includes('זיהוי מאומת')); }

  // 2. her location record from CAM 3 by the model
  ok('loc_kishmish: model_probable on CAM 3 accepted, journal_match still accepted', !!locValid(REC()) && !!locValid(REC({ identity_basis:'journal_match' })) && !locValid(REC({ identity_basis:'direct_validated' })));
  scene(L0, { rec: REC() });
  ok('the location line says probable, from the model (' + dogLocText('kishmish').replace(/<[^>]+>/g, '').slice(0, 120) + ')', dogLocText('kishmish').includes('זיהוי מודל, לא מאומת') && dogLoc('kishmish').loc === 'gravel');

  // 3. a model-identified CAM 3 frame on camera/latest
  scene(L0, { seen: [SEEN('kishmish', 'cam3_model', 1)] });
  ok('camera/latest src=cam3_model dog=kishmish: her picture, no timer needed', !!camsShown() && camsMeta(camsShown()).src === 'cam3_model' && obsIdText(camsMeta(camsShown())).includes('זיהוי מודל, לא מאומת'));
  scene(L0, { seen: [SEEN('kochik', 'cam3_model', 1)] });
  ok('…named Kochik: never on her screen', !camsShown() || camsMeta(camsShown()).dog !== 'kishmish');
  scene(L0, { seen: [SEEN(null, 'cam3_live', 1)] });
  ok('…unnamed (abstained): never hers by default', !obsList('kishmish').some(d => camsMeta(d).cam === 'cam3'));

  // 4. gravel_presence: the model's dog counts in the day's places, no timer; abstained stays a dog
  scene(L0, { events: [GP(40, 30, { dog:'kishmish', identity_basis:'model_probable', identity_p: 0.1 }), GP(20, 15)] });
  { const ax = dayAxes('kishmish', T - HOUR, T), g = camGravel('kishmish', T - HOUR, T);
    ok('a model-named visit with no timer counts as her gravel time (' + Math.round((ax.loc.tot.lgravel || 0) / MIN) + ' min)', Math.abs((ax.loc.tot.lgravel || 0) - 10*MIN) < MIN);
    ok('…marked probable; the abstained visit is a dog, not hers', g.some(x => x.mine && x.prob) && g.some(x => !x.mine && x.dog === null));
    ok('…the row says "probable, model"', camRowsHTML('kishmish', T - HOUR, T).includes('זיהוי מודל, לא מאומת') && camRowsHTML('kishmish', T - HOUR, T).includes('כלב, לא זוהה איזה'));
    ok('…nothing written, no pee / poop', state.log.length === 2); }
  scene(L0, { events: [GP(40, 30, { dog:'kochik', identity_basis:'model_probable', identity_p: 0.9 })] });
  ok('a visit the model names Kochik: not her gravel time', !(dayAxes('kishmish', T - HOUR, T).loc.tot.lgravel));

  // 5. her journal wins: a timer overlapping the visit = ONE outing, not probable
  scene([...L0, ['kishmish', 'gravel', 41, 29]], { events: [GP(40, 30, { dog:'kochik', identity_basis:'model_probable', identity_p: 0.9 })] });
  { const g = camGravel('kishmish', T - HOUR, T), ax = dayAxes('kishmish', T - HOUR, T);
    ok('her outing over a visit the model gave Kochik: the visit is hers by her journal, not "probable"', g.length === 1 && g[0].mine && !g[0].prob);
    ok('…one outing in the day\'s places (12 min, not 22)', Math.abs((ax.loc.tot.lgravel || 0) - 12*MIN) < MIN); }

  // 6. live: an open model-named visit says "probably Kishmish" in the location line; the other dog's never does
  scene(L0, { events: [GP(3, 0, { dog:'kishmish', identity_basis:'model_probable', identity_p: 0.05 })] });
  ok('open visit named her by the model: "כנראה קישמיש · זיהוי מודל" (' + gravelLocText('kishmish', Date.now()).replace(/<[^>]+>/g, '').slice(0, 120) + ')', gravelLocText('kishmish', Date.now()).includes('כנראה קישמיש · זיהוי מודל, לא מאומת'));
  scene(L0, { events: [GP(3, 0, { dog:'kochik', identity_basis:'model_probable', identity_p: 0.95 })] });
  ok('open visit named Kochik: not on her location line', !gravelLocText('kishmish', Date.now()));
  fb = null; CAM_PRES = []; done();
} catch(e){ crashed(e); } })();
