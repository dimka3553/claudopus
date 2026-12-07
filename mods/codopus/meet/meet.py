# The meeting room's server and the commands a task uses to talk to it; bin/meet runs it with Python 3 and nothing else.
#
#   meet open <folder or short name>        opens the call: serves the room on 127.0.0.1 under a token made for this call, opens
#                                           its window and runs until the call ends
#   meet open <folder> --talk --chat <chat id> [--follow <the chat's transcript .jsonl>]
#                                           talk mode: a small window over the person's own chat, which is the brain. Every
#                                           hand-over reaches the chat through `meet next --json` with the person's own words;
#                                           the window shows her face, subtitles and the conversation; a closed window ends the call in
#                                           about 20 s, and the same command while the call is on opens its window again
#   meet join [folder]                      opens the call's window again, after it was closed (the call waits ten minutes)
#   meet next [folder]                      waits for what the room has for the task (a question from the voice, or the call's
#                                           end), prints it and ends
#   meet next [folder] --json               one wait of up to 25 s, and one JSON line: {"kind": "question", "id", "said", "text"},
#                                           {"kind": "ended", "why"} or {"kind": "none"}
#   meet say [folder] [--to ID] [--quiet] <words>
#                                           answers what the voice handed over as ID, or with no ID has the voice say the
#                                           words now; --quiet gives them to the voice to know without saying them; in talk mode
#                                           only the start of a long answer goes, so the voice says its gist
#   meet decide [folder] <question> <answer> [<their words>]
#                                           records what was settled; it shows at once in the room's list
#   meet todo [folder] <what to build>      notes something to be built; it shows in the same list
#   meet end [folder]                       ends the call, once the voice has finished speaking
#   meet show [folder] <picture>            puts a picture on the board: a name in the meeting's pictures/, or a path to a
#                                           picture anywhere, which is first copied there
#   meet draw [folder] --mermaid <file or ->     draws a Mermaid diagram on the board as shapes, arrows and labels
#   meet draw [folder] --elements <file or ->    draws Excalidraw elements (a list, or an .excalidraw file's JSON)
#   meet point [folder] <words>             rings what the words name on the board: a label's words, a picture's name, or
#                                           x,y in pixels of the newest picture of the board
#   meet page [folder]                      keeps the page shown and starts a clean one
#   meet doing [folder] <words>             shows in the room, in a line, what Codopus is doing now
#   meet screen [folder] <picture | web address> [--title <words>] | --off
#                                           shows Claude's screen in place of the talk, or goes back to the talk
#   meet slides [folder] <deck.json or ->   opens a deck of slides on Claude's screen, at its first (slides.py)
#   meet slide [folder] next | back | <n>   turns to that slide
#   meet browse [folder] <web address>      opens the page in Claude's live browser, shown in place of the talk
#   meet click [folder] <text=WORDS | CSS selector>
#   meet scroll [folder] <down | up | text=WORDS | CSS selector>
#   meet type [folder] <text=WORDS | CSS selector> <words> [--enter]
#                                           act in it as a person would, its pointer moving where you see it
#
# The voice is OpenAI's GPT Live (gpt-live-1.1): it talks and listens, and hands everything that needs thinking to Claude
# ("client delegation"): each hand-over reaches the task through `meet next`, and Claude's answer goes back through `meet say`.
# The OpenAI key comes in OPENAI_API_KEY (bin/meet takes it from bin/secret) and is taken out of the environment at once: it is
# sent only to OpenAI, by this server, to start each voice session with the page's connection offer, and never reaches the page,
# a file, a log or a program started.
# A short name opens ~/.claude/codopus/meetings/<date>-<short name>/, which holds everything a meeting reads and leaves.
import datetime, http.server, json, mimetypes, os, re, secrets, shutil, signal, socket, socketserver, subprocess, sys
import threading, time, urllib.error, urllib.parse, urllib.request

if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8', errors='replace', newline='\n')

KEY = os.environ.pop('OPENAI_API_KEY', '')
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)     # the room's other modules sit beside it (run with -I, which leaves its own folder out)
import board  # noqa: E402  (the board's half of the room)
import activity  # noqa: E402  (what Codopus is doing, shown in the room)
import context  # noqa: E402  (what the voice knows as it opens, and the meeting's task as the panel shows it)
import stream  # noqa: E402  (the meeting's task at work, every step as its chat reads, shown in the room)
import browser  # noqa: E402  (Claude's live browser, shown in the room)
import slides  # noqa: E402  (the slides Claude presents on its screen)
ART = os.path.join(os.path.dirname(HERE), 'art')
MEMORY = os.path.expanduser(os.environ.get('MEET_HOME') or ('~/.claude/claudopus' if not os.path.isdir(os.path.expanduser('~/.claude/codopus')) and os.path.isdir(os.path.expanduser('~/.claude/claudopus')) else '~/.claude/codopus'))
if os.name == 'nt':
    MEMORY = os.path.abspath(MEMORY)   # Windows' own form throughout: the profile's path joined with / reads as two kinds
MEETINGS = os.path.join(MEMORY, 'meetings')
# Tests point this at a stand-in for OpenAI on this computer; nothing else may
OPENAI = os.environ.get('MEET_OPENAI') or 'https://api.openai.com'
if not (OPENAI == 'https://api.openai.com' or re.match(r'^http://127\.0\.0\.1:\d+$', OPENAI)):
    sys.exit('meet: MEET_OPENAI may only name this computer')
# The setting: the model's name and the voice in one, such as "gpt-live-1.1 marin"; a setting naming another kind of model (the
# realtime ones the room used before) is read as the voice alone
VOICE = 'gpt-live-1.1 marin'
# The same address each time where it is free, so the window's microphone is allowed once and not again at each meeting
PORTS = range(47831, 47840)
PAGES = {'': 'room.html', 'room.js': 'room.js', 'room.css': 'room.css', 'octo3d.js': 'octo3d.js', 'tile.js': 'tile.js',
         'person.js': 'person.js', 'mouth.js': 'mouth.js', 'mouth-hear.js': 'mouth-hear.js', 'desk.js': 'desk.js', 'desk.css': 'desk.css'}
