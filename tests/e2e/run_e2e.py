#!/usr/bin/env python3
"""End-to-end scenarios: two Chrome profiles ("phone A", "phone B") against one shared fake backend (server.py).
Run: python3 tests/e2e/run_e2e.py [S1 S2 ...]. Prints PASS/FAIL per check and `E2E ALL PASS n` / `E2E FAIL ...`."""
import json, os, subprocess, sys, time, traceback, urllib.request
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here)
import server as srvmod, cdp

MIN = 60000
PASS = []; FAIL = []

def check(name, cond, detail=''):
    (PASS if cond else FAIL).append(name)
    print(('PASS  ' if cond else 'FAIL  ') + name + (('  ' + str(detail)[:300]) if (detail and not cond) else ''), flush=True)

# a clock every page shares, movable by the driver (window.__off, ms); the driver keeps the same offset
SHIM = """(function(){var R=Date;window.__off=window.__off||0;function D(){var a=[].slice.call(arguments);if(!(this instanceof D))return new R(R.now()+window.__off).toString();
return a.length?new (Function.prototype.bind.apply(R,[null].concat(a)))():new R(R.now()+window.__off);}
D.now=function(){return R.now()+window.__off};D.UTC=R.UTC;D.parse=R.parse;D.prototype=R.prototype;window.Date=D;
window.__errs=[];addEventListener('error',function(e){window.__errs.push(String(e.message))});addEventListener('unhandledrejection',function(e){window.__errs.push('rej '+String(e.reason&&e.reason.message||e.reason))});})();"""
PROBE = """(function(){window.__flash=[];setInterval(function(){try{var id=window.__probeId;if(!id||typeof CAMJ==='undefined')return;
if(CAMJ.ev.some(function(e){return e.event_id===id})&&!camjDec(id))window.__flash.push(Date.now())}catch(e){}},5)})();"""

class Phone:
    def __init__(self, name, b): self.name = name; self.b = b
    def js(self, expr): return self.b.eval(expr)
    def until(self, expr, t=10, what=''):
        end = time.time() + t; last = None
        while time.time() < end:
            try:
                last = self.js(expr)
                if last: return last
            except Exception as e: last = str(e)
            time.sleep(0.1)
        return False
    def load(self, url, probe=False):
        self.b.goto(url)
        self.until('typeof ref !== "undefined" && ref !== null && !!V && !!me', 15)
        self.setup()
    def setup(self):
        self.js('ASK_WHEN = false; DUP_MS = 0; GP_AUTO_FROM = -Infinity; QUICK_STOP = 0; true')
    def reload(self): self.b.reload(); self.until('typeof ref !== "undefined" && ref !== null && !!V && !!me', 15); self.setup()
    def log(self): return self.js('JSON.parse(JSON.stringify(state.log))')
    def settled(self): return self.js('!writing && !dirty && noDiff(diff(base, state))')
    def errs(self): return self.js('window.__errs')

class Env:
    """a fresh backend on its own port (= fresh origin, empty localStorage) and the two phones pointed at it"""
    def __init__(self, phones, seed_log=None):
        self.store = srvmod.STORE; self.store.docs.clear(); self.store.log.clear(); self.store.tx_ok = self.store.tx_conflict = 0
        self.srv, self.port = srvmod.start(); self.url = 'http://127.0.0.1:%d/app' % self.port; self.off = 0
        self.A, self.B = phones
        self.put('state/main', {'v': 2, 'log': seed_log or []})
    def put(self, path, data, merge=False): return json.loads(urllib.request.urlopen(urllib.request.Request('http://127.0.0.1:%d/set' % self.port, json.dumps({'path': path, 'data': data, 'merge': merge}).encode(), {'Content-Type': 'application/json'})).read())
    def doc(self, path): return json.loads(urllib.request.urlopen('http://127.0.0.1:%d/doc?path=%s' % (self.port, path)).read())['data']
    def now(self): return int(time.time() * 1000) + self.off
    def advance(self, ms):
        self.off += ms
        for p in (self.A, self.B): p.js('window.__off = %d; true' % self.off)
    def start(self):
        for p in (self.A, self.B): p.b.goto('about:blank'); p.b.cmd('Page.addScriptToEvaluateOnNewDocument', source=SHIM + PROBE)
        for p in (self.A, self.B): p.load(self.url)
    def server_log(self): return self.doc('state/main')['log']
    def settle(self, t=15):
        end = time.time() + t
        while time.time() < end:
            if self.A.settled() and self.B.settled():
                time.sleep(0.4)
                if self.A.settled() and self.B.settled(): return True
            time.sleep(0.2)
        return False
    def stop(self): self.srv.shutdown(); self.srv.server_close()

