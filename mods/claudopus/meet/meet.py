# The meeting room's server and the commands a task uses to talk to it; bin/meet runs it with Python 3 and nothing else.
#
#   meet open <folder or short name>        opens the call: serves the room on 127.0.0.1 under a token made for this call, opens
#                                           its window and runs until the call ends
#   meet join [folder]                      opens the call's window again, after it was closed (the call waits ten minutes)
#   meet next [folder]                      waits for what the room has for the task (a question from the voice, or the call's
#                                           end), prints it and ends
#   meet say [folder] [--to ID] <words>     answers question ID, or with no ID has the voice pass Claude's words on now
#   meet end [folder]                       ends the call
#   meet show [folder] <picture>            puts a picture on the board: a name in the meeting's pictures/, or a path to a
#                                           picture anywhere, which is first copied there
#   meet draw [folder] --mermaid <file or ->     draws a Mermaid diagram on the board as shapes, arrows and labels
#   meet draw [folder] --elements <file or ->    draws Excalidraw elements (a list, or an .excalidraw file's JSON)
#   meet point [folder] <words>             rings what the words name on the board: a label's words, a picture's name, or
#                                           x,y in pixels of the newest picture of the board
#   meet page [folder]                      keeps the page shown and starts a clean one
#
# The OpenAI key comes in OPENAI_API_KEY (bin/meet takes it from bin/secret) and is taken out of the environment at once: it is
# sent only to OpenAI, to make each session's short-lived secret, and never reaches the page, a file, a log or a program started.
# A short name opens ~/.claude/claudopus/meetings/<date>-<short name>/, which holds everything a meeting reads and leaves.
import datetime, http.server, json, mimetypes, os, re, secrets, shutil, signal, socket, socketserver, subprocess, sys
import threading, time, urllib.error, urllib.parse, urllib.request

if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8', errors='replace', newline='\n')

KEY = os.environ.pop('OPENAI_API_KEY', '')
HERE = os.path.dirname(os.path.abspath(__file__))
# bin/meet runs this with python3 -I, which leaves this folder off the path: the board's half is beside it
sys.path.insert(0, HERE)
import board  # noqa: E402
ART = os.path.join(os.path.dirname(HERE), 'art')
MEMORY = os.path.expanduser(os.environ.get('MEET_HOME') or '~/.claude/claudopus')
MEETINGS = os.path.join(MEMORY, 'meetings')
# Tests point this at a stand-in for OpenAI on this computer; nothing else may
OPENAI = os.environ.get('MEET_OPENAI') or 'https://api.openai.com'
if not (OPENAI == 'https://api.openai.com' or re.match(r'^http://127\.0\.0\.1:\d+$', OPENAI)):
    sys.exit('meet: MEET_OPENAI may only name this computer')
# The setting: the model's name and the voice in one, "gpt-realtime-2.1 marin" (gpt-realtime-2.1-mini costs less)
VOICE = 'gpt-realtime-2.1 marin'
TRANSCRIBE = 'gpt-4o-mini-transcribe'
# The same address each time where it is free, so the window's microphone is allowed once and not again at each meeting
PORTS = range(47831, 47840)
PAGES = {'': 'room.html', 'room.js': 'room.js', 'room.css': 'room.css'}
ARTS = {'happy.svg', 'working.svg', 'wave.svg', 'mark.svg'}
PICTURE_MOST = 25 * 1024 * 1024
ANSWER_WAIT = 170      # seconds the voice's question waits for Claude before it is told the answer comes later
GONE = 600             # seconds with no window before the call ends by itself: until then Join again brings it back


def say(*a):
    print('meet:', *a, flush=True)


def masked(text):
    # Whatever OpenAI says back may quote part of a key: never passed on
    return re.sub(r'\b(sk|ek)[-_][A-Za-z0-9_\-]{4,}', '[a key]', str(text))


def config():
    try:
        with open(os.path.join(MEMORY, 'config.json'), encoding='utf-8') as f:
            return json.load(f)
    except (OSError, ValueError):
        return {}


def setting():
    words = (str(config().get('meetVoice') or VOICE)).split()
    return words[0], (words[1] if len(words) > 1 else VOICE.split()[1])