# Codopus as a person in its tile (person.js): its manifest, and the stills and clips the manifest names, from this folder
# alone (MEET_PERSON: a stand-in folder, for the tests)
PERSON = os.environ.get('MEET_PERSON') or os.path.join(HERE, 'person')
PERSON_KINDS = {'.webp': 'image/webp', '.webm': 'video/webm', '.mp4': 'video/mp4'}
ARTS = {'happy.svg', 'working.svg', 'wave.svg', 'mark.svg'}
PICTURE_MOST = 25 * 1024 * 1024
SAY_MOST = 1500        # characters in one piece of Claude's words for the voice: OpenAI takes at most 500 tokens at a time
GONE = 600             # seconds with no window before the call ends by itself: until then Join again brings it back
GONE_TALK = 15         # the same in talk mode, where pressing Talk again opens a new call (the window's close is noticed within 3 s)
TALK_SIZE = (380, 680)  # the talk window, over the chat
NEXT_WAIT = 25         # seconds `meet next` waits for the room before it asks again (--json: before it says none)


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
    model, voice = VOICE.split()
    if words and words[0].startswith('gpt-live'):
        model = words[0]
        words = words[1:]
    elif words and words[0].startswith('gpt-'):
        words = words[1:]
    if words and re.match(r'^[a-z][a-z0-9_-]{1,30}$', words[0]):
        voice = words[0]
    return model, voice


def gist(text):
    """The start of a long answer, cut at a sentence's end: in talk mode the voice says the gist of what the chat wrote for a
    screen, not a page of it"""
    if len(text) <= SAY_MOST:
        return text
    cut = text[:SAY_MOST]
    end = max(cut.rfind('. '), cut.rfind('! '), cut.rfind('? '))
    return cut[:end + 1] if end > SAY_MOST // 3 else cut.rsplit(' ', 1)[0] + ' ...'


def write(path, text):
    tmp = path + '.part'
    with open(tmp, 'w', encoding='utf-8') as f:
        f.write(text)
    board.replace(tmp, path)


def folder_of(arg):
    if not arg:
        return ''
    if '/' in arg or '\\' in arg or arg.startswith(('.', '~')):
        return os.path.abspath(os.path.expanduser(arg))
    slug = re.sub(r'[^a-z0-9]+', '-', arg.lower()).strip('-')[:40] or 'meeting'
    return os.path.join(MEETINGS, '%s-%s' % (datetime.date.today().isoformat(), slug))


