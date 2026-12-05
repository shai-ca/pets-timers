// @window 390,844
// @phone true
// Owner 05.12 (morning decision 2): the slim night screen (23–06) never started the camera listeners (camera/events +
// camera/status) — every other screen's render does (camjSub) — so it waited for the one-minute tick and opened with
// "דלת: לא ידוע" and no camera crate reading. Now the slim branch starts them like the others; no picture is loaded there
// (camjSub reads events / status / feedback / suggestions only), and the door line follows the model as on the day screen.
(async function(){
  const real = camjSub; let n = 0;
  try {
    const p = 'kishmish', K0 = { p };
    reset('shai', p); FAKE_HOUR = 1; nightFull = false; seed([{ ...K0, k: 'crate', t: Date.now() - 90*MIN }]); pet = p; view = 'now';
    fb = { auth: { currentUser: { uid: 'U1' } }, camDoc: () => () => {}, camGet: async () => null };
    camjSub = () => { n++; };
    render(); await wait(1);
    ok('the slim night screen is shown', !!$q('.slim') && !$q('.h-now'));
    ok('…and it starts the camera listeners on its own render (' + n + ')', n > 0);
    CAMJ.ready = true; CAMJ.evAt = Date.now() - MIN;
    CAMS.status = { checked_at: Date.now() - 20000, crate_now: { status: 'uncertain', capture_ts: Date.now() - 30000 } };
    CAM_DOORNOW = { state: 'closed', t: Date.now() - MIN, conf: 0.95, ir: true, last: null };
    render(); const t = document.getElementById('main').innerText.replace(/\s+/g, ' ');
    ok('the door line on the slim screen follows the model: ' + ((t.match(/דלת[^·]{0,12}/) || [''])[0]), /דלת סגורה/.test(t) && !/דלת: לא ידוע/.test(t));
    CAM_DOORNOW = null; render(); const t2 = document.getElementById('main').innerText.replace(/\s+/g, ' ');
    ok('no model door: still "דלת: לא ידוע" (nothing invented)', /דלת: לא ידוע/.test(t2));
    FAKE_HOUR = 12; n = 0; render(); ok('day screen: unchanged, still starts them (' + n + ')', n > 0);
    done();
  } catch(e){ crashed(e); } finally { camjSub = real; CAMJ.ready = false; CAM_DOORNOW = null; fb = null; }
})();
