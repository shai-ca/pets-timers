// Logic 35: gravel and play are mutually exclusive at the STATE level (enforce), whatever order entries arrive in.
(async function(){ try {
  const P = 'kishmish', T = Date.now(), M = 60000, mk = (o) => ({ p: P, ...o });
  reset();
  const run = log => { const l = log.map(e => ({ ...e })); enforce(l); return l; };
  const g = l => l.filter(e => e.k === 'gravel'), pl = l => l.filter(e => e.k === 'playt');
  // phone A gravel t1, phone B play t2: gravel ends at t2
  let l = run([mk({ id:'g1', k:'gravel', t: T - 10*M }), mk({ id:'p1', k:'playt', t: T - 4*M })]);
  ok('gravel then play: gravel ends at play start', g(l)[0].end === T - 4*M && g(l)[0].endBy === 'playt' && g(l)[0].endId === 'p1' && pl(l)[0].end == null);
  l = run([mk({ id:'p1', k:'playt', t: T - 4*M }), mk({ id:'g1', k:'gravel', t: T - 10*M })]);
  ok('reverse arrival order: same result', g(l)[0].end === T - 4*M && pl(l)[0].end == null);
  l = run([mk({ id:'p1', k:'playt', t: T - 10*M }), mk({ id:'g1', k:'gravel', t: T - 4*M })]);
  ok('play then gravel: play ends at gravel start', pl(l)[0].end === T - 4*M && g(l)[0].end == null);
  // results kept, nothing written
  l = run([mk({ id:'g1', k:'gravel', t: T - 10*M }), mk({ id:'e1', k:'pee', t: T - 8*M, w:'gravel' }), mk({ id:'p1', k:'playt', t: T - 4*M })]);
  ok('outcomes kept, no none written', l.length === 3 && l.some(e => e.k === 'pee') && !l.some(e => e.k === 'none'));
  // closed overlap trimmed
  l = run([mk({ id:'g1', k:'gravel', t: T - 10*M, end: T - 2*M }), mk({ id:'p1', k:'playt', t: T - 6*M, end: T - 1*M })]);
  ok('closed overlap: earlier one trimmed to the later start', g(l)[0].end === T - 6*M && pl(l)[0].end === T - 1*M);
  l = run([mk({ id:'g1', k:'gravel', t: T - 10*M, end: T - 7*M }), mk({ id:'p1', k:'playt', t: T - 6*M })]);
  ok('no overlap: untouched', g(l)[0].end === T - 7*M && !g(l)[0].endBy);
  // camera outing untouched
  l = run([mk({ id:'g1', k:'gravel', t: T - 10*M, cam:{ src:'gravel_live', vis:'v' } }), mk({ id:'p1', k:'playt', t: T - 4*M })]);
  ok('a camera outing is never touched', g(l)[0].end == null && !g(l)[0].endBy);
  // chain and idempotence
  const chain = [mk({ id:'g1', k:'gravel', t: T - 12*M }), mk({ id:'p1', k:'playt', t: T - 8*M }), mk({ id:'g2', k:'gravel', t: T - 3*M })];
  l = run(chain); const l2 = run(l), l3 = run([...chain].reverse());
  ok('chain: g1 ends at p1, p1 ends at g2, g2 runs', g(l).find(e => e.id==='g1').end === T - 8*M && pl(l)[0].end === T - 3*M && g(l).find(e => e.id==='g2').end == null);
  ok('idempotent and order independent', JSON.stringify(l) === JSON.stringify(l2) && JSON.stringify(l.slice().sort((a, b) => a.id < b.id ? -1 : 1)) === JSON.stringify(l3.slice().sort((a, b) => a.id < b.id ? -1 : 1)));
  // through norm and patch (load / merge)
  const st = norm({ v: 2, log: [mk({ id:'g1', k:'gravel', t: T - 10*M }), mk({ id:'p1', k:'playt', t: T - 4*M })] });
  ok('norm applies it', st.log.find(e => e.id === 'g1').end === T - 4*M);
  const base = norm({ v: 2, log: [mk({ id:'g1', k:'gravel', t: T - 10*M })] });
  const merged = patch({ rem: [], chg: [], add: [mk({ id:'p1', k:'playt', t: T - 4*M })] }, base);
  ok('patch (merge from another phone) applies it', merged.log.find(e => e.id === 'g1').end === T - 4*M);
  const base2 = norm({ v: 2, log: [mk({ id:'p1', k:'playt', t: T - 10*M })] });
  const merged2 = patch({ rem: [], chg: [], add: [mk({ id:'g1', k:'gravel', t: T - 4*M })] }, base2);
  ok('patch, other order: play ends at the gravel start', merged2.log.find(e => e.id === 'p1').end === T - 4*M);
  // production 02.12 18:19: one outing 18:05–18:07 with a gravel pee at 18:06, then play — never summarised as "לא עשתה"
  reset('shai', P); FOLD.clear(); CALM_DETAIL = false;
  seed([mk({ id:'q1', k:'pee', t: T - 12*M, w:'gravel' }), mk({ id:'q2', k:'gravel', t: T - 14*M, end: T - 12*M + 11000 })]);
  pet = P; view = 'now'; render();
  ok('last outing with a gravel pee reads "פיפי", not "לא עשתה"', lastOuting(P) && lastOuting(P).out.startsWith('פיפי'));
  { const r = document.querySelector('.h-gv'); ok('calm gravel row names the outcome beside the "לא עשתה" button (' + (r ? r.textContent.replace(/\s+/g, ' ').slice(0, 80) : 'no calm row') + ')', !V2 || !CALM || (r && r.textContent.includes('ניסיון אחרון: פיפי'))); }
  done();
} catch(e){ crashed(e); } })();