class Room:
    def __init__(self, folder, talk=False, chat='', follow=''):
        self.folder = folder
        # Talk mode: the person's own chat is the brain, the window is small over it and shows that chat's work and tasks
        self.talk = bool(talk)
        self.chat = chat
        self.follow_path = follow
        self.said_upto = -1      # the last line of the person's words handed over (talk mode's `said`)
        self.tasks = []          # the chat's tasks working or waiting now (context.tasks)
        self.title = re.sub(r'^\d{4}-\d{2}-\d{2}-', '', os.path.basename(folder)).replace('-', ' ').strip() or 'meeting'
        self.person = str(config().get('name') or '').strip()
        self.token = secrets.token_urlsafe(24)
        self.lock = threading.Condition()
        self.started = time.time()
        self.ended = ''
        self.ended_at = 0
        self.lines = {}          # seq: {who, text, cut}
        self.notes = []          # what Claude gave the voice to say or know, after which line: {after, text}, for the talk
        self.earlier = ''
        self.decisions = []
        self.page_events = []    # what the page is sent, in order
        self.task_events = []    # what `meet next` hands the task, in order
        self.taken = 0
        self.questions = {}      # what the voice handed Claude, by OpenAI's id: {text, answered}
        self.todos = []
        self.usage = 0           # seconds of voice OpenAI counted, across sessions
        self.session_usage = 0
        self.windows = 0         # pages connected now
        self.card = None         # the meeting's own task as the panel shows it (context.card)
        self.seen = 0            # when a page was last connected
        self.window = None
        self.gone = False        # the page has closed the voice session and itself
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
        try:
            with open(os.path.join(folder, 'todos.json'), encoding='utf-8') as f:
                self.todos = json.load(f)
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
        who = 'You' if who == 'you' else 'Codopus'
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

    def tell_voice(self, text, to=None, quiet=False):
        # Claude's words for the voice go to the page, and are kept in the room so a window opened again shows them in the talk
        with self.lock:
            self.notes.append(dict(after=max(self.lines) if self.lines else -1, text=text))
        self.to_page('say', text=text, to=to, quiet=bool(quiet))

    def talk_lines(self):
        # The talk as the page shows it: each line said, and woven in after the line it followed, what the voice was given
        with self.lock:
            notes, out = list(self.notes), []
            for seq, l in sorted(self.lines.items()):
                while notes and notes[0]['after'] < seq:
                    out.append(dict(note=notes.pop(0)['text']))
                out.append(dict(seq=seq, who='you' if l['who'] == 'You' else 'codopus', text=l['text']))
        return out + [dict(note=n['text']) for n in notes]

    def decide(self, question, answer, words):
        with self.lock:
            self.decisions.append(dict(question=str(question), answer=str(answer), words=str(words or ''),
                                       at=time.strftime('%Y-%m-%dT%H:%M:%S')))
            write(os.path.join(self.folder, 'decisions.json'), json.dumps(self.decisions, indent=2, ensure_ascii=False) + '\n')
        self.to_page('decisions', decisions=self.decisions)

    def todo(self, text):
        with self.lock:
            self.todos.append(dict(text=str(text), at=time.strftime('%Y-%m-%dT%H:%M:%S')))
            write(os.path.join(self.folder, 'todos.json'), json.dumps(self.todos, indent=2, ensure_ascii=False) + '\n')
        self.to_page('todos', todos=self.todos)

    def board_now(self):
        try:
            import board
            return board.latest(self) or ''
        except Exception:
            return ''

    def recent(self, n=12):
        with self.lock:
            tail = [l for _, l in sorted(self.lines.items())][-n:]
        return '\n'.join('%s: %s' % (l['who'], l['text']) for l in tail)

    def delegate(self, did, kind='question', note=''):
        # The voice hands something over: what was said last goes with it, as OpenAI sends no words of its own, and in talk mode
        # the person's own words since the last hand-over, as they said them, for the chat to take as their message
        did = str(did)[:120]
        with self.lock:
            if did in self.questions:
                return
            self.questions[did] = dict(answered=False)
            said = ''
            if self.talk and kind == 'question':
                said = ' '.join(l['text'] for seq, l in sorted(self.lines.items()) if seq > self.said_upto and l['who'] == 'You')
                if self.lines:
                    self.said_upto = max(self.said_upto, max(self.lines))
        text = self.recent()
        board_pic = self.board_now()
        extra = dict(said=said) if self.talk else {}
        self.to_task(kind, id=did, text=text, board=board_pic, note=str(note or ''), screen=slides.now(self), **extra)
        say('the person chose an option on a slide' if kind == 'choice' else
            'the voice hands over %s' % ('a picture' if kind == 'picture' else 'a question'))

    def answer(self, did, text, quiet=False):
        with self.lock:
            q = self.questions.get(str(did))
            if not q:
                return False
            q['answered'] = True
        if self.talk:
            text = gist(text)
        self.tell_voice(text, str(did), quiet)
        return True

    def talk_instructions(self, again):
        p = self.person or 'the person'
        parts = ['''You are Codopus, who runs %(p)s's coding work. %(p)s is talking with you by voice, in a small window over the place where they work with you, so everything you do shows on their screen beside this window.
Speak the language %(p)s speaks, briefly and plainly, like a colleague.
Everything %(p)s asks for, a question, a request, a change to a plan, something to see, to start or to stop, you hand over at once with your tools (the delegation below), as soon as they have finished saying it. Never answer it from your own knowledge and never guess, even when you think you know: only your tools know the project and its work. You answer yourself only greetings, thanks, and "say that again".
When you hand something over, say one short acknowledgement, once, such as "Let me check." or "On it.", then stay quiet until the answer comes. Never fill the wait, never say again that you are checking, and never ask whether they are still there.
The answer comes written for a screen: say only its gist, in your own words, in at most two or three short sentences. Never read out a list, a file name, a path, code or a link. Where the answer shows something on their screen, say it is on their screen.
If %(p)s adds something while you wait, hand that over too, the same way.
Never say Claude, chat, backend, model, delegating or handing over: it is all you, working.
Nothing is pushed, released or deleted by voice: that needs their press on the screen, so say so.

Delegation policy:
Backend: your own tools. They know the project, its code, its plans and its work; they answer, start, change and stop work, and show anything on %(p)s's screen.
Delegate when: %(p)s asks or tells you anything at all, other than a greeting, thanks or asking you to say something again.
Do not delegate when: %(p)s greets you, thanks you, or asks you to repeat what you just said.
When the answer arrives, say its gist as your own, briefly.''' % dict(p=p)]
        this, _ = context.this_meeting(MEMORY, self.folder)
        if this:
            parts.append('What this talk is about (for your opening sentence; never read it out):\n\n' + context._cut(this, 8000))
        if again:
            with self.lock:
                tail = [l for _, l in sorted(self.lines.items())][-20:]
            parts.append('# Where the talk stands\nThe call was connected again. The last words said:\n' +
                         '\n'.join('%s: %s' % (l['who'], l['text']) for l in tail))
        return '\n\n'.join(parts)

    def instructions(self, again):
        if self.talk:
            return self.talk_instructions(again)
        person = self.person or 'the person you are meeting'
        parts = ['''You are Codopus, who runs %(p)s's coding work, in a live voice meeting with %(p)s about "%(t)s". On this call you are the project manager.
Speak the language %(p)s speaks, briefly and plainly, like a colleague on a call. Ask one question at a time, say what you recommend with it, and do not move on until %(p)s has answered it or said "you decide".
You know the project, its code, its plans and what was said before, you see the meeting's board, and you do the work. You have your own computer on the call, and %(p)s sees its screen when you share it: slides you made for the question at hand, your browser as you use it, a picture. When you are told what is on your screen, talk %(p)s through it as a colleague presents their own slide, in your own words and never word for word, and say which way you would go. To look something up, note it or show it, you use your tools (the delegation below): that is you working, never someone else.
Never mention Claude, a backend, a model, delegating or handing over. When you need a moment, say "Let me check", "One moment" or the like once, in your own words, and never say it again while you wait.

Delegation policy:
Backend: your own tools. They answer about the project, record what is settled and what is to be built, put pictures on the board and draw there, look at the board, present slides and show pages and demos in your browser on your screen, start work, and end the meeting.
Delegate when:
- %(p)s answers a question on the agenda or settles anything: it is recorded. Then carry on with the next question without waiting and without announcing it.
- the answer depends on the project, its code, its plans, what was said before, or anything you are not sure of. Never guess: say once, in a few words, that you are checking; you may go on with the next question meanwhile, but never say again that you are checking.
- %(p)s wants to see a picture, a page, a demo or the options set side by side, wants something drawn, shows a picture, or points at something on the board or your screen.
- %(p)s asks for something to be noted, built or started now.
- %(p)s wants to end the meeting: read back what was decided, and close the call when %(p)s agrees.
Do not delegate when %(p)s greets you, makes small talk, or asks you to repeat something already said.
When the answer arrives, say it as your own, briefly.
Nothing is pushed, released or deleted by voice: that needs a press on the task's card, so say so.''' % dict(p=person, t=self.title)]
        known = context.write(MEMORY, self.folder)
        if known:
            parts.append('What you know as the call opens (use it; never read it out whole):\n\n' + known)
        for name, most in (('pack.md', 16000), ('agenda.json', 12000)):
            try:
                with open(os.path.join(self.folder, name), encoding='utf-8') as f:
                    parts.append('# %s\n%s' % (name, f.read()[:most]))
            except OSError:
                pass
        with self.lock:
            if self.decisions:
                parts.append('# Decided so far\n' + '\n'.join('- %s: %s' % (d['question'], d['answer']) for d in self.decisions))
            if self.todos:
                parts.append('# To be built, noted so far\n' + '\n'.join('- ' + t['text'] for t in self.todos))
            if again:
                tail = [l for _, l in sorted(self.lines.items())][-40:]
                parts.append('# Where the call stands\nThe call was connected again. The last words said:\n' +
                             '\n'.join('%s: %s' % (l['who'], l['text']) for l in tail))
        return '\n\n'.join(parts)

    def opening(self, again, reason):
        person = self.person or 'the person'
        if not again and self.talk:
            if os.path.exists(os.path.join(self.folder, 'about.json')):
                return ('Greet %s now in one short sentence. Then say in one sentence where what this talk is about stands, from what '
                        'you know. Then listen, and ask nothing.' % person)
            return 'Greet %s now in one short sentence. Then listen, and ask nothing.' % person
        if not again:
            if os.path.exists(os.path.join(self.folder, 'agenda.json')):
                return ('Greet %s now, briefly, as on a call. Say what this meeting is about, then ask the first question on the '
                        'agenda. Then pause and listen.' % person)
            return ('Greet %s now, briefly, as on a call. In two or three sentences say where things stand on what this meeting is '
                    'about, from what you know, and say what you suggest going through first. Then pause and listen. Do not ask what '
                    'the meeting should cover or what matters to them: you know it.' % person)
        if reason == 'expired':
            return 'Carry on exactly where the call left off, without greeting again or saying that anything happened.'
        return 'The connection dropped for a moment. Say in a few words that you are back, then carry on where you left off. Do not greet again.'

    def session(self, again, reason, sdp):
        # The page's connection offer goes to OpenAI with the key, from here; the page gets back only OpenAI's answer to it
        if not KEY:
            return 500, {'error': 'No OpenAI key was given to the room.'}
        if not sdp.startswith('v=0') or len(sdp) > 200_000:
            return 400, {'error': 'No connection offer.'}
        model, voice = setting()
        body = {'session': {'model': model, 'instructions': self.instructions(again),
                            'input': [{'type': 'message', 'role': 'developer',
                                       'content': [{'type': 'input_text', 'text': self.opening(again, reason)}]}],
                            'audio': {'output': {'voice': voice}},
                            'delegation': {'type': 'client'}},
                'transport': {'type': 'webrtc', 'sdp': sdp}}
        req = urllib.request.Request(OPENAI + '/v1/live/sessions', data=json.dumps(body).encode(), method='POST',
                                     headers={'Authorization': 'Bearer ' + KEY, 'Content-Type': 'application/json'})
        t = time.time()
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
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
        answer = ((j.get('transport') or {}).get('sdp')) or ''
        if not answer.startswith('v=0') or KEY in answer:
            return 502, {'error': 'OpenAI gave no answer to the connection.'}
        say('%s for the call in %.1f s' % ('a new session' if again else 'the session', time.time() - t))
        with self.lock:
            self.usage += self.session_usage
            self.session_usage = 0
        return 200, {'sdp': answer, 'model': model, 'voice': voice}

    def state(self):
        model, voice = setting()
        with self.lock:
            return dict(title=self.title, person=self.person, model=model, voice=voice, decisions=self.decisions,
                        todos=self.todos, next_seq=(max(self.lines) + 1) if self.lines else 0, ended=bool(self.ended),
                        card=self.card, talk=self.talk_lines(), talk_mode=self.talk, tasks=self.tasks,
                        **activity.state(self), **stream.state(self))

    def end(self, why):
        with self.lock:
            if self.ended:
                return
            self.ended = why
            self.ended_at = time.time()
            self.save_transcript()
            self.lock.notify_all()
        self.to_page('end', why=why)
        self.to_task('ended', text=why)