def write(path, text):
    tmp = path + '.part'
    with open(tmp, 'w', encoding='utf-8') as f:
        f.write(text)
    os.replace(tmp, path)


def folder_of(arg):
    if not arg:
        return ''
    if '/' in arg or '\\' in arg or arg.startswith(('.', '~')):
        return os.path.abspath(os.path.expanduser(arg))
    slug = re.sub(r'[^a-z0-9]+', '-', arg.lower()).strip('-')[:40] or 'meeting'
    return os.path.join(MEETINGS, '%s-%s' % (datetime.date.today().isoformat(), slug))


TOOLS = [
    {'type': 'function', 'name': 'ask_claude',
     'description': 'Asks Claude, the coding agent who knows the project, its code, its plans and what was said before, and '
                    'returns the answer. Takes from a few seconds to a minute or two.',
     'parameters': {'type': 'object', 'properties': {'question': {'type': 'string', 'description': 'The question in full, '
                    'with what Claude needs to know to answer it'}}, 'required': ['question']}},
    {'type': 'function', 'name': 'decide',
     'description': 'Records something the person has settled. It shows at once in the meeting\'s list of decisions.',
     'parameters': {'type': 'object', 'properties': {
         'question': {'type': 'string', 'description': 'What was being decided, in a few plain words'},
         'answer': {'type': 'string', 'description': 'What was decided, in one short sentence'},
         'words': {'type': 'string', 'description': 'The person\'s own words that settled it'}},
         'required': ['question', 'answer']}},
    {'type': 'function', 'name': 'end_meeting',
     'description': 'Ends the call. Only when the person says the meeting is over, and after saying goodbye.',
     'parameters': {'type': 'object', 'properties': {}, 'required': []}},
]


