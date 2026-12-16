// @calm
// @window 390,844
// @phone true
// SLEEP's experimental CAM2 estimate (owner, in SLEEP 06.12): crate_now.sleep_cam2_experimental is ONE labelled line in "עכשיו",
// display only — never the journal, the derived sleep, the resolved state or anything else; stale / validated / absent → nothing.
(async function(){
  try {
    const now = Date.now(), M = 60000, p = 'kishmish';
    const cn = (x) => ({ checked_at: now - 20000, published_at: now - 20000, crate_now: { status: 'positive', occupancy: 'occupied', basis: 'cam2_any_dog', occupant: 'unassigned', identity_basis: 'none', capture_ts: now - 20000, confidence: 0.99, reason: null, ...(x ? { sleep_cam2_experimental: x } : {}) } });
    const SX = (o = {}) => ({ state: 'asleep', since: now - 25*M, confidence: 0.7, rule: 'e1-prov-4-night-exp', why: 'still', night: true, experimental: true, label: 'night_experimental_unvalidated', ir_thr: 0.1, night_continuity: false, validated: false, used_by_alarm: false, at: now - 30000, observed_at: now - 90000, ...o });
    const LOG = [{ p, k: 'water', t: now - 70*M, by: 'shai' }, { p, k: 'pee', t: now - 80*M, w: 'gravel', by: 'shai' }];
    for(const calm of [true, false]){
      const D = (calm ? 'calm' : 'full') + ': ';
      const show = async (x) => { reset('shai', p); CALM_DETAIL = !calm; seed(LOG); CAMS.status = cn(x); render(); await wait(3);
        return { line: document.querySelector('[data-sx]'), cs: JSON.stringify(currentState(p)), spans: JSON.stringify(V[p].spans), log: JSON.stringify(state.log) }; };
      const base = await show(null);
      const a = await show(SX());
      if(calm) ok(D + 'asleep: the sleep card carries it (headline, elapsed, today) [' + ((document.querySelector('.h-now') || {}).textContent || '').replace(/\s+/g, ' ').slice(0, 140) + ']', !!document.querySelector('.h-now .sc-dur') && /כנראה ישנה/.test(document.querySelector('.h-now').textContent) && /שינה היום/.test(document.querySelector('.h-now').textContent) && !a.line);
      else       ok(D + 'asleep: one concise line, approximate onset, no duration (owner 16.12) [' + (a.line ? a.line.textContent : '-') + ']', !!a.line && a.line.textContent.replace(/^שינה:\s*/, '') === 'ישנה בערך מ־' + clock(now - 25*60000) + ' (לילה, לא מאומת)' && !/דק/.test(a.line.textContent) && !/ניסיוני/.test(a.line.textContent) && a.line.getAttribute('data-sxsrc') === 'cam2-experimental-night' && document.querySelectorAll('[data-sx]').length === 1);
      ok(D + 'display only: state, derived sleep and the list unchanged', a.cs === base.cs && a.spans === base.spans && a.log === base.log);
      const u = await show(SX({ state: 'unknown', since: null }));
      ok(D + 'unknown is said as unknown', !!u.line && /לא ידוע/.test(u.line.textContent) && !/כנראה/.test(u.line.textContent));
      const d = await show(SX({ night: false, state: 'awake' }));
      const hs = () => ((document.querySelector('.h-now .h-state') || {}).textContent || '');
      // owner 15.12 evening: on the calm home an unknown headline says it ("ערה · כנראה בכלוב (הערכה, לא מאומת)"), the line steps aside
      if(calm) ok(D + 'daytime awake: in the headline as an estimate [' + hs() + ']', !d.line && /^ערה/.test(hs()) && /הערכה/.test(hs()));
      else ok(D + 'daytime awake: plain', !!d.line && /כנראה ערה/.test(d.line.textContent) && !/לילה|ניסיוני/.test(d.line.textContent) && d.line.getAttribute('data-sxsrc') === 'cam2-experimental');
      // owner 09.12 + SLEEP's rule: a block older than SX_FRESH, an observation > 180 s before its write, or one held by continuity
      // is NOT now — "לא ידוע עכשיו · ידוע לאחרונה: ישנה ב־HH:MM" (the last current reading on this page)
      await show(SX());   // a current reading first, so the page knows it
      for(const [nm, o] of [['old block', { at: now - SX_FRESH - 5000, observed_at: now - SX_FRESH - 65000 }], ['observation lags its write', { observed_at: now - 30000 - 181000 }], ['no observed_at', { observed_at: undefined }]]){
        await show(SX()); CAMS.status = cn(SX(o)); render(); await wait(3); const hl = document.querySelector('[data-sx]'), t = hl ? hl.textContent : '';
        ok(D + nm + ': not said as now [' + t + ']', !document.querySelector('.h-now .sc-dur') && /לא ידוע עכשיו/.test(t) && /ידוע לאחרונה: ישנה/.test(t) && !/כנראה ישנה/.test(t)); }
      { const st = await show(SX({ state: 'awake', why: 'in_crate_not_yet_asleep', since: null })); const tx = st.line ? st.line.textContent : calm ? hs() : '-'; ok(D + 'settling in the crate: a fact, not "probably awake" [' + tx + ']', /בכלוב, עוד לא נרדמה/.test(tx) && !/כנראה ערה/.test(tx)); }
      { const v = await show(SX({ validated: true })); ok(D + 'validated → not this reader (no line, no sleep card)', !v.line && !document.querySelector('.h-now .sc-dur')); }
      { const ua = await show(SX({ used_by_alarm: true })); ok(D + 'used by SLEEP\'s wake alarm (provenance only) → still shown', calm ? !!document.querySelector('.h-now .sc-dur') : !!ua.line); }
      await show(SX()); CAMS.status = cn(SX({ continuity: true, why: 'occluded_continuity', confidence: 0.4, blind_min: 2 })); render(); await wait(3); const cc = { line: document.querySelector('[data-sx]') };
      { const t = cc.line ? cc.line.textContent : ''; ok(D + 'held through a blocked view (continuity): last known, not now (owner 09.12) [' + t.replace(/\s+/g, ' ').slice(0, 140) + ']', /לא ידוע עכשיו/.test(t) && /ידוע לאחרונה: ישנה/.test(t) && !document.querySelector('.h-now .sc-dur')); }
      ok(D + 'bad state → nothing', !(await show(SX({ state: 'dozing' }))).line);
    }
    { reset('shai', p); seed(LOG); const st = cn(SX({ at: now - SX_FRESH - 5000, observed_at: now - SX_FRESH - 65000 })); st.checked_at = st.published_at = now - 200000; CAMS.status = st; render(); await wait(3);
      ok('a block older than SX_FRESH on a status write ≤ 6 min old: shown, as unknown now', !!document.querySelector('[data-sx]') && /לא ידוע/.test(document.querySelector('[data-sx]').textContent));
      st.checked_at = st.published_at = now - 400000; render(); await wait(3); ok('status write > 6 min old → nothing', !document.querySelector('[data-sx]')); }
    // updates without a refresh: a new status doc through the listener path's key re-derives
    reset('shai', p); seed(LOG); CAMS.status = cn(SX({ state: 'awake', since: null })); render(); await wait(3);
    ok('key: a change in the estimate changes camsStateKey', camsStateKey(cn(SX({ state: 'awake', since: null }))) !== camsStateKey(cn(SX())));
    // night screen
    reset('shai', p); seed(LOG); CAMS.status = cn(SX()); FAKE_HOUR = 2; render(); await wait(3);
    const ns = document.querySelector('.nightsx [data-sx]');
    ok('night screen: the line is there [' + (ns ? ns.textContent : '-') + ']', !!document.querySelector('.nightc') && !!ns && /ישנה בערך מ/.test(ns.textContent));
    FAKE_HOUR = 12;
    reset('shai', 'kochik'); CAMS.status = cn(SX()); pet = 'kochik'; render(); await wait(3);
    ok('Kochik: never shown', !document.querySelector('[data-sx]'));
    CAMS.status = null; done();
  } catch(e){ crashed(e); }
})();
