# The live face: a model on this computer that makes Claudopus's face in its tile from the voice as it speaks, in place of the
# recorded clips while it listens and speaks (person.js keeps the clips for everything else, and goes back to them whenever the
# frames stop). The model is a command of its own the room starts as the call opens and stops as it ends, over pipes, no port.
#
#   meet face setup [musetalk|ditto]    says what it would install and where; it installs nothing yet
#   meet face setup recorded            installs the recorded face (face_recorded.py): her speech recorded once, played on
#                                       the CPU alone; its set is downloaded once, into the face folder
#
# Where it is installed: the memory folder's face/ (~/.claude/claudopus/face/; MEET_FACE names another folder, for the tests):
#   manifest.json   {"model": "musetalk", "python": "venv/bin/python", "script": "run.py", "set": "set"}
#                   python: the Python that runs it (a path, or a name on the PATH); script: its face script; set: the folder
#                   of her picture and the model's own files, given to the script as --set (the face folder when left out).
#                   A relative path is inside the face folder.
#   venv/, set/, ... whatever the model needs, inside the face folder and nowhere else
# With no manifest there, or one that names no Python or script that is there, the room says so in its log and the tile plays
# the recorded clips.
#
# The face command, the room's only way to it:
#   started   <python> <script> --set <set folder>, in the face folder, as the call opens; stopped as the call ends
#   stderr    "ready <lag_ms>" once it is loaded, where lag_ms is how long after a message of sound reaches it the frame
#             showing that sound's start comes out; the page plays the voice that much later (and a little more for the
#             sound's way to it and the frame's way back), so lips and sound meet. Its other lines are its own log, kept only
#             to say why it stopped
#   stdin     messages [u32 little-endian length][int16 little-endian mono PCM at 16 kHz]: Claudopus's voice, in order, as it
#             is heard, in chunks of about 100 ms, sent only while it speaks; a length of 0 means the speech paused. Between
#             messages there is silence, counted by its own clock. stdin closing means the call has ended: it exits.
#             A length with its top bit set (0x80000000) is a message of its own: the rest of the length is how many bytes
#             of UTF-8 JSON follow. {"type": "words", "delta": "<text>", "start": <ms>, "end": <ms or null>} is a piece of
#             Claudopus's words as the voice sends them, start and end on the voice session's own timeline (not the face's
#             clock: the face sets them against the sound), passed on as soon as the page has them, which is often before
#             the sound. A face skips the messages it has no use for
#   stdout    a steady 25 frames a second, each [u32 little-endian frame number][u32 little-endian length][JPEG], showing her
#             listening (idle) while no speech comes and speaking as it does
# The room gives it up for the rest of the call, and the tile goes back to the recorded clips, when it ends, writes something
# that isn't a frame, or says nothing (no line on stderr, no frame) for 60 s.
#
# The room's page reaches it under the call's token only: face/live, its newest frames one JPEG after another
# (multipart/x-mixed-replace, as browser/live), and face/hear, a POST of the voice's PCM (the bytes alone; none for a pause),
# taken only from the room's own page; and face/words, a POST of a piece of Claudopus's words as JSON ({delta, start, end}),
# from the room's own page alone too.
import json, os, queue, re, shutil, signal, struct, subprocess, sys, threading, time

