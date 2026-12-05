// @dayonly
// Logic 35 (owner 02.12, her 18:55 screen; times-only replica): the camera saw her go into the crate 30 s ago and the
// status had not caught up. "עכשיו" said in the crate (the one resolver, `currentState`) while the crate row said "exited
// 6 h ago", the sleep card "awake 56 min", the routine pushed a potty outing, the setup label said "door open" and the
// food row read "אוכל · [לא אכלה]". Every surface now follows the resolver (`crateHere`). Both designs, phone and desktop.
(async function(){
  try {
    const p = 'kishmish', K0 = { p };
    const E = (id, kind, ts, o = {}) => ({ event_id: id, kind, ts, lo: ts - 30000, hi: ts, source: 'live_model', confidence: 0.95, status: 'active', model_version: 't', ...o });
    const camSet = (events, cn, cnAgo = 20000) => {
      const v = camjValid(events ? { schema: 'cam-events/1', events, coverage: [{ from: Date.now() - 30*HOUR, to: Date.now() }], door_spans: [] } : null);
      CAMJ.ev0 = v.ev; CAMJ.cov = v.cov; CAMJ.doors = v.doors; CAMJ.ready = !!events; CAMJ.fb = {}; CAMJ.fbLocal = {}; CAMJ.sev = []; CAMJ.sready = false; camjMerge();
      CAMS.status = cn ? { checked_at: Date.now() - 10000, crate_now: { status: cn, capture_ts: Date.now() - cnAgo } } : null; setState(state); render(); };
    const T = s => (s || '').replace(/\s+/g, ' ');
    const crateTxt = () => T([...document.querySelectorAll('[data-row=crate], #sec-crate .card')].map(e => e.textContent).join(' | '));
    const sleepTxt = () => T([...document.querySelectorAll('[data-row=sleep], #sec-rest .card')].map(e => e.textContent).join(' | '));
    for(const phone of [true, false]) for(const fresh of [false, true]){
      reset(); FAKE_PHONE = phone; FOLD.clear(); CALM_DETAIL = false; const now = Date.now(), tag = (phone ? 'phone' : 'desktop') + (V2 ? ' v2' : ' v1') + (fresh ? ' fresh status' : ' status not yet fresh') + ': ';
      seed([{ ...K0, k:'crate', t: now - 9*HOUR, end: now - 6.4*HOUR }, { ...K0, k:'cset', t: now - 30*HOUR, door:'open', cover:'covered' },
        { ...K0, k:'water', t: now - 15*MIN }, { ...K0, k:'pee', t: now - 14*MIN, w:'gravel' }, { ...K0, k:'poop', t: now - 12*MIN, w:'gravel', q:'ok' },
        { ...K0, k:'water', t: now - 6*MIN }, { ...K0, k:'food', t: now - 4*MIN }]);
      camSet([E('x1', 'crate_exit', now - 4*MIN), E('e1', 'crate_entry', now - 30000)], fresh ? 'positive' : 'uncertain', 30000);   // not fresh = only an uncertain (IR) reading: no evidence either way
      const cs = currentState(p);
      ok(tag + 'the resolver: in the crate by the camera, awake unknown', cs.state === 'in_crate' && cs.occ === 'in' && cs.awake == null);
      ok(tag + '(a) the crate row / card says the camera has her in the crate (' + crateTxt().slice(0, 90) + ')', (fresh ? /בכלוב/.test(crateTxt()) && !/כנראה בכלוב|אולי בכלוב/.test(crateTxt()) : crateTxt().includes('כנראה בכלוב')) && !/יצאה לפני 6/.test(crateTxt()));
      { const nowEl = document.querySelector('.grp.now, .h-row.now'), hint = !!document.querySelector('.mealcrate');
        ok(tag + '(b) no potty push: no "עכשיו בשגרה" tag, no "try the gravel before the crate" (' + routineTap(p).join() + '|' + (nowEl ? nowEl.id || nowEl.className : '') + '|' + hint + ')', routineTap(p).length === 0 && !nowEl && !hint); }
      ok(tag + '(c) the sleep card has no awake timer (' + sleepTxt().slice(0, 90) + ')', !/ערה כבר/.test(sleepTxt()) && sleepTxt().includes('לא ידוע אם ערה או ישנה'));
      { const dt = [...document.querySelectorAll('body *:not(script)')].filter(e => !e.children.length && !e.closest('button') && /דלת/.test(e.textContent)).map(e => T(e.textContent));
        ok(tag + '(d) the door is said once, by the camera\'s line (' + dt.join(' / ') + ')', !csetText(p).includes('דלת') && dt.length === 1 && dt[0] === 'דלת: לא ידוע'); }
      const food = $q('[data-row=food]');
      ok(tag + '(e) the calm food row names the outcome beside "לא אכלה"', !food || T(food.querySelector('.h-l').textContent).startsWith('אכלה'));
      ok(tag + 'nothing written', state.log.length === 7);
    }
    // 19:05 (her next screen): she slept in the camera-seen stay and was marked awake 30 s ago. The resolver says awake in the
    // crate; ONE recommendation (the take-out reminder's own reason), no free-time / take-out side lines; her "התעוררה" was
    // visible while she slept; the gravel row's last activity is the gravel poop, not the older outing.
    for(const phone of [true, false]){
      reset(); FAKE_PHONE = phone; FOLD.clear(); CALM_DETAIL = false; const now = Date.now(), tag = (phone ? 'phone' : 'desktop') + (V2 ? ' v2' : ' v1') + ' 19:05: ';
      const L = [{ ...K0, k:'crate', t: now - 9*HOUR, end: now - 6.4*HOUR }, { ...K0, k:'gravel', t: now - 60*MIN, end: now - 58*MIN }, { ...K0, k:'pee', t: now - 59*MIN, w:'gravel' },
        { ...K0, k:'pee', t: now - 22*MIN, w:'gravel' }, { ...K0, k:'poop', t: now - 20*MIN, w:'gravel', q:'ok' }, { ...K0, k:'food', t: now - 13*MIN }];
      seed([...L, { ...K0, k:'sleep', t: now - 2.5*MIN }]); camSet([E('e1', 'crate_entry', now - 10*MIN)], 'positive');
      ok(tag + 'asleep in the camera-seen stay: "התעוררה" is a visible button', [...document.querySelectorAll('button')].some(b => b.textContent.trim() === 'התעוררה' && b.offsetParent));
      seed([...L, { ...K0, k:'sleep', t: now - 2.5*MIN, end: now - 30000 }]); camSet([E('e1', 'crate_entry', now - 10*MIN)], 'positive');
      const cs = currentState(p), g = guidance(p);
      ok(tag + 'the resolver: in the crate (camera) and awake by her own waking mark ' + JSON.stringify(cs).slice(0, 200) + ' ivs=' + JSON.stringify(awakeIvs(p, now - 15*MIN, Date.now()).map(x => [x.k, Math.round((x.a - now) / 1000), Math.round((x.b - now) / 1000)])) + ' spans=' + JSON.stringify((V[p].spans || []).slice(-2).map(x => [Math.round((x.t - now) / 1000), x.end == null ? null : Math.round((x.end - now) / 1000)])), cs.state === 'in_crate' && cs.awake === true);
      ok(tag + 'one recommendation: take her to the gravel, after sleep (' + T(g.what.replace(/<[^>]+>/g, '')).slice(0, 120) + ')', g.mode === 'crate' && g.what.includes('עכשיו: להוציא אותה לחצץ') && !g.what.includes('אם היא בכלוב ונרדמה'));
      ok(tag + 'no free-time or separate take-out line beside it', !document.querySelector('.card.cyc .frm, .card.cyc .duemsg') && !(V2 && CALM && document.querySelector('.h .frm, .h .duemsg')));
      ok(tag + 'the sleep card counts awake from her waking, never "unknown"', !/לא ידוע אם ערה או ישנה/.test(sleepTxt()));
      const gv = $q('[data-row=gravel]'); ok(tag + 'calm gravel row: last activity = the gravel poop 20 min ago, not the outing 58 min ago', !gv || /לפני 20 דקות/.test(gv.textContent));
      ok(tag + 'nothing written', state.log.length === 7);
    }
    for(const phone of [true, false]){   // owner 02.12: "נרדמה?" after SLEEP_ASK is a question, not a transition — her mark holds until later evidence, then unknown
      reset(); FAKE_PHONE = phone; const now = Date.now(), tag = (phone ? 'phone' : 'desktop') + (V2 ? ' v2' : ' v1') + ' mark: ';
      const L = [{ ...K0, k:'crate', t: now - 9*HOUR, end: now - 6.4*HOUR }, { ...K0, k:'pee', t: now - 80*MIN, w:'gravel' }];
      seed([...L, { ...K0, k:'sleep', t: now - 12*MIN, end: now - 10*MIN }]); camSet([E('e1', 'crate_entry', now - 20*MIN)], 'positive');
      ok(tag + '10 min after her waking mark (past SLEEP_ASK), no later evidence: still awake', currentState(p).awake === true);
      seed([...L, { ...K0, k:'sleep', t: now - 12*MIN, end: now - 10*MIN }, { ...K0, k:'sleep', t: now - 3*MIN }]); camSet([E('e1', 'crate_entry', now - 20*MIN)], 'positive');
      ok(tag + 'a later sleep she logs: asleep', currentState(p).state === 'asleep');
      seed([...L, { ...K0, k:'sleep', t: now - 62*MIN, end: now - 50*MIN }]); camSet([E('e1', 'crate_entry', now - 65*MIN)], 'positive');
      ok(tag + 'past the resolver\'s awake horizon with no evidence: unknown, no sleep or waking invented', currentState(p).awake == null && state.log.length === 3);
    }
    FAKE_PHONE = null; done();
  } catch(e){ crashed(e); }
})();
