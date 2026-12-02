#!/usr/bin/env python3
"""Browser-free self-tests of prun.py's fingerprints, result reuse, deduplication, areas and day-only markers."""
import glob, os, re, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); import prun
bad = 0
def check(name, ok):
    global bad; print(('PASS ' if ok else 'FAIL ') + name); bad += not ok

B = dict(page_bytes=b'<html>page</html>', win='800,600', phone='', variant='', clk='12:00', chrome='Chrome 1', budget='8000', timeout=45, extras='x', date='2026-12-02')
base = prun.fingerprint(**B)
check('same inputs, same fingerprint', base == prun.fingerprint(**dict(B)))
for k, v in dict(page_bytes=b'<html>page2</html>', win='1280,800', phone='true', variant='#offline', clk='02:00', chrome='Chrome 2',
                 budget='9000', timeout=60, extras='y', date='2026-12-03').items():
    check('fingerprint changes with ' + k, prun.fingerprint(**dict(B, **{k: v})) != base)
check('fingerprint changes with the runner revision', prun.fingerprint(**B, rev='other') != base)

d = tempfile.mkdtemp()
ok = {'st': 'ok', 'title': 'ALL PASS 3', 's': 1.0}
check('a pass is stored', prun.reuse_put(d, base, ok) and prun.reuse_get(d, base)['st'] == 'ok')
check('a night skip is stored', prun.reuse_put(d, 'sk', {'st': 'skip', 'title': 'ALL PASS 1 SKIPPED'}) and prun.reuse_get(d, 'sk')['st'] == 'skip')
check('the next day finds nothing (date is in the fingerprint)', prun.reuse_get(d, prun.fingerprint(**dict(B, date='2026-12-03'))) is None)
check('another page bytes finds nothing', prun.reuse_get(d, prun.fingerprint(**dict(B, page_bytes=b'x'))) is None)
for name, r in (('a failure', {'st': 'fail', 'title': 'x'}), ('an infra error', {'st': 'infra', 'title': 'TIMEOUT'}),
                ('a pass on retry (flaky)', {'st': 'ok', 'title': 'ALL PASS 1', 'flaky': 'first: x'})):
    check(name + ' is never stored', not prun.reuse_put(d, 'f-' + name[:4], r) and prun.reuse_get(d, 'f-' + name[:4]) is None)
open(os.path.join(d, 'bad.json'), 'w').write('{"st": "fail", "title": "x"}')
check('a stored non-pass is never returned', prun.reuse_get(d, 'bad') is None)
open(os.path.join(d, 'junk.json'), 'w').write('not json')
check('a damaged entry is ignored', prun.reuse_get(d, 'junk') is None)

jobs = [{'key': 'a@12:00', 'fp': '1'}, {'key': 'a.v2@12:00', 'fp': '1'}, {'key': 'b@12:00', 'fp': '2'}, {'key': 'a@02:00', 'fp': '1'}]
lead, fol = prun.dedupe(jobs)
check('identical pages run once', [j['key'] for j in lead] == ['a@12:00', 'b@12:00'])
check('the others are copies of the first', [(j['key'], l['key']) for j, l in fol] == [('a.v2@12:00', 'a@12:00'), ('a@02:00', 'a@12:00')])

cases = sorted(os.path.basename(p)[:-3] for p in glob.glob(os.path.join(HERE, 'cases', '*.js')))
areas = prun.load_areas()
check('every case belongs to an area', prun.uncovered_cases(cases, areas) == [])
check('the check does catch a case in no area', prun.uncovered_cases(cases + ['zz_new_case'], areas) == ['zz_new_case'])
check('smoke is the 18 named cases', len(areas['smoke']) == 18 and all(c in cases for c in areas['smoke']) and prun.select_cases(cases, smoke=True) == sorted(areas['smoke']))
check('an area selects only its cases', prun.select_cases(cases, area='planning') == [c for c in cases if c.startswith('planning')])
for c in cases:
    src = open(os.path.join(HERE, 'cases', c + '.js'), encoding='utf-8').read()
    if re.search(r'^// @dayonly', src, re.M) and not re.search(r"skipped \(", src): check('@dayonly case %s has a night skip' % c, False)
check('every @dayonly case has a night skip line and no own clock', not bad and all(
    not re.search(r'^// @clock', open(p, encoding='utf-8').read(), re.M) for p in glob.glob(os.path.join(HERE, 'cases', '*.js'))
    if re.search(r'^// @dayonly', open(p, encoding='utf-8').read(), re.M)))
print('ALL PASS' if not bad else f'{bad} FAILED'); sys.exit(1 if bad else 0)