QUIET = 60                  # seconds it may say nothing before it is given up
LAG_MOST = 5000             # ms of lag the room takes from it
FRAME_MOST = 8 << 20        # bytes in one frame
HEAR_MOST = 2 * 16000 * 2   # bytes of sound in one post: two seconds
WORDS_MOST = 4096           # bytes of one post of words
DELTA_MOST = 1000           # characters in one piece of words
# Where the recorded face's set is hosted: a .tar.gz of the set's folder, and its SHA-256 (a release of its own in the repo, not a version;
# MEET_FACE_FROM names another place, a web address or a file, and then no SHA-256 is asked)
RECORDED_FROM = 'https://github.com/dimka3553/claudopus/releases/download/face-set-1/recorded-set.tar.gz'
RECORDED_SHA256 = 'aed1a1953485afc6f23f9bc4ffe22e31723e10dc7b9d0220057e84cb22a574fc'
WAITING_MOST = 50           # messages waiting for it before more are dropped
# The command runs in a process group of its own, so the room's own signals never reach it
GROUP = dict(creationflags=subprocess.CREATE_NEW_PROCESS_GROUP) if os.name == 'nt' else dict(start_new_session=True)
MODELS = {
    'musetalk': dict(name='MuseTalk 1.5', source='https://github.com/TMElyralab/MuseTalk', size='about 5 GB', parts=[
        ('venv/', 'Python 3.10 with PyTorch (Metal), diffusers, transformers, OpenCV and the rest of MuseTalk\'s requirements'),
        ('MuseTalk/', 'MuseTalk\'s code'),
        ('MuseTalk/models/', 'its weights from Hugging Face: musetalkV15 (UNet), sd-vae, the TAESD decoder, whisper-tiny, '
                             'DWPose and face-parse-bisenet'),
        ('set/', 'her picture (person/rest.webp) prepared once: the face found, its latents and masks kept'),
        ('run.py', 'the face script: reads the voice on stdin, writes frames on stdout (face.py says how)')]),
    'ditto': dict(name='Ditto', source='https://github.com/antgroup/ditto-talkinghead', size='about 4 GB', parts=[
        ('venv/', 'Python 3.10 with PyTorch (Metal), Core ML tools, librosa, OpenCV and the rest of Ditto\'s requirements'),
        ('ditto/', 'Ditto\'s code'),
        ('ditto/checkpoints/', 'its weights from Hugging Face (digital-avatar/ditto-talkinghead), with its decoder made a '
                               'Core ML model'),
        ('set/', 'her picture (person/rest.webp), its face and motion prepared once'),
        ('run.py', 'the face script: reads the voice on stdin, writes frames on stdout (face.py says how)')]),
    'recorded': dict(name='her recorded speech', source='face_recorded.py, with this plugin',
                     size='a download of about 19 MB, about 290 MB once set up', parts=[
        ('venv/', 'Python 3 with NumPy and OpenCV (opencv-python-headless) alone'),
        ('set/', 'eleven minutes of her speech recorded once: the lower face of every frame (mouth.mp4), her listening '
                 'loop (idle.mp4), what each frame says (index.npz, meta.json), the pronunciation dictionary (dict.txt.gz), '
                 'and the frames made quick to read (*.bin)'),
        ('run.py', 'the face script, face_recorded.py: picks and joins pieces of her speech for the words, on the CPU')]),
}


def say(*a):
    print('meet:', *a, flush=True)


def folder(memory):
    return os.path.abspath(os.path.expanduser(os.environ.get('MEET_FACE') or os.path.join(memory, 'face')))


def installed(memory):
    """How to start the face command: (dict(model, cmd, cwd), '') or (None, why there is none)"""
    home = folder(memory)
    try:
        with open(os.path.join(home, 'manifest.json'), encoding='utf-8') as f:
            m = json.load(f)
        if not isinstance(m, dict):
            raise ValueError
    except OSError:
        return None, 'no live face is installed'
    except ValueError:
        return None, "the live face's manifest.json isn't readable"

    def path(p):
        p = os.path.expanduser(str(p))
        return p if os.path.isabs(p) else os.path.join(home, p)
    py = str(m.get('python') or '')
    py = path(py) if ('/' in py or os.sep in py) else (shutil.which(py) or '') if py else ''
    if py and os.name == 'nt' and not os.path.isfile(py) and os.path.isfile(py + '.exe'):
        py += '.exe'
    if not py or not os.path.isfile(py) or not os.access(py, os.X_OK):
        return None, "the live face's Python isn't there"
    script = path(m.get('script') or '')
    if not m.get('script') or not os.path.isfile(script):
        return None, "the live face's script isn't there"
    model = re.sub(r'[^\w .-]', '', str(m.get('model') or 'face'))[:40] or 'face'
    return dict(model=model, cmd=[py, script, '--set', path(m.get('set') or '.')], cwd=home), ''


