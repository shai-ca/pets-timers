// @clock 02:20
// Event pictures (owner, 01.12): a preserved CAM 3 event picture is shown ONLY on the entry whose id AND dog it was saved
// with — Kochik's 02:10 poop on Kochik's screen and in the entry's sheet, never on Kishmish's; a mismatched or time-only
// item is never shown; provenance is always said. The private service is faked here (invented ids, a 1-pixel image).
(async function(){ try {
  const at = (h, m, s) => { const d = new Date(); d.setHours(h, m, s || 0, 0); return d.getTime(); };
  if(Date.now() < at(2,12)) { ok('skipped (the clock is before the scenario)', true); done(); return; }
  const L = [{ id:'t-kg', p:'kishmish', k:'gravel', t: at(2,5,15), end: at(2,9,26) }, { id:'t-kp', p:'kishmish', k:'pee', t: at(2,6,4), w:'gravel' },
    { id:'t-op', p:'kochik', k:'poop', t: at(2,10,35), w:'gravel' }, { id:'t-oe', p:'kochik', k:'pee', t: at(2,11,23), w:'gravel' }];
  const IT = (o) => ({ evidence_id: 'ev:kochik/verified/v3_t_085_kochik_poop', entry_id: 't-op', dog: 'kochik', kind: 'poop', t: at(2,10,35), tier: 'verified',
    provenance: 'owner_observed', ai_review: true, camera: 'cam3', visit_id: 'v3_t_085', lo: at(2,10,25), hi: at(2,11,42), primary: true, ...o });
  const ITEMS_ = [IT(), IT({ entry_id: 't-oe', kind: 'pee', primary: false }),
    IT({ evidence_id: 'ev:kishmish/verified/v3_t_x_kishmish_poop', entry_id: 't-op', dog: 'kishmish' }),          // claims HIS entry for her: refused
    IT({ evidence_id: 'ev:kishmish/uncertain/v3_t_y_kishmish_pee', entry_id: 't-kp', dog: 'kishmish', kind: 'pee', tier: 'uncertain', provenance: 'uncertain', ai_review: false, lo: at(2,5,30), hi: at(2,9,0) }),
    IT({ evidence_id: 'ev:kochik/uncertain/v3_t_z', entry_id: 't-none', kind: 'poop' })];                        // no such entry
  const PIX = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';
  const calls = []; const rq = camReq, ri = camImage, rb = camBase;
  camReq = async path => { calls.push(path); return path === '/api/evidence' ? { ok: true, json: { schema: 'evidence-index/1', items: ITEMS_ } } : { ok: false, status: 404 }; };
  camImage = async path => { calls.push(path); return { ok: true, url: PIX }; };
  camBase = () => 'http://127.0.0.1:8787';
  const show = async p => { reset('shai', p); CAM.st = 'ok'; seed(L.map(e => ({ ...e }))); EVID.at = 0; render(); await wait(4); render(); await wait(4); };
  const rowOf = id => document.querySelector(`#main [data-e="${state.log.findIndex(e => e.id === id)}"]`);
  try {
    await show('kochik');
    ok('the index is read from the private service once', calls.filter(c => c === '/api/evidence').length >= 1);
    ok('the index is kept per (dog, entry): ' + [...EVID.by.keys()].sort(), [...EVID.by.keys()].sort().join() === 'kishmish|t-kp,kishmish|t-op,kochik|t-none,kochik|t-oe,kochik|t-op');
    const r = rowOf('t-op');
    ok('Kochik\'s 02:10 poop row on HIS screen carries his picture', !!r && !!r.querySelector('.evid[data-evdog=kochik] img.camj-img'));
    ok('…with its provenance: seen and logged by her (owner-confirmed)', !!r && r.querySelector('.evp').textContent.includes('ראית ורשמת'));
    ok('the picture is fetched by its evidence id through the existing /img route', calls.includes('/img?id=' + encodeURIComponent('ev:kochik/verified/v3_t_085_kochik_poop')));
    ok('no picture on the Kishmish entries (not on his screen anyway)', !document.querySelector('#main .evid[data-evdog=kishmish]'));
    openEntrySheet(state.log.findIndex(e => e.id === 't-op')); await wait(2);
    ok('the entry\'s own sheet shows the picture large', !!document.querySelector('.sheet .evid.big[data-evdog=kochik], #sh .evid.big[data-evdog=kochik]') || !!sh.querySelector('.evid.big[data-evdog=kochik]'));
    close();
    await show('kishmish');
    ok('Kishmish\'s screen: Kochik\'s picture nowhere', !document.querySelector('#main [data-evdog=kochik]') && !document.querySelector('#main [data-evid*="kochik"]'));
    const k = rowOf('t-kp');
    ok('her own 02:06 pee shows its picture, said as camera only (not confirmed)', !!k && !!k.querySelector('.evid[data-evdog=kishmish]') && k.querySelector('.evp').textContent.includes('זוהה במצלמה · לא אושר'));
    ok('the real 02:10 entry gets HIS item, never the other dog\'s claim; a kind mismatch gets nothing', evidOf(state.log.find(e => e.id === 't-op')).dog === 'kochik' && evidOf({ id: 't-op', p: 'kochik', k: 'pee' }) === null && evidOf({ id: 't-kp', p: 'kochik', k: 'pee' }) === null);
    CAM.st = 'off'; EVID.by = new Map(); EVID.at = 0; calls.length = 0; render(); await wait(3);
    ok('without camera access nothing is requested and nothing shown', !calls.length && !document.querySelector('#main .evid'));
    ok('nothing written to the journal', state.log.length === L.length);
  } finally { camReq = rq; camImage = ri; camBase = rb; EVID.by = new Map(); }
  done();
} catch(e){ crashed(e); } })();
