#!/usr/bin/env python3
"""Release gate (owner 09.12): a deploy needs an ACCEPTED jonmac regression result for the exact source revision.

Exit 0 only when ALL hold:
  - the working tree is clean (the deployed files are HEAD's);
  - a full-pass record exists for the current snapshot hash (index.html + tests/, prun.snapshot_hash);
  - that record was imported by tests/remote.py from the remote host (not a run on this Mac);
  - it is for exactly HEAD (commit and tree), mode full, fail 0, infra 0, every page ok or skipped.
Anything else exits 1 and says why. There is NO fallback: this script never runs a test, and deploy.sh / preview.sh
refuse instead of running the suite here (the owner's compute policy, enforced in code, not left to memory).

  tests/release_gate.py          check, print the verdict
"""
import json, os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import prun   # noqa: E402
CONF = os.path.expanduser('~/.config/pets-timers-tests/remote.json')

def decide(rec, commit, tree, hsh, dirty, host):
    """Pure verdict: (ok, reason). rec = the parsed PASS record or None."""
    if dirty: return False, 'the tree has uncommitted changes (a deploy ships HEAD only)'
    if rec is None: return False, f'missing: no full pass on record for these sources ({hsh})'
    if not isinstance(rec, dict): return False, 'damaged record'
    imp = rec.get('imported')
    if not isinstance(imp, dict): return False, 'not a jonmac result: the pass was run on this Mac, not imported by tests/remote.py'
    if not host: return False, 'no remote host configured (' + CONF + ')'
    if imp.get('host') != host: return False, f"not a jonmac result: imported from {imp.get('host')!r}, expected {host!r}"
    if imp.get('commit') != commit: return False, f"stale: the pass is for commit {str(imp.get('commit'))[:12]}, HEAD is {commit[:12]}"
    if imp.get('tree') != tree: return False, 'mismatched: the pass is for another tree than HEAD'
    if rec.get('hash') != hsh: return False, f"mismatched: the record is for sources {rec.get('hash')}, these are {hsh}"
    if rec.get('mode') != 'full': return False, f"not a full run ({rec.get('mode')})"
    if rec.get('fail') or rec.get('infra'): return False, f"failed: fail {rec.get('fail')} / infra {rec.get('infra')}"
    if not isinstance(rec.get('pages'), int) or rec.get('pages', 0) <= 0 or rec.get('ok', 0) + rec.get('skip', 0) != rec.get('pages'):
        return False, 'failed: not every page passed'
    return True, f"accepted: full pass for {hsh} (commit {commit[:12]}) run on {host}"

def git(*a): return subprocess.run(['git', '-C', ROOT] + list(a), capture_output=True, text=True, check=True).stdout.strip()

def main():
    dirty = bool(git('status', '--porcelain', '--untracked-files=no'))
    commit, tree = git('rev-parse', 'HEAD'), git('rev-parse', 'HEAD^{tree}')
    try: host = json.load(open(CONF)).get('host')
    except Exception: host = None
    hsh = prun.snapshot_hash(); f = os.path.join(prun.CACHE, hsh, 'PASS'); rec = None
    if os.path.exists(f):
        try: rec = json.load(open(f))
        except Exception: rec = 'damaged'
    ok, why = decide(rec, commit, tree, hsh, dirty, host)
    print(('RELEASE GATE: ' if ok else 'RELEASE GATE REFUSED: ') + why)
    if not ok: print('Run the full suite on jonmac: NO_RESUME=1 python3 tests/remote.py run   (it imports the pass for HEAD)')
    return 0 if ok else 1

if __name__ == '__main__': sys.exit(main())