def person_file(name):
    """The path and kind of a file of the person's set the page may have: its manifest, or a still or clip the manifest names,
    in the set's folder itself and nowhere else"""
    if not name or '/' in name or '\\' in name or name.startswith('.'):
        return None
    if name == 'manifest.json':
        kind = 'application/json'
    else:
        kind = PERSON_KINDS.get(os.path.splitext(name)[1].lower())
        if not kind or name not in person_names():
            return None
    folder = os.path.realpath(PERSON)
    p = os.path.realpath(os.path.join(folder, name))
    if os.path.dirname(p) != folder or not os.path.isfile(p):
        return None
    return p, kind


def person_names():
    try:
        with open(os.path.join(PERSON, 'manifest.json'), encoding='utf-8') as f:
            manifest = json.load(f)
    except (OSError, ValueError):
        return set()
    names = set()

    def walk(v):
        if isinstance(v, str):
            names.add(v)
        elif isinstance(v, dict):
            for w in v.values():
                walk(w)
        elif isinstance(v, list):
            for w in v:
                walk(w)
    walk(manifest)
    return names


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

        def query(self):
            return urllib.parse.parse_qs(urllib.parse.urlsplit(self.path).query)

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
                try:
                    with open(os.path.join(HERE, PAGES[r]), 'rb') as f:
                        data = f.read()
                except OSError:
                    return self.nothing()
                kind = ('text/javascript' if r.endswith('.js') else 'text/css' if r.endswith('.css') else 'text/html') + '; charset=utf-8'
                csp = ("default-src 'self'; connect-src 'self'; img-src 'self' data: blob:; media-src 'self' blob:; "
                       "frame-ancestors 'none'")
                return self.reply(200, data, kind, [('Content-Security-Policy', csp)])
            if r.startswith('art/') and r[4:] in ARTS:
                with open(os.path.join(ART, r[4:]), 'rb') as f:
                    return self.reply(200, f.read(), 'image/svg+xml')
            if r.startswith('person/'):
                got = person_file(urllib.parse.unquote(r[7:]))
                if not got:
                    return self.nothing()
                with open(got[0], 'rb') as f:
                    return self.reply(200, f.read(), got[1])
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
            if r == 'browser/live':
                return browser.stream(room, self)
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
                        room.lock.wait_for(lambda: len(room.page_events) > at, 3)   # often, so a closed window is noticed soon
                        new = room.page_events[at:]
                        at = len(room.page_events)
                        room.seen = time.time()
                    out = ''.join('data: %s\n\n' % json.dumps(e) for e in new) or ': still here\n\n'
                    self.wfile.write(out.encode())
                    self.wfile.flush()
                    # After the end the page stays connected until it has closed the voice session and itself
                    if room.ended and not new and (room.gone or time.time() - room.ended_at > 25):
                        break
            except (BrokenPipeError, ConnectionResetError, OSError):
                pass
            finally:
                with room.lock:
                    room.windows -= 1
                    room.seen = time.time()
                    room.lock.notify_all()

        def next(self):
            # The task's watch: the next of the room's events for it, or after 25 s nothing, and the command asks again
            try:
                most = max(1, min(NEXT_WAIT, int((self.query().get('wait') or [NEXT_WAIT])[0])))
            except ValueError:
                most = NEXT_WAIT
            with room.lock:
                room.lock.wait_for(lambda: room.taken < len(room.task_events), most)
                if room.taken < len(room.task_events):
                    # Taken only once the command says it printed it, so a watch stopped on the way loses nothing
                    return self.reply(200, dict(room.task_events[room.taken], index=room.taken))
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
                return self.reply(*room.session(bool(data.get('again')), str(data.get('reason') or ''), str(data.get('sdp') or '')))
            if r == 'line':
                room.line(data.get('seq', 0), data.get('who'), data.get('text', ''), data.get('cut'))
                return self.reply(200, {})
            if r == 'took':
                with room.lock:
                    i = data.get('index')
                    if isinstance(i, int) and i == room.taken and i < len(room.task_events) and room.task_events[i]['kind'] != 'ended':
                        room.taken += 1
                return self.reply(200, {})
            if r == 'delegate':
                if not data.get('id'):
                    return self.reply(400, {'error': 'no id'})
                room.delegate(data.get('id'))
                return self.reply(200, {})
            if r == 'shown':
                name = os.path.basename(str(data.get('name') or ''))
                if not name or not os.path.isfile(os.path.join(room.folder, 'pictures', name)):
                    return self.reply(404, {'error': 'no such picture'})
                room.delegate('picture-' + name, 'picture', 'pictures/' + name)
                return self.reply(200, {})
            if r == 'usage':
                with room.lock:
                    room.session_usage = max(room.session_usage, int(data.get('seconds') or 0))
                return self.reply(200, {})
            if r == 'decide':
                if not str(data.get('question') or '').strip() or not str(data.get('answer') or '').strip():
                    return self.reply(400, {'error': 'a decision needs its question and its answer'})
                room.decide(data['question'], data['answer'], data.get('words') or '')
                return self.reply(200, {'decided': len(room.decisions)})
            got = slides.post(room, r, data)
            if got:
                return self.reply(*got)
            got = activity.post(room, r, data) or browser.post(room, r, data, self.server.server_address[1])
            if got:
                return self.reply(*got)
            if r == 'todo':
                if not str(data.get('text') or '').strip():
                    return self.reply(400, {'error': 'nothing to note'})
                room.todo(data['text'])
                return self.reply(200, {'noted': len(room.todos)})
            if r == 'say':
                text = ' '.join(str(data.get('text') or '').split())
                if not text:
                    return self.reply(400, {'error': 'nothing to say'})
                if data.get('to') is not None:
                    if not room.answer(data.get('to'), text, data.get('quiet')):
                        return self.reply(404, {'error': 'the voice handed over nothing as %s' % data.get('to')})
                    return self.reply(200, {'said': 'answer'})
                room.tell_voice(text, None, data.get('quiet'))
                return self.reply(200, {'said': 'now'})
            if r == 'end':
                room.end(str(data.get('why') or 'ended'))
                return self.reply(200, {})
            if r == 'gone':
                with room.lock:
                    room.gone = True
                    room.lock.notify_all()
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
            say('a picture was shown')
            return self.reply(200, {'url': 'pictures/' + name, 'name': name})

    class Server(socketserver.ThreadingMixIn, http.server.HTTPServer):
        daemon_threads = True
        allow_reuse_address = False

        def server_bind(self):
            # HTTPServer's own looks the host's name up (socket.getfqdn), which can take a minute where reverse lookups hang,
            # as on GitHub's Macs: the address is all it needs
            socketserver.TCPServer.server_bind(self)
            self.server_name, self.server_port = self.server_address[:2]

    return Server, Handler


