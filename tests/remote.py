#!/usr/bin/env python3
"""Run the regression suite on another Mac and reuse its full pass here (owner-approved 04.12).

  tests/remote.py run    [--urgent] [--targeted case ...]   ship HEAD, run there, import a full pass
                                                (--urgent: a live production fix; skips only the research-priority rule)
                                                (a full run waits while research runs there; targeted = 1 worker then)
  tests/remote.py import                         verify the remote pass for HEAD and record it here
  tests/remote.py status                         what is on record for HEAD, here and there

The gate is unchanged: deploy.sh / preview.sh still accept only `prun.py --check`, i.e. a PASS file for exactly the
current sources (the snapshot hash). This tool writes that file ONLY after checking, for the committed HEAD:
  1. the local tree is clean (HEAD = what is checked) and the shipped run directory carries HEAD's commit and tree id;
  2. every file of the run directory, hashed NOW on the remote, equals HEAD's file here (app, cases, lib, build.py,
     prun.py, areas.json …: sources AND runner), and nothing is missing or extra;
  3. the remote snapshot hash equals the local one, and the remote record is a FULL run (mode full) with fail 0,
     infra 0, ok + skip = pages, written after the files were shipped;
  4. results.jsonl: every stored page passed ("ALL PASS"), ok keys are unique and match the summary, and every case
     in tests/cases ran at least once;
  5. environment: the remote browser's major version equals the local Chrome's major version, both Pythons ≥ 3.9.
Any failed check refuses the import and says which. The imported PASS keeps the remote summary plus `imported`
(host alias, commit, versions, checks, time); prun.py --check names it.

Host settings are local only (never in this public repo): ~/.config/pets-timers-tests/remote.json
  {"host": "<ssh alias>", "dir": "<remote base dir>", "python": "<remote python>", "chrome": "<remote chrome>",
   "path": "<remote PATH>", "workers": 3, "nice": 15, "timeout_s": 5400}
"""
import hashlib, json, os, re, shlex, subprocess, sys, time

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import prun   # noqa: E402  (snapshot_hash, CACHE, CHROME, chrome_version)

CONF = os.path.expanduser('~/.config/pets-timers-tests/remote.json')

def die(msg, code=2): print('REFUSED: ' + msg); sys.exit(code)

def conf():
    if not os.path.exists(CONF): die('no ' + CONF)
    c = json.load(open(CONF))
    for k in ('host', 'dir', 'python', 'chrome'):
        if not c.get(k): die(f'{CONF}: "{k}" missing')
    return c

def git(*a): return subprocess.run(['git', '-C', ROOT] + list(a), capture_output=True, text=True, check=True).stdout.strip()

def head():
    if git('status', '--porcelain', '--untracked-files=no'): die('the tree has uncommitted changes: commit first (the record is for HEAD)')
    return git('rev-parse', 'HEAD'), git('rev-parse', 'HEAD^{tree}')

SHIP = ['index.html', 'tests']   # what a run needs; tests/ holds the runner too, so the runner is verified as well

def local_files():
    out = {}
    for rel in git('ls-tree', '-r', '--name-only', 'HEAD', '--', *SHIP).splitlines():
        out[rel] = hashlib.sha256(open(os.path.join(ROOT, rel), 'rb').read()).hexdigest()
    return out

def ssh(c, cmd, timeout=120, check=True):
    r = subprocess.run(['ssh', '-o', 'ConnectTimeout=10', '-o', 'BatchMode=yes', c['host'], cmd], capture_output=True, text=True, timeout=timeout)
    if check and r.returncode: die(f'ssh failed ({r.returncode}): {r.stderr.strip()[:300]}')
    return r

def rundir(c, commit): return c['dir'].rstrip('/') + '/runs/' + commit[:12]

def major(v):
    m = re.search(r'(\d+)\.\d+\.\d+', v or ''); return int(m.group(1)) if m else None

