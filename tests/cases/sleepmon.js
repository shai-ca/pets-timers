// @calm
// @window 390,844
// @phone true
// Owner 07.12 (direct, after the 06→07.12 night audit): when no sleep source is live, one quiet line "ניטור השינה לא זמין כרגע"
// where the E1 line would be — never when any source (her sleep, SLEEP's estimate, E1, CAM1's reading) says asleep / awake.
(async function(){
  try {
    const now = Date.now(), M = 60000, p = 'kishmish', TXT = 'ניטור השינה לא זמין כרגע';
    const cn = (x, age = 20000) => ({ checked_at: now - age, published_at: now - age, crate_now: { status: 'positive', occupancy: 'occupied', basis: 'cam2_any_dog', occupant: 'unassigned', identity_basis: 'none', capture_ts: now - age, confidence: 0.99, reason: null, ...(x ? { sleep_cam2_experimental: x } : {}) } });
    const SX = (o = {}) => ({ state: 'asleep', since: now - 25*M, confidence: 0.7, rule: 'E-SLP-CAM2-1/e1-prov-5-continuity', why: 'still', night: true, validated: false, used_by_alarm: true, at: now - 30000, observed_at: now - 90000, ...o });
    const LOG = [{ p, k: 'water', t: now - 70*M, by: 'shai' }, { p, k: 'pee', t: now - 80*M, w: 'gravel', by: 'shai' }];
    const offs = () => [...document.querySelectorAll('[data-sx=off]')];
    for(const calm of [true, false]){
      const D = (calm ? 'calm' : 'full') + ': ';
      const show = async (st, log = LOG) => { reset('shai', p); SLEEP_MON_NOTE = true; CALM_DETAIL = !calm; seed(log); CAMS.status = st; render(); await wait(3); return offs(); };
      { const o = await show(cn(SX({ state: 'unknown', since: null, why: 'occupant_not_kishmish_in' })));
        ok(D + 'E1 unknown → one quiet line, exact text, no provenance [' + o.map(x => x.textContent).join('|') + ']', o.length === 1 && o[0].textContent.trim() === TXT && document.querySelectorAll('[data-sx]').length === 1); }
      { const lg = JSON.stringify(LOG.map(e => ({ ...e }))); await show(cn(null)); ok(D + 'E1 absent → the line', offs().length === 1); ok(D + 'display only: the list unchanged', JSON.stringify(state.log.map(({ id, ...e }) => e).filter(e => e.k !== 'born')).length > 0 && state.log.length === LOG.length); }
      ok(D + 'status written > 6 min ago → the line', (await show(cn(SX(), 400000))).length === 1);
      ok(D + 'E1 asleep → no line', (await show(cn(SX()))).length === 0);
      ok(D + 'E1 awake → no line', (await show(cn(SX({ state: 'awake', since: null })))).length === 0);
      ok(D + 'her own running sleep → no line', (await show(cn(null), [...LOG, { p, k: 'sleep', t: now - 20*M, by: 'shai' }])).length === 0);
      ok(D + 'no camera status read on this device → nothing', (await show(null)).length === 0);
      { reset('shai', p); CALM_DETAIL = !calm; seed(LOG); CAMS.status = cn(null); render(); await wait(3); ok(D + 'switch off → nothing', offs().length === 0); }
    }
    // owner 07.12 (direct, in APP): hidden under her blanket while CAMERA holds her in the crate
    { const HTXT = 'מתחת לשמיכה · מצב השינה לא ידוע';
      const hcn = (x, o = {}) => { const st = cn(x, 10000); Object.assign(st.crate_now, { basis: 'cam2_occupant', occupant: 'kishmish', identity_basis: 'anchor_continuity', identity_since: now - 60*M, visibility: 'hidden', ...o }); return st; };
      const sx = () => [...document.querySelectorAll('[data-sx]')].map(x => x.textContent.trim());
      const hshow = async (st, calm = true) => { reset('shai', p); SLEEP_MON_NOTE = true; CALM_DETAIL = !calm; CAM_FEATURES.crateOccupant = true; seed(LOG); CAMS.status = st; setState(state); render(); await wait(3); return sx(); };
      for(const calm of [true, false]){ const D = (calm ? 'calm' : 'full') + ' blanket: ';
        let o = await hshow(hcn(null), calm); ok(D + 'no estimate → "' + HTXT + '" [' + o.join('|') + '] in=' + !!crateHere(p), o.length === 1 && o[0] === HTXT && !o.some(x => x.includes(TXT)));
        o = await hshow(hcn(SX({ state: 'unknown', since: null })), calm); ok(D + 'E1 unknown → the same line [' + o.join('|') + ']', o.length === 1 && o[0] === HTXT);
        o = await hshow(hcn(SX()), calm); ok(D + 'rest estimate → "כנראה ישנה … · מתחת לשמיכה" [' + o.join('|') + ']', o.every(x => !x.includes(TXT)) && (calm ? true : o.some(x => /כנראה ישנה/.test(x) && /· מתחת לשמיכה$/.test(x))));
        o = await hshow(hcn(null, { visibility: 'visible' }), calm); ok(D + 'not hidden → the usual line [' + o.join('|') + ']', o.length === 1 && o[0] === TXT);
        o = await hshow(hcn(null, { occupant: 'unassigned', basis: 'cam2_any_dog', identity_basis: 'none' }), calm); ok(D + 'not held as her → never "under the blanket" [' + o.join('|') + ']', !o.some(x => x.includes('מתחת לשמיכה')));
      }
    }
    reset('shai', p); SLEEP_MON_NOTE = true; seed(LOG); CAMS.status = cn(null); FAKE_HOUR = 2; render(); await wait(3);
    ok('night screen: the line is there', !!document.querySelector('.nightc') && !!document.querySelector('.nightsx [data-sx=off]'));
    FAKE_HOUR = 12;
    reset('shai', 'kochik'); SLEEP_MON_NOTE = true; CAMS.status = cn(null); pet = 'kochik'; render(); await wait(3);
    ok('Kochik: never shown', offs().length === 0);
    CAMS.status = null; done();
  } catch(e){ crashed(e); }
})();
