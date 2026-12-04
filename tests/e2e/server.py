#!/usr/bin/env python3
"""Shared fake backend for the e2e harness: documents with versions, long-poll watch, optimistic transactions.
Routes: GET /app (built page) · GET /doc?path= · GET /watch?path=&since= · POST /tx {path,expect,data}
        POST /set {path,data,merge} · GET /dump · POST /reset. Stdlib only."""
import json, os, threading, time
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from urllib.parse import urlparse, parse_qs

HERE = os.path.dirname(os.path.abspath(__file__))

def deep_merge(a, b):
    if isinstance(a, dict) and isinstance(b, dict):
        r = dict(a)
        for k, v in b.items(): r[k] = deep_merge(a.get(k), v) if k in a else v
        return r
    return b

class Store:
    def __init__(self):
        self.docs = {}; self.ver = 0; self.cv = threading.Condition(); self.tx_ok = 0; self.tx_conflict = 0; self.log = []
    def get(self, path):
        d = self.docs.get(path); return (d['data'], d['ver']) if d else (None, 0)
    def put(self, path, data, expect=None, merge=False, who=''):
        with self.cv:
            cur = self.docs.get(path)
            if expect is not None and (cur['ver'] if cur else 0) != expect:
                self.tx_conflict += 1; return None
            self.ver += 1
            new = deep_merge(cur['data'], data) if merge and cur else data
            self.docs[path] = {'data': new, 'ver': self.ver}
            if expect is not None: self.tx_ok += 1
            self.log.append((self.ver, path, who))
            self.cv.notify_all(); return self.ver
    def wait(self, path, since, timeout):
        end = time.time() + timeout
        with self.cv:
            while True:
                d = self.docs.get(path); v = d['ver'] if d else 0
                if v != since:   # also fires on a reset (version went back)
                    return (d['data'] if d else None), v
                left = end - time.time()
                if left <= 0: return 'unchanged', since
                self.cv.wait(left)

    def wait_many(self, since, timeout):
        end = time.time() + timeout
        with self.cv:
            while True:
                ch = {}
                for path, sv in since.items():
                    d = self.docs.get(path); v = d['ver'] if d else 0
                    if v != sv: ch[path] = {'exists': d is not None, 'data': d['data'] if d else None, 'ver': v}
                if ch: return ch
                left = end - time.time()
                if left <= 0: return {}
                self.cv.wait(left)

STORE = Store()
PAGE = {'html': b''}

class H(BaseHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'
    def log_message(self, *a): pass
    def handle(self):
        try: super().handle()
        except (BrokenPipeError, ConnectionResetError): pass
    def send(self, code, body, ctype='application/json'):
        if not isinstance(body, bytes): body = json.dumps(body).encode()
        self.send_response(code); self.send_header('Content-Type', ctype + '; charset=utf-8'); self.send_header('Content-Length', str(len(body)))
        self.send_header('Cache-Control', 'no-store'); self.end_headers(); self.wfile.write(body)
    def do_GET(self):
        u = urlparse(self.path); q = {k: v[0] for k, v in parse_qs(u.query).items()}
        try:
            if u.path == '/app':
                p = os.path.join(HERE, 'out', 'app.html'); self.send(200, open(p, 'rb').read(), 'text/html')
            elif u.path == '/doc':
                d, v = STORE.get(q['path']); self.send(200, {'exists': d is not None, 'data': d, 'ver': v})
            elif u.path == '/watch':
                d, v = STORE.wait(q['path'], int(q.get('since', -1)), 15)
                self.send(200, {'unchanged': True, 'ver': v} if d == 'unchanged' else {'exists': d is not None, 'data': d, 'ver': v})
            elif u.path == '/dump':
                self.send(200, {'docs': {k: v for k, v in STORE.docs.items()}, 'ver': STORE.ver, 'tx_ok': STORE.tx_ok, 'tx_conflict': STORE.tx_conflict})
            else: self.send(404, {})
        except (BrokenPipeError, ConnectionResetError): pass
    def do_POST(self):
        u = urlparse(self.path); n = int(self.headers.get('Content-Length') or 0); b = json.loads(self.rfile.read(n) or b'{}')
        if u.path == '/watchm':   # one long-poll for every listener of a page (a browser allows 6 connections per host)
            try: self.send(200, {'changes': STORE.wait_many(b['since'], 15)})
            except (BrokenPipeError, ConnectionResetError): pass
        elif u.path == '/tx':
            v = STORE.put(b['path'], b['data'], expect=b['expect'], who=b.get('who', ''))
            self.send(200 if v else 409, {'ver': v} if v else {'conflict': True})
        elif u.path == '/set':
            self.send(200, {'ver': STORE.put(b['path'], b['data'], merge=bool(b.get('merge')), who=b.get('who', 'driver'))})
        elif u.path == '/reset':
            with STORE.cv: STORE.docs.clear(); STORE.log.clear(); STORE.tx_ok = STORE.tx_conflict = 0; STORE.cv.notify_all()
            self.send(200, {})
        else: self.send(404, {})

def start():
    srv = ThreadingHTTPServer(('127.0.0.1', 0), H); srv.daemon_threads = True
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, srv.server_address[1]

if __name__ == '__main__':
    s, port = start(); print('http://127.0.0.1:%d/app' % port); threading.Event().wait()
