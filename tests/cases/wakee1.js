// @calm
// @window 390,844
// @phone true
// The CAM2 (E1) wake alarm's readiness (owner 07.12, direct in APP): crate_now.wake_e1, display only — one line; unknown when stale.
(async function(){
  try {
    const now = Date.now(), p = 'kishmish';
    const st = (x, age = 20000) => ({ checked_at: now - age, published_at: now - age, crate_now: { status: 'negative', occupancy: 'empty', basis: 'cam2_any_dog', occupant: 'unassigned', identity_basis: 'none', capture_ts: now - age, confidence: 0.9, ...(x ? { wake_e1: x } : {}) } });
    const E = (o = {}) => ({ switch_on: true, ready: true, operational: true, reason: 'ok_continuity', at: now - 30000, ...o });
    const lines = () => [...document.querySelectorAll('[data-we1]')].map(x => x.textContent.trim());
    for(const calm of [true, false]){ const D = (calm ? 'calm' : 'full') + ': ';
      const show = async (s, hour = 12) => { reset('shai', p); CALM_DETAIL = !calm; seed([{ p, k: 'pee', t: now - 60*MIN, w: 'gravel', by: 'shai' }]); CAMS.status = s; FAKE_HOUR = hour; render(); await wait(3); return lines(); };
      const LG = () => JSON.stringify(state.log.map(({ id, ...e }) => e));
      let l = await show(st(E())); const L0 = LG(); ok(D + 'ready [' + l.join('|') + ']', l.length === 1 && l[0] === 'השעון המעורר מוכן');
      l = await show(st(E({ ready: false }))); ok(D + 'waiting for rest', l.length === 1 && l[0] === 'השעון המעורר פועל, מחכה למנוחה');
      l = await show(st(E({ ready: false, operational: false, reason: 'view_invalid' }))); ok(D + 'not working, reason in words [' + l.join('|') + ']', l[0] === 'השעון המעורר לא פועל: המצלמה לא רואה את הכלוב');
      l = await show(st(E({ ready: false, operational: false, reason: 'identity_unassigned' }))); ok(D + 'identity reason', l[0] === 'השעון המעורר לא פועל: לא מזוהה שקישמיש בכלוב');
      l = await show(st(E({ ready: false, operational: false, reason: 'weird_code' }))); ok(D + 'unknown code → generic, never raw [' + l.join('|') + ']', l[0] === 'השעון המעורר לא פועל: תקלה' && !l[0].includes('weird'));
      // SLEEP b5e2316 (08.12): lift-out reasons in words, standby or not operational, never the raw code
      l = await show(st(E({ ready: false, operational: false, reason: 'probable_lift_out' }))); ok(D + 'probable_lift_out (standby) [' + l.join('|') + ']', l[0] === 'השעון המעורר בהמתנה: ייתכן שהוציאו אותה מהכלוב');
      l = await show(st(E({ ready: false, operational: false, reason: 'lift_out_unconfirmed' }))); ok(D + 'lift_out_unconfirmed (not operational) [' + l.join('|') + ']', l[0] === 'השעון המעורר לא פועל: לא ברור איפה קישמיש' && !l[0].includes('lift'));
      l = await show(st(E({ ready: null, operational: null, reason: 'status stale' }))); ok(D + 'null → unknown, never ready', l[0] === 'מצב השעון המעורר לא ידוע');
      l = await show(st(E({ at: now - 20000 - 200000 }))); ok(D + 'tick > 180 s before the write → unknown now, last known kept apart (owner 09.12) [' + l[0] + ']', /^מצב השעון המעורר לא ידוע עכשיו · ידוע לאחרונה: מוכן ב־/.test(l[0]));
      l = await show(st(E(), 400000)); ok(D + 'status write > 6 min old → unknown now, last known kept apart [' + l[0] + ']', /^מצב השעון המעורר לא ידוע עכשיו · ידוע לאחרונה: מוכן ב־/.test(l[0]));
      l = await show(st(E({ ready: null, operational: null, reason: 'e1_not_synced' }))); ok(D + 'e1_not_synced (CAMERA publisher hold timed out) → unknown', l[0] === 'מצב השעון המעורר לא ידוע');
      for(const r of ['stale', 'no_status']){ l = await show(st(E({ ready: false, operational: false, reason: r }))); ok(D + r + ' → unknown, never "not working" [' + l.join('|') + ']', l[0] === 'מצב השעון המעורר לא ידוע'); }
      l = await show(st(null)); ok(D + 'no field → no line', l.length === 0);
      l = await show(st(E()), 2); ok(D + 'night screen too [' + l.join('|') + ']', l.length >= 1 && l[0] === 'השעון המעורר מוכן');
      ok(D + 'display only', LG() === L0);
    }
    reset('shai', 'kochik'); CAMS.status = st(E()); pet = 'kochik'; render(); await wait(3); ok('Kochik: never', lines().length === 0);
    FAKE_HOUR = 12; CAMS.status = null; done();
  } catch(e){ crashed(e); }
})();
