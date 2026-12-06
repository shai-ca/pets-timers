// @calm
// @window 390,844
// @phone true
// SLEEP's experimental CAM2 estimate (owner, in SLEEP 06.12): crate_now.sleep_cam2_experimental is ONE labelled line in "עכשיו",
// display only — never the journal, the derived sleep, the resolved state or anything else; stale / validated / absent → nothing.
(async function(){
  try {
    const now = Date.now(), M = 60000, p = 'kishmish';
    const cn = (x) => ({ checked_at: now - 20000, published_at: now - 20000, crate_now: { status: 'positive', occupancy: 'occupied', basis: 'cam2_any_dog', occupant: 'unassigned', identity_basis: 'none', capture_ts: now - 20000, confidence: 0.99, reason: null, ...(x ? { sleep_cam2_experimental: x } : {}) } });
    const SX = (o = {}) => ({ state: 'asleep', since: now - 25*M, confidence: 0.7, rule: 'e1-prov-4-night-exp', why: 'still', night: true, experimental: true, label: 'night_experimental_unvalidated', ir_thr: 0.1, night_continuity: false, validated: false, used_by_alarm: false, at: now - 30000, ...o });
    const LOG = [{ p, k: 'water', t: now - 70*M, by: 'shai' }, { p, k: 'pee', t: now - 80*M, w: 'gravel', by: 'shai' }];
    for(const calm of [true, false]){
      const D = (calm ? 'calm' : 'full') + ': ';
      const show = async (x) => { reset('shai', p); CALM_DETAIL = !calm; pet = p; view = 'now'; seed(LOG); CAMS.status = cn(x); render(); await wait(3);
        return { line: document.querySelector('[data-sx]'), cs: JSON.stringify(currentState(p)), spans: JSON.stringify(V[p].spans), log: JSON.stringify(state.log) }; };
      const base = await show(null);
      const a = await show(SX());
      ok(D + 'asleep: one labelled line [' + (a.line ? a.line.textContent : '-') + ']', !!a.line && /ישנה מ/.test(a.line.textContent) && /ניסיוני · לילה · לא מאומת/.test(a.line.textContent) && document.querySelectorAll('[data-sx]').length === 1);
      ok(D + 'display only: state, derived sleep and the list unchanged', a.cs === base.cs && a.spans === base.spans && a.log === base.log);
      const u = await show(SX({ state: 'unknown', since: null }));
      ok(D + 'unknown is said as unknown', !!u.line && /לא ידוע אם ישנה/.test(u.line.textContent));
      const d = await show(SX({ night: false, state: 'awake' }));
      ok(D + 'daytime: no night word', !!d.line && /ערה/.test(d.line.textContent) && !/לילה/.test(d.line.textContent) && /ניסיוני · לא מאומת/.test(d.line.textContent));
      ok(D + 'stale (> 180 s) → nothing', !(await show(SX({ at: now - 200000 }))).line);
      ok(D + 'validated / used by an alarm → not this reader', !(await show(SX({ validated: true }))).line && !(await show(SX({ used_by_alarm: true }))).line);
      ok(D + 'bad state → nothing', !(await show(SX({ state: 'dozing' }))).line);
    }
    reset('shai', 'kochik'); CAMS.status = cn(SX()); pet = 'kochik'; render(); await wait(3);
    ok('Kochik: never shown', !document.querySelector('[data-sx]'));
    CAMS.status = null; done();
  } catch(e){ crashed(e); }
})();
