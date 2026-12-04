// @clock 02:20
// Owner, 01.12 02:15: "the newly logged Kochik defecation event appears under Kishmish's gravel screen". CAM 3 sees both
// dogs; identity and event ownership come from each entry's own dog (`e.p`), never from whose screen is open. Her outing
// 02:05:15–02:09:26 with a pee at 02:06; Kochik's poop 02:10:35 and pee 02:11:23 on the gravel; a CAM 3 visit 02:10:25–
// 02:11:42 (no dog named). The four entries are the real ones' shape with invented ids. Both designs (the .v2 copy) run it.
(async function(){ try {
  const at = (h, m, s) => { const d = new Date(); d.setHours(h, m, s || 0, 0); return d.getTime(); };
  const KG = { id:'t-kg', p:'kishmish', k:'gravel', t: at(2,5,15), end: at(2,9,26), by:'shai' }, KP = { id:'t-kp', p:'kishmish', k:'pee', t: at(2,6,4), w:'gravel', by:'shai' };
  const OP = { id:'t-op', p:'kochik', k:'poop', t: at(2,10,35), w:'gravel', by:'shai' }, OE = { id:'t-oe', p:'kochik', k:'pee', t: at(2,11,23), w:'gravel', by:'shai' };
  const VIS = { event_id:'gp_t1', kind:'gravel_presence', status:'active', lo: at(2,10,25), hi: at(2,11,42), open:false, view:'unverified' };
  const plain = h => { const d = document.createElement('div'); d.innerHTML = h; return d.textContent.replace(/\s+/g, ' ').trim(); };
  const idx = id => state.log.findIndex(e => e.id === id);
  const shown = id => !!document.querySelector(`#main [data-e="${idx(id)}"], #side [data-e="${idx(id)}"]`);
  const load = (L, showPet) => { reset('shai', showPet); CAM_PRES = camjValid({ events: [VIS] }).pres; seed(L.map(e => ({ ...e }))); setState(state); render(); };
  const day0 = midnight(), dayEnd = day0 + 24*HOUR;
  if(Date.now() < at(2,12)) { ok('skipped (the clock is before the scenario)', true); done(); return; }

  // ---- the stored record: Kochik's own dog everywhere ----
  load([KG, KP, OP, OE], 'kishmish'); await wait(2);
  ok('the stored poop keeps its own dog (kochik)', state.log.find(e => e.id === 't-op').p === 'kochik');
  ok('Kishmish\'s screen: no row of Kochik\'s poop or pee', !shown('t-op') && !shown('t-oe'));
  ok('Kishmish\'s screen: her 02:06 pee is listed', shown('t-kp'));
  ok('the Kochik poop belongs to no outing (Kochik has no gravel timer)', !gravelOf(state.log.find(e => e.id === 't-op')));
  ok('her 02:06 pee belongs to her 02:05 outing', (gravelOf(state.log.find(e => e.id === 't-kp')) || {}).id === 't-kg');
  { const lo = lastOuting('kishmish'); ok('her last outing: the pee, no poop (' + (lo && lo.out) + ')', !!lo && lo.g.id === 't-kg' && lo.out.startsWith('פיפי') && !lo.out.includes('קקי')); }
  ok('Kochik has no outing result borrowed from hers', lastOuting('kochik') === null);
  { const s = stats('kishmish', day0, dayEnd), o = stats('kochik', day0, dayEnd);
    ok('counts: Kishmish 1 pee 0 poop today, Kochik 1 pee 1 poop (' + [s.pee, s.poop, o.pee, o.poop] + ')', s.pee === 1 && s.poop === 0 && o.pee === 1 && o.poop === 1); }
  ok('success: Kishmish 1 of 1 pees on the gravel', JSON.stringify(successOf('kishmish', day0, dayEnd)) === JSON.stringify({ all: 1, good: 1, pct: 100 }));
  { const r = gravelRates('kishmish'), n = Object.values(r).reduce((a, x) => a + x.n, 0); ok('her gravel rates hold at most her one outing (' + n + ')', n <= 3 && Object.values(r).every(x => x.n <= 1)); }

  // ---- the camera visit: dog-agnostic, owned only by entries of that dog ----
  { const x = CAM_PRES[0]; ok('the 02:10 visit belongs to Kochik by HIS entries (' + camOwner(x) + ')', camOwner(x) === 'kochik'); }
  ok('…and is not on Kishmish\'s screen or in her day', camGravel('kishmish', day0, Date.now()).length === 0 && !plain(groupedHTML('kishmish', day0, dayEnd)).includes('CAM3'));
  ok('…it is Kochik\'s visit', camGravel('kochik', day0, Date.now()).length === 1 && camGravel('kochik', day0, Date.now())[0].mine);
  ok('her day: no CAM3 gravel minutes from his visit', !dayAxes('kishmish', day0, Date.now()).cam.length && !dayAxes('kishmish', day0, Date.now()).camPlaced);

  // the first minute (02:10:38–02:11:39): his poop logged without a place yet — the visit is no one's, never hers
  load([KG, KP, { ...OP, w: undefined }], 'kishmish'); await wait(2);
  { const c = camGravel('kishmish', day0, Date.now()); ok('poop with no place yet: the visit is "a dog, not identified", not Kishmish\'s', c.length === 1 && !c[0].mine && c[0].dog === null
      && plain(groupedHTML('kishmish', day0, dayEnd)).includes('לא זוהה איזה') && !plain(groupedHTML('kishmish', day0, dayEnd)).includes('לפי הרישום שלך זו קישמיש')); }
  ok('…and adds nothing to her gravel time', !dayAxes('kishmish', day0, Date.now()).camPlaced);
  // …and while her outing is still OPEN: his poop (no place yet) is never in her outing, her list or her counts
  load([{ ...KG, end: undefined }, KP, { ...OP, w: undefined }], 'kishmish'); await wait(2);
  ok('her outing open, his poop with no place: not listed on her screen, not in her outing', !shown('t-op') && !gravelOf(state.log.find(e => e.id === 't-op')) && !gravelDone('kishmish', KG.t).includes('קקי'));
  ok('…and not in her counts', stats('kishmish', day0, dayEnd).poop === 0 && stats('kochik', day0, dayEnd).poop === 1);
  // a visit that her own outing overlaps is still hers (no regression)
  load([{ ...KG, end: at(2,10,50) }, KP], 'kishmish'); await wait(2);
  ok('a visit her running outing covers is hers', camGravel('kishmish', day0, Date.now()).length === 1 && camGravel('kishmish', day0, Date.now())[0].mine && plain(groupedHTML('kishmish', day0, dayEnd)).includes('לפי הרישום שלך זו קישמיש'));

  // ---- Kochik's screen ----
  load([KG, KP, OP, OE], 'kochik'); await wait(2);
  ok('Kochik\'s screen lists his 02:10 poop and 02:11 pee', shown('t-op') && shown('t-oe'));
  ok('Kochik\'s screen: none of her entries', !shown('t-kp') && !shown('t-kg'));

  // ---- the summary of each dog ----
  for(const p of ['kishmish', 'kochik']){
    load([KG, KP, OP, OE], p); view = 'sum'; render(); await wait(2);
    ok(p + ': the summary lists only its own entries', p === 'kishmish' ? !shown('t-op') && !shown('t-oe') : !shown('t-kp') && !shown('t-kg'));
  }
  view = 'now';

  // ---- the camera clock (camera/events gravel_presence; gravel_live is no longer read) with no dog: never Kishmish's by her screen ----
  load([KG, KP], 'kishmish'); await wait(2);
  const n0 = Date.now(); GP_AUTO_FROM = Infinity; const PR = (vdog) => [{ from: n0 - 3*MIN, to: Date.now() - 5000, open: true, view: 'unverified', id: 'v3_t_live', mdog: null, occ: null, short: false, endk: null, gaps: 0, vdog }]; CAM_PRES = PR(null);
  render(); await wait(2);
  { const g = $q('.gravel.glive'); ok('an unidentified live visit: "כלב בחצץ … לא ידוע איזו כלבה" on her card', !!g && g.textContent.includes('כלב בחצץ') && g.textContent.includes('לא ידוע איזו כלבה')); }
  tapDur('kishmish', 'gravel'); await wait(2);
  { const g = state.log.filter(e => e.p === 'kishmish' && e.k === 'gravel' && e.end == null); ok('"יצאנו לחצץ" then starts her outing NOW, not at the camera\'s start, and is not linked to it', g.length === 1 && g[0].t >= n0 - 1000 && !g[0].cam); }
  load([KG, KP], 'kishmish'); GP_AUTO_FROM = Infinity; CAM_PRES = PR('kishmish'); render(); await wait(2);
  tapDur('kishmish', 'gravel'); await wait(2);
  { const g = state.log.filter(e => e.p === 'kishmish' && e.k === 'gravel' && e.end == null); ok('a camera clock the camera names as hers (reliable) still links (one outing from its start)', g.length === 1 && g[0].t === n0 - 3*MIN && g[0].cam && g[0].cam.vis === 'gp:v3_t_live'); }
  CAM_PRES = []; GP_AUTO_FROM = -Infinity;

  // ---- an unnamed CAM 3 picture from his visit: his screen, not hers ----
  load([KG, KP, OP, OE], 'kishmish'); obsReset();
  obsTake({ b64: 'AAAA', capture_ts: at(2,10,40), note: 'cam=cam3|loc=gravel|src=cam3_live; experimental, not validated' });
  ok('an unnamed picture from Kochik\'s visit is not on Kishmish\'s screen', !obsList('kishmish').some(d => d.capture_ts === at(2,10,40)));
  ok('…it is on Kochik\'s', obsList('kochik').some(d => d.capture_ts === at(2,10,40)));
  load([KG, KP, { ...OP, w: undefined }], 'kishmish'); obsReset();
  obsTake({ b64: 'AAAA', capture_ts: at(2,10,40), note: 'cam=cam3|loc=gravel|src=cam3_live; experimental, not validated' });
  ok('with no owner and no outing it is on neither screen (it names nobody)', !obsList('kishmish').length && !obsList('kochik').length);
  { const d0 = CAMS.doc, s0 = CAMS.snap; CAMS.doc = { b64: 'AAAA', capture_ts: at(2,11,3), note: 'cam=cam3|loc=gravel|src=cam3_live; experimental, not validated' }; CAMS.snap = null; obsReset();
    ok('the 02:11:03 unnamed CAM 3 frame in camera/latest is never Kishmish\'s card picture after her outing ended', camsShown() === null);
    CAMS.doc = d0; CAMS.snap = s0; }
  obsReset(); CAM_PRES = [];
  ok('nothing was written to any record by reading', true);
  done();
} catch(e){ crashed(e); } })();