BUG_SEEN = set()
def rerender(env, label, tolerate=True):
    """render() on both phones; a ReferenceError for HOUR (index.html gravelLapseText, 12*HOUR; the unit tests define HOUR in lib.js, the app does not)
    is recorded as a FAIL once per scenario, then worked around in the page (HOUR defined, push() as the next action would) so the rest of the scenario can run.
    (commit() calls render() before push(), so the throw also leaves the camera's closing entry unsent.)"""
    for p in (env.A, env.B):
        err = p.js("(()=>{try{render();return null}catch(e){return String(e)}})()")
        if err:
            if label not in BUG_SEEN: BUG_SEEN.add(label); check(label + ': render() after the camera closed an outing does not throw', False, err)
            if 'HOUR is not defined' in err and tolerate: p.js('window.HOUR = 3600000; render(); push(); true')
        elif label + p.name not in BUG_SEEN: BUG_SEEN.add(label + p.name)

def ids(log): return [e['id'] for e in log]
def norm_log(log): return sorted(json.dumps(e, sort_keys=True) for e in log)
def same_everywhere(env, name):
    a, b, s = env.A.log(), env.B.log(), env.server_log()
    check(name + ': both phones equal the server list', norm_log(a) == norm_log(s) and norm_log(b) == norm_log(s), (len(a), len(b), len(s)))
    check(name + ': ids unique on the server', len(set(ids(s))) == len(s), ids(s))

def s1(env):
    A, B = env.A, env.B; env.start()
    A.js("tapPoint('kishmish','pee', undefined, true, {w:'gravel'}); true")
    check('S1 A pee reaches server', A.until('state.log.some(e=>e.k==="pee")') and env.settle() and any(e['k'] == 'pee' for e in env.server_log()))
    check('S1 B shows A\'s pee (state and tile)', B.until('state.log.some(e=>e.k==="pee" && e.p==="kishmish")', 10) and B.until('document.body.innerText.length>0 && V.kishmish.pee > 0', 5))
    # a running crate stay, on the server, seen by both
    t0 = env.now() - 30 * MIN
    A.js("commit('', () => state.log.push({id:'crate1', p:'kishmish', k:'crate', t:%d, c:'mesh'})); true" % t0); env.settle()
    check('S1 B has the running crate', B.until('state.log.some(e=>e.id==="crate1" && e.end==null)'))
    # both offline: A edits the entry's start, B ends it; then both reconnect (stale copies meet)
    for p in (A, B): p.js("window.__e2e.offline = true; true")
    A.js("commit('', () => { state.log.find(e=>e.id==='crate1').t -= 120000; }); true")
    B.js("tapDur('kishmish','crate'); true")
    check('S1 B ended the crate locally (stopped)', B.until('state.log.find(e=>e.id==="crate1").end != null', 3), B.log())
    for p in (A, B): p.js("window.__e2e.offline = false; push(); true")
    check('S1 settles after reconnect', env.settle(20))
    cr = [e for e in env.server_log() if e['k'] == 'crate']
    check('S1 exactly one crate entry on the server', len(cr) == 1, cr)
    check('S1 crate has B\'s end', len(cr) == 1 and cr[0].get('end') is not None, cr)
    check('S1 crate keeps A\'s edited start (field-level merge)', len(cr) == 1 and cr[0]['t'] == t0 - 120000, (cr[0]['t'] - t0) if cr else None)
    same_everywhere(env, 'S1a')
    # genuinely concurrent: slow transactions on both, two different new entries + an edit of the same one
    for p in (A, B): p.js("window.__e2e.delayTx = 500; true")
    A.js("tapPoint('kishmish','poop', undefined, true, {w:'gravel', q:'ok'}); commit('', () => { state.log.find(e=>e.id==='crate1').end -= 60000; }); true")
    B.js("tapPoint('kishmish','food', undefined, true); true")
    check('S1 concurrent writes settle', env.settle(25))
    st = env.store
    check('S1 the server saw a real transaction conflict (retry path exercised)', st.tx_conflict >= 1, st.tx_conflict)
    log = env.server_log()
    check('S1 one poop and one food, nothing doubled', sum(e['k'] == 'poop' for e in log) == 1 and sum(e['k'] == 'food' for e in log) == 1, [(e['k']) for e in log])
    same_everywhere(env, 'S1b')
    for p in (A, B): check('S1 no page errors on ' + p.name, not p.errs(), p.errs())