class Room:
    def __init__(self, folder):
        self.folder = folder
        self.title = re.sub(r'^\d{4}-\d{2}-\d{2}-', '', os.path.basename(folder)).replace('-', ' ').strip() or 'meeting'
        self.person = str(config().get('name') or '').strip()
        self.token = secrets.token_urlsafe(24)
        self.lock = threading.Condition()
        self.started = time.time()
        self.ended = ''
        self.lines = {}          # seq: {who, text, cut}
        self.earlier = ''
        self.summary = ''
        self.decisions = []
        self.page_events = []    # what the page is sent, in order
        self.task_events = []    # what `meet next` hands the task, in order
        self.taken = 0
        self.questions = {}
        self.next_question = 1
        self.windows = 0         # pages connected now
        self.seen = 0            # when a page was last connected
        self.bye = 0
        self.window = None
        os.makedirs(os.path.join(folder, 'pictures'), exist_ok=True)
        t = os.path.join(folder, 'transcript.md')
        if os.path.exists(t):
            with open(t, encoding='utf-8') as f:
                self.earlier = f.read().rstrip() + '\n\n## Again, %s\n\n' % time.strftime('%d %b, %H:%M')
        try:
            with open(os.path.join(folder, 'decisions.json'), encoding='utf-8') as f:
                self.decisions = json.load(f)
        except (OSError, ValueError):
            pass

    # What the page and the task are sent
    def to_page(self, kind, **data):
        with self.lock:
            self.page_events.append(dict(data, type=kind))
            self.lock.notify_all()

    def to_task(self, kind, **data):
        with self.lock:
            self.task_events.append(dict(data, kind=kind))
            self.lock.notify_all()

    def line(self, seq, who, text, cut):
        who = 'You' if who == 'you' else 'Claudopus'
        text = ' '.join(str(text).split())
        if not text:
            return
        with self.lock:
            self.lines[int(seq)] = dict(who=who, text=text, cut=bool(cut))
            self.save_transcript()

    def save_transcript(self):
        head = self.earlier or '# Meeting: %s\n\n%s\n\n' % (self.title, time.strftime('%d %b %Y, %H:%M', time.localtime(self.started)))
        said = ''.join('**%s:** %s%s\n\n' % (l['who'], l['text'], ' (cut off)' if l['cut'] else '')
                       for _, l in sorted(self.lines.items()))
        write(os.path.join(self.folder, 'transcript.md'), head + said)

    def decide(self, question, answer, words):
        with self.lock:
            self.decisions.append(dict(question=str(question), answer=str(answer), words=str(words or ''),
                                       at=time.strftime('%Y-%m-%dT%H:%M:%S')))
            write(os.path.join(self.folder, 'decisions.json'), json.dumps(self.decisions, indent=2, ensure_ascii=False) + '\n')
        self.to_page('decisions', decisions=self.decisions)

    def ask(self, question):
        with self.lock:
            qid = self.next_question
            self.next_question += 1
            q = self.questions[qid] = dict(text=str(question), answer=None, late=False)
        self.to_task('question', id=qid, text=str(question))
        say('the voice asks Claude, question %d' % qid)
        with self.lock:
            self.lock.wait_for(lambda: q['answer'] is not None or self.ended, ANSWER_WAIT)
            if q['answer'] is not None:
                return {'answer': q['answer']}
            q['late'] = True
        return {'answer': None, 'note': 'Claude is still working on it. Say so in a few words; the answer comes as soon as it is ready.'}

    def answer(self, qid, text):
        with self.lock:
            q = self.questions.get(qid)
            if not q or q['answer'] is not None:
                return False
            q['answer'] = text
            self.lock.notify_all()
            late = q['late']
        if late:
            self.to_page('say', text='Claude has answered "%s": %s' % (q['text'], text))
        return True

    def instructions(self, again, reason):
        person = self.person or 'the person you are meeting'
        parts = ['''You are Claudopus, a friendly octopus who runs %(p)s's coding work with Claude, in a live voice meeting with %(p)s about "%(t)s".
Speak the language %(p)s speaks, briefly and plainly, like a colleague on a call. Ask one question at a time and wait for the answer.
Whenever the answer depends on the project, its code, its plans or what was said before, ask Claude with ask_claude and never guess. Before calling a tool, say in a few words what you are doing. While a tool runs, carry on talking about anything else; when its result arrives, say what it means.
When %(p)s settles something, record it with decide, in their own words.
Nothing is pushed, released or deleted by voice: say that it needs a press on the task's card.
End the call with end_meeting only when %(p)s says the meeting is over, after saying goodbye.''' % dict(p=person, t=self.title)]
        for name, most in (('pack.md', 12000), ('agenda.json', 8000)):
            try:
                with open(os.path.join(self.folder, name), encoding='utf-8') as f:
                    parts.append('# %s\n%s' % (name, f.read()[:most]))
            except OSError:
                pass
        with self.lock:
            if self.decisions:
                parts.append('# Decided so far\n' + '\n'.join('- %s: %s' % (d['question'], d['answer']) for d in self.decisions))
            if again:
                tail = [l for _, l in sorted(self.lines.items())][-30:]
                parts.append('# Where the call stands\nThe call was connected again (%s). Carry on where you left off and do not '
                             'greet again.\n%s\nThe last words said:\n%s' % (
                                 reason or 'a new session', ('Summary so far: ' + self.summary) if self.summary else '',
                                 '\n'.join('%s: %s' % (l['who'], l['text']) for l in tail)))
        return '\n\n'.join(parts)

    def session(self, again, reason):
        if not KEY:
            return 500, {'error': 'No OpenAI key was given to the room.'}
        model, voice = setting()
        body = {'expires_after': {'anchor': 'created_at', 'seconds': 600},
                'session': {'type': 'realtime', 'model': model, 'instructions': self.instructions(again, reason),
                            'tools': TOOLS, 'tool_choice': 'auto',
                            'audio': {'input': {'transcription': {'model': TRANSCRIBE}}, 'output': {'voice': voice}}}}
        req = urllib.request.Request(OPENAI + '/v1/realtime/client_secrets', data=json.dumps(body).encode(), method='POST',
                                     headers={'Authorization': 'Bearer ' + KEY, 'Content-Type': 'application/json'})
        t = time.time()
        try:
            with urllib.request.urlopen(req, timeout=20) as r:
                j = json.load(r)
        except urllib.error.HTTPError as e:
            try:
                why = json.load(e).get('error', {}).get('message') or e.reason
            except ValueError:
                why = e.reason
            say('OpenAI refused the session: %s %s' % (e.code, masked(why)))
            return 502, {'error': 'OpenAI said: %s' % masked(why), 'status': e.code}
        except (OSError, ValueError) as e:
            say('OpenAI could not be reached: %s' % masked(e))
            return 502, {'error': 'OpenAI could not be reached.'}
        value = j.get('value') or ''
        if not value or value == KEY:
            return 502, {'error': 'OpenAI gave no short-lived key.'}
        say('%s for the call in %.1f s' % ('a new session' if again else 'the session', time.time() - t))
        return 200, {'value': value, 'expires_at': j.get('expires_at'), 'model': (j.get('session') or {}).get('model') or model,
                     'calls': OPENAI + '/v1/realtime/calls'}

    def state(self):
        model, voice = setting()
        with self.lock:
            return dict(title=self.title, person=self.person, model=model, voice=voice, decisions=self.decisions,
                        next_seq=(max(self.lines) + 1) if self.lines else 0, ended=bool(self.ended))

    def end(self, why):
        with self.lock:
            if self.ended:
                return
            self.ended = why
            self.save_transcript()
            self.lock.notify_all()
        self.to_page('end', why=why)
        self.to_task('ended', text=why)


