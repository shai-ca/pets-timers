// @window 520,1000
// Logic 23 (owner 01.12, final design): exactly TWO cloud picture documents, camera/ev_kishmish_latest and
// camera/ev_kochik_latest (schema cam-evidence-latest/1), each the newest picture of THAT dog, matched to its exact
// journal entry (dog + entry id + kind). One listener per dog document; a newer picture replaces the older one, an older
// one never replaces a newer one; a swapped dog, a wrong entry or a wrong kind shows nothing; each picture only on its own
// dog's card and entry. A permission refusal stops asking; a transient error retries after ~60 s. Invented ids, a 1-pixel JPEG.
(async function(){ try {
  const now = Date.now(), A = m => now - m*60000;
  const IMG = '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/yQALCAABAAEBAREA/8wABgAQEAX/2gAIAQEAAD8A0s8g/9k=', NB = 125;
  const BY = { toBase64: () => IMG, toUint8Array: () => ({ length: NB }) };
  const EV = (dog, id, kind, o = {}) => ({ schema:'cam-evidence-latest/1', dog, entry_id: id, evidence_id:'v3_t_' + id, kind, tier:'verified', provenance:'owner_observed', capture_ts: now - 3600000, published_at: now - 60000,
    image: BY, image_type:'image/jpeg', bytes: NB, w: 640, h: 360, sha256_16: ('h' + id + '0000000000000000').slice(0, 16), camera:'cam3', ...o });
  const L = [{ id:'t-kp', p:'kishmish', k:'pee', t: A(30), w:'gravel' }, { id:'t-kq', p:'kishmish', k:'poop', t: A(10), w:'gravel' },
    { id:'t-op', p:'kochik', k:'poop', t: A(20), w:'gravel' }, { id:'t-o2', p:'kochik', k:'pee', t: A(12), w:'gravel' }];
  const subs = {}, opened = []; let errOf = {};
  const mkfb = () => ({ auth:{ currentUser:{ uid:'U1', getIdToken: async () => 'T' } }, camReq: async () => {}, camGet: async () => null,
    camDoc: (n, on, err) => { opened.push(n); subs[n] = on; errOf[n] = err; return () => { delete subs[n]; }; } });
  const rb = camBase; camBase = () => '';   // a phone: no private network
  const show = async p => { pet = p; view = 'now'; render(); await wait(4); render(); await wait(4); };
  const push = async (n, d) => { if(subs[n]) subs[n](d, false); await wait(4); render(); await wait(4); };
  const rowOf = id => document.querySelector(`#main [data-e="${state.log.findIndex(e => e.id === id)}"]`);
  const evOpened = () => opened.filter(n => /^ev_/.test(n));
  const clean = () => { evcStop(); EVC.doc = {}; EVC.denied = false; EVC.retryAt = 0; if(EVC.retryT){ clearTimeout(EVC.retryT); EVC.retryT = 0; } for(const k in subs) delete subs[k]; opened.length = 0; errOf = {}; };
  try {
    reset(); seed(L.map(e => ({ ...e }))); CAM.st = 'off'; clean(); fb = mkfb();
    await show('kochik');
    ok('exactly the two stable documents are listened to, nothing per entry', [...new Set(evOpened())].sort().join(',') === 'ev_kishmish_latest,ev_kochik_latest' && !opened.some(n => /^ev_.*_t-/.test(n)));
    await push('ev_kochik_latest', EV('kochik', 't-op', 'poop', { capture_ts: A(20) }));
    const op = rowOf('t-op');
    ok('Kochik\'s poop shows HIS picture from ev_kochik_latest, no private network', !!op && !!op.querySelector('.evid[data-evdog=kochik] img.evc-img') && camBase() === '');
    ok('…captioned with source + its own time + provenance', !!op && op.querySelector('.evp').textContent.includes('מהחצץ') && op.querySelector('.evp').textContent.includes(clock(A(20))));
    ok('…only on that exact entry (his newer pee has none)', !rowOf('t-o2').querySelector('.evid'));
    const kc = camsFor('kochik');
    ok('his card: his picture with its own time, and the newer event without a picture is said', !!kc && kc.ev && kc.entry === 't-op' && camsSnapWhen(kc, Date.now()).includes('אין תמונה') && camsSnapWhen(kc, Date.now()).includes(clock(A(12))));
    // refused shapes: nothing shown (never a picture on the wrong dog / entry)
    for(const [why, d] of [['a swapped dog inside his doc', EV('kishmish', 't-op', 'poop')], ['the wrong kind', EV('kochik', 't-op', 'pee')], ['an old per-entry schema', EV('kochik', 't-op', 'poop', { schema: 'cam-evidence/1' })],
      ['an extra key', EV('kochik', 't-op', 'poop', { expire_at: 1 })], ['bytes not the image size', EV('kochik', 't-op', 'poop', { bytes: 7 })]]){
      EVC.doc = {}; await push('ev_kochik_latest', d);
      ok('refused: ' + why + ' → no picture on his poop entry', !rowOf('t-op').querySelector('img') && !evcOf(state.log.find(e => e.id === 't-op'))
        && (why === 'the wrong kind' ? !!EVC.doc.kochik && EVC.doc.kochik.kind === 'pee' : !EVC.doc.kochik)); }   // a valid doc of another kind is held, never shown on this entry
    // newer replaces; older never replaces newer
    EVC.doc = {}; await push('ev_kochik_latest', EV('kochik', 't-op', 'poop', { capture_ts: A(20) }));
    await push('ev_kochik_latest', EV('kochik', 't-o2', 'pee', { capture_ts: A(12) }));
    ok('a newer event replaces the document: the picture moves to the newer entry', !!rowOf('t-o2').querySelector('.evid[data-evdog=kochik] img') && !rowOf('t-op').querySelector('.evid img'));
    await push('ev_kochik_latest', EV('kochik', 't-op', 'poop', { capture_ts: A(20) }));
    ok('an older version arriving late never replaces the newer one', EVC.doc.kochik && EVC.doc.kochik.entry_id === 't-o2' && !!rowOf('t-o2').querySelector('img'));
    ok('Kochik\'s screen has none of her pictures', !document.querySelector('#main [data-evdog=kishmish], #side [data-evdog=kishmish]'));
    // her document, her card only
    await push('ev_kishmish_latest', EV('kishmish', 't-kp', 'pee', { tier:'uncertain', provenance:'uncertain', capture_ts: A(30) }));
    await show('kishmish');
    const kp = rowOf('t-kp');
    ok('Kishmish\'s pee shows HER picture from ev_kishmish_latest, said as camera-only', !!kp && !!kp.querySelector('.evid[data-evdog=kishmish] img') && kp.querySelector('.evp').textContent.includes('זוהה במצלמה · לא אושר'));
    ok('her screen has none of his pictures', !document.querySelector('#main [data-evdog=kochik], #side [data-evdog=kochik]'));
    // LOGIC 35: an UNCONFIRMED picture stays on its row but is not her card's photo; one she confirmed on the footage is
    ok('Logic 35: an unconfirmed event picture is not her card photo', evidPic('kishmish') === null);
    await push('ev_kishmish_latest', EV('kishmish', 't-kp', 'pee', { tier:'verified', provenance:'owner_review', capture_ts: A(30), published_at: now + 1 }));
    const hc = evidPic('kishmish');
    ok('her card: t-kp with its own time, her newer t-kq (no picture) said', !!hc && hc.entry === 't-kp' && hc.newer === A(10) && camsSnapWhen(hc, Date.now()).includes(clock(A(10))));
    ok('cross-dog: his document never lands on her entries and hers never on his', evcOf(state.log.find(e => e.id === 't-o2')) && evcOf(state.log.find(e => e.id === 't-o2')).dog === 'kochik' && !state.log.filter(e => e.p === 'kishmish').some(e => evcOf(e) && evcOf(e).dog !== 'kishmish'));
    // the document deleted (nothing there): nothing shown
    await push('ev_kishmish_latest', null);
    ok('her document gone: no picture', !EVC.doc.kishmish && !rowOf('t-kp').querySelector('img'));
    // one listener per document: re-renders open nothing new
    const n0 = evOpened().length; for(let i = 0; i < 5; i++){ render(); await wait(2); }
    ok('re-renders open no second listener (' + n0 + ')', evOpened().length === n0);
    // a transient error: unknown for ~60 s, then asked again; a refusal: never again
    { const RN = Date.now, t0 = RN(); let shift = 0; Date.now = () => t0 + shift;
      try {
        errOf['ev_kishmish_latest']({ code: 'unavailable' }); await wait(2);
        ok('transient error: listeners closed, a retry is scheduled', !Object.keys(EVC.unsub).length && EVC.retryAt > t0);
        const n1 = evOpened().length; shift = 30000; render(); await wait(4);
        ok('30 s later: not re-opened', evOpened().length === n1);
        shift = 61000; render(); await wait(4);
        ok('61 s later: re-opened, both documents', evOpened().length === n1 + 2);
        errOf['ev_kochik_latest']({ code: 'permission-denied' }); await wait(2);
        const n2 = evOpened().length; shift = 2*3600000; render(); await wait(4); window.dispatchEvent(new Event('online')); await wait(4);
        ok('permission-denied: never asked again, not after 2 h and not on online', EVC.denied && evOpened().length === n2);
      } finally { Date.now = RN; }
    }
  } finally { camBase = rb; fb = null; clean(); }
  done();
} catch(e){ crashed(e); } })();