REMOTE_PROBE = r'''
import hashlib, json, os, sys
d = sys.argv[1]; cache = os.path.expanduser('~/.cache/pets-timers-tests'); out = {'files': {}}
if not os.path.isdir(d): print(json.dumps({'files': {}, 'manifest': None, 'absent': True})); sys.exit(0)
for base, _, fs in os.walk(d):
    for f in fs:
        p = os.path.join(base, f); rel = os.path.relpath(p, d)
        if rel == 'MANIFEST.json' or rel.startswith('tests/out') or '/__pycache__/' in '/' + rel: continue
        out['files'][rel] = hashlib.sha256(open(p, 'rb').read()).hexdigest()
try: out['manifest'] = json.load(open(os.path.join(d, 'MANIFEST.json'))); out['shipped'] = os.path.getmtime(os.path.join(d, 'MANIFEST.json'))
except Exception as e: out['manifest'] = None
sys.path.insert(0, os.path.join(d, 'tests')); os.chdir(d)
import prun; h = prun.snapshot_hash(); out['hash'] = h; cd = os.path.join(cache, h)
for n in ('PASS', 'last-summary.json'):
    p = os.path.join(cd, n); out[n] = open(p).read() if os.path.exists(p) else None
    if out[n] is not None: out[n + '_mtime'] = os.path.getmtime(p)
rp = os.path.join(cd, 'results.jsonl'); out['results'] = open(rp).read() if os.path.exists(rp) else ''
out['python'] = sys.version.split()[0]
print(json.dumps(out))
'''

def probe(c, commit):
    d = rundir(c, commit)
    r = ssh(c, f"{shlex.quote(c['python'])} -I - {shlex.quote(d)} <<'PY'\n{REMOTE_PROBE}\nPY", timeout=180)
    return json.loads(r.stdout)

def ship(c, commit, tree):
    d = rundir(c, commit)
    ssh(c, f'rm -rf {shlex.quote(d)} && mkdir -p {shlex.quote(d)}')
    arch = subprocess.run(['git', '-C', ROOT, 'archive', '--format=tar', 'HEAD', '--'] + SHIP, capture_output=True, check=True).stdout
    r = subprocess.run(['ssh', '-o', 'BatchMode=yes', c['host'], f'tar -x -C {shlex.quote(d)}'], input=arch, capture_output=True, timeout=300)
    if r.returncode: die('copy failed: ' + r.stderr.decode()[:300])
    man = json.dumps({'commit': commit, 'tree': tree, 'branch': git('rev-parse', '--abbrev-ref', 'HEAD'), 'shipped_at': time.time()})
    ssh(c, f'cat > {shlex.quote(d)}/MANIFEST.json <<\'J\'\n{man}\nJ')
    return d