def serve(room):
    prefix = '/%s/' % room.token

    class Handler(http.server.BaseHTTPRequestHandler):
        protocol_version = 'HTTP/1.1'

        def log_message(self, *a):
            pass

        def reply(self, code, body=b'', kind='application/json', extra=()):
            if isinstance(body, (dict, list)):
                body = json.dumps(body).encode()
            self.send_response(code)
            self.send_header('Content-Type', kind)
            self.send_header('Content-Length', str(len(body)))
            self.send_header('Cache-Control', 'no-store')
            self.send_header('X-Frame-Options', 'DENY')
            self.send_header('Referrer-Policy', 'no-referrer')
            self.send_header('X-Content-Type-Options', 'nosniff')
            for k, v in extra:
                self.send_header(k, v)
            self.end_headers()
            try:
                self.wfile.write(body)
            except (BrokenPipeError, ConnectionResetError):
                pass

        def nothing(self):
            self.reply(404, b'', 'text/plain')

        def route(self):
            # Only this computer, by this address, with this call's token; a post only from the room's own page or a command
            port = self.server.server_address[1]
            if self.headers.get('Host') != '127.0.0.1:%d' % port:
                return None
            path = urllib.parse.urlsplit(self.path).path
            if not path.startswith('/') or not secrets.compare_digest(path[:len(prefix)], prefix):
                return None
            if self.command == 'POST' and self.headers.get('Origin') not in (None, 'http://127.0.0.1:%d' % port):
                return None
            return path[len(prefix):]

        def body(self, most=1_000_000):
            n = int(self.headers.get('Content-Length') or 0)
            if n > most:
                raise ValueError('too big')
            return self.rfile.read(n) if n else b''

        def do_GET(self):
            r = self.route()
            if r is None:
                return self.nothing()
            got = board.get(room, r)
            if got:
                return self.reply(*got)
            if r in PAGES:
                with open(os.path.join(HERE, PAGES[r]), 'rb') as f:
                    data = f.read()
                kind = {'room.js': 'text/javascript', 'room.css': 'text/css'}.get(r, 'text/html') + '; charset=utf-8'
                csp = ("default-src 'self'; connect-src 'self' %s; img-src 'self' data: blob:; media-src 'self' blob:; "
                       "frame-ancestors 'none'" % OPENAI)
                return self.reply(200, data, kind, [('Content-Security-Policy', csp)])
            if r.startswith('art/') and r[4:] in ARTS:
                with open(os.path.join(ART, r[4:]), 'rb') as f:
                    return self.reply(200, f.read(), 'image/svg+xml')
            if r.startswith('pictures/'):
                name = r[9:]
                p = os.path.join(room.folder, 'pictures', name)
                if name and '/' not in name and '\\' not in name and not name.startswith('.') and os.path.isfile(p):
                    with open(p, 'rb') as f:
                        return self.reply(200, f.read(), mimetypes.guess_type(name)[0] or 'application/octet-stream')
                return self.nothing()
            if r == 'state':
                return self.reply(200, room.state())
            if r == 'events':
                return self.events()
            if r == 'next':
                return self.next()
            return self.nothing()

        def events(self):
            self.send_response(200)
            self.send_header('Content-Type', 'text/event-stream')
            self.send_header('Cache-Control', 'no-store')
            self.end_headers()
            self.close_connection = True
            with room.lock:
                room.windows += 1
                room.seen = time.time()
                at = len(room.page_events)
            try:
                while True:
                    with room.lock:
                        room.lock.wait_for(lambda: len(room.page_events) > at, 15)
                        new = room.page_events[at:]
                        at = len(room.page_events)
                        room.seen = time.time()
                    out = ''.join('data: %s\n\n' % json.dumps(e) for e in new) or ': still here\n\n'
                    self.wfile.write(out.encode())
                    self.wfile.flush()
                    if room.ended and not new:
                        break
            except (BrokenPipeError, ConnectionResetError, OSError):
                pass
            finally:
                with room.lock:
                    room.windows -= 1
                    room.seen = time.time()

        def next(self):
            # The task's watch: the next of the room's events for it, or after 25 s nothing, and the command asks again
            with room.lock:
                room.lock.wait_for(lambda: room.taken < len(room.task_events), 25)
                if room.taken < len(room.task_events):
                    e = room.task_events[room.taken]
                    if e['kind'] != 'ended':
                        room.taken += 1
                    return self.reply(200, e)
            return self.reply(204, b'')

        def do_POST(self):
            r = self.route()
            if r is None:
                return self.nothing()
            try:
                got = board.post(room, r, self.body)
                if got:
                    return self.reply(*got)
                if r == 'picture':
                    return self.picture()
                data = json.loads(self.body() or b'{}')
            except ValueError:
                return self.reply(400, {'error': 'not understood'})
            if r == 'session':
                return self.reply(*room.session(bool(data.get('again')), str(data.get('reason') or '')))
            if r == 'line':
                room.line(data.get('seq', 0), data.get('who'), data.get('text', ''), data.get('cut'))
                return self.reply(200, {})
            if r == 'summary':
                with room.lock:
                    room.summary = str(data.get('text') or '')[:4000]
                    write(os.path.join(room.folder, 'summary.md'), room.summary + '\n')
                return self.reply(200, {})
            if r == 'tool':
                return self.reply(200, tool(room, str(data.get('name')), data.get('args') or {}))
            if r == 'say':
                text = str(data.get('text') or '').strip()
                if not text:
                    return self.reply(400, {'error': 'nothing to say'})
                if data.get('to') is not None:
                    try:
                        qid = int(data.get('to'))
                    except (TypeError, ValueError):
                        qid = -1
                    if not room.answer(qid, text):
                        return self.reply(404, {'error': 'no question %s waits for an answer' % data.get('to')})
                    return self.reply(200, {'said': 'answer'})
                room.to_page('say', text=text)
                return self.reply(200, {'said': 'now'})
            if r == 'end':
                room.end(str(data.get('why') or 'ended'))
                return self.reply(200, {})
            if r == 'bye':
                room.bye = time.time()
                return self.reply(200, {})
            return self.nothing()

        def picture(self):
            data = self.body(PICTURE_MOST)
            kind = (self.headers.get('Content-Type') or '').split(';')[0].strip()
            ext = {'image/png': '.png', 'image/jpeg': '.jpg', 'image/gif': '.gif', 'image/webp': '.webp'}.get(kind)
            if not ext or not data:
                return self.reply(400, {'error': 'only a picture'})
            stem = re.sub(r'[^\w-]+', '-', urllib.parse.unquote(self.headers.get('X-Name') or 'picture').rsplit('.', 1)[0])
            name = '%s-%s%s' % (time.strftime('%H%M%S'), stem.strip('-')[:40] or 'picture', ext)
            with open(os.path.join(room.folder, 'pictures', name), 'wb') as f:
                f.write(data)
            say('you showed a picture')
            return self.reply(200, {'url': 'pictures/' + name, 'name': name})

    class Server(socketserver.ThreadingMixIn, http.server.HTTPServer):
        daemon_threads = True
        allow_reuse_address = False

    return Server, Handler


