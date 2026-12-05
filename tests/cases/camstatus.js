// 30.11 20:32 (owner, production): the camera card said "in the crate" (fresh) while the main state, routine and timers kept
// the list's "awake, outside the crate". camera/status was the picture card's listener (open only while the card is on
// screen, stopped by the picture byte cap) and its arrival repainted the card only. Now: a state input, its own listener,
// and a change re-derives the whole screen WITHOUT any render call from outside.
(async function(){ try {
  const T = Date.now();
  reset('shai', 'kishmish'); FOLD.clear();
  seed([{ p:'kishmish', k:'pen', t: T - 270*MIN }, { p:'kishmish', k:'crate', t: T - 140*MIN, end: T - 110*MIN }, { p:'kishmish', k:'water', t: T - 15*MIN }]);
  let statusCb = null, subs = [];
  fb = { auth:{ currentUser:{ uid:'t' } }, camGet: async () => null, camMerge: async () => {},
    camDoc: (name, cb) => { subs.push(name); if(name === 'status') statusCb = cb; return () => { if(name === 'status') statusCb = null; }; } };
  obsReset(); CAMS.doc = null; CAMS.status = null; CAMS.stopped = true;   // the picture byte cap is used up (worst case)
  CAMJ.unsub = CAMJ.unsubS = CAMJ.unsubF = CAMJ.unsubT = null; CAMJ.retryAt = 0;
  CAMJ.ready = true; CAMJ.ev0 = [{ event_id: 'ce1', kind: 'crate_entry', ts: T - 9*MIN, lo: T - 9*MIN - 30000, hi: T - 9*MIN, source: 'live_model', status: 'active', confidence: 0.99 }];
  CAMJ.sev = []; camjMerge(); CAMJ.fb = {}; CAMJ.fbLocal = {};
  render();
  const shown = () => { const b = document.getElementById('main') || document.body; return b.textContent.replace(/\s+/g, ' '); };
  ok('before the camera status arrives: no camera claim (list: outside)', currentState('kishmish').state !== 'in_crate');
  camjSub();
  ok('camera/status has its own listener even with the picture cap used up and no card on screen', subs.includes('status') && !!statusCb);
  statusCb({ checked_at: T - 10000, published_at: T - 10000, crate_now: { status: 'positive', capture_ts: T - 40000, confidence: 0.98 } }, false);
  // NO render() here: the listener itself must re-derive
  const cs = currentState('kishmish');
  ok(`status arrival alone updates the state: ${cs.state}/${cs.basis}`, cs.state === 'in_crate' && cs.basis === 'camera-unconfirmed');
  ok('the rendered screen follows without a manual render (a fresh CAM1 positive: "בכלוב", observed — owner 05.12)', /בכלוב/.test(shown()) && !/כנראה בכלוב|אולי בכלוב/.test(shown()));
  ok('routine: the pen is not recommended while the camera has her in the crate', !/אפשר להשאיר אותה בגדר/.test(shown()) && !inPen('kishmish'));
  ok('no awake timer from the list while the camera has her in the crate', awakeFrom('kishmish') === 0);
  ok('occupancy is not sleep and not a closed door', cs.state !== 'asleep' && !(V.kishmish.sleep || {}).start && !(cs.door));
  ok('nothing written to her list', state.log.length === 3);
  // the camera goes quiet: the status turns stale -> the claim goes (the minute tick re-derives), never held as current
  statusCb({ checked_at: T - 20*MIN, published_at: T - 20*MIN, crate_now: { status: 'positive', capture_ts: T - 20*MIN, confidence: 0.98 } }, false);
  ok('stale status: no camera claim', currentState('kishmish').state !== 'in_crate');
  camjStop(); ok('hidden page: the status listener is closed with the others', statusCb === null && CAMJ.unsubT === null);
} catch(e){ ok('no exception: ' + e.stack, false); } done(); })();
