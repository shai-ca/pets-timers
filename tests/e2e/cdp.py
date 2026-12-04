"""Minimal Chrome DevTools Protocol client (stdlib only): launches Chrome with its own profile dir, one page per Browser."""
import base64, json, os, shutil, signal, socket, struct, subprocess, tempfile, time, urllib.request

CHROME = os.environ.get('CHROME', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome')

class WS:
    def __init__(self, url):
        assert url.startswith('ws://'); host, rest = url[5:].split('/', 1); h, p = host.split(':')
        self.s = socket.create_connection((h, int(p)), timeout=60)
        key = base64.b64encode(os.urandom(16)).decode()
        self.s.sendall(('GET /%s HTTP/1.1\r\nHost: %s\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: %s\r\nSec-WebSocket-Version: 13\r\n\r\n' % (rest, host, key)).encode())
        buf = b''
        while b'\r\n\r\n' not in buf: buf += self.s.recv(4096)
        assert b' 101 ' in buf.split(b'\r\n')[0], buf; self.buf = buf.split(b'\r\n\r\n', 1)[1]
    def _read(self, n):
        while len(self.buf) < n:
            c = self.s.recv(65536)
            if not c: raise EOFError('websocket closed')
            self.buf += c
        r, self.buf = self.buf[:n], self.buf[n:]; return r
    def send(self, text):
        d = text.encode(); hdr = b'\x81'; n = len(d)
        hdr += bytes([0x80 | n]) if n < 126 else b'\xfe' + struct.pack('>H', n) if n < 65536 else b'\xff' + struct.pack('>Q', n)
        mask = os.urandom(4); self.s.sendall(hdr + mask + bytes(b ^ mask[i % 4] for i, b in enumerate(d)))
    def recv(self):
        msg = b''
        while True:
            b0, b1 = self._read(2); n = b1 & 0x7f
            if n == 126: n = struct.unpack('>H', self._read(2))[0]
            elif n == 127: n = struct.unpack('>Q', self._read(8))[0]
            data = self._read(n); op = b0 & 0x0f
            if op == 8: raise EOFError('closed')
            if op in (9, 10): continue
            msg += data
            if b0 & 0x80: return msg.decode()

class Browser:
    """One Chrome process with its own profile (= its own localStorage). reload() keeps the profile."""
    def __init__(self, name, port, size=(390, 844)):
        self.dir = tempfile.mkdtemp(prefix='e2e-' + name + '-'); self.port = port; self.n = 0; self.name = name
        self.proc = subprocess.Popen([CHROME, '--headless=new', '--remote-debugging-port=%d' % port, '--user-data-dir=' + self.dir, '--no-first-run',
            '--no-default-browser-check', '--disable-gpu', '--window-size=%d,%d' % size, '--disable-background-timer-throttling', '--disable-renderer-backgrounding',
            '--disable-backgrounding-occluded-windows', 'about:blank'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, start_new_session=True)
        for _ in range(100):
            try:
                tabs = json.load(urllib.request.urlopen('http://127.0.0.1:%d/json' % port, timeout=2)); pg = [t for t in tabs if t['type'] == 'page']
                if pg: break
            except Exception: pass
            time.sleep(0.2)
        else: raise RuntimeError('chrome did not start')
        self.ws = WS(pg[0]['webSocketDebuggerUrl'])
        self.cmd('Emulation.setDeviceMetricsOverride', width=size[0], height=size[1], deviceScaleFactor=1, mobile=True)
        self.cmd('Page.enable'); self.cmd('Runtime.enable')
    def cmd(self, method, **params):
        self.n += 1; i = self.n; self.ws.send(json.dumps({'id': i, 'method': method, 'params': params}))
        while True:
            m = json.loads(self.ws.recv())
            if m.get('id') == i:
                if 'error' in m: raise RuntimeError('%s: %s' % (method, m['error']))
                return m['result']
    def goto(self, url): self.cmd('Page.navigate', url=url); self.wait_ready()
    def reload(self): self.cmd('Page.reload', ignoreCache=True); self.wait_ready()
    def wait_ready(self):
        time.sleep(0.3)
        for _ in range(100):
            try:
                if self.eval('document.readyState') == 'complete': return
            except Exception: pass
            time.sleep(0.1)
    def eval(self, expr, timeout=None):
        """Evaluate JS (promises awaited); returns the JSON-able value. Raises on a JS exception."""
        r = self.cmd('Runtime.evaluate', expression=expr, awaitPromise=True, returnByValue=True)
        if 'exceptionDetails' in r:
            d = r['exceptionDetails']; raise RuntimeError('js: ' + (d.get('exception', {}).get('description') or d.get('text', '')))
        return r['result'].get('value')
    def close(self):
        try: self.ws.s.close()
        except Exception: pass
        try: os.killpg(self.proc.pid, signal.SIGTERM)   # the process group we started (new session), never a pattern
        except Exception: pass
        try: self.proc.wait(timeout=5)
        except Exception:
            try: os.killpg(self.proc.pid, signal.SIGKILL)
            except Exception: pass
        shutil.rmtree(self.dir, ignore_errors=True)

def free_port():
    s = socket.socket(); s.bind(('127.0.0.1', 0)); p = s.getsockname()[1]; s.close(); return p
