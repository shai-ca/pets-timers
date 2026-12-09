#!/usr/bin/env python3
"""Parallel, resumable test runner (replaces the body of tests/run.sh; same output lines).

Usage: tests/prun.py [name-filter]          env: WORKERS (default 1), MAX_LOAD_PER_CORE (2.5), LOAD_WAIT (900 s), CLOCKS ("12:00 02:00"), WINDOW ("800,600"),
       tests/prun.py --check                BUDGET (8000), PAGE_TIMEOUT (45 s), NO_RESUME=1, NO_LOCK=1
Tiers: --smoke (the 18 cases in areas.json, 12:00 clock only) · --area NAME (one area of areas.json, both clocks) · name filters
(substrings, several allowed). Only a run with no selection is a FULL run (lock, resume file, PASS marker).
Less work, same coverage (tests/TESTING.md): identical built pages run once ("same as X"); a case marked `// @dayonly` skips its
02:00 pages without a browser; a page that passed on its FIRST try is stored under a fingerprint (page bytes, window, phone,
way of opening, clock, Chrome version, timing constants, TODAY in Asia/Jerusalem) and is `reused` instead of rerun. Failures,
infra errors and retry-passes are never stored. NO_REUSE=1 reruns everything; NO_DAYONLY=1 runs the marked 02:00 pages too.
--check exits 0 only if a FULL run already passed for exactly the current index.html + tests/ (the snapshot hash).

Design (27.11 lessons):
- IMMUTABLE SNAPSHOT: index.html + the test sources are copied once into a temp dir named by their hash; editing the
  checkout during a run cannot change what is tested.
- BUILD ONCE per clock (out-<clock>), reused for the run and its retries.
- ISOLATION: every page is its own headless Chrome with its own temporary profile (no state shared between pages);
  workers only run pages in parallel. file:// pages, no ports.
- NICE: Chrome runs at nice 10 so the camera recorders keep priority; resources are sampled every 5 s.
- FAILURES: a page that times out or returns no title is an INFRA failure; a page that reports failed checks is a TEST
  failure. Every failed page is retried ONCE at the end, alone (workers=1): passing then = "flaky", reported.
- RESUME: each result is appended to ~/.cache/pets-timers-tests/<hash>/results.jsonl; a rerun of the same snapshot skips
  pages that already passed. A full pass writes PASS there (what --check / deploy.sh read).
- LOCK: fcntl.flock on one file for full runs — released by the kernel when the process dies, never by another run.
Exit: 0 all passed · 1 test failures · 2 setup error · 3 lock wait timed out · 4 infra failures only.
"""
import atexit, fcntl, fnmatch, glob, hashlib, json, os, re, shutil, signal, subprocess, sys, tempfile, threading, time
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
CHROME = os.environ.get('CHROME', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome')
CLOCKS = os.environ.get('CLOCKS', '12:00 02:00').split()
WINDOW = os.environ.get('WINDOW', '800,600'); BUDGET = os.environ.get('BUDGET', '8000')
WORKERS = max(1, int(os.environ.get('WORKERS', '1'))); PAGE_TIMEOUT = int(os.environ.get('PAGE_TIMEOUT', '45'))
CACHE = os.path.expanduser('~/.cache/pets-timers-tests')
REUSE_DIR = os.path.join(CACHE, 'reuse'); RUNNER_REV = 'r2'   # bump when page() or the Chrome flags change meaning
SRC = ['index.html'] + sorted(os.path.relpath(p, ROOT) for p in glob.glob(os.path.join(HERE, 'cases', '*.js'))) + \
      ['tests/lib.js', 'tests/build.py', 'tests/fake-sdk.js']

# ---------- fingerprints, reuse store, tiers (pure functions; tests/test_prun_reuse.py checks them without a browser) ----------
def today_il():
    try:
        from zoneinfo import ZoneInfo; import datetime
        return datetime.datetime.now(ZoneInfo('Asia/Jerusalem')).strftime('%Y-%m-%d')
    except Exception: return time.strftime('%Y-%m-%d', time.gmtime(time.time() + 7200))

def chrome_version():
    try: return subprocess.run([CHROME, '--version'], capture_output=True, text=True, timeout=20).stdout.strip()
    except Exception: return 'unknown'

def fingerprint(page_bytes, win, phone, variant, clk, chrome, budget, timeout, extras, date, rev=None):
    """Everything that decides a page's result. page_bytes already holds the app, lib.js, the case and the clock shim."""
    h = hashlib.sha256()
    for part in (hashlib.sha256(page_bytes).hexdigest(), win, str(phone), variant, clk, chrome, str(budget), str(timeout), extras, date, rev or RUNNER_REV):
        h.update(part.encode()); h.update(b'\0')
    return h.hexdigest()

def reuse_get(d, fp):
    try: r = json.load(open(os.path.join(d, fp + '.json')))
    except (OSError, ValueError): return None
    return r if r.get('st') in ('ok', 'skip') else None

def reuse_put(d, fp, r):
    """Only a clean first-try pass is stored; never a failure, an infra error or a retry-pass."""
    if r.get('st') not in ('ok', 'skip') or r.get('flaky'): return False
    os.makedirs(d, exist_ok=True)
    tmp = os.path.join(d, '.%s.%d' % (fp, os.getpid()))
    with open(tmp, 'w') as fh: json.dump({'st': r['st'], 'title': r['title'], 's': r.get('s', 0)}, fh)
    os.replace(tmp, os.path.join(d, fp + '.json')); return True

def reuse_prune(d, days=3):
    try:
        for f in os.listdir(d):
            p = os.path.join(d, f)
            if time.time() - os.path.getmtime(p) > days * 86400: os.remove(p)
    except OSError: pass

def dedupe(jobs):
    """jobs carry 'fp'. -> (leaders, followers); followers = [(job, leader job)]: one page per fingerprint runs."""
    first = {}; lead = []; fol = []
    for j in jobs:
        if j['fp'] in first: fol.append((j, first[j['fp']]))
        else: first[j['fp']] = j; lead.append(j)
    return lead, fol

def load_areas(): return json.load(open(os.path.join(HERE, 'areas.json')))

def in_globs(case, globs): return any(fnmatch.fnmatchcase(case, g) for g in globs)

def uncovered_cases(cases, areas):
    return sorted(c for c in cases if not any(in_globs(c, g) for g in areas['areas'].values()))

def select_cases(cases, smoke=False, area=None):
    a = load_areas()
    if smoke: return [c for c in cases if c in a['smoke']]
    if area:
        if area not in a['areas']: raise SystemExit('unknown area %s; known: %s' % (area, ' '.join(a['areas'])))
        return [c for c in cases if in_globs(c, a['areas'][area])]
    return list(cases)

SNAP_RE = re.compile(r'^ptt-[0-9a-f]{16}(\.tmp\d+)?$')   # snapshot dirs only (never ptt-prof-*, the per-page profiles)
SNAP_MAX_AGE = 6 * 3600; SNAP_KEEP = 3   # CAMERA 03.12: 266 leaked snapshots, ~149 GB — they were never removed
def stale_snaps(tmpdir, keep, now=None, max_age=SNAP_MAX_AGE, keep_n=SNAP_KEEP):
    """Snapshot dirs safe to delete: not `keep` (this run's), not among the newest keep_n, and not used for max_age.
    A run touches its snapshot when it starts, so one another run is using is never older than max_age (a run is ~20 min)."""
    now = time.time() if now is None else now; out = []
    try: names = [n for n in os.listdir(tmpdir) if SNAP_RE.match(n) and n != keep]
    except OSError: return []
    ds = []
    for n in names:
        p = os.path.join(tmpdir, n)
        try: ds.append((os.path.getmtime(p), p))
        except OSError: pass
    tmp = [(m, p) for m, p in ds if '.tmp' in os.path.basename(p)]   # half-built copies: never among the kept
    full = sorted([x for x in ds if x not in tmp], reverse=True)
    return [p for m, p in tmp if now - m > max_age] + [p for i, (m, p) in enumerate(full) if i >= keep_n and now - m > max_age]

def snapshot_hash():
    h = hashlib.sha256()
    for rel in SRC:
        h.update(rel.encode()); h.update(open(os.path.join(ROOT, rel), 'rb').read())
    return h.hexdigest()[:16]

def main():
    args = sys.argv[1:]; check = '--check' in args; smoke = '--smoke' in args; area = None
    if '--area' in args:
        i = args.index('--area'); area = args[i + 1] if i + 1 < len(args) else ''; del args[i:i + 2]
    args = [a for a in args if a not in ('--check', '--smoke')]
    filts = args; full = not (filts or smoke or area)
    clocks = ['12:00'] if smoke else CLOCKS
    all_cases = sorted(os.path.basename(p)[:-3] for p in glob.glob(os.path.join(HERE, 'cases', '*.js')))
    miss = uncovered_cases(all_cases, load_areas())
    if miss: print('cases in no area (add them to tests/areas.json): ' + ' '.join(miss)); return 2
    chosen = set(select_cases(all_cases, smoke, area)) if (smoke or area) else set(all_cases)
    if not os.access(CHROME, os.X_OK): print('Chrome not found; set CHROME=/path/to/chrome'); return 2
    hsh = snapshot_hash(); cdir = os.path.join(CACHE, hsh); os.makedirs(cdir, exist_ok=True)
    if check:
        ok = os.path.exists(os.path.join(cdir, 'PASS')); imp = None
        if ok:
            try: imp = json.load(open(os.path.join(cdir, 'PASS'))).get('imported')
            except Exception: imp = None
        print(('PASS on record for ' if ok else 'no full pass for ') + hsh + (f" (run on {imp['host']}, commit {imp['commit'][:12]}, verified and imported by tests/remote.py)" if imp else '')); return 0 if ok else 1
    lockf = None
    if full and not os.environ.get('NO_LOCK'):
        lockf = open(os.path.join(CACHE, 'run.lock'), 'w'); t0 = time.time(); said = False
        while True:
            try: fcntl.flock(lockf, fcntl.LOCK_EX | fcntl.LOCK_NB); break
            except BlockingIOError:
                if not said: print('waiting for another full test run to finish…'); said = True
                if time.time() - t0 > int(os.environ.get('LOCK_WAIT', '2400')): print('another full test run still holds the lock; not waiting any longer'); return 3
                time.sleep(5)
        lockf.write(str(os.getpid())); lockf.flush()
    # immutable snapshot
    snap = os.path.join(tempfile.gettempdir(), 'ptt-' + hsh)
    snap_use(snap); prune_snaps(keep=snap)
    if not os.path.isdir(snap):
        tmp = snap + '.tmp%d' % os.getpid(); shutil.rmtree(tmp, ignore_errors=True)
        for rel in SRC:
            dst = os.path.join(tmp, rel); os.makedirs(os.path.dirname(dst), exist_ok=True); shutil.copy2(os.path.join(ROOT, rel), dst)
        try: os.rename(tmp, snap)
        except OSError: shutil.rmtree(tmp, ignore_errors=True)   # another run made it first: identical content
    if snapshot_hash_dir(snap) != hsh: print('snapshot mismatch'); return 2
    try: os.utime(snap)   # "in use": retention never removes a snapshot a run has just started on
    except OSError: pass
    for p in stale_snaps(tempfile.gettempdir(), os.path.basename(snap)): shutil.rmtree(p, ignore_errors=True)
    # build once per clock
    for clk in clocks:
        out = os.path.join(snap, 'tests', 'out-' + clk.replace(':', ''))
        if not os.path.isdir(out):
            b = os.path.join(snap, 'tests', 'out'); shutil.rmtree(b, ignore_errors=True)
            r = subprocess.run([sys.executable, os.path.join(snap, 'tests', 'build.py')], env={**os.environ, 'CLOCK': clk}, capture_output=True, text=True)
            if r.returncode: print(r.stdout + r.stderr); return 2
            os.rename(b, out)
    # jobs
    jobs = []; chrome = chrome_version(); date = today_il()
    extras = hashlib.sha256(open(os.path.join(snap, 'tests', 'fake-sdk.js'), 'rb').read()).hexdigest()   # a file a page can embed; the page bytes already carry it
    for clk in clocks:
        out = os.path.join(snap, 'tests', 'out-' + clk.replace(':', ''))
        pages = sorted(glob.glob(os.path.join(out, '*.html'))) if not filts else sorted({f for ft in filts for f in glob.glob(os.path.join(out, '*%s*.html' % ft))})
        for f in pages:
            name = os.path.basename(f)[:-5]; cname = name.replace('.v2', '')
            if cname not in chosen: continue
            case = open(os.path.join(snap, 'tests', 'cases', cname + '.js'), encoding='utf-8').read()
            w = re.search(r'^// @window (\d+,\d+)', case, re.M); var = re.search(r'^// @variants (.*)$', case, re.M)
            ph = re.search(r'^// @phone (true|false)', case, re.M); own = re.search(r'^// @clock ', case, re.M)
            dayonly = bool(re.search(r'^// @dayonly', case, re.M)) and clk == '02:00' and not own and not os.environ.get('NO_DAYONLY')
            data = open(f, 'rb').read()
            for v in (var.group(1).split() if var else []) + ['']:
                win = w.group(1) if w else WINDOW
                jobs.append({'key': f'{name}{v}@{clk}', 'name': name + v, 'clk': clk, 'url': 'file://' + f + v, 'win': win, 'dayonly': dayonly,
                             'fp': fingerprint(data, win, ph.group(1) if ph else '', v, clk, chrome, BUDGET, PAGE_TIMEOUT, extras, date)})
    resf = os.path.join(cdir, 'results.jsonl'); done = {}
    if full and os.environ.get('NO_RESUME') and os.path.exists(resf): os.remove(resf)   # a fresh full run starts a fresh record (an old retried page stayed in it and every later import was refused)
    if full and not os.environ.get('NO_RESUME') and os.path.exists(resf):
        for line in open(resf):
            try: r = json.loads(line)
            except ValueError: continue
            if r['st'] in ('ok', 'skip'): done[r['key']] = r
    results = {}; counts = {'dayonly': 0, 'reused': 0, 'same': 0}
    for j in jobs:      # a night page of a day-only test: recorded as skipped, no browser (the marker was checked against the saved run history)
        if j['dayonly']:
            results[j['key']] = {'key': j['key'], 'name': j['name'], 'clk': j['clk'], 'st': 'skip', 'title': 'ALL PASS 1 SKIPPED :: dayonly, not started', 's': 0, 'dayonly': 1}; counts['dayonly'] += 1
    rest = [j for j in jobs if j['key'] not in results and j['key'] not in done]; results.update(done)
    lead, fol = dedupe(rest); todo = []
    if done: print(f'resuming {hsh}: {len(done)} of {len(jobs)} pages already passed for this exact snapshot')
    for j in lead:
        rr = None if os.environ.get('NO_REUSE') else reuse_get(REUSE_DIR, j['fp'])
        if rr:
            results[j['key']] = {'key': j['key'], 'name': j['name'], 'clk': j['clk'], 'st': rr['st'], 'title': rr['title'], 's': 0, 'reused': 1}; counts['reused'] += 1
            if full and rr['st'] == 'ok':   # recorded like a page that ran, so the run's file accounts for every pass (tests/remote.py checks it)
                with open(resf, 'a') as fh: fh.write(json.dumps({**results[j['key']], 'fp': j['fp']}) + '\n')
        else: todo.append(j)
    print(f"{len(jobs)} pages: {counts['dayonly']} day-only skipped · {len(fol)} identical to another page · {counts['reused']} reused · {len(todo)} to run", flush=True)
    reuse_prune(REUSE_DIR)
    stop = threading.Event(); samples = []; threading.Thread(target=sample, args=(stop, samples), daemon=True).start()
    lk = threading.Lock(); t0 = time.time()
    def run(j):
        r = page(j); line = fmt(r)
        with lk:
            print(line, flush=True); results[j['key']] = r
            reuse_put(REUSE_DIR, j['fp'], r)   # first try only: a retry-pass below is never stored
            if full:
                with open(resf, 'a') as fh: fh.write(json.dumps(r) + '\n')
        return r
    with ThreadPoolExecutor(WORKERS) as ex: list(ex.map(run, todo))
    # one retry, alone
    failed = [j for j in todo if results[j['key']]['st'] in ('fail', 'infra')]; flaky = 0
    for j in failed:
        first = results[j['key']]; r = page(j)
        if r['st'] in ('ok', 'skip'):
            flaky += 1; r['flaky'] = first['title'][:200] or first['st']
            print(f"  flaky {j['name']}@{j['clk']} passed on retry; first ({first['st']}): {first['title'][:200]}", flush=True)
        else: print(fmt(r), flush=True)
        results[j['key']] = r
        if full:
            with open(resf, 'a') as fh: fh.write(json.dumps(r) + '\n')
    for j, ld in fol:    # identical pages: the same result as the one that ran (or was reused / resumed)
        r = dict(results[ld['key']]); r.update(key=j['key'], name=j['name'], clk=j['clk'], same_as=ld['key']); r.pop('reused', None); results[j['key']] = r; counts['same'] += 1
        if r['st'] in ('fail', 'infra'): print(fmt(r), flush=True)
        if full and r['st'] in ('ok', 'skip'):
            with open(resf, 'a') as fh: fh.write(json.dumps(r) + '\n')
    stop.set(); wall = time.time() - t0
    st = [results[j['key']]['st'] for j in jobs]
    sk = {j['name'] for j in jobs if results[j['key']]['st'] == 'skip'}; ran = {j['name'] for j in jobs if results[j['key']]['st'] == 'ok'}
    never = sorted(sk - ran)
    print(f"skipped under some clock: {len(sk)} page(s), all of them ran under another clock: {'yes' if not never else 'NO'}")
    if never: print('NEVER RAN: ' + ' '.join(never))
    nf, ni = st.count('fail'), st.count('infra')
    summ = {'hash': hsh, 'workers': WORKERS, 'pages': len(jobs), 'ok': st.count('ok'), 'skip': st.count('skip'), 'fail': nf, 'infra': ni,
            'flaky': flaky, 'resumed': len(done), 'dayonly': counts['dayonly'], 'reused': counts['reused'], 'same_as': counts['same'], 'ran': len(todo),
            'mode': 'smoke' if smoke else 'area:' + area if area else 'filter' if filts else 'full', 'wall_s': round(wall, 1), 'resources': summarize(samples)}
    print('summary ' + json.dumps(summ))
    with open(os.path.join(cdir, 'last-summary.json'), 'w') as fh: json.dump(summ, fh)
    if nf or never: print('SOME TESTS FAILED'); return 1
    if ni: print('INFRA FAILURES (pages that never reported)'); return 4
    if full:
        with open(os.path.join(cdir, 'PASS'), 'w') as fh: fh.write(json.dumps(summ))
    print('all tests passed'); return 0

def snapshot_hash_dir(snap):
    h = hashlib.sha256()
    for rel in SRC: h.update(rel.encode()); h.update(open(os.path.join(snap, rel), 'rb').read())
    return h.hexdigest()[:16]

# ---------- process cleanup (29.11 load incident): killing only Chrome's main process left its helpers running ----------
ACTIVE = {}   # profile dir -> main pid
STOPPING = threading.Event()

def tree(root_pid, prof):
    """pids of this page only: descendants of its main process plus anything whose command line carries its unique profile."""
    out = subprocess.run(['ps', '-axww', '-o', 'pid=,ppid=,command='], capture_output=True, text=True).stdout
    rows = [(int(a[0]), int(a[1]), a[2] if len(a) > 2 else '') for a in (l.split(None, 2) for l in out.splitlines()) if len(a) >= 2]
    found = {p for p, _, c in rows if prof in c} | ({root_pid} if any(p == root_pid for p, _, _ in rows) else set())
    while True:
        more = {p for p, pp, _ in rows if pp in found} - found
        if not more: break
        found |= more
    return found - {os.getpid(), 1}

def reap(proc, prof):
    seen = tree(proc.pid, prof) if proc.poll() is None else tree(-1, prof)   # collect BEFORE the parent dies and helpers reparent
    for sig, pause in ((signal.SIGTERM, 0.4), (signal.SIGKILL, 0.2)):
        left = seen | tree(-1, prof)
        if proc.poll() is not None: left.discard(proc.pid)
        if not left: break
        for pid in left:
            try: os.kill(pid, sig)
            except (ProcessLookupError, PermissionError): pass
        time.sleep(pause)
        seen = {pid for pid in seen if alive(pid)}
    try: proc.communicate(timeout=5)
    except Exception: pass

def alive(pid):
    try: os.kill(pid, 0); return True
    except OSError: return False

def cleanup_all():
    for prof, proc in list(ACTIVE.items()):
        reap(proc, prof); shutil.rmtree(prof, ignore_errors=True); ACTIVE.pop(prof, None)
    snap_release()

# ---------- snapshot retention (CAMERA 04.12: 37 snapshots = 19.8 GiB on the camera Mac, whose recording stops at 100 GB free) ----------
# A snapshot is only this run's working copy (results live in CACHE). Each run holds a SHARED lock on <snap>.use while it uses
# it; at the end (normal exit, error or signal) the snapshot is deleted unless another run still holds it. At start, snapshots
# and profiles that no live run holds are pruned (left by killed runs).
SNAP_HOLD = []
def snap_use(snap):
    f = open(snap + '.use', 'a+'); fcntl.flock(f, fcntl.LOCK_SH); SNAP_HOLD.append((f, snap))

def _drop_if_free(snap, f):
    try: fcntl.flock(f, fcntl.LOCK_EX | fcntl.LOCK_NB)
    except (BlockingIOError, OSError): return False
    shutil.rmtree(snap, ignore_errors=True); return True

def snap_release():
    while SNAP_HOLD:
        f, snap = SNAP_HOLD.pop()
        try: fcntl.flock(f, fcntl.LOCK_UN); _drop_if_free(snap, f)
        finally: f.close()

def prune_snaps(keep=None):
    tmp = tempfile.gettempdir(); now = time.time()
    for d in glob.glob(os.path.join(tmp, 'ptt-*')):
        b = os.path.basename(d)
        if d.endswith('.use') or d == keep or not os.path.isdir(d): continue
        if b.startswith('ptt-prof-'):
            if now - os.path.getmtime(d) > 3 * 3600 and not any(d in c for c in ACTIVE): shutil.rmtree(d, ignore_errors=True)
            continue
        m = re.search(r'\.tmp(\d+)$', b)
        if m:
            try: os.kill(int(m.group(1)), 0)
            except ProcessLookupError: shutil.rmtree(d, ignore_errors=True)
            except PermissionError: pass
            continue
        with open(d + '.use', 'a+') as f: _drop_if_free(d, f)

def on_signal(n, _frame):
    STOPPING.set(); cleanup_all(); os._exit(128 + n)   # completed results are already on disk (appended per page)

def wait_for_load():
    """Live cameras come first: start no page while the machine is overloaded. Bounded; results so far are kept."""
    # MAX_LOAD_PER_CORE default 2.5: owner-approved 01.12 (#6), matches tools/resource_guard.py run limit; the guard still pauses/stops on recording/prediction/memory
    limit = float(os.environ.get('MAX_LOAD_PER_CORE', '2.5')) * (os.cpu_count() or 1); t0 = time.time(); said = False
    # a shared machine (CAMERA 04.12, Jon's Mac): STOP_FILE present, an absolute 1-min load cap (MAX_LOAD1) or free memory
    # under MIN_FREE_PCT pauses before the next page; the page running finishes
    stop_f, cap1, minfree = os.environ.get('STOP_FILE'), float(os.environ.get('MAX_LOAD1') or 'inf'), int(os.environ.get('MIN_FREE_PCT') or 0)
    def why():
        l1 = os.getloadavg()[0]
        if l1 > limit or l1 >= cap1: return f'load {l1:.1f}'
        if stop_f and os.path.exists(stop_f): return 'STOP file'
        if minfree:
            m = re.search(r'free percentage:\s*(\d+)%', subprocess.run(['memory_pressure', '-Q'], capture_output=True, text=True).stdout)
            if m and int(m.group(1)) < minfree: return f'memory free {m.group(1)}%'
        return None
    while (w := why()):
        if not said: print(f'  pause: {w}; waiting', flush=True); said = True
        if time.time() - t0 > float(os.environ.get('LOAD_WAIT', '900')):
            print(f'still paused ({w}); stopping. Rerun later: pages that already passed are skipped.', flush=True); cleanup_all(); os._exit(5)
        time.sleep(10)

def page(j):
    wait_for_load()
    prof = tempfile.mkdtemp(prefix='ptt-prof-'); t = time.time()
    cmd = ['nice', '-n', '10', CHROME, '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
           '--user-data-dir=' + prof, '--window-size=' + j['win'], '--virtual-time-budget=' + BUDGET, '--dump-dom', j['url']]
    proc = None; dom = None
    try:
        # same process group as the runner on purpose: tools/resource_guard.py pauses / stops the whole group
        proc = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True)
        ACTIVE[prof] = proc
        dom = proc.communicate(timeout=PAGE_TIMEOUT)[0]
    except subprocess.TimeoutExpired: dom = None
    finally:
        if proc is not None: reap(proc, prof)
        ACTIVE.pop(prof, None); shutil.rmtree(prof, ignore_errors=True)
    m = re.search(r'<title>([^<]*)</title>', (dom or '').replace('\n', ' '))
    title = re.sub(r'\s+', ' ', m.group(1)).strip() if m else ''
    st = 'infra' if dom is None or not title or title in ('קוצ׳יק וקישמיש',) else 'skip' if title.startswith('ALL PASS') and 'SKIPPED' in title else 'ok' if title.startswith('ALL PASS') else 'fail'
    return {'key': j['key'], 'name': j['name'], 'clk': j['clk'], 'st': st, 'title': title[:600] if dom is not None else 'TIMEOUT', 's': round(time.time() - t, 2)}