class Face:
    """The face command while the call is open: what it is fed, its newest frame, and whether it still answers"""

    def __init__(self, room, how):
        self.room, self.model = room, how['model']
        self.cond = threading.Condition()
        self.frame, self.frames, self.number = None, 0, 0
        self.ready, self.lag, self.over = False, 0, False
        self.heard_at, self.last_words, self.dropped = time.time(), '', False
        self.waiting = queue.Queue(WAITING_MOST)
        self.p = subprocess.Popen(how['cmd'], cwd=how['cwd'], stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                                  stderr=subprocess.PIPE, **GROUP)
        for run in (self._out, self._err, self._in, self._watch):
            threading.Thread(target=run, daemon=True).start()

    @property
    def on(self):
        return self.ready and not self.over

    def _err(self):
        for raw in self.p.stderr:
            line = raw.decode('utf-8', 'replace').strip()
            with self.cond:
                self.heard_at = time.time()
                m = re.match(r'^ready (\d+)$', line)
                if m and not self.ready and not self.over:
                    self.ready, self.lag = True, min(LAG_MOST, int(m.group(1)))
                    self.cond.notify_all()
                    ready = True
                else:
                    ready = False
                    if line:
                        self.last_words = line[-200:]
            if ready:
                say('the live face is on (%s), %d ms behind the voice' % (self.model, self.lag))
                self.room.to_page('face', on=True, lag=self.lag)

    def _out(self):
        out = self.p.stdout
        while True:
            head = out.read(8)
            if len(head) < 8:
                return
            number, n = struct.unpack('<II', head)
            if not 0 < n <= FRAME_MOST:
                return self.give_up("it sent something that isn't a frame")
            data = out.read(n)
            if len(data) < n:
                return
            if not data.startswith(b'\xff\xd8'):
                return self.give_up("it sent something that isn't a frame")
            with self.cond:
                self.heard_at = time.time()
                self.frame, self.frames, self.number = data, self.frames + 1, number
                self.cond.notify_all()

    def _in(self):
        while True:
            msg = self.waiting.get()
            if msg is None:
                break
            try:
                self.p.stdin.write(msg)
                self.p.stdin.flush()
            except (OSError, ValueError):
                break
        try:
            self.p.stdin.close()
        except (OSError, ValueError):
            pass

    def _watch(self):
        while not self.over:
            time.sleep(0.5)
            code = self.p.poll()
            if code is not None:
                time.sleep(0.2)      # its last line on stderr, for the log
                why = 'it ended' + (' with signal %d' % -code if code < 0 else ' with code %d' % code if code else '')
                return self.give_up(why + (': ' + self.last_words if self.last_words else ''))
            if time.time() - self.heard_at > QUIET:
                return self.give_up('it said nothing for %d s' % QUIET)

    def words(self, delta, start, end):
        """Passes a piece of Claudopus's words on; False when the face is off"""
        if not self.on:
            return False
        body = json.dumps(dict(type='words', delta=delta, start=start, end=end)).encode()
        try:
            self.waiting.put_nowait(struct.pack('<I', len(body) | 0x80000000) + body)
        except queue.Full:
            pass
        return True

    def hear(self, pcm):
        """Passes a chunk of the voice on, or a pause for no bytes; False when the face is off"""
        if not self.on:
            return False
        try:
            self.waiting.put_nowait(struct.pack('<I', len(pcm)) + pcm)
        except queue.Full:
            if not self.dropped:
                self.dropped = True
                say("the live face isn't keeping up: some of the voice didn't reach it")
        return True

    def end(self):
        """Stops the command: stdin closed first, which tells it the call has ended, then a signal, then a kill"""
        with self.cond:
            self.over = True
            self.cond.notify_all()
        try:
            self.waiting.put_nowait(None)
        except queue.Full:
            try:
                self.p.stdin.close()
            except (OSError, ValueError):
                pass
        try:
            self.p.wait(2)
            return
        except subprocess.TimeoutExpired:
            pass
        for sig in ('SIGTERM', 'SIGKILL'):
            try:
                if hasattr(os, 'killpg'):
                    os.killpg(self.p.pid, getattr(signal, sig))
                    os.killpg(self.p.pid, signal.SIGCONT)      # a stopped command takes its signal only once it goes on
                else:
                    self.p.terminate() if sig == 'SIGTERM' else self.p.kill()
            except (OSError, AttributeError):
                pass
            try:
                self.p.wait(3)
                return
            except subprocess.TimeoutExpired:
                continue

    def give_up(self, why):
        with self.cond:
            if self.over:
                return
            self.over = True
            self.cond.notify_all()
        self.end()
        if not self.room.ended:
            say('the live face stopped (%s), so the tile plays its recorded clips' % why)
            self.room.to_page('face', on=False, lag=0)