def verify(c, commit, tree):
    """Returns (summary, provenance) or dies with the failed check."""
    lf = local_files(); hsh = prun.snapshot_hash(); P = probe(c, commit); checks = []
    if P.get('absent'): die(f'no run directory for HEAD {commit[:12]} there: run `tests/remote.py run` (HEAD changed since the last run?)')
    m = P.get('manifest') or {}
    if m.get('commit') != commit or m.get('tree') != tree: die(f"run directory is not HEAD (manifest {m.get('commit','?')[:12]}, HEAD {commit[:12]})")
    checks.append('manifest = HEAD commit and tree')
    rf = P['files']; miss = sorted(set(lf) - set(rf)); extra = sorted(set(rf) - set(lf)); diff = sorted(k for k in lf if k in rf and lf[k] != rf[k])
    if miss or extra or diff: die(f'remote files differ from HEAD: missing {miss[:5]} extra {extra[:5]} changed {diff[:5]}')
    checks.append(f'{len(lf)} files byte-identical to HEAD (sources and runner)')
    if P['hash'] != hsh: die(f"snapshot hash {P['hash']} ≠ local {hsh}")
    checks.append('snapshot hash ' + hsh)
    if not P.get('PASS'): die('no full pass on record there for ' + hsh)
    s = json.loads(P['PASS'])
    if s.get('mode') != 'full' or s.get('hash') != hsh: die(f"the record is not a full run of {hsh} ({s.get('mode')})")
    if s.get('fail') or s.get('infra'): die(f"the record has fail {s.get('fail')} / infra {s.get('infra')}")
    if s.get('ok', 0) + s.get('skip', 0) != s.get('pages'): die('ok + skip ≠ pages in the record')
    if P['PASS_mtime'] < (P.get('shipped') or 0): die('the pass predates the shipped files')
    checks.append(f"full run: {s['ok']} ok, {s['skip']} day-only skipped, 0 fail, 0 infra, {s['pages']} pages")
    rows = [json.loads(l) for l in P['results'].splitlines() if l.strip()]
    bad = [r['key'] for r in rows if r.get('st') != 'ok' or not str(r.get('title', '')).startswith('ALL PASS')]
    if bad: die('results with a non-pass title: ' + ' '.join(bad[:5]))
    ok_keys = {r['key'] for r in rows}
    if len(ok_keys) != len(rows) or len(ok_keys) != s['ok']: die(f'results.jsonl has {len(rows)} rows / {len(ok_keys)} keys, the summary {s["ok"]} ok')
    cases = {f[:-3] for f in os.listdir(os.path.join(HERE, 'cases')) if f.endswith('.js')}
    ran = {r['name'].replace('.v2', '') for r in rows}
    if cases - ran: die('cases that never ran there: ' + ' '.join(sorted(cases - ran)[:8]))
    checks.append(f'every page result is ALL PASS; all {len(cases)} cases ran')
    rv = ssh(c, f"{shlex.quote(c['chrome'])} --version", check=False).stdout.strip(); lv = prun.chrome_version()
    if major(rv) is None or major(rv) != major(lv): die(f'browser versions differ: remote "{rv}", local "{lv}"')
    pv = P['python']
    if tuple(int(x) for x in pv.split('.')[:2]) < (3, 9) or sys.version_info < (3, 9): die('Python older than 3.9')
    checks.append(f'browser major {major(lv)} both ("{rv}" / "{lv}"); Python {pv} / {sys.version.split()[0]}')
    prov = {'host': c['host'], 'commit': commit, 'tree': tree, 'remote_chrome': rv, 'local_chrome': lv, 'remote_python': pv,
            'passed_at': P['PASS_mtime'], 'imported_at': time.time(), 'checks': checks}
    return s, prov

def do_import(c):
    commit, tree = head(); s, prov = verify(c, commit, tree)
    cdir = os.path.join(prun.CACHE, s['hash']); os.makedirs(cdir, exist_ok=True)
    with open(os.path.join(cdir, 'PASS'), 'w') as fh: fh.write(json.dumps({**s, 'imported': prov}))
    for ch in prov['checks']: print('  ✓ ' + ch)
    print(f"imported: full pass for {s['hash']} (commit {commit[:12]}) from {c['host']}"); return 0

# Owner 04.12: research on the other Mac has priority. CAMERA 04.12 set the terms: start under a 1-min load of 5.5 with no
# STOP file; 2 workers, nice 15; every page waits while STOP exists, load >= 8 or free memory < 40 % (prun.wait_for_load).
def gate(c):
    """CAMERA 04.12: start only with no STOP file there and a 1-min load under start_load (research may run alongside)"""
    stop = c.get('stop_file'); start = float(c.get('start_load', 5.5))
    r = ssh(c, f"test -e {shlex.quote(stop)} && echo STOP; sysctl -n vm.loadavg" if stop else "sysctl -n vm.loadavg", check=False).stdout
    if 'STOP' in r: return 'STOP file present'
    # CAMERA 05.12 ~16:05 (owner's request): every session shares ONE jonmac scheduler — admission as class "light" (2 threads)
    # through ~/pets-camera/tools/jonmac_run.preflight; the old 1-min load rule only when that module is not there
    jr = os.path.expanduser('~/pets-camera/tools')
    if c.get('scheduler', True) and os.path.exists(os.path.join(jr, 'jonmac_run.py')):   # owner 14.12: "scheduler": false for a host other than jonmac (petsserver, low priority); the load / STOP rules below apply
        sys.path.insert(0, jr)
        try:
            import jonmac_run
            # owner 05.12 ~19:10: queued research (waiting < 15 min) goes before a non-urgent regression; --urgent skips only this rule
            if not c.get('urgent') and hasattr(jonmac_run, 'research_waiting'):
                n, age = jonmac_run.research_waiting()
                if n: return f'research priority: {n} queued research job(s) waiting ({int(age)} s)'
            st, why = jonmac_run.preflight(cls='light', threads=2)
            return None if st == 'ok' else f'scheduler: {st} ({why})'
        except Exception as e: return f'scheduler error: {type(e).__name__}'
        finally: sys.path.remove(jr)
    l1 = float(r.replace('{', ' ').split()[-3]) if r.strip() else 99.0
    return None if l1 < start else f'load {l1:.1f} >= {start}'

