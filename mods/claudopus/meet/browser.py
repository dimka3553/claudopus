# Claude's live browser in the meeting: one headless Chromium the room owns, started on first use and closed when the call ends
# or Claude's screen goes back to the board, shown live in place of the board with a pointer that moves as a person's would.
#
#   meet browse [folder] <web address>                   opens the address, http:// or https:// only
#   meet click [folder] <text=WORDS | CSS selector>      the pointer glides to what it names, then clicks it
#   meet scroll [folder] <down | up | text=WORDS | CSS selector>
#                                                        scrolls a screen down or up, or until what it names is in view
#   meet type [folder] <text=WORDS | CSS selector> <words> [--enter]
#                                                        clicks into the field and types the words a letter at a time,
#                                                        then presses Enter when asked
#
# Each waits its turn on the room's screen (board.ask: room.js's stage reaches it, then asks for it at browser/go), returns once
# done, and prints one line of what is now on screen. text=WORDS names the smallest thing on the page that shows the words, or
# the link, button or field it sits in. The browser talks with the room over a pipe (Chromium's --remote-debugging-pipe) and
# opens no port; its picture reaches the room's page only as the frames of its screencast, at browser/live under the call's
# token on 127.0.0.1. Its profile is a folder of its own, removed as it closes. It is found as bin/picture finds its browser
# (picture --which): Playwright's own headless Chromium.
import base64, json, math, os, random, re, shutil, signal, subprocess, sys, tempfile, threading, time, urllib.parse

import board

HERE = os.path.dirname(os.path.abspath(__file__))
PICTURE = os.path.join(os.path.dirname(HERE), 'bin', 'picture')
WIDTH = 1024            # the browser's width in CSS pixels; its height follows the room's screen
SCALE = 2               # pixels per CSS pixel, so its words stay sharp
FRAME_MOST = 1600       # the widest frame the room is sent
OPEN_WAIT = 30          # seconds a page may take to load
WORDS_MOST = 500
NO_PAGE = 'no page is open in the browser: open one with meet browse <web address>'
NOT_HERE = "the live browser runs only on macOS and Linux: show a picture of the page with meet screen <web address>"
ACTS = ('browse', 'click', 'scroll', 'type')
# The events that say the page is going to another (Chromium has named it several ways)
NAVIGATING = ('Page.frameStartedLoading', 'Page.frameStartedNavigating', 'Page.frameRequestedNavigation', 'Page.frameNavigated')
# Every link opens in the same tab, and a page's new window opens there too, so what is shown is always what Claude uses
ONE_TAB = '''document.addEventListener('click', e => { const a = e.target && e.target.closest && e.target.closest('a[target]'); if (a) a.target = '_self' }, true)
window.open = (u) => { if (u) location.href = u; return window }'''


class Failed(Exception):
    pass


def address(url, room_port=0):
    """The web address the browser may open, and '' or why it may not"""
    url = str(url or '').strip()
    if not url or len(url) > 2000 or re.search(r'[\s\x00-\x1f\x7f]', url):
        return '', 'that is not a web address'
    try:
        u = urllib.parse.urlsplit(url)
        port = u.port or (443 if u.scheme.lower() == 'https' else 80)
    except ValueError:
        return '', 'that is not a web address'
    if u.scheme.lower() not in ('http', 'https') or not u.hostname:
        return '', 'the browser opens only web addresses, starting http:// or https://'
    if room_port and u.hostname in ('127.0.0.1', 'localhost', '::1') and port == room_port:
        return '', "the browser doesn't open the meeting room itself"
    return url, ''