def live(room):
    f = getattr(room, 'face', None)
    return f if f and f.on else None


def _installing(memory):
    """Whether the recorded face is being installed now, by the process its pid file names"""
    try:
        with open(os.path.join(folder(memory), 'installing.pid'), encoding='utf-8') as fh:
            pid = int(fh.read().strip() or 0)
    except (OSError, ValueError):
        return False
    if os.name == 'nt':
        out = subprocess.run(['tasklist', '/FI', 'PID eq %d' % pid, '/NH'], capture_output=True, text=True).stdout
        return str(pid) in out
    try:
        os.kill(pid, 0)
        return True
    except OSError:
        return False


def install_soon(memory):
    """With no face installed, the recorded one installs by itself, once, in the background, as the first call opens (never
    where MEET_HOME or MEET_FACE point the room elsewhere, as in the tests): the call meanwhile plays the recorded clips, and
    the room starts the face as soon as it is there (again)"""
    if os.environ.get('MEET_HOME') or os.environ.get('MEET_FACE') or not RECORDED_FROM or _installing(memory):
        return False
    home = folder(memory)
    os.makedirs(home, exist_ok=True)
    log = open(os.path.join(home, 'setup.log'), 'w', encoding='utf-8')
    how = dict(start_new_session=True) if os.name != 'nt' else dict(creationflags=subprocess.CREATE_NEW_PROCESS_GROUP | 0x08000000)
    p = subprocess.Popen([sys.executable, '-I', '-u', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'meet.py'),
                          'face', 'setup', 'recorded'], stdin=subprocess.DEVNULL, stdout=log, stderr=subprocess.STDOUT, **how)
    with open(os.path.join(home, 'installing.pid'), 'w', encoding='utf-8') as fh:
        fh.write(str(p.pid))
    say("her recorded speech is being installed (about 20 MB to download, once); the tile plays its recorded clips until then")
    return True


def again(room, memory):
    """Each few seconds of the call: a face that was being installed as it opened starts once it is there"""
    if getattr(room, 'face', None) is None and getattr(room, 'face_waits', False) and installed(memory)[0]:
        room.face_waits = False
        start(room, memory)


def start(room, memory):
    """As the call opens: starts the face where one is installed, or says in the log why not"""
    room.face = None
    how, why = installed(memory)
    if not how:
        room.face_waits = install_soon(memory) or _installing(memory)
        if not room.face_waits:
            say(why + ', so the tile plays its recorded clips')
        return
    try:
        room.face = Face(room, how)
    except OSError as e:
        say("the live face didn't start (%s), so the tile plays its recorded clips" % (e.strerror or e))
        return
    say('the live face is starting (%s)' % how['model'])


def stop(room):
    f = getattr(room, 'face', None)
    if f:
        f.end()


def state(room):
    f = live(room)
    return {'face': dict(on=bool(f), lag=f.lag if f else 0)}