def do_run(c, targeted):
    commit, tree = head(); t0 = time.time(); w = gate(c); said = False
    while w:
        if not said: print(f'waiting to start on {c["host"]}: {w}', flush=True); said = True
        if time.time() - t0 > int(c.get('research_wait_s', 6 * 3600)): die(f'not started: {w}')
        time.sleep(60); w = gate(c)
    if targeted: c = {**c, 'workers': 1}
    d = ship(c, commit, tree)
    env = f"PATH={shlex.quote(c.get('path', '/usr/bin:/bin'))} CHROME={shlex.quote(c['chrome'])} WORKERS={int(c.get('workers', 2))}" + (f" STOP_FILE={shlex.quote(c['stop_file'])}" if c.get('stop_file') else '') + (" NO_RESUME=1" if os.environ.get('NO_RESUME') else '') + f" MAX_LOAD1={float(c.get('max_load', 8))} MIN_FREE_PCT={int(c.get('min_free_pct', 40))} LOAD_WAIT={int(c.get('pause_max_s', 3 * 3600))}"
    cmd = f"cd {shlex.quote(d)} && {env} perl -e 'alarm {int(c.get('timeout_s', 5400))}; exec @ARGV' nice -n {int(c.get('nice', 15))} {shlex.quote(c['python'])} tests/prun.py {' '.join(map(shlex.quote, targeted))}"
    print(f'== {commit[:12]} on {c["host"]}: ' + ('targeted ' + ' '.join(targeted) if targeted else 'full suite'), flush=True)
    r = subprocess.run(['ssh', '-o', 'BatchMode=yes', c['host'], cmd], timeout=int(c.get('timeout_s', 5400)) + 120)
    if r.returncode: print(f'remote run exited {r.returncode}'); return r.returncode
    return 0 if targeted else do_import(c)

def do_status(c):
    commit, tree = head(); h = prun.snapshot_hash(); lp = os.path.join(prun.CACHE, h, 'PASS')
    print(f'HEAD {commit[:12]} snapshot {h}: here ' + ('PASS' + (' (imported)' if os.path.exists(lp) and 'imported' in json.load(open(lp)) else '') if os.path.exists(lp) else 'no pass'))
    try: P = probe(c, commit); print('there: no run directory for HEAD' if P.get('absent') else f"there: run dir present, hash {P['hash']}, " + ('PASS' if P.get('PASS') else 'no pass'))
    except SystemExit: pass
    return 0

if __name__ == '__main__':
    a = sys.argv[1:]
    if not a or a[0] not in ('run', 'import', 'status'): print(__doc__); sys.exit(2)
    c = conf()
    if a[0] == 'run':
        if '--urgent' in a: a = [x for x in a if x != '--urgent']; c = {**c, 'urgent': True}   # a live production fix: skips only the research-priority rule
        sys.exit(do_run(c, a[2:] if len(a) > 1 and a[1] == '--targeted' else []))
    sys.exit(do_import(c) if a[0] == 'import' else do_status(c))