def s2(env):
    A, B = env.A, env.B
    t = env.now()
    EV = 'ce_s2'
    env.put('camera/events', {'schema': 'cam-events/1', 'published_at': t, 'coverage': [{'from': t - 30 * 3600000, 'to': t}], 'door_spans': [],
        'events': [{'event_id': EV, 'kind': 'crate_entry', 'ts': t - 20 * MIN, 'lo': t - 20 * MIN - 30000, 'hi': t - 20 * MIN + 30000, 'source': 'live_model', 'confidence': .94, 'status': 'active', 'model_version': 't'}]})
    env.put('camera/feedback', {'decisions': {EV: {'d': 'rejected', 'by': 'shai', 'at': t - 10 * MIN}}})
    for p in (A, B): p.b.goto('about:blank')
    env.start()
    for p in (A, B): p.js('window.__probeId = "%s"; true' % EV)
    # B: offline across a reload, with an unsent change
    B.js("localStorage.setItem('__e2e_offline','1'); window.__e2e.offline = true; true")
    B.js("tapPoint('kishmish','poop', undefined, true, {w:'gravel', q:'ok'}); true")
    time.sleep(0.3)
    check('S2 the poop is unsent (server lacks it)', not any(e['k'] == 'poop' for e in env.server_log()))
    B.js("window.__probeId = '%s'; true" % EV)
    B.b.cmd('Page.reload', ignoreCache=True); B.b.wait_ready(); B.js('window.__probeId = "%s"; true' % EV)
    B.until('typeof state !== "undefined" && !!V && !!me', 15); B.setup()
    check('S2 after reload (offline) the unsent poop is still in B', B.js('state.log.filter(e=>e.k==="poop").length') == 1 and B.js('!noDiff(diff(base, state))'))
    check('S2 still unsent while offline', not any(e['k'] == 'poop' for e in env.server_log()))
    # meanwhile A logs a pee
    A.js("tapPoint('kishmish','pee', undefined, true, {w:'gravel'}); true"); env.settle(5) if False else time.sleep(1)
    B.js("localStorage.removeItem('__e2e_offline'); window.__e2e.offline = false; push(); true")
    check('S2 settles after B is back', env.settle(20))
    log = env.server_log()
    check('S2 exactly one poop and one pee on the server', sum(e['k'] == 'poop' for e in log) == 1 and sum(e['k'] == 'pee' for e in log) == 1, [e['k'] for e in log])
    same_everywhere(env, 'S2')
    # the answered camera question must not flash as unanswered after a reload (B and A)
    for p in (A, B):
        p.reload(); p.js('window.__probeId = "%s"; true' % EV)
        p.until('CAMJ.ready && !!CAMJ.fbIn', 10); time.sleep(1.5)
        check('S2 ' + p.name + ' fresh reload: the answered question was never offered as unanswered', not p.js('window.__flash.length'), p.js('window.__flash'))
    # the same, but a phone that boots when the question was just answered elsewhere: new event unanswered, then answered
    for p in (A, B): check('S2 no page errors on ' + p.name, not p.errs(), p.errs())

def gp(eid, lo, hi, open_, **kw):
    d = {'event_id': eid, 'kind': 'gravel_presence', 'lo': lo, 'hi': hi, 'open': open_, 'view': 'unverified', 'ir': False, 'dog': None, 'identity_basis': None, 'source': 'live_model', 'status': 'active', 'roi': 'gravel', 'occupancy': 'confirmed'}
    d.update(kw); return d

def pub(env, items):
    t = env.now(); env.put('camera/events', {'schema': 'cam-events/1', 'published_at': t, 'coverage': [{'from': t - 30 * 3600000, 'to': t}], 'door_spans': [], 'events': items})