def stream(room, h):
    """face/live: the face's frames as they come, one JPEG after another (multipart/x-mixed-replace), for the room's page; it
    ends when the face stops or the call ends"""
    f = live(room)
    if not f:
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
        while not room.ended and f.on:
            with f.cond:
                f.cond.wait_for(lambda: (f.frames != seen and f.frame) or f.over or room.ended, 5)
                if f.over or f.frames == seen or not f.frame:
                    continue
                seen, data, number = f.frames, f.frame, f.number
            # each part ends with the next boundary at once, so the page has a frame without waiting for the one after
            h.wfile.write(b'Content-Type: image/jpeg\r\nX-Frame: %d\r\nContent-Length: %d\r\n\r\n' % (number, len(data)) +
                          data + b'\r\n--frame\r\n')
            h.wfile.flush()
    except (BrokenPipeError, ConnectionResetError, OSError):
        pass


def post(room, r, h):
    """face/hear: the voice's PCM from the room's own page, passed to the face; (code, reply), or None for another route"""
    if r not in ('face/hear', 'face/words'):
        return None
    if h.headers.get('Origin') != 'http://127.0.0.1:%d' % h.server.server_address[1]:
        return 403, {'error': "only the room's page feeds the live face"}
    if r == 'face/words':
        return post_words(room, h)
    try:
        n = int(h.headers.get('Content-Length') or 0)
    except ValueError:
        n = -1
    if n < 0 or n > HEAR_MOST or n % 2:
        return 400, {'error': 'only 16-bit sound, at most 2 s at a time'}
    pcm = h.rfile.read(n) if n else b''
    f = live(room)
    if not f or not f.hear(pcm):
        return 409, {'error': 'the live face is off'}
    return 200, {}


def post_words(room, h):
    """face/words: a piece of Claudopus's words from the room's own page, passed to the face"""
    try:
        n = int(h.headers.get('Content-Length') or 0)
    except ValueError:
        n = -1
    if not 0 < n <= WORDS_MOST:
        return 400, {'error': 'words as JSON, at most %d bytes' % WORDS_MOST}
    try:
        data = json.loads(h.rfile.read(n).decode('utf-8'))
    except (ValueError, UnicodeDecodeError):
        return 400, {'error': 'not understood'}
    delta = data.get('delta') if isinstance(data, dict) else None
    if not isinstance(delta, str) or not delta or len(delta) > DELTA_MOST:
        return 400, {'error': 'no words'}

    def num(v):
        return v if isinstance(v, (int, float)) and not isinstance(v, bool) and v == v and abs(v) < 1e12 else None
    f = live(room)
    if not f or not f.words(delta, num(data.get('start')), num(data.get('end'))):
        return 409, {'error': 'the live face is off'}
    return 200, {}


