// Replay of 30.11 18:14 (INC_20261130_1804): the pen timer ran from 15:54, the camera approved an exit at 16:52, a gravel outing
// ran 17:25-17:36, the crate camera reported an entry at 17:39:47 and still held her there. Times as minutes before "now";
// no real pictures. The whole card must agree with itself.
(async function(){ try {
  const T = Date.now(), PX = 'R0lGODlhAQABAAAAACw=';
  const log = [['crate', 160, 82], ['pen', 140], ['pee', 65], ['gravel', 49, 38], ['pee', 48]];
  const ev = (kind, ago, id) => ({ event_id: id, kind, ts: T - ago*MIN, lo: T - ago*MIN - 30000, hi: T - ago*MIN, source: 'live_model', status: 'active', confidence: 0.99 });
  const entry = () => ev('crate_entry', 34, 'ce_in'), exit = () => ev('crate_exit', 82, 'ce_out');
  function scene(o = {}){
    reset('shai', 'kishmish'); FOLD.clear(); CALM_DETAIL = false;
    seed((o.log || log).map(([k, a, b]) => ({ p:'kishmish', k, t: T - a*MIN, ...(b != null ? { end: T - b*MIN } : {}) })));
    fb = { auth:{ currentUser:{ uid:'t' } }, camDoc: () => () => {}, camGet: async () => null, camMerge: async () => {} }; obsReset(); CAMS.doc = null; CAMS.denied = false; CAMS.snap = null; CAMS.cnD = null;
    CAMJ.ready = true; CAMJ.ev = o.events || [exit(), entry()]; CAMJ.fb = {}; CAMJ.fbLocal = o.dec || {};
    CAMS.status = o.status === null ? null : { checked_at: T - 20000, published_at: T - 20000, crate_now: { status: o.status || 'positive', capture_ts: T - (o.age || 1)*MIN, confidence: 0.99, ...(o.sleep ? { sleep: o.sleep } : {}) } };
    const pic = { view:'full', w:640, h:360, b64: PX, image: 'data:image/gif;base64,' + PX, image_type:'image/jpeg', capture_ts: T - 4*MIN, published_at: T - 4*MIN, detection:{ status:'positive', capture_ts: T - 4*MIN }, note:'cam=cam1|loc=crate|dog=kishmish|src=cam1_live; experimental' };
    obsTake(pic); CAMS.doc = pic; render();
    return currentState('kishmish');
  }
  const text = () => { const b = document.body.cloneNode(true); b.querySelectorAll('script,style,template,pre,[hidden],.log, .test-out, #t-out, .camsl').forEach(x => x.remove()); return b.textContent.replace(/\s+/g, ' '); };
  const BAD = [['the pen as the place to rest', /לנוח בגדר/], ['a continuous awake time', /(^|[^א-ת])ערה כבר/], ['"unknown" for now', /עכשיו:? ?לא ידוע/], ['a list/camera deadlock', /הרישום והמצלמה לא מסכימים/], ['a stage as running now', /בשגרה: משחק/]];
  let cs = scene();
  ok('incident: probably in the crate, from the camera, unconfirmed', cs.state === 'in_crate' && cs.basis === 'camera-unconfirmed' && cs.since === T - 34*MIN && cs.listed && cs.listed.k === 'pen');
  ok('incident: no awake timer', awakeFrom('kishmish') === 0);
  ok('incident: occupancy is not called sleep', cs.state !== 'asleep' && !(V.kishmish.sleep || {}).start);
  ok('incident: the pen is not recommended', !inPen('kishmish') && !/לנוח בגדר/.test(restWords('kishmish')));
  ok('incident: the crate picture is the current one', camNoCurrent('kishmish') === null && camsMeta(obsLast('kishmish')).loc === 'crate');
  ok('incident: nothing was written or approved', state.log.filter(e => e.k === 'crate').length === 1 && !!(V.kishmish.pen || {}).start && !camjDec('ce_in'));
  for(const [name, re] of BAD){ const hit = text().match(new RegExp('.{0,90}(?:' + re.source + ').{0,90}')); ok('incident, whole screen: not ' + name + (hit ? ' >>' + hit[0] + '<<' : ''), !hit); }
  // .camsl (removed by text()): the labelled camera-sleep line (logic 19), checked on its own here
  ok('incident (no sleep field published): no camera-sleep line at all', !document.querySelector('.camsl'));
  { scene({ sleep: { state: 'unknown', basis: 'camera_unconfirmed', scored_at: Date.now() - 30000 } });
    const sl = document.querySelector('.camsl'), tx = sl ? sl.textContent.replace(/\s+/g, ' ').trim() : '';
    ok('the sleep field present but unknown: no sleep line (owner 03.12) (' + tx + ')', !document.querySelector('.camsl'));
    for(const [name, re] of BAD){ const hit = text().match(new RegExp('.{0,90}(?:' + re.source + ').{0,90}')); ok('with the sleep line, the rest of the screen: not ' + name + (hit ? ' >>' + hit[0] + '<<' : ''), !hit); }
    cs = scene(); }
  const all = text();
  ok('the card says probably in the crate and that the list still has the pen', /כנראה בכלוב/.test(all) && /ברשימה עדיין רשום: בגדר/.test(all));
  
  // held stay: one dim frame later the camera publishes "uncertain"
  cs = scene({ status: 'uncertain' });
  ok('held stay (uncertain after the entry) stays probably in the crate', cs.state === 'in_crate' && !cs.fresh && awakeFrom('kishmish') === 0);
  // reload / resumed publishing: the same payload gives the same answer, and no payload gives no claim
  ok('reload: same payload, same state', scene().state === 'in_crate' && scene().since === T - 34*MIN);
  ok('camera status missing or stale: no camera claim', scene({ status: null }).state !== 'in_crate' && scene({ age: 12 }).state !== 'in_crate' && scene({ status: 'unavailable' }).state !== 'in_crate');
  ok('camera now says empty: no camera claim', scene({ status: 'negative' }).state !== 'in_crate');
  ok('late publish after an outage: the same entry reconciles an hour later', scene({ events: [entry()] }).state === 'in_crate');
  ok('uncertain with no entry reported: no claim', scene({ status: 'uncertain', events: [exit()] }).state !== 'in_crate');
  // her corrections come first
  cs = scene({ dec: { ce_in: { d: 'rejected', at: T } } });
  ok('she rejected the entry: the camera does not override the list', cs.state !== 'in_crate');
  // order of evidence, no time limits
  cs = scene({ log: [...log, ['gravel', 10]] });
  ok('a gravel timer newer than the arrival, no new arrival: the camera claims nothing, the disagreement is shown', cs.state === 'unknown' && cs.conflicts.some(c => c.src === 'journal') && camContext('kishmish').loc === 'gravel');
  cs = scene({ log: [...log, ['gravel', 10]], events: [exit(), entry(), ev('crate_exit', 9, 'ce_o2'), ev('crate_entry', 4, 'ce_in2')] });
  ok('an arrival after the running gravel timer wins, however new the timer is — and closes the outing (incident 04.12; its window ends at the arrival)', cs.state === 'in_crate' && cs.since === T - 4*MIN && camContext('kishmish').loc === 'crate' && state.log.some(e => e.k === 'gravel' && e.end != null && Array.isArray(e.xu) && e.xu[1] === T - 4*MIN));
  cs = scene({ log: [...log, ['pen', 1]], events: [ev('crate_entry', 0.4, 'ce_new')] });
  ok('...even seconds after the timer started', cs.state === 'in_crate');
  ok('a potty trip after the arrival: the earlier arrival no longer places her', scene({ log: [...log, ['pee', 20]] }).state !== 'in_crate' || !currentState('kishmish').listed);
  cs = scene({ log: [...log, ['food', 20]] });
  ok('a meal says nothing about where she was', cs.state === 'in_crate' && cs.since === T - 34*MIN);
  ok('a bare positive reading with no arrival adds no new claim over a running timer', !scene({ log: [['pen', 140]], events: [] }).listed && currentState('kishmish').state === 'unknown');
  cs = scene({ log: [...log, ['crate', 3]] });
  ok('a recorded crate timer stays the record (no inference on top)', !cs.listed && cs.basis !== 'camera-unconfirmed');
  scene(); ok('Kochik is untouched', camCrateNow('kochik') === null);
  // 30.11 18:44: her gravel timer, her pee 18:42, CAM3 sees a dog 18:43
  scene({ log: [...log, ['gravel', 4], ['pee', 2]], events: [], status: 'negative' });
  CAM_PRES = camjValid({ events:[{ event_id:'gp_x', kind:'gravel_presence', status:'active', lo: T - MIN, hi: T - 10000, open:true, view:'unverified' }] }).pres; render();
  // LOGIC 35 (owner 02.12): her running timer places HER ("לפי הרישום"); CAM3's dog stays unidentified (was: "כנראה קישמיש: ברשימה בחצץ")
  ok('gravel: her running timer places her by the list, the CAM3 dog unidentified', /בחצץ · לפי הרישום שלך מ־/.test(dogLocText('kishmish').replace(/<[^>]+>/g, '')) && /לא זוהה איזו מהן/.test(dogLocText('kishmish')) && !/כנראה קישמיש/.test(dogLocText('kishmish')));
  seed([...state.log, { p:'kochik', k:'gravel', t: T - 3*MIN }]); render();
  ok('gravel: both dogs on gravel timers stays unidentified', /לא זוהה איזו מהן/.test(dogLocText('kishmish')));
  CAM_PRES = [];
} catch(e){ ok('no exception: ' + e.stack, false); } done(); })();