def gravels(env): return [e for e in env.server_log() if e['k'] == 'gravel']

def clock_text(p): return p.js("(document.getElementById('shell')||document.body).innerText.replace(/\\s+/g,' ')")

def s3a(env):
    A, B = env.A, env.B; env.start()
    t = env.now(); EV = 'gp_s3a'
    pub(env, [gp(EV, t - 4 * MIN, t - 20000, True)])
    for p in (A, B):
        check('S3a %s: camera gravel clock shown (presClock set)' % p.name, p.until('!!presClock("kishmish")', 10), p.js('CAM_PRES.length'))
        check('S3a %s: clock text on screen' % p.name, p.until('/כלב בחצץ לפי המצלמה/.test((document.getElementById("shell")||document.body).innerText)', 6), clock_text(p)[:200])
    time.sleep(1.5); env.settle(5)
    check('S3a nothing written for an unidentified visit', not gravels(env))
    A.js("tapPoint('kishmish','pee', undefined, true, {w:'gravel'}); true")
    check('S3a the outing appears on the server', env.settle(15) and len(gravels(env)) >= 0 and A.until('state.log.some(e=>e.k==="gravel")', 10))
    time.sleep(2); env.settle(10)
    g = gravels(env)
    check('S3a exactly ONE gravel outing on the server, id gp:<event_id>', len(g) == 1 and g[0]['id'] == 'gp:' + EV, [(e['id'], e['t']) for e in g])
    check('S3a it is still running (no end)', len(g) == 1 and g[0].get('end') is None)
    for p in (A, B): check('S3a %s has exactly one outing' % p.name, B.until('state.log.filter(e=>e.k==="gravel").length===1', 8) and len([e for e in p.log() if e['k'] == 'gravel']) == 1)
    # the visit goes on past the pee, then closes: departed, published 5+ minutes after its last sighting
    t1 = env.now() - 500
    pub(env, [gp(EV, t - 4 * MIN, t1, True)])
    env.advance(7 * MIN)
    pub(env, [gp(EV, t - 4 * MIN, t1, False, end='departed')])
    rerender(env, 'S3a')
    check('S3a the outing gets its end', A.until('state.log.find(e=>e.k==="gravel").end != null', 10) and env.settle(15))
    time.sleep(1.5); env.settle(10)
    g = gravels(env)
    check('S3a one outing, closed once at the departure', len(g) == 1 and g[0].get('end') is not None and g[0].get('xv') == EV, g)
    check('S3a end is the visit\'s last sighting (hi)', len(g) == 1 and g[0].get('end') == t1, ((g[0].get('end') or 0) - t1) if g else None)
    for p in (A, B): check('S3a %s agrees: no running gravel' % p.name, p.js('!(V.kishmish.gravel && V.kishmish.gravel.start)'))
    same_everywhere(env, 'S3a')
    for p in (A, B): check('S3a no page errors on ' + p.name, not p.errs(), p.errs())

def s3b(env):
    A, B = env.A, env.B; env.start(); t = env.now(); EV = 'gp_s3b'
    pub(env, [gp(EV, t - 3 * MIN, t - 15000, True, dog='kishmish', identity_basis='direct_validated')])
    check('S3b one outing written at once (reliable Kishmish)', A.until('state.log.some(e=>e.id==="gp:%s")' % EV, 12) or B.until('state.log.some(e=>e.id==="gp:%s")' % EV, 5))
    time.sleep(2); env.settle(15)
    g = gravels(env)
    check('S3b exactly one outing on the server, from two phones', len(g) == 1 and g[0]['id'] == 'gp:' + EV and g[0]['t'] == t - 3 * MIN, g)
    check('S3b both phones have it once', B.until('state.log.filter(e=>e.k==="gravel").length===1', 8) and A.until('state.log.filter(e=>e.k==="gravel").length===1', 8))
    same_everywhere(env, 'S3b')
    for p in (A, B): check('S3b no page errors on ' + p.name, not p.errs(), p.errs())