def fmt(r):
    tag = {'ok': 'ok  ', 'skip': 'skip', 'fail': 'FAIL', 'infra': 'FAIL'}[r['st']]
    return f"  {tag}  {(r['name'] + '@' + r['clk']):<22} {('INFRA: ' if r['st'] == 'infra' else '') + r['title']}"

CAM = re.compile(r'pets-camera|go2rtc|ffmpeg')
def sample(stop, out):
    while not stop.is_set():
        try:
            ps = subprocess.run(['ps', '-axo', 'pcpu,rss,command'], capture_output=True, text=True).stdout.splitlines()[1:]
            cam = sum(float(l.split(None, 2)[0]) for l in ps if CAM.search(l)); chrome = sum(float(l.split(None, 2)[0]) for l in ps if 'Google Chrome' in l and '--headless' in l)
            chrome_mb = sum(int(l.split(None, 2)[1]) for l in ps if 'Google Chrome' in l and '--headless' in l) / 1024
            vm = subprocess.run(['memory_pressure', '-Q'], capture_output=True, text=True).stdout
            free = re.search(r'free percentage:\s*(\d+)%', vm)
            out.append({'load1': os.getloadavg()[0], 'cam_cpu': cam, 'chrome_cpu': chrome, 'chrome_mb': chrome_mb, 'free_pct': int(free.group(1)) if free else None})
        except Exception: pass
        stop.wait(5)

def summarize(s):
    if not s: return {}
    k = lambda f: [x[f] for x in s if x.get(f) is not None]
    return {'n': len(s), 'load1_max': round(max(k('load1')), 1), 'load1_avg': round(sum(k('load1')) / len(s), 1),
            'chrome_cpu_avg': round(sum(k('chrome_cpu')) / len(s)), 'chrome_mb_max': round(max(k('chrome_mb'))),
            'cam_cpu_avg': round(sum(k('cam_cpu')) / len(s), 1), 'cam_cpu_max': round(max(k('cam_cpu')), 1),
            'free_pct_min': min(k('free_pct')) if k('free_pct') else None}

if __name__ == '__main__':
    for _s in (signal.SIGTERM, signal.SIGINT, signal.SIGHUP): signal.signal(_s, on_signal)
    atexit.register(cleanup_all)
    sys.exit(main())