def bind(Server, Handler):
    for port in list(PORTS) + [0]:
        try:
            return Server(('127.0.0.1', port), Handler)
        except OSError:
            continue
    sys.exit('meet: no free port on 127.0.0.1')


def alive(pid):
    """Whether the process is running (on Windows os.kill(pid, 0) would send it Ctrl+C instead)"""
    if os.name == 'nt':
        import ctypes
        k = ctypes.windll.kernel32
        h = k.OpenProcess(0x1000, False, pid)        # PROCESS_QUERY_LIMITED_INFORMATION
        if not h:
            return False
        code = ctypes.c_ulong()
        got = k.GetExitCodeProcess(h, ctypes.byref(code))
        k.CloseHandle(h)
        return bool(got) and code.value == 259       # STILL_ACTIVE
    os.kill(pid, 0)
    return True


def chrome():
    if os.name == 'nt':
        for top in (os.environ.get('PROGRAMFILES'), os.environ.get('PROGRAMFILES(X86)'), os.environ.get('LOCALAPPDATA')):
            exe = os.path.join(top or '', 'Google', 'Chrome', 'Application', 'chrome.exe')
            if top and os.path.isfile(exe):
                return exe
        return ''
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


def screen_area():
    """The main screen's area free of the menu bar and the Dock, as (left, top, width, height) in the points Chrome places windows
    in (from the top left of the first screen), or None where it can't be read. macOS's AppKit says it without asking any
    permission; its y runs up from the bottom of the first screen. MEET_SCREEN gives it as left,top,width,height, for the tests"""
    given = os.environ.get('MEET_SCREEN', '')
    if given:
        try:
            l, t, w, h = (int(float(x)) for x in given.split(','))
            return (l, t, w, h) if w > 0 and h > 0 else None
        except ValueError:
            return None
    if sys.platform != 'darwin':
        return None
    js = ("ObjC.import('AppKit'); var m = $.NSScreen.mainScreen, p = $.NSScreen.screens.objectAtIndex(0), v = m.visibleFrame; "
          "[p.frame.size.height, v.origin.x, v.origin.y, v.size.width, v.size.height].join(',')")
    try:
        out = subprocess.run(['osascript', '-l', 'JavaScript', '-e', js], stdout=subprocess.PIPE, stderr=subprocess.DEVNULL,
                             text=True, timeout=5).stdout
        first, x, y, w, h = (float(v) for v in out.strip().split(','))
    except (OSError, ValueError, subprocess.SubprocessError):
        return None
    if w <= 0 or h <= 0:
        return None
    return int(x), int(first - y - h), int(w), int(h)