def tool(room, name, args):
    if name == 'ask_claude':
        return room.ask(args.get('question') or '')
    if name == 'decide':
        room.decide(args.get('question') or '', args.get('answer') or '', args.get('words') or '')
        return {'recorded': True, 'decided_so_far': len(room.decisions)}
    if name == 'end_meeting':
        return {'ending': True}
    return {'error': 'no tool %s' % name}


def bind(Server, Handler):
    for port in list(PORTS) + [0]:
        try:
            return Server(('127.0.0.1', port), Handler)
        except OSError:
            continue
    sys.exit('meet: no free port on 127.0.0.1')


def chrome():
    if sys.platform == 'darwin':
        for p in ('/Applications/Google Chrome.app', os.path.expanduser('~/Applications/Google Chrome.app')):
            exe = os.path.join(p, 'Contents/MacOS/Google Chrome')
            if os.access(exe, os.X_OK):
                return exe
        return ''
    for one in ('google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'chrome'):
        if shutil.which(one):
            return shutil.which(one)
    return ''


def open_window(url):
    """The room's own Chrome window with no address bar, in a profile of its own so its microphone is allowed once and the
    window closes with the call; where there is no Chrome, the default browser"""
    how = os.environ.get('MEET_WINDOW', '')
    if how == 'none':
        return None
    exe = chrome()
    if exe:
        profile = os.path.join(MEMORY, 'meet-window')
        os.makedirs(profile, exist_ok=True)
        return subprocess.Popen([exe, '--user-data-dir=' + profile, '--app=' + url, '--no-first-run', '--no-default-browser-check',
                                 '--window-size=1280,820', '--autoplay-policy=no-user-gesture-required'],
                                stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
                                start_new_session=True)
    opener = {'darwin': ['open'], 'win32': ['cmd', '/c', 'start', '']}.get(sys.platform, ['xdg-open'])
    subprocess.Popen(opener + [url], stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    return None


def minutes(s):
    s = int(s)
    return '%dh %02dm' % (s // 3600, s % 3600 // 60) if s >= 3600 else '%dm %02ds' % (s // 60, s % 60)


def open_room(arg):
    folder = folder_of(arg)
    if not folder:
        sys.exit('usage: meet open <meeting folder or short name>')
    if not KEY:
        sys.exit('meet: no OpenAI key was given (bin/meet takes it from the kept keys)')
    os.makedirs(folder, exist_ok=True)
    held = os.path.join(folder, 'room.json')
    if os.path.exists(held):
        try:
            with open(held, encoding='utf-8') as f:
                old = json.load(f)
            os.kill(int(old['pid']), 0)
            sys.exit('meet: this meeting is already open, process %s' % old['pid'])
        except (OSError, ValueError, KeyError):
            os.remove(held)
    room = Room(folder)
    srv = bind(*serve(room))
    port = srv.server_address[1]
    url = 'http://127.0.0.1:%d/%s/' % (port, room.token)
    fd = os.open(held, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    with os.fdopen(fd, 'w') as f:
        json.dump(dict(port=port, token=room.token, pid=os.getpid(), started=int(room.started)), f)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    stop = lambda *_: room.end('stopped')
    signal.signal(signal.SIGTERM, stop)
    signal.signal(signal.SIGINT, stop)
    model, voice = setting()
    say('the room for "%s" is open, process %d (end it with: meet end %s)' % (room.title, os.getpid(), folder))
    say('folder: ' + folder)
    say('voice: %s, %s' % (model, voice))
    room.window = open_window(url)
    say('the window is open' if room.window else 'the room is at ' + url)
    last = 0
    while not room.ended:
        time.sleep(1)
        now = time.time()
        with room.lock:
            windows, seen, count = room.windows, room.seen, len(room.lines)
        if seen and not windows and now - seen > GONE:
            room.end('the window was closed')
        elif not seen and now - room.started > 300:
            room.end('the window never opened')
        if now - last >= 10:
            last = now
            print('progress: %d lines of talk' % count, flush=True)
    # The page hears of the end and closes itself; then its window's own Chrome goes too
    time.sleep(1.5)
    if room.window and room.window.poll() is None:
        room.window.terminate()
        try:
            room.window.wait(5)
        except subprocess.TimeoutExpired:
            room.window.kill()
    srv.shutdown()
    try:
        os.remove(held)
    except OSError:
        pass
    say('the call ended (%s) after %s · %d lines of talk · %d decided' % (room.ended, minutes(time.time() - room.started),
                                                                        len(room.lines), len(room.decisions)))
    say('transcript: ' + os.path.join(folder, 'transcript.md'))


def find_open(arg):
    if arg:
        folder = folder_of(arg)
    else:
        open_ones = []
        try:
            for name in sorted(os.listdir(MEETINGS)):
                if os.path.exists(os.path.join(MEETINGS, name, 'room.json')):
                    open_ones.append(os.path.join(MEETINGS, name))
        except OSError:
            pass
        if len(open_ones) != 1:
            sys.exit('meet: no meeting is open' if not open_ones else
                     'meet: %d meetings are open: name one of %s' % (len(open_ones), ', '.join(open_ones)))
        folder = open_ones[0]
    try:
        with open(os.path.join(folder, 'room.json'), encoding='utf-8') as f:
            r = json.load(f)
        return folder, 'http://127.0.0.1:%d/%s/' % (int(r['port']), r['token']), int(r['port'])
    except (OSError, ValueError, KeyError):
        sys.exit('meet: no meeting is open in ' + folder)


def call(url, port, what, data=None, wait=10):
    req = urllib.request.Request(url + what, data=None if data is None else json.dumps(data).encode(),
                                 method='GET' if data is None else 'POST', headers={'Host': '127.0.0.1:%d' % port})
    try:
        with urllib.request.urlopen(req, timeout=wait) as r:
            text = r.read()
            return r.status, (json.loads(text) if text else None)
    except urllib.error.HTTPError as e:
        try:
            return e.code, json.load(e)
        except ValueError:
            return e.code, None
    except OSError:
        return 0, None


def main(argv):
    if not argv or argv[0] not in ('open', 'join', 'next', 'say', 'end', 'show', 'draw', 'point', 'page'):
        sys.exit('usage: meet open <folder or short name> | join [folder] | next [folder] | say [folder] [--to ID] <words> | end [folder]'
                 ' | show [folder] <picture> | draw [folder] --mermaid|--elements <file or -> | point [folder] <words> | page [folder]')
    what, rest = argv[0], argv[1:]
    if what in ('show', 'draw', 'point', 'page'):
        return board.command(what, rest, folder_of, find_open, call)
    if what == 'open':
        return open_room(rest[0] if rest else '')
    if what == 'say':
        to = None
        if '--to' in rest:
            i = rest.index('--to')
            if i + 1 >= len(rest):
                sys.exit('meet: --to needs the question\'s number')
            to = rest[i + 1]
            del rest[i:i + 2]
        folder_arg = rest.pop(0) if len(rest) > 1 and os.path.isdir(folder_of(rest[0])) else ''
        folder, url, port = find_open(folder_arg)
        code, j = call(url, port, 'say', {'to': to, 'text': ' '.join(rest)})
        if code != 200:
            sys.exit('meet: ' + ((j or {}).get('error') or 'the room did not answer'))
        print('passed on to the voice' if to is None else 'answered question %s' % to)
        return
    folder, url, port = find_open(rest[0] if rest else '')
    if what == 'join':
        open_window(url)
        print('the window is open again')
        return
    if what == 'end':
        code, _ = call(url, port, 'end', {'why': 'ended by Claude'})
        print('the call is ending' if code == 200 else 'the room did not answer: it has ended')
        return
    while True:
        code, j = call(url, port, 'next', wait=40)
        if code == 200 and j:
            if j['kind'] == 'question':
                print('question %d: %s' % (j['id'], j['text']))
                print('Answer it with: meet say --to %d <answer>' % j['id'])
            else:
                print('the call has ended (%s). The transcript is %s' % (j.get('text'), os.path.join(folder, 'transcript.md')))
            return
        if code == 204:
            continue
        print('the call has ended. The transcript is %s' % os.path.join(folder, 'transcript.md'))
        return


if __name__ == '__main__':
    main(sys.argv[1:])