class Chromium:
    """A headless Chromium driven with the DevTools protocol over a pipe: messages as JSON, each ended by a NUL"""

    def __init__(self, exe, flags, on_event):
        if not hasattr(os, 'posix_spawn'):
            raise Failed(NOT_HERE)
        import fcntl
        self.profile = tempfile.mkdtemp(prefix='claudopus-meet-browser-')
        self.on_event = on_event
        self.cond = threading.Condition()
        self.wlock = threading.Lock()
        self.waiting, self.events, self.seq, self.count, self.gone = {}, [], 0, 0, False
        to_r, self.w = os.pipe()
        self.r, from_w = os.pipe()
        # The child's ends go to its descriptors 3 and 4: moved above them first, so no end is ever already where it goes
        a = fcntl.fcntl(to_r, fcntl.F_DUPFD_CLOEXEC, 10)
        b = fcntl.fcntl(from_w, fcntl.F_DUPFD_CLOEXEC, 10)
        os.close(to_r)
        os.close(from_w)
        null = os.devnull
        args = [exe, '--remote-debugging-pipe', '--user-data-dir=' + self.profile] + flags + ['about:blank']
        try:
            self.pid = os.posix_spawn(exe, args, dict(os.environ), setsid=True, file_actions=[
                (os.POSIX_SPAWN_OPEN, 0, null, os.O_RDONLY, 0), (os.POSIX_SPAWN_OPEN, 1, null, os.O_WRONLY, 0),
                (os.POSIX_SPAWN_OPEN, 2, null, os.O_WRONLY, 0), (os.POSIX_SPAWN_DUP2, a, 3), (os.POSIX_SPAWN_DUP2, b, 4)])
        except OSError as e:
            shutil.rmtree(self.profile, ignore_errors=True)
            raise Failed('the browser did not start: %s' % e.strerror)
        finally:
            os.close(a)
            os.close(b)
        threading.Thread(target=self._read, daemon=True).start()

    def _read(self):
        buf = bytearray()
        while True:
            try:
                chunk = os.read(self.r, 1 << 17)
            except OSError:
                chunk = b''
            if not chunk:
                break
            buf += chunk
            while True:
                at = buf.find(b'\0')
                if at < 0:
                    break
                one = bytes(buf[:at])
                del buf[:at + 1]
                try:
                    m = json.loads(one)
                except ValueError:
                    continue
                if 'id' in m:
                    with self.cond:
                        if m['id'] in self.waiting:
                            self.waiting[m['id']] = m
                            self.cond.notify_all()
                    continue
                try:
                    self.on_event(m)
                except Exception:
                    pass
                with self.cond:
                    self.count += 1
                    self.events.append((self.count, m.get('method'), m.get('sessionId'), m.get('params') or {}))
                    del self.events[:-400]
                    self.cond.notify_all()
        with self.cond:
            self.gone = True
            self.cond.notify_all()

    def _write(self, method, params, session):
        with self.cond:
            self.seq += 1
            i = self.seq
        msg = dict(id=i, method=method, params=params or {})
        if session:
            msg['sessionId'] = session
        data = json.dumps(msg).encode() + b'\0'
        with self.wlock:
            while data:
                n = os.write(self.w, data)
                data = data[n:]
        return i

    def post(self, method, params=None, session=None):
        """Sends without waiting for the answer"""
        try:
            self._write(method, params, session)
        except OSError:
            pass

    def send(self, method, params=None, session=None, wait=20):
        with self.cond:
            if self.gone:
                raise Failed('the browser has closed')
            self.seq += 1
            i = self.seq
            self.waiting[i] = None
        msg = dict(id=i, method=method, params=params or {})
        if session:
            msg['sessionId'] = session
        data = json.dumps(msg).encode() + b'\0'
        try:
            with self.wlock:
                while data:
                    n = os.write(self.w, data)
                    data = data[n:]
        except OSError:
            with self.cond:
                self.waiting.pop(i, None)
            raise Failed('the browser has closed')
        with self.cond:
            self.cond.wait_for(lambda: self.waiting[i] is not None or self.gone, wait)
            got = self.waiting.pop(i)
        if got is None:
            raise Failed('the browser has closed' if self.gone else 'the browser took over %d s' % wait)
        if 'error' in got:
            raise Failed(str((got['error'] or {}).get('message') or 'the browser refused it'))
        return got.get('result') or {}

    def mark(self):
        with self.cond:
            return self.count

    def saw(self, method, since, session=None, test=None):
        with self.cond:
            return any(n > since and m == method and (not session or s == session) and (not test or test(p))
                       for n, m, s, p in self.events)

    def wait_for(self, method, since, session=None, wait=10, test=None):
        with self.cond:
            return self.cond.wait_for(lambda: self.gone or any(
                n > since and m == method and (not session or s == session) and (not test or test(p))
                for n, m, s, p in self.events), wait)

    def reaped(self):
        try:
            return os.waitpid(self.pid, os.WNOHANG)[0] != 0
        except ChildProcessError:
            return True

    def close(self):
        if not self.gone:
            self.post('Browser.close')
            with self.cond:
                self.cond.wait_for(lambda: self.gone, 3)
        for sig in (signal.SIGTERM, signal.SIGKILL):
            if self.reaped():
                break
            try:
                os.kill(self.pid, sig)
            except ProcessLookupError:
                break
            end = time.time() + 3
            while time.time() < end and not self.reaped():
                time.sleep(0.1)
        for fd in (self.w, self.r):
            try:
                os.close(fd)
            except OSError:
                pass
        shutil.rmtree(self.profile, ignore_errors=True)


