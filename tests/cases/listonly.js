// 30.11 20:30 (owner): with the camera unavailable, the list's "awake, outside the crate" must say it is from the list and
// how old; a pen timer interrupted by later crate stays names the newer list sign. With a fresh camera nothing extra.
(async function(){ try {
  const T = Date.now();
  reset('shai', 'kishmish'); FOLD.clear();
  seed([{ p:'kishmish', k:'pen', t: T - 270*MIN }, { p:'kishmish', k:'crate', t: T - 140*MIN, end: T - 110*MIN }]);
  fb = { auth:{ currentUser:{ uid:'t' } }, camDoc: () => () => {}, camGet: async () => null, camMerge: async () => {} };
  CAMS.status = null; CAMJ.ready = true; CAMJ.ev0 = []; CAMJ.sev = []; camjMerge(); render();
  const cs = currentState('kishmish'), txt = actualText(cs).replace(/<[^>]+>/g, '');
  ok(`list only, camera unavailable: "${txt}"`, cs.state === 'out' && /לפי הרשימה: יצאה מהכלוב ב־/.test(txt) && /אין עכשיו תמונת מצב מהמצלמה/.test(txt));
  CAMS.status = { checked_at: T - 10000, crate_now: { status: 'negative', capture_ts: T - 20000 } };
  const t2 = actualText(currentState('kishmish')).replace(/<[^>]+>/g, '');
  ok(`fresh camera: no "no camera" note: "${t2}"`, !/אין עכשיו תמונת מצב/.test(t2));
  reset('shai', 'kishmish'); seed([{ p:'kishmish', k:'pen', t: T - 30*MIN }]); CAMS.status = null; render();
  const t3 = actualText(currentState('kishmish')).replace(/<[^>]+>/g, '');
  ok(`a running pen timer with nothing later: "${t3}"`, /לפי הרשימה: בגדר מ־/.test(t3));
} catch(e){ ok('no exception: ' + e.stack, false); } done(); })();
