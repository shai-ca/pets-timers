#!/usr/bin/env python3
"""Browser-free self-tests of the release gate (owner 09.12): missing, stale, failed and mismatched remote results are refused,
a pass run on this Mac is refused, and deploy.sh / preview.sh have no path that runs the suite here."""
import os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE); sys.path.insert(0, HERE)
import release_gate as g
bad = 0
def check(name, ok):
    global bad; print(('PASS ' if ok else 'FAIL ') + name); bad += not ok

C, T, H, HOST = 'c' * 40, 't' * 40, 'h' * 16, 'jonmac.local'
good = {'hash': H, 'mode': 'full', 'pages': 10, 'ok': 9, 'skip': 1, 'fail': 0, 'infra': 0, 'imported': {'host': HOST, 'commit': C, 'tree': T}}
def v(rec=good, commit=C, tree=T, hsh=H, dirty=False, host=HOST): return g.decide(rec, commit, tree, hsh, dirty, host)
def mod(**kw):
    r = {**good, 'imported': {**good['imported']}}
    for k, x in kw.items():
        if k.startswith('i_'): r['imported'][k[2:]] = x
        elif x is None: r.pop(k, None)
        else: r[k] = x
    return r

check('accepted: a full jonmac pass for exactly HEAD', v()[0])
check('missing: no record → refused', not v(None)[0] and 'missing' in v(None)[1])
check('damaged record → refused', not v('damaged')[0])
check('stale: a pass for an older commit → refused', not v(mod(i_commit='d' * 40))[0] and 'stale' in v(mod(i_commit='d' * 40))[1])
check('mismatched: another tree → refused', not v(mod(i_tree='u' * 40))[0] and 'mismatched' in v(mod(i_tree='u' * 40))[1])
check('mismatched: a record for other sources → refused', not v(mod(hash='x' * 16))[0])
check('failed: fail > 0 → refused', not v(mod(fail=1, ok=8))[0] and 'failed' in v(mod(fail=1, ok=8))[1])
check('failed: infra > 0 → refused', not v(mod(infra=2))[0])
check('failed: ok + skip ≠ pages → refused', not v(mod(ok=5))[0])
check('failed: zero pages → refused', not v(mod(pages=0, ok=0, skip=0))[0])
check('not full: a targeted run → refused', not v(mod(mode='filter'))[0])
check('local: a pass run on this Mac (not imported) → refused', not v(mod(imported=None))[0] and 'this Mac' in v(mod(imported=None))[1])
check('another host → refused', not v(mod(i_host='otherhost'))[0])
check('no remote host configured → refused', not v(host=None)[0])
check('dirty tree → refused even with a good record', not v(dirty=True)[0])

# deploy.sh / preview.sh: the gate is called and refusal stops them; no path runs the suite on this Mac
for sh in ('deploy.sh', 'preview.sh'):
    s = open(os.path.join(ROOT, sh)).read()
    code = '\n'.join(l.split('#', 1)[0] for l in s.splitlines())
    check(sh + ' calls the release gate and stops on refusal', re.search(r'tests/release_gate\.py\s*\|\|\s*(\{[^}]*)?exit 1', code) is not None)
    check(sh + ' never runs tests/run.sh, run-seq.sh or a prun run', not re.search(r'tests/run(-seq)?\.sh|prun\.py(?!\s+--check)', code))
print('ALL PASS' if not bad else f'{bad} FAILED'); sys.exit(1 if bad else 0)