def picture():
    """The command that runs bin/picture: itself, or on Windows, which runs no script by its first line, Node with it"""
    if os.name == 'nt':
        node = shutil.which('node')
        if not node:
            raise OSError('no Node.js')
        return [node, PICTURE]
    return [PICTURE]


def find():
    """Where the browser is, as bin/picture finds its own"""
    try:
        got = subprocess.run(picture() + ['--which'], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, timeout=30)
    except (OSError, subprocess.TimeoutExpired):
        raise Failed('the live browser needs Node.js, as bin/picture does')
    path = (got.stdout.strip().splitlines() or [''])[-1]
    if got.returncode != 0 or not os.path.isfile(path):
        raise Failed("no headless browser here. Install Playwright's own, once: npx playwright install chromium-headless-shell")
    return path


# What the page shows now, for the line each command prints: its title, address, how far down it is and the headings in view
SEEN = r'''(() => {
  const clean = t => String(t || '').replace(/\s+/g, ' ').trim()
  const inView = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth }
  let parts = [...document.querySelectorAll('h1,h2,h3')].filter(inView).map(e => clean(e.innerText)).filter(Boolean)
  if (!parts.length) parts = [...document.querySelectorAll('p,li,label,button,a,td')].filter(inView).map(e => clean(e.innerText)).filter(t => t.length > 2)
  const doc = document.scrollingElement || document.documentElement, most = Math.max(1, doc.scrollHeight - innerHeight)
  return { title: clean(document.title), url: location.href, words: parts.slice(0, 3).join(' · ').slice(0, 160), down: Math.round(100 * scrollY / most), long: doc.scrollHeight > innerHeight + 20 }
})()'''

# Finds what a command names and keeps it as window.__meetAt: a CSS selector's first match that shows, or for text=WORDS the
# smallest thing that shows the words (or has them as its placeholder, label or value), then the link, button or field it is in
FIND = r'''((sel, words, field) => {
  const shows = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' }
  const clean = t => String(t || '').toLowerCase().replace(/\s+/g, ' ').trim()
  let e = null
  if (words !== null) {
    const want = clean(words)
    const own = el => clean([el.getAttribute('aria-label'), el.getAttribute('placeholder'), el.getAttribute('title'), el.getAttribute('alt'), el.value && typeof el.value === 'string' ? el.value : ''].join(' '))
    let all = [...document.querySelectorAll('body *')].filter(el => (clean(el.textContent).includes(want) || own(el).includes(want)) && shows(el))
    all = all.filter(el => !all.some(o => o !== el && el.contains(o)))   // the innermost that hold them, not the blocks round them
    all.sort((a, b) => clean(a.textContent).length - clean(b.textContent).length)
    e = all[0] || null
    if (e) e = e.closest('a,button,input,textarea,select,label,summary,[role=button],[role=link],[role=tab],[role=menuitem],[role=checkbox],[contenteditable=""],[contenteditable=true]') || e
  } else {
    try { e = [...document.querySelectorAll(sel)].find(shows) || null } catch (err) { return { bad: String(err.message || err) } }
  }
  if (e && field) {
    const typed = el => el.matches('input,textarea,select,[contenteditable=""],[contenteditable=true]')
    if (!typed(e)) e = (e.control) || e.querySelector('input,textarea,[contenteditable=""],[contenteditable=true]') || e
  }
  window.__meetAt = e
  if (!e) return null
  const say = String(e.innerText || e.value || e.getAttribute('aria-label') || e.getAttribute('placeholder') || e.getAttribute('title') || e.getAttribute('name') || e.tagName).replace(/\s+/g, ' ').trim().slice(0, 60)
  return { say, tag: e.tagName.toLowerCase(), hidden: e.type === 'password' }
})'''
WHERE = r'''(() => { const e = window.__meetAt; if (!e || !e.isConnected) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + Math.min(r.height / 2, 40), top: r.top, bottom: r.bottom, h: innerHeight, w: innerWidth } })()'''