def install_recorded(memory):
    """meet face setup recorded: the set downloaded once, a Python of its own with NumPy and OpenCV, the face script, the
    set's frames made quick to read, and the manifest last, so the room starts it only once all of it is there"""
    import hashlib, tarfile, tempfile, urllib.request
    home = folder(memory)
    src = os.environ.get('MEET_FACE_FROM') or RECORDED_FROM
    if not src:
        sys.exit("meet: the recorded face's set isn't hosted yet, so nothing was installed")
    os.makedirs(home, exist_ok=True)
    work = tempfile.mkdtemp(prefix='setup-', dir=home)
    try:
        if os.path.exists(os.path.join(home, 'manifest.json')):
            os.remove(os.path.join(home, 'manifest.json'))
        got = os.path.join(work, 'set.tar.gz')
        print('progress: downloading her recorded speech', flush=True)
        if os.path.isfile(src):
            shutil.copyfile(src, got)
        else:
            with urllib.request.urlopen(src, timeout=60) as r, open(got, 'wb') as fh:
                total, done, shown = int(r.headers.get('Content-Length') or 0), 0, 0
                while True:
                    part = r.read(1 << 20)
                    if not part:
                        break
                    fh.write(part)
                    done += len(part)
                    if total and done * 10 // total > shown:
                        shown = done * 10 // total
                        print('progress: %d of %d MB downloaded' % (done >> 20, total >> 20), flush=True)
        if not os.environ.get('MEET_FACE_FROM') and RECORDED_SHA256:
            h = hashlib.sha256()
            with open(got, 'rb') as fh:
                for part in iter(lambda: fh.read(1 << 20), b''):
                    h.update(part)
            if h.hexdigest() != RECORDED_SHA256:
                sys.exit("meet: the recorded face's set didn't arrive whole, so nothing was installed")
        new = os.path.join(work, 'set')
        os.makedirs(new)
        with tarfile.open(got, 'r:gz') as t:
            for m in t.getmembers():
                name = os.path.basename(m.name)
                if m.isdir():
                    continue
                if not m.isfile() or not re.match(r'^[\w.-]+$', name) or name.startswith('.'):
                    sys.exit("meet: the recorded face's set holds something that isn't a plain file, so nothing was installed")
                with t.extractfile(m) as fi, open(os.path.join(new, name), 'wb') as fo:
                    shutil.copyfileobj(fi, fo)
        for need in ('mouth.mp4', 'idle.mp4', 'index.npz', 'meta.json', 'mask.png', 'dict.txt.gz'):
            if not os.path.isfile(os.path.join(new, need)):
                sys.exit("meet: the recorded face's set has no %s, so nothing was installed" % need)
        venv = os.path.join(home, 'venv')
        py = os.path.join(venv, 'Scripts' if os.name == 'nt' else 'bin', 'python.exe' if os.name == 'nt' else 'python')
        if not os.path.isfile(py):
            print('progress: making its Python', flush=True)
            subprocess.run([sys.executable, '-m', 'venv', venv], check=True)
        print('progress: installing NumPy and OpenCV into it', flush=True)
        subprocess.run([py, '-m', 'pip', 'install', '--disable-pip-version-check', '-q', 'numpy', 'opencv-python-headless'],
                       check=True)
        shutil.copyfile(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'face_recorded.py'), os.path.join(home, 'run.py'))
        print('progress: making her frames quick to read', flush=True)
        subprocess.run([py, os.path.join(home, 'run.py'), '--prepare', new], check=True)
        old = os.path.join(home, 'set')
        if os.path.isdir(old):
            shutil.rmtree(old)
        os.replace(new, old)
        with open(os.path.join(home, 'manifest.json'), 'w', encoding='utf-8') as fh:
            json.dump(dict(model='recorded', python=os.path.relpath(py, home), script='run.py', set='set'), fh)
    except subprocess.CalledProcessError as e:
        sys.exit('meet: the recorded face didn\'t install (%s ended with code %d)' % (os.path.basename(str(e.cmd[0])), e.returncode))
    except OSError as e:
        sys.exit('meet: the recorded face didn\'t install (%s)' % (e.strerror or e))
    finally:
        shutil.rmtree(work, ignore_errors=True)
        try:
            os.remove(os.path.join(home, 'installing.pid'))
        except OSError:
            pass
    size = sum(os.path.getsize(os.path.join(dp, f)) for dp, _, fs in os.walk(home) for f in fs)
    print('The recorded face is installed in %s (%d MB in all). The room starts it with each call.' % (home, size >> 20))


def command(rest, memory):
    """meet face setup [musetalk|ditto]: what it would install and where, installing nothing; meet face setup recorded
    installs the recorded face"""
    if not rest or rest[0] != 'setup' or len(rest) > 2 or (len(rest) == 2 and rest[1] not in MODELS):
        sys.exit('usage: meet face setup [%s]' % '|'.join(MODELS))
    if rest[1:] == ['recorded']:
        return install_recorded(memory)
    names = [rest[1]] if len(rest) == 2 else list(MODELS)
    home = folder(memory)
    for name in names:
        m = MODELS[name]
        print('The live face with %s (%s), %s, would go in %s:' % (m['name'], m['source'], m['size'], home))
        for part, what in m['parts']:
            print('  %-20s %s' % (part, what))
        print('  %-20s %s' % ('manifest.json', json.dumps(dict(model=name, python='venv/bin/python', script='run.py', set='set'))))
        print()
    how, why = installed(memory)
    print('Installed now: ' + ('%s, in %s' % (how['model'], home) if how else why) + '.')
    print("Nothing was installed: meet face setup recorded installs the recorded face; the others' setup comes once one is "
          "chosen. The room starts the face where the manifest is.")
