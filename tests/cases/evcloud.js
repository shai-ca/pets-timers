// @window 520,1000
// Logic 21 (owner 01.12): event pictures from the cloud on every phone. camera/ev_<dog>_<entry_id>, cam-evidence/1, read
// once per entry (no private network: camBase off). Shown only when the doc's dog AND entry id AND kind are the entry's;
// a swapped dog, a wrong entry or a wrong kind is refused with one short label; a missing doc shows nothing. Each dog's
// card shows its newest own event that HAS a picture, with its own time, and says when a newer event has none. Counted
// once; a permission refusal stops asking. Invented ids and a 1-pixel JPEG.
(async function(){ try {
  const now = Date.now(), A = m => now - m*60000;
  const IMG = '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/yQALCAABAAEBAREA/8wABgAQEAX/2gAIAQEAAD8A0s8g/9k=', NB = 125;
  const BY = { toBase64: () => IMG, toUint8Array: () => ({ length: NB }) };
  const EV = (dog, id, kind, o = {}) => ({ schema:'cam-evidence/1', dog, entry_id: id, evidence_id:'v3_t_' + id, kind, tier:'verified', provenance:'owner_observed', capture_ts: now - 3600000, published_at: now - 60000,
    image: BY, image_type:'image/jpeg', bytes: NB, w: 640, h: 360, sha256_16: ('h' + id + '0000000000000000').slice(0, 16), camera:'cam3', ...o });
  const L = [{ id:'t-kp', p:'kishmish', k:'pee', t: A(30), w:'gravel' }, { id:'t-kq', p:'kishmish', k:'poop', t: A(10), w:'gravel' },
    { id:'t-op', p:'kochik', k:'poop', t: A(20), w:'gravel' }, { id:'t-o2', p:'kochik', k:'pee', t: A(15), w:'gravel' }, { id:'t-o3', p:'kochik', k:'pee', t: A(14), w:'gravel' },
    { id:'t-o4', p:'kochik', k:'pee', t: A(13), w:'gravel' }, { id:'t-o5', p:'kochik', k:'pee', t: A(12), w:'gravel' }];
  const DOCS = { 'ev_kishmish_t-kp': EV('kishmish', 't-kp', 'pee', { tier:'uncertain', provenance:'uncertain' }), 'ev_kochik_t-op': EV('kochik', 't-op', 'poop'),
    'ev_kochik_t-o2': EV('kishmish', 't-o2', 'pee'),            // the dog swapped inside the doc
    'ev_kochik_t-o3': EV('kochik', 't-op', 'pee'),              // another entry's picture under this id
    'ev_kochik_t-o4': EV('kochik', 't-o4', 'poop') };           // the wrong kind
  const calls = {}; let denied = false;
  const mkfb = () => ({ auth:{ currentUser:{ uid:'U1', getIdToken: async () => 'T' } }, camDoc: () => () => {}, camReq: async () => {},
    camGet: async name => { calls[name] = (calls[name] || 0) + 1; if(denied) { const e = new Error('denied'); e.code = 'permission-denied'; throw e; } return DOCS[name] || null; } });
  const rb = camBase; camBase = () => '';   // a phone: no private network
  const show = async p => { pet = p; view = 'now'; render(); await wait(4); render(); await wait(4); };
  const rowOf = id => document.querySelector(`#main [data-e="${state.log.findIndex(e => e.id === id)}"]`);
  try {
    reset(); ['pets-timers-v1-camb'].forEach(k => localStorage.removeItem(k)); seed(L.map(e => ({ ...e }))); CAM.st = 'off'; EVC.by = new Map(); EVC.denied = false; EVC.busy = 0;
    fb = mkfb();
    await show('kochik'); await wait(4); render(); await wait(4);
    const op = rowOf('t-op');
    ok('Kochik\'s 02:10-style poop shows HIS cloud picture, no private network', !!op && !!op.querySelector('.evid[data-evdog=kochik] img.evc-img') && camBase() === '');
    ok('…captioned with source + its own time + provenance: ' + (op && op.querySelector('.evp') ? op.querySelector('.evp').textContent : '-'), !!op && op.querySelector('.evp').textContent.includes('מהחצץ') && op.querySelector('.evp').textContent.includes(clock(A(20))) && op.querySelector('.evp').textContent.includes('ראית ורשמת'));
    for(const [id, why] of [['t-o2', 'a swapped dog id'], ['t-o3', 'a wrong entry id'], ['t-o4', 'a wrong kind']]){ const r = rowOf(id);
      ok(why + ' is refused: no picture, one short label', !!r && !r.querySelector('img') && r.textContent.includes('אין תמונה זמינה כרגע')); }
    ok('no doc at all: nothing shown on the entry', !rowOf('t-o5').querySelector('.evid'));
    ok('Kochik\'s screen has none of her pictures', !document.querySelector('#main [data-evdog=kishmish], #side [data-evdog=kishmish]') && !calls['ev_kochik_t-kp']);
    const kc = camsFor('kochik');
    ok('his card: his newest own event WITH a picture (t-op), its own time', !!kc && kc.ev && kc.entry === 't-op' && kc.capture_ts === A(20));
    ok('…and it says the newer event has no picture', camsSnapWhen(kc, Date.now()).includes('אין תמונה') && camsSnapWhen(kc, Date.now()).includes(clock(A(12))));
    await show('kishmish'); await wait(4); render(); await wait(4);
    const kp = rowOf('t-kp');
    ok('Kishmish\'s pee shows HER picture, said as camera-only', !!kp && !!kp.querySelector('.evid[data-evdog=kishmish] img') && kp.querySelector('.evp').textContent.includes('זוהה במצלמה · לא אושר'));
    ok('her screen has none of his pictures', !document.querySelector('#main [data-evdog=kochik], #side [data-evdog=kochik]'));
    const hc = evidPic('kishmish');
    ok('her latest event picture is t-kp with its own time, and her newer t-kq (no picture) is said', !!hc && hc.entry === 't-kp' && hc.newer === A(10) && camsSnapWhen(hc, Date.now()).includes(clock(A(10))));
    const card = document.querySelector('.card.cams');
    ok('her card shows it', !!card && !!card.querySelector('img') && card.querySelector('img').src.startsWith('data:image/jpeg') && card.textContent.includes(clock(A(30))));
    // fetched and counted once
    const u0 = camsUsed(), c0 = JSON.stringify(calls);
    for(let i = 0; i < 5; i++){ render(); await wait(2); }
    ok('re-renders read nothing again and count nothing again (' + c0 + ')', JSON.stringify(calls) === c0 && camsUsed() === u0 && Object.values(calls).every(n => n === 1));
    // the rules not live yet: permission-denied stops asking
    EVC.by = new Map(); EVC.denied = false; EVC.busy = 0; for(const k in calls) delete calls[k]; denied = true;
    render(); await wait(4); render(); await wait(4); render(); await wait(4);
    const n = Object.values(calls).reduce((a, b) => a + b, 0);
    ok('permission refused: it stops asking (' + n + ' reads, at most the ' + EVC_PAR + ' already in flight)', EVC.denied && n <= EVC_PAR && !document.querySelector('#main .evc-img'));
    // ---- 01.12 fixes: place 'out' counts as gravel; a transient failure is asked again after ~60 s; a refusal never ----
    { const RN = Date.now, t0 = RN(); let shift = 0; Date.now = () => t0 + shift;
      try {
        reset(); localStorage.removeItem('pets-timers-v1-camb'); const T = t0;
        seed([{ id:'t-out1', p:'kishmish', k:'pee', t: T - 5*60000, w:'out' }, { id:'t-oth1', p:'kochik', k:'pee', t: T - 6*60000, w:'out' }, { id:'t-none', p:'kishmish', k:'pee', t: T - 7*60000 }]);
        CAM.st = 'off'; EVC.by = new Map(); EVC.denied = false; EVC.busy = 0; if(EVC.retryT){ clearTimeout(EVC.retryT); EVC.retryT = 0; }
        for(const k in calls) delete calls[k]; denied = false; let fail = true;
        DOCS['ev_kishmish_t-out1'] = EV('kishmish', 't-out1', 'pee', { capture_ts: T - 5*60000 });
        fb = { ...mkfb(), camGet: async name => { calls[name] = (calls[name] || 0) + 1; if(fail){ const e = new Error('network'); e.code = 'unavailable'; throw e; } return DOCS[name] || null; } };
        ok('place out is wanted like gravel; an entry with no place is not', evcWanted(state.log.find(e => e.id === 't-out1'), T) === true && evcWanted(state.log.find(e => e.id === 't-none'), T) === false);
        await show('kishmish'); await wait(4);
        ok('transient failure: her w:out entry was asked once, no picture yet', calls['ev_kishmish_t-out1'] === 1 && !document.querySelector('.card.cams img'));
        ok('...and the failure is marked retryable (not a 30 min miss)', !!(EVC.by.get('ev_kishmish_t-out1') || {}).err);
        shift = 30000; render(); await wait(4); evcLoad(); await wait(4);
        ok('30 s later: NOT asked again', calls['ev_kishmish_t-out1'] === 1);
        fail = false; shift = 61000; render(); await wait(4); render(); await wait(4);
        ok('61 s later: asked again (2 reads), and it is her own picture on her card', calls['ev_kishmish_t-out1'] === 2 && !!document.querySelector('.card.cams img') && document.querySelector('.card.cams img').src.startsWith('data:image/jpeg'));
        ok('...and Kochik\'s w:out entry is never shown on her card', !document.querySelector('.card.cams [data-evdog=kochik]'));
        EVC.by = new Map(); EVC.denied = false; EVC.busy = 0; for(const k in calls) delete calls[k]; denied = true; shift = 0;
        fb = mkfb(); render(); await wait(4); render(); await wait(4);
        const n1 = Object.values(calls).reduce((a, b) => a + b, 0); shift = 2*3600000; render(); await wait(4); evcLoad(); await wait(4); window.dispatchEvent(new Event('online')); await wait(4);
        ok('permission-denied: never asked again, not after 2 h and not on online (' + n1 + ' reads)', EVC.denied && Object.values(calls).reduce((a, b) => a + b, 0) === n1);
      } finally { Date.now = RN; if(EVC.retryT){ clearTimeout(EVC.retryT); EVC.retryT = 0; } }
    }
  } finally { camBase = rb; fb = null; EVC.by = new Map(); EVC.denied = false; EVC.busy = 0; }
  done();
} catch(e){ crashed(e); } })();