class Live:
    """The room's browser: one page, its frames kept for the room's page, its pointer, and the acts a person does in it"""

    def __init__(self, room, w, h):
        self.room = room
        self.size = (w, h)
        self.lock = threading.Lock()          # one act at a time
        self.fresh = threading.Condition()
        self.frame, self.frames, self.closed = None, 0, False
        self.pointer = (w / 2, h / 2)
        if os.name == 'nt':
            raise Failed(NOT_HERE)       # its pipe is the child's descriptors 3 and 4, which Python can't hand on there
        exe = find()
        flags = ['--no-first-run', '--no-default-browser-check', '--mute-audio', '--disable-background-networking',
                 '--disable-extensions', '--disable-sync', '--disable-component-update', '--disable-default-apps',
                 '--force-color-profile=srgb', '--window-size=%d,%d' % (w, h)]
        if 'headless-shell' not in exe:
            flags.append('--headless=new')
        if sys.platform.startswith('linux'):
            flags.append('--no-sandbox')
        self.c = Chromium(exe, flags, self.event)
        try:
            self.c.send('Browser.getVersion', wait=30)
            self.target = self.c.send('Target.createTarget', {'url': 'about:blank'})['targetId']
            self.s = self.c.send('Target.attachToTarget', {'targetId': self.target, 'flatten': True})['sessionId']
            self.c.send('Browser.setDownloadBehavior', {'behavior': 'deny'})
            for m, p in (('Page.enable', {}), ('Page.addScriptToEvaluateOnNewDocument', {'source': ONE_TAB}),
                         ('Emulation.setDeviceMetricsOverride', {'width': w, 'height': h, 'deviceScaleFactor': SCALE, 'mobile': False}),
                         ('Page.startScreencast', {'format': 'jpeg', 'quality': 75, 'maxWidth': FRAME_MOST,
                                                   'maxHeight': int(FRAME_MOST * h / w), 'everyNthFrame': 1})):
                self.c.send(m, p, self.s)
        except Failed:
            self.c.close()
            raise

    def event(self, m):
        method, p = m.get('method'), m.get('params') or {}
        if m.get('sessionId') != getattr(self, 's', None):
            return
        if method == 'Page.screencastFrame':
            self.c.post('Page.screencastFrameAck', {'sessionId': p.get('sessionId')}, self.s)
            try:
                data = base64.b64decode(p.get('data') or '')
            except ValueError:
                return
            with self.fresh:
                self.frame, self.frames = data, self.frames + 1
                self.fresh.notify_all()
        elif method == 'Page.javascriptDialogOpening':
            self.c.post('Page.handleJavaScriptDialog', {'accept': True}, self.s)

    def close(self):
        with self.fresh:
            self.closed = True
            self.fresh.notify_all()
        self.c.close()

    # Small acts
    def js(self, expression, wait=15):
        r = self.c.send('Runtime.evaluate', {'expression': expression, 'awaitPromise': True, 'returnByValue': True}, self.s, wait)
        if r.get('exceptionDetails'):
            d = r['exceptionDetails']
            raise Failed('the page said: ' + str(((d.get('exception') or {}).get('description') or d.get('text') or '')).split('\n')[0])
        return (r.get('result') or {}).get('value')

    def seen(self):
        for _ in range(20):
            try:
                return self.js(SEEN, 5) or {}
            except Failed:
                time.sleep(0.25)       # the page is changing under it
        return {}

    def line(self):
        s = self.seen()
        out = 'on "%s" %s' % (s.get('title') or 'a page with no title', s.get('url') or '')
        if s.get('long') and s.get('down'):
            out += ' · %d%% down the page' % s['down']
        if s.get('words'):
            out += ' · in view: ' + s['words']
        self.room.to_page('browser', page=dict(title=s.get('title') or '', url=s.get('url') or ''))
        return out

    def settle(self, since):
        """A page the act opened has loaded, at most 15 s, then a moment to draw"""
        time.sleep(0.35)
        main = lambda p: p.get('frameId') == self.target or (p.get('frame') or {}).get('id') == self.target
        if any(self.c.saw(m, since, self.s, main) for m in NAVIGATING):
            self.c.wait_for('Page.loadEventFired', since, self.s, 15)
        time.sleep(0.4)

    def doing(self, words=''):
        """What the hand is doing now, shown beside the pointer in the room: a few words, or none once it is done"""
        self.room.to_page('browser', doing=words)

    def glide(self, x, y):
        """The pointer glides to x, y as a hand moves it: the room's page draws it, the page under it feels it pass"""
        x0, y0 = self.pointer
        ms = int(min(900, max(350, math.hypot(x - x0, y - y0) * 0.9)))
        self.room.to_page('browser', pointer=[round(x), round(y)], ms=ms)
        steps, t0 = max(6, ms // 40), time.time()
        for i in range(1, steps + 1):
            f = i / steps
            f = f * f * (3 - 2 * f)
            self.c.post('Input.dispatchMouseEvent', {'type': 'mouseMoved', 'x': x0 + (x - x0) * f, 'y': y0 + (y - y0) * f}, self.s)
            time.sleep(max(0, t0 + ms * i / steps / 1000 - time.time()))
        self.pointer = (x, y)

    def press(self, x, y):
        mouse = {'x': x, 'y': y, 'button': 'left', 'clickCount': 1}
        self.c.send('Input.dispatchMouseEvent', dict(mouse, type='mousePressed'), self.s)
        self.room.to_page('browser', click=[round(x), round(y)])
        time.sleep(0.09)
        self.c.send('Input.dispatchMouseEvent', dict(mouse, type='mouseReleased'), self.s)

    def target_of(self, what, field=False):
        words = what[5:] if what.startswith('text=') else None
        found = self.js('%s(%s, %s, %s)' % (FIND, json.dumps(what), json.dumps(words), json.dumps(field)))
        if isinstance(found, dict) and found.get('bad'):
            raise Failed('%s is not a CSS selector the page takes: %s' % (what, found['bad']))
        if not found:
            raise Failed('nothing on the page %s' % ('says "%s"' % words if words is not None else 'matches ' + what))
        return found

    def into_view(self):
        """Brings what was found into view as a person scrolls, smoothly, and says where it is"""
        at = self.js(WHERE)
        if not at:
            raise Failed('what was found left the page')
        inside = lambda a: 0 <= a['y'] <= a['h'] and 0 <= a['x'] <= a['w']
        if at['top'] < 0 or at['bottom'] > at['h'] or not inside(at):
            self.js('window.__meetAt.scrollIntoView({ block: "center", behavior: "smooth" })')
            last = None
            for _ in range(25):           # until it is in view and stops moving, 3 s at most
                time.sleep(0.12)
                at = self.js(WHERE) or at
                if last and inside(at) and abs(last['y'] - at['y']) < 1:
                    break
                last = at
            if not inside(at):            # a page that won't scroll smoothly is scrolled at once
                self.js('window.__meetAt.scrollIntoView({ block: "center" })')
                time.sleep(0.2)
                at = self.js(WHERE) or at
            if not inside(at):
                raise Failed("what was found can't be brought into view")
        return at

    # The acts
    def browse(self, url):
        self.doing('Opening ' + (urllib.parse.urlsplit(url).netloc or url))
        since = self.c.mark()
        went = self.c.send('Page.navigate', {'url': url}, self.s, OPEN_WAIT)
        if went.get('errorText'):
            raise Failed("%s didn't open: %s" % (url, went['errorText']))
        self.c.wait_for('Page.loadEventFired', since, self.s, OPEN_WAIT)
        time.sleep(0.5)
        return 'opened ' + url + ' · ' + self.line()

    def click(self, what):
        found = self.target_of(what)
        self.doing('Clicking \u201c%s\u201d' % found['say'])
        at = self.into_view()
        self.glide(at['x'], at['y'])
        since = self.c.mark()
        self.press(at['x'], at['y'])
        self.settle(since)
        return 'clicked "%s" · now %s' % (found['say'], self.line())

    def scroll(self, how):
        if how in ('down', 'up'):
            self.doing('Scrolling ' + how)
            w, h = self.size
            x, y = self.pointer
            if not (w * 0.15 < x < w * 0.85 and h * 0.15 < y < h * 0.85):
                self.glide(w / 2, h / 2)
                x, y = self.pointer
            before = self.seen().get('down')
            step = (1 if how == 'down' else -1) * h * 0.8 / 8
            for _ in range(8):
                self.c.post('Input.dispatchMouseEvent', {'type': 'mouseWheel', 'x': x, 'y': y, 'deltaX': 0, 'deltaY': step}, self.s)
                time.sleep(0.06)
            time.sleep(0.5)
            moved = self.seen().get('down') != before
            return ('scrolled %s · ' % how if moved else 'already at the %s · ' % ('bottom' if how == 'down' else 'top')) + self.line()
        found = self.target_of(how)
        self.doing('Scrolling to \u201c%s\u201d' % found['say'])
        at = self.into_view()
        self.glide(at['x'], at['y'])
        return 'scrolled to "%s" · %s' % (found['say'], self.line())

    def type(self, what, words, enter):
        found = self.target_of(what, field=True)
        self.doing('Clicking into \u201c%s\u201d' % found['say'])
        at = self.into_view()
        self.glide(at['x'], at['y'])
        self.press(at['x'], at['y'])
        time.sleep(0.2)
        # What the field held is chosen, so the words take its place, as a person selects it before typing
        self.js('(() => { const e = window.__meetAt; if (e && e.select) e.select() })()')
        each = min(0.11, max(0.035, 2.5 / max(1, len(words))))
        # the room shows the letters beside the pointer as they are typed, or dots where the field hides them
        self.room.to_page('browser', typing=('\u2022' * min(len(words), 12)) if found.get('hidden') else words[:80], each=round(each * 1000))
        for ch in words:
            self.c.send('Input.dispatchKeyEvent', {'type': 'keyDown', 'text': ch, 'unmodifiedText': ch, 'key': ch}, self.s)
            self.c.send('Input.dispatchKeyEvent', {'type': 'keyUp', 'key': ch}, self.s)
            time.sleep(each * random.uniform(0.6, 1.4))
        said = 'typed "%s" into "%s"' % (words if len(words) <= 60 else words[:57] + '...', found['say'])
        if enter:
            time.sleep(0.25)
            self.doing('Pressing Enter')
            since = self.c.mark()
            key = {'key': 'Enter', 'code': 'Enter', 'windowsVirtualKeyCode': 13, 'nativeVirtualKeyCode': 13}
            self.c.send('Input.dispatchKeyEvent', dict(key, type='keyDown', text='\r'), self.s)
            self.c.send('Input.dispatchKeyEvent', dict(key, type='keyUp'), self.s)
            self.settle(since)
            said += ', then pressed Enter'
        return said + ' · ' + self.line()


def live(room):
    return getattr(room, 'browser', None)


def close(room):
    """Closes the room's browser, if it has one"""
    b = live(room)
    room.browser = None
    if b:
        b.close()


def jobs(room):
    if not hasattr(room, 'browser_jobs'):
        room.browser_jobs = {}
    return room.browser_jobs


def run(room, job, w, h):
    act = job['act']
    b = live(room)
    if not b:
        if act != 'browse':
            raise Failed(NO_PAGE)
        height = max(560, min(1400, round(WIDTH * h / w))) if w > 200 and h > 200 else 700
        b = Live(room, WIDTH, height)
        if room.ended:
            b.close()
            raise Failed('the call has ended')
        room.browser = b
    room.to_page('browser', size=list(b.size), pointer=[round(b.pointer[0]), round(b.pointer[1])], ms=0)
    with b.lock:
        try:
            if act == 'browse':
                text = b.browse(job['url'])
            elif act == 'click':
                text = b.click(job['target'])
            elif act == 'scroll':
                text = b.scroll(job['target'])
            else:
                text = b.type(job['target'], job['words'], job.get('enter'))
        finally:
            b.doing()
    s = b.seen()
    room.screen_now = dict(live=True, title=s.get('title') or s.get('url') or '', size=list(b.size))
    return text


def post(room, r, data, port):
    """The routes of the room's server for the browser: (status, body), or None for a route that is not one of these"""
    if r == 'browser/do':
        # A command: checked, then put in the room's queue; the answer comes once it is done in its turn
        act = data.get('act')
        if act not in ACTS:
            return 400, {'error': 'the browser can only ' + ', '.join(ACTS)}
        job = dict(act=act)
        if act == 'browse':
            url, why = address(data.get('url'), port)
            if not url:
                return 400, {'error': why}
            job['url'] = title = url
        else:
            target = ' '.join(str(data.get('target') or '').split())[:300]
            if not target:
                return 400, {'error': 'name what to %s: text=WORDS or a CSS selector' % act}
            job['target'] = title = target
            if act == 'type':
                words = str(data.get('words') or '')
                if not words or len(words) > WORDS_MOST or re.search(r'[\x00-\x08\x0b-\x1f\x7f]', words):
                    return 400, {'error': 'give the words to type, at most %d letters' % WORDS_MOST}
                job['words'], job['enter'] = words, bool(data.get('enter'))
            if not live(room):
                return 409, {'error': NO_PAGE}
        return board.ask(room, 'browser', wait=board.WAIT + 45, before=lambda aid: jobs(room).__setitem__(aid, job),
                         act=act, title=title)
    if r == 'browser/go':
        # The room's page: its queue has come to this act, so it is done now, while the page shows the browser
        try:
            aid = int(data.get('id'))
        except (TypeError, ValueError):
            aid = 0
        job = jobs(room).pop(aid, None)
        if not job:
            return 404, {'error': 'nothing waits for the browser as %s' % aid}
        try:
            w, h = int(data.get('w') or 0), int(data.get('h') or 0)
        except (TypeError, ValueError):
            w = h = 0
        try:
            return 200, {'text': run(room, job, w, h)}
        except Failed as e:
            return 422, {'error': str(e)}
    if r == 'screen/back':
        # You pressed Back to the board: the browser closes
        close(room)
        room.screen_now = None
        return 200, {}
    return None


def stream(room, h):
    """browser/live: the browser's frames as they change, one JPEG after another (multipart/x-mixed-replace), for the room's
    page; it ends when the browser closes or the call ends"""
    b = live(room)
    if not b:
        return h.reply(404, b'', 'text/plain')
    h.send_response(200)
    h.send_header('Content-Type', 'multipart/x-mixed-replace; boundary=frame')
    h.send_header('Cache-Control', 'no-store')
    h.send_header('X-Content-Type-Options', 'nosniff')
    h.end_headers()
    h.close_connection = True
    seen = 0
    try:
        h.wfile.write(b'--frame\r\n')
        while not room.ended and live(room) is b:
            with b.fresh:
                b.fresh.wait_for(lambda: (b.frames != seen and b.frame) or b.closed or room.ended, 5)
                if b.closed or b.frames == seen or not b.frame:
                    continue
                seen, data = b.frames, b.frame
            # each part ends with the next boundary at once, so the browser shows a frame without waiting for the one after
            h.wfile.write(b'Content-Type: image/jpeg\r\nContent-Length: %d\r\n\r\n' % len(data) + data + b'\r\n--frame\r\n')
            h.wfile.flush()
    except (BrokenPipeError, ConnectionResetError, OSError):
        pass


def command(what, rest, folder_of, find_open, call):
    rest = list(rest)
    usage = {'browse': 'meet browse [folder] <web address>', 'click': 'meet click [folder] <text=WORDS | CSS selector>',
             'scroll': 'meet scroll [folder] <down | up | text=WORDS | CSS selector>',
             'type': 'meet type [folder] <text=WORDS | CSS selector> <words> [--enter]'}[what]
    enter = False
    if what == 'type' and '--enter' in rest:
        rest.remove('--enter')
        enter = True
    least = 2 if what == 'type' else 1
    folder = rest.pop(0) if len(rest) > least and os.path.isdir(folder_of(rest[0])) else ''
    if len(rest) < least or (what == 'browse' and len(rest) != 1):
        sys.exit('usage: ' + usage)
    data = dict(act=what)
    if what == 'browse':
        url, why = address(rest[0])
        if not url:
            sys.exit('meet: ' + why)
        data['url'] = url
    elif what == 'type':
        data.update(target=rest[0], words=' '.join(rest[1:]), enter=enter)
    else:
        data['target'] = ' '.join(rest)
    meeting, url, port = find_open(folder)
    board.window(url, port, call)
    code, j = call(url, port, 'browser/do', data, wait=board.WAIT + 60)
    if code != 200:
        sys.exit('meet: ' + ((j or {}).get('error') or 'the room did not answer'))
    print(j.get('text') or 'done')
