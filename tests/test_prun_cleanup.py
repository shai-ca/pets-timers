#!/usr/bin/env python3
"""Synthetic check of prun.py's process cleanup: a fake 'browser' that spawns lingering helpers (no Chrome, no load)."""
import os, signal, subprocess, sys, tempfile, time
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); import prun
tmp = tempfile.mkdtemp(); fake = os.path.join(tmp, 'fakechrome')
open(fake, 'w').write('''#!%s
import subprocess, sys, time
prof = [a for a in sys.argv if a.startswith('--user-data-dir=')][0]
subprocess.Popen([sys.executable, '-c', 'import time; time.sleep(60)', prof])          # helper carrying the profile marker
subprocess.Popen([sys.executable, '-c', 'import time; time.sleep(60)', 'ptt-nomarker-%%d' %% 0])   # child without it
if 'hang' in sys.argv[-1]: time.sleep(60)
time.sleep(0.5); print('<title>ALL PASS 1</title>')
''' % sys.executable)
os.chmod(fake, 0o755)
def leftovers():
    out = subprocess.run(['ps', '-axww', '-o', 'pid=,command='], capture_output=True, text=True).stdout
    return [l for l in out.splitlines() if 'time.sleep(60)' in l and ('ptt-prof-' in l or 'ptt-nomarker-' in l)]
prun.CHROME = fake; prun.PAGE_TIMEOUT = 3; os.environ['MAX_LOAD_PER_CORE'] = '100000'; bad = 0
def check(name, ok):
    global bad; print(('PASS ' if ok else 'FAIL ') + name); bad += not ok
base = {'key': 'k', 'name': 'n', 'clk': '12:00', 'win': '800,600'}
r = prun.page(dict(base, url='hang')); time.sleep(0.5)
check('timeout page reports infra', r['st'] == 'infra'); check('timeout page leaves no helper', not leftovers())
r = prun.page(dict(base, url='quick')); time.sleep(0.5)
check('normal exit leaves no marked helper', not [l for l in leftovers() if 'ptt-prof-' in l])
for l in leftovers(): os.kill(int(l.split()[0]), signal.SIGKILL)   # an unmarked child of an already-exited parent cannot be attributed
child = subprocess.Popen([sys.executable, '-c', f'''
import sys, signal; sys.path.insert(0, {HERE!r}); import prun
prun.CHROME = {fake!r}; prun.PAGE_TIMEOUT = 30; signal.signal(signal.SIGTERM, prun.on_signal)
prun.page({dict(base, url="hang")!r})'''])
time.sleep(2); had = len(leftovers()); child.send_signal(signal.SIGTERM); child.wait(timeout=20); time.sleep(0.5)
check('SIGTERM to the runner: helpers existed', had >= 2); check('SIGTERM to the runner leaves no helper', not leftovers())
for l in leftovers(): os.kill(int(l.split()[0]), signal.SIGKILL)
print('ALL PASS' if not bad else f'{bad} FAILED'); sys.exit(1 if bad else 0)