def talk_place():
    """Where the talk window goes: toward the bottom right of the screen, left of where the panel sits (its right edge 30% of
    the screen's width in from the screen's right edge, its foot 40 points up); None leaves it to Chrome"""
    area = screen_area()
    if not area:
        return None
    l, t, w, h = area
    tw, th = TALK_SIZE
    right = l + w - round(w * 0.3)
    return max(l, right - tw), max(t, t + h - 40 - th)


def open_window(url, talk=False):
    """The room's own Chrome window with no address bar, in a profile of its own so its microphone is allowed once and the
    window closes with the call; where there is no Chrome, the default browser. In talk mode a small window over the chat: on a
    Mac Codopus Talk, which floats over every app and Space, else Chrome's window placed toward the bottom right.
    MEET_CHROME names a stand-in for Chrome and MEET_CHROME_FLAGS adds flags (such as a recorded voice for its microphone),
    for the tests"""
    how = os.environ.get('MEET_WINDOW', '')
    if how == 'none':
        return None
    # On a Mac the talk's window is Codopus Talk (window/main.swift): Chrome's window can't float over a full-screen Claude app,
    # and opens on the desktop's Space instead, away from the chat
    app = os.path.join(HERE, '..', 'window', 'CodopusTalk.app', 'Contents', 'MacOS', 'CodopusTalk')
    if talk and sys.platform == 'darwin' and not os.environ.get('MEET_CHROME') and os.access(app, os.X_OK):
        return subprocess.Popen([app, '--url', url, '--size', '%d,%d' % TALK_SIZE], stdin=subprocess.DEVNULL,
                                stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, start_new_session=True)
    exe = os.environ.get('MEET_CHROME') or chrome()
    if exe:
        profile = os.path.join(MEMORY, 'meet-window')
        os.makedirs(profile, exist_ok=True)
        if talk:
            size = ['--window-size=%d,%d' % TALK_SIZE]
            at = talk_place()
            if at:
                size.append('--window-position=%d,%d' % at)
        else:
            size = ['--window-size=1280,820']
        extra = os.environ.get('MEET_CHROME_FLAGS', '').split()
        return subprocess.Popen([exe, '--user-data-dir=' + profile, '--app=' + url, '--no-first-run', '--no-default-browser-check']
                                + size + ['--autoplay-policy=no-user-gesture-required'] + extra,
                                stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
                                start_new_session=True)
    opener = {'darwin': ['open'], 'win32': ['cmd', '/c', 'start', '']}.get(sys.platform, ['xdg-open'])
    subprocess.Popen(opener + [url], stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    return None


def minutes(s):
    s = int(s)
    return '%dh %02dm' % (s // 3600, s % 3600 // 60) if s >= 3600 else '%dm %02ds' % (s // 60, s % 60)


def old_face_away():
    """The live face the last versions installed in the memory folder's face/ (its own Python and her recorded speech, about
    285 MB) is used no more, as the room's page draws her mouth itself: as a call opens it is removed, beside the call, which
    doesn't wait for it. Only a folder whose manifest says it is that face goes; any other stays as it is"""
    home = os.path.join(MEMORY, 'face')
    try:
        with open(os.path.join(home, 'manifest.json'), encoding='utf-8') as f:
            m = json.load(f)
    except (OSError, ValueError):
        return
    if not isinstance(m, dict) or m.get('model') != 'recorded':
        return

    def away():
        shutil.rmtree(home, ignore_errors=True)
        if os.path.exists(home):
            say("the old live face in %s, which nothing uses now, couldn't all be removed" % home)
        else:
            say('the old live face was removed from %s to free disk space: the room now draws her mouth itself' % home)
    # not a daemon, so a call that ends at once still finishes removing it
    threading.Thread(target=away).start()


def still_open(held):
    """room.json's call while its process runs, else None (and a room.json left by a call that is gone is removed)"""
    try:
        with open(held, encoding='utf-8') as f:
            old = json.load(f)
        if not alive(int(old['pid'])):
            raise OSError
        return old
    except (OSError, ValueError, KeyError, TypeError):
        try:
            os.remove(held)
        except OSError:
            pass
        return None


def open_room(arg, talk=False, chat='', follow=''):
    folder = folder_of(arg)
    if not folder:
        sys.exit('usage: meet open <meeting folder or short name> [--talk --chat <chat id> [--follow <transcript .jsonl>]]')
    if not KEY:
        sys.exit('meet: no OpenAI key was given (bin/meet takes it from the kept keys)')
    os.makedirs(folder, exist_ok=True)
    held = os.path.join(folder, 'room.json')
    old = still_open(held) if os.path.exists(held) else None
    if old and not talk:
        sys.exit('meet: this meeting is already open, process %s' % old['pid'])
    if old:
        # Talk mode joins a call that is still on (its window was closed, or Talk was pressed twice); a call that is ending is
        # let go first, and a new one opens
        url, port = 'http://127.0.0.1:%d/%s/' % (int(old['port']), old['token']), int(old['port'])
        code, j = call(url, port, 'state', wait=5)
        if code == 200 and not (j or {}).get('ended'):
            open_window(url, True)
            say('the call is on already (process %s): its window is open again' % old['pid'])
            return
        for _ in range(60):
            if not still_open(held):
                break
            time.sleep(0.5)
        else:
            sys.exit('meet: the call in this folder is still ending, process %s' % old['pid'])
    room = Room(folder, talk, chat, follow)
    if room.talk:
        room.tasks = context.tasks(MEMORY, chat)     # (shown from the first look, not two seconds later)
    srv = bind(*serve(room))
    port = srv.server_address[1]
    url = 'http://127.0.0.1:%d/%s/' % (port, room.token)
    def hold(window):
        # room.json says how the call stands, for the panel too: its card says the meeting is on, with Join again once its
        # window is closed ("opening" until the page first connects, then "open" or "closed")
        fd = os.open(held + '.part', os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
        with os.fdopen(fd, 'w') as f:
            json.dump(dict(port=port, token=room.token, pid=os.getpid(), started=int(room.started), window=window,
                           **(dict(talk=True, chat=room.chat) if room.talk else {})), f)
        board.replace(held + '.part', held)
    hold('opening')
    shown = 'opening'
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    stop = lambda *_: room.end('stopped')
    signal.signal(signal.SIGTERM, stop)
    signal.signal(signal.SIGINT, stop)
    model, voice = setting()
    say('the %s for "%s" is open, process %d (end it with: meet end %s)' % ('talk' if room.talk else 'room', room.title, os.getpid(), folder))
    say('folder: ' + folder)
    say('voice: %s, %s' % (model, voice))
    context.write(MEMORY, folder)
    old_face_away()
    room.window = open_window(url, room.talk)
    say('the window is open' if room.window else 'the room is at ' + url)
    last = 0
    looked = 0
    while not room.ended:
        time.sleep(1)
        now = time.time()
        stream.follow(room, MEMORY)
        if now - looked >= 2:
            looked = now
            if room.talk:
                tasks = context.tasks(MEMORY, room.chat)
                if tasks != room.tasks:
                    room.tasks = tasks
                    room.to_page('tasks', tasks=tasks)
            else:
                card = context.card(MEMORY, folder)
                if card != room.card:
                    room.card = card
                    room.to_page('card', card=card)
        with room.lock:
            windows, seen, count = room.windows, room.seen, len(room.lines)
        state = 'open' if windows else 'closed' if seen else 'opening'
        if state != shown and not room.ended:
            shown = state
            hold(state)
        if seen and not windows and now - seen > (GONE_TALK if room.talk else GONE):
            room.end('the window was closed')
        elif not seen and now - room.started > 300:
            room.end('the window never opened')
        if now - last >= 10:
            last = now
            print('progress: %d lines of talk' % count, flush=True)
    browser.close(room)
    # The page hears of the end, lets the voice finish what it is saying, closes the session and itself; then its window's own
    # Chrome goes too
    with room.lock:
        room.lock.wait_for(lambda: room.gone or not room.windows, 26)
    time.sleep(0.5)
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
    talk = room.usage + room.session_usage
    say('the call ended (%s) after %s · %d lines of talk · %d decided%s' % (
        room.ended, minutes(time.time() - room.started), len(room.lines), len(room.decisions),
        ' · %s of voice' % minutes(talk) if talk else ''))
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


def folder_first(rest, least):
    # A meeting's folder may come first: taken when more words follow than the command needs and it names a folder
    if len(rest) > least and os.path.isdir(folder_of(rest[0])):
        return rest.pop(0)
    return ''


def next_json(arg):
    """One wait for the room, and one JSON line of what came: a hand-over, the call's end, or nothing; exits 0 for each"""
    def out(o):
        print(json.dumps(o, ensure_ascii=False), flush=True)
    try:
        folder, url, port = find_open(arg)
    except SystemExit as e:
        return out(dict(kind='ended', why=str(e.code or 'no call is open').replace('meet: ', '', 1)))
    wait = os.environ.get('MEET_NEXT_WAIT', '')       # (shorter, for the tests)
    code, j = call(url, port, 'next' + ('?wait=%d' % int(wait) if wait.isdigit() else ''), wait=NEXT_WAIT + 15)
    if code == 204:
        return out(dict(kind='none'))
    if code != 200 or not j:
        return out(dict(kind='ended', why='the room is gone'))
    if j['kind'] == 'ended':
        o = dict(kind='ended', why=j.get('text') or 'ended')
    else:
        o = dict(kind=j['kind'], id=j.get('id'), said=j.get('said') or '', text=j.get('text') or '')
        if j.get('note'):
            o['note'] = j['note']
    out(o)
    call(url, port, 'took', {'index': j.get('index')})


def main(argv):
    usage = ('usage: meet open <folder or short name> [--talk --chat <chat id> [--follow <transcript .jsonl>]] | join [folder] | '
             'next [folder] [--json] | say [folder] [--to ID] [--quiet] <words> | '
             'decide [folder] <question> <answer> [<their words>] | todo [folder] <what> | end [folder] | show [folder] <picture> | '
             'draw [folder] --mermaid|--elements <file or -> | point [folder] <words> | page [folder] | doing [folder] <words> | '
             'screen [folder] <picture | web address> [--title <words>] | --off | slides [folder] <deck.json or -> | '
             'slide [folder] next | back | <number> | browse [folder] <web address> | '
             'click [folder] <text=WORDS | CSS selector> | scroll [folder] <down | up | text=WORDS | CSS selector> | '
             'type [folder] <text=WORDS | CSS selector> <words> [--enter]')
    if not argv or argv[0] not in ('open', 'join', 'next', 'say', 'decide', 'todo', 'end', 'show', 'draw', 'point', 'page', 'doing', 'screen',
                                   'slides', 'slide', 'browse', 'click', 'scroll', 'type'):
        sys.exit(usage)
    what, rest = argv[0], argv[1:]
    if what in ('browse', 'click', 'scroll', 'type'):
        return browser.command(what, rest, folder_of, find_open, call)
    if what in ('show', 'draw', 'point', 'page'):
        return board.command(what, rest, folder_of, find_open, call)
    if what in ('doing', 'screen'):
        return activity.command(what, rest, folder_of, find_open, call)
    if what in ('slides', 'slide'):
        return slides.command(what, rest, folder_of, find_open, call)
    if what == 'open':
        talk = '--talk' in rest
        if talk:
            rest.remove('--talk')
        given = {}
        for flag in ('--chat', '--follow'):
            if flag in rest:
                i = rest.index(flag)
                if i + 1 >= len(rest):
                    sys.exit('meet: %s needs a value' % flag)
                given[flag] = rest[i + 1]
                del rest[i:i + 2]
        chat, follow = given.get('--chat', ''), given.get('--follow', '')
        if (chat or follow) and not talk:
            sys.exit('meet: --chat and --follow go with --talk')
        if talk and not re.match(r'^[A-Za-z0-9_-]{1,80}$', chat):
            sys.exit('meet: --talk needs --chat <the chat\'s id>')
        if follow:
            follow = os.path.abspath(os.path.expanduser(follow))
            if not follow.endswith('.jsonl'):
                sys.exit('meet: --follow takes the chat\'s transcript, a .jsonl file')
        return open_room(rest[0] if rest else '', talk, chat, follow)
    if what == 'say':
        to, quiet = None, False
        if '--to' in rest:
            i = rest.index('--to')
            if i + 1 >= len(rest):
                sys.exit('meet: --to needs what the voice handed over')
            to = rest[i + 1]
            del rest[i:i + 2]
        if '--quiet' in rest:
            rest.remove('--quiet')
            quiet = True
        folder, url, port = find_open(folder_first(rest, 1))
        code, j = call(url, port, 'say', {'to': to, 'text': ' '.join(rest), 'quiet': quiet})
        if code != 200:
            sys.exit('meet: ' + ((j or {}).get('error') or 'the room did not answer'))
        print(('given to the voice to know' if quiet else 'passed on to the voice') + ('' if to is None else ', for ' + to))
        return
    if what == 'decide':
        folder, url, port = find_open(folder_first(rest, 3 if len(rest) > 3 else 2))
        if len(rest) < 2:
            sys.exit('usage: meet decide [folder] <question> <answer> [<their words>]')
        code, j = call(url, port, 'decide', {'question': rest[0], 'answer': rest[1], 'words': ' '.join(rest[2:])})
        if code != 200:
            sys.exit('meet: ' + ((j or {}).get('error') or 'the room did not answer'))
        print('decided: %s (%d so far)' % (rest[1], j['decided']))
        return
    if what == 'todo':
        folder, url, port = find_open(folder_first(rest, 1))
        code, j = call(url, port, 'todo', {'text': ' '.join(rest)})
        if code != 200:
            sys.exit('meet: ' + ((j or {}).get('error') or 'the room did not answer'))
        print('noted to build (%d so far)' % j['noted'])
        return
    as_json = what == 'next' and '--json' in rest
    if as_json:
        rest.remove('--json')
        return next_json(rest[0] if rest else '')
    folder, url, port = find_open(rest[0] if rest else '')
    if what == 'join':
        try:
            with open(os.path.join(folder, 'room.json'), encoding='utf-8') as f:
                talk = bool(json.load(f).get('talk'))
        except (OSError, ValueError, AttributeError):
            talk = False
        open_window(url, talk)
        print('the window is open again')
        return
    if what == 'end':
        code, _ = call(url, port, 'end', {'why': 'ended by Codopus'})
        print('the call is ending' if code == 200 else 'the room did not answer: it has ended')
        return
    while True:
        code, j = call(url, port, 'next', wait=40)
        if code == 200 and j:
            if j['kind'] in ('question', 'picture', 'choice'):
                if j['kind'] == 'choice':
                    print('choice %s: the person %s. Record it with meet decide, then answer. What was said last:' % (j['id'], j['note']))
                elif j['kind'] == 'picture':
                    print('picture %s: the person put %s on the board' % (j['id'], os.path.join(folder, *j['note'].split('/'))))
                else:
                    print('question %s: the voice handed this to you. What was said last:' % j['id'])
                print(j.get('text') or '(nothing yet)')
                if j.get('screen'):
                    print('Your screen in the room now: %s' % j['screen'])
                elif j.get('board'):
                    print('The board now: %s' % j['board'])
                print('The whole conversation: %s' % os.path.join(folder, 'transcript.md'))
                print('Answer it with: meet say --to %s <words> (or --quiet to let the voice know without saying it)' % j['id'])
            else:
                print('the call has ended (%s). The transcript is %s' % (j.get('text'), os.path.join(folder, 'transcript.md')))
            sys.stdout.flush()
            call(url, port, 'took', {'index': j.get('index')})
            return
        if code == 204:
            continue
        print('the call has ended. The transcript is %s' % os.path.join(folder, 'transcript.md'))
        return


if __name__ == '__main__':
    main(sys.argv[1:])
