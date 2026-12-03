// @calm
// @window 390,844
// @phone true
// Owner 03.12 ("an engineering dashboard rather than a personal pet-care app"): each row = a short title, its value and at
// most one secondary line; provenance qualifiers ("לפי הרישום האחרון", "לא תועד מאז", "זיהוי ניסיוני", "לא אושר") live in
// the row's "פרטים" fold, never in the visible text; long times read as days; camera debug links are off the main screen.
// Nothing is lost: the folded text is still in the row. Synthetic.
(async function(){ try {
  const P = 'kishmish', N = Date.now(), K = (p, k, a, b, x) => ({ p, k, t: N - a*MIN, ...(b != null ? { end: N - b*MIN } : {}), ...(x || {}) });
  const vis = el => el ? el.innerText.replace(/\s+/g, ' ').trim() : '', row = k => document.querySelector(`.h-row[data-row="${k}"]`);
  ok('days, not hours (owner 03.12): 183 h = "7 ימים", 50 h = "יומיים ו־שעתיים", 40:23 = "יום ו־16 שעות", 14:03 = "14 שעות", 1:57 keeps its minutes', words(183*HOUR) === '7 ימים' && words(50*HOUR) === 'יומיים ו־שעתיים' && words(40*HOUR + 23*MIN) === 'יום ו־16 שעות' && words(24*HOUR) === 'יום' && words(14*HOUR + 3*MIN) === '14 שעות' && words(HOUR + 57*MIN) === 'שעה ו־57 דק׳');
  reset('shai', P); FOLD.clear(); CALM_DETAIL = false;
  seed([K(P, 'poop', 180, null, { w:'gravel', q:'ok' }), K(P, 'pee', 4, null, { w:'gravel' }), K(P, 'food', 170), K(P, 'water', 26*60), K(P, 'cry', 183*60, 183*60 - 5)]);
  pet = P; view = 'now'; render(); await wait(3);
  const po = row('poop');
  ok('poop row: time and place, no provenance in the visible text (' + vis(po) + ')', !!po && vis(po).includes(clock(N - 180*MIN)) && /חצץ/.test(vis(po)) && !/לפי הרישום האחרון|לא תועד מאז|תיעוד חלקי/.test(vis(po)));
  ok('…the coverage note is kept in its fold', !!po.querySelector('details .unkc'));
  ok('cry 183 h ago reads in days (' + vis(row('cry')) + ')', /7 ימים/.test(vis(row('cry'))) && !/183/.test(vis(row('cry'))));
  { const main = vis(document.querySelector('#main .h'));
    ok('no repeated disclaimers anywhere on the home (' + main.slice(0, 120) + ')', !/לפי הרישום האחרון|זיהוי ניסיוני|לפי המצלמה, לא אושר|שידור חי דרך לוח המצלמות/.test(main));
    ok('every row: title + value + at most one visible detail line', [...document.querySelectorAll('.h-row')].every(r => [...r.querySelectorAll(':scope .h-main > .h-d')].filter(d => d.offsetParent).length <= 2)); }
  ok('the settings link is short', !document.querySelector('#dsw [data-cam=set]') || document.querySelector('#dsw [data-cam=set]').textContent.startsWith('הגדרות מצלמה'));
  ok('nothing written', state.log.length === 5);
  done();
} catch(e){ crashed(e); } })();
