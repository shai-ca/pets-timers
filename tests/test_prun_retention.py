#!/usr/bin/env python3
"""Browser-free check of prun.py's snapshot retention (CAMERA 03.12: ptt-<hash> snapshots were never removed)."""
import os, sys, tempfile, time
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); import prun
bad = 0
def check(name, ok):
    global bad; print(('PASS ' if ok else 'FAIL ') + name); bad += not ok
d = tempfile.mkdtemp(); now = time.time(); H = 3600
def mk(name, age):
    p = os.path.join(d, name); os.makedirs(p); os.utime(p, (now - age, now - age)); return p
cur = mk('ptt-' + 'a' * 16, 30 * H)                                   # this run's own, however old
olds = [mk('ptt-%016x' % i, (10 + i) * H) for i in range(5)]           # five old snapshots
fresh = mk('ptt-' + 'b' * 16, 1 * H)                                  # in use by another run
tmpold, tmpnew = mk('ptt-' + 'c' * 16 + '.tmp123', 9 * H), mk('ptt-' + 'd' * 16 + '.tmp456', 60)
prof, other = mk('ptt-prof-xyz', 50 * H), mk('unrelated', 50 * H)
gone = set(prun.stale_snaps(d, os.path.basename(cur), now=now))
check("this run's snapshot is never removed", cur not in gone)
check('a snapshot used in the last 6 h is kept', fresh not in gone)
check('the newest snapshots are kept (keep 3: fresh + the two newest old ones)', olds[0] not in gone and olds[1] not in gone)
check('older snapshots beyond that are removed', all(p in gone for p in olds[2:]))
check('a stale half-built .tmp is removed, a fresh one kept', tmpold in gone and tmpnew not in gone)
check('profiles and other dirs are never touched', prof not in gone and other not in gone)
check('a missing temp dir is harmless', prun.stale_snaps(os.path.join(d, 'nope'), 'x') == [])
sys.exit(1 if bad else 0)