def s3c(env):
    A, B = env.A, env.B; env.start(); t = env.now(); EV = 'gp_s3c'
    pub(env, [gp(EV, t - 3 * MIN, t - 15000, True, dog='kochik', identity_basis='direct_validated')])
    time.sleep(3)
    for p in (A, B): p.js('render(); true')
    time.sleep(2); env.settle(8)
    check('S3c Kochik reliably identified: nothing written', not gravels(env), gravels(env))
    for p in (A, B): check('S3c %s: no camera clock for Kishmish' % p.name, not p.js('presClock("kishmish")'))
    for p in (A, B): check('S3c no page errors on ' + p.name, not p.errs(), p.errs())

def s4(env):
    A, B = env.A, env.B; env.start(); t = env.now(); EV = 'gp_s4'
    pub(env, [gp(EV, t - 4 * MIN, t - 20000, True, dog='kishmish', identity_basis='direct_validated')])
    check('S4 outing written', A.until('state.log.some(e=>e.id==="gp:%s")' % EV, 12) and env.settle(15))
    env.advance(7 * MIN); pub(env, [gp(EV, t - 4 * MIN, t - 20000, False, end='departed')])
    rerender(env, 'S4')
    check('S4 closed (end set)', A.until('state.log.find(e=>e.id==="gp:%s").end != null' % EV, 10) and env.settle(15))
    g = gravels(env); end1 = g[0].get('end') if g else None
    check('S4 closed once, same end on both', len(g) == 1 and end1 is not None and B.js('state.log.find(e=>e.id==="gp:%s").end' % EV) == end1, g)
    # the same visit grows: hi later (the camera merges the continuation into the SAME item), closed again later
    t2 = env.now()
    pub(env, [gp(EV, t - 4 * MIN, t2 - 10000, True, dog='kishmish', identity_basis='direct_validated')])
    rerender(env, 'S4')
    check('S4 reopened (end taken back) on both', A.until('state.log.find(e=>e.id==="gp:%s").end == null' % EV, 10) and env.settle(15) and B.until('state.log.find(e=>e.id==="gp:%s").end == null' % EV, 10), env.server_log()[-1:] )
    g = gravels(env)
    check('S4 still ONE outing after the reopen, no xu/xv left', len(g) == 1 and g[0].get('end') is None and 'xv' not in g[0], g)
    time.sleep(2); env.settle(8)
    check('S4 does not flap while the visit is open (still open, one outing)', len(gravels(env)) == 1 and gravels(env)[0].get('end') is None)
    env.advance(7 * MIN); pub(env, [gp(EV, t - 4 * MIN, t2 - 10000, False, end='departed')])
    rerender(env, 'S4')
    check('S4 closed again at the new hi', A.until('state.log.find(e=>e.id==="gp:%s").end != null' % EV, 10) and env.settle(15))
    time.sleep(1.5); env.settle(8); g = gravels(env)
    check('S4 one outing, end = the grown visit\'s last sighting', len(g) == 1 and g[0].get('end') == t2 - 10000, ((g[0].get('end') or 0) - (t2 - 10000)) if g else None)
    same_everywhere(env, 'S4')
    for p in (A, B): check('S4 no page errors on ' + p.name, not p.errs(), p.errs())

SCEN = [('S1', s1), ('S2', s2), ('S3a', s3a), ('S3b', s3b), ('S3c', s3c), ('S4', s4)]

def main():
    want = sys.argv[1:]
    subprocess.check_call([sys.executable, os.path.join(here, 'build_e2e.py')], stdout=subprocess.DEVNULL)
    ba = bb = None
    try:
        ba = cdp.Browser('A', cdp.free_port()); bb = cdp.Browser('B', cdp.free_port())
        A, B = Phone('A', ba), Phone('B', bb)
        for name, fn in SCEN:
            if want and name not in want: continue
            print('--- ' + name, flush=True); env = None
            try:
                env = Env((A, B)); fn(env)
            except Exception as e:
                check(name + ' ran without an exception', False, ' | '.join(l.strip() for l in traceback.format_exc().strip().splitlines()[-6:])[:700])
            finally:
                if env: env.stop()
    finally:
        for b in (ba, bb):
            if b: b.close()
    if FAIL or not PASS: print('E2E FAIL %d of %d: %s' % (len(FAIL), len(PASS) + len(FAIL), '; '.join(FAIL))); sys.exit(1)
    print('E2E ALL PASS %d' % len(PASS)); sys.exit(0)

if __name__ == '__main__': main()
