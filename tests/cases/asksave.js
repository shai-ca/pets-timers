// @window 520,900
// @phone true
// Logic 35 (owner 02.12, SLEEP's contract): "עדיין ערה" and "עדיין ישנה" are also written to camera/feedback as
// decisions["ask:kishmish:<at ms>"] = {d:'still_awake'|'still_asleep', at, by, dog, ev_ts, src, basis, since}; live only.
// The journal's sobs entry for "עדיין ישנה" stays. Synthetic only.
(async function(){ try {
  const T = Date.now(), sent = [], MODE0 = MODE;
  const scene = mode => { reset('shai', 'kishmish'); sent.length = 0; MODE = mode; CAMJ.fbLocal = {};
    fb = { auth: { currentUser: { uid: 'U1' } }, camDoc: () => () => {}, camGet: async () => null, camMerge: async (n, d) => { sent.push([n, d]); } }; };
  // 1. quiet in the crate 12 min: "נרדמה?" card → "עדיין ערה"
  scene('live'); SLEEP2_FROM = T - 5*24*HOUR; seed([{ p: 'kishmish', k: 'crate', t: T - 12*MIN }]);
  try { localStorage.removeItem(AWAKE_KEY); } catch(e){} loadAwake(); pet = 'kishmish'; view = 'now'; render(); await wait(2);
  const b = document.querySelector('[data-act=stillawake]');
  ok('the "נרדמה?" card is up', !!b);
  if(b){ const n0 = state.log.length; b.click(); await wait(2);
    const m = sent.find(x => x[0] === 'feedback'), k = m && Object.keys(m[1].decisions)[0], d = m && m[1].decisions[k];
    ok('"עדיין ערה" writes camera/feedback ask:kishmish:<ms> ' + JSON.stringify(d), !!d && /^ask:kishmish:\d{13}$/.test(k) && d.d === 'still_awake' && d.dog === 'kishmish' && d.ev_ts === d.at && Math.abs(d.at - Date.now()) < 60000 && d.src === 'sleep_ask_card' && d.by === 'shai' && d.basis === 'none' && d.since === T - 12*MIN);
    ok('…the journal is unchanged', state.log.length === n0); }
  // 2. a marked sleep running: "עדיין ישנה"
  scene('live'); seed([{ p: 'kishmish', k: 'pee', t: T - 90*MIN, w: 'gravel' }, { p: 'kishmish', k: 'sleep', t: T - 70*MIN }]); render();
  stillAnswer('kishmish'); await wait(2);
  { const m = sent.find(x => x[0] === 'feedback'), k = m && Object.keys(m[1].decisions)[0], d = m && m[1].decisions[k];
    ok('"עדיין ישנה" writes still_asleep with the marked sleep as basis ' + JSON.stringify(d), !!d && /^ask:kishmish:\d{13}$/.test(k) && d.d === 'still_asleep' && d.basis === 'marked' && d.since === T - 70*MIN && d.src === 'still_asleep_card');
    ok('…and the journal still gets its sobs entry', state.log.some(e => e.k === 'sobs' && e.q === 'still')); }
  // 3. preview: nothing sent
  scene('preview'); seed([{ p: 'kishmish', k: 'sleep', t: T - 70*MIN }]); render(); stillAnswer('kishmish'); await wait(2);
  ok('preview mode: no feedback write', !sent.some(x => x[0] === 'feedback'));
  MODE = MODE0; fb = null; done();
} catch(e){ crashed(e); } })();
