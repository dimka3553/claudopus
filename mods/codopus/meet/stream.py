# The meeting's own task at work, as its chat reads: every step in order as it happens (what it read, searched, ran and drew,
# and the thinking and words it wrote between them), its helpers' steps among them, the earlier ones kept above. Read from the
# record Claude Code keeps of each task (<config>/projects/<folder>/<chat>/subagents/agent-<id>.jsonl), found through the
# chat's file of its work (live/<chat>.json) by the meeting's folder on the task's card, and followed as it grows.
#
# Each step is {n, at, kind, text, ...}: kind 'told' (what the task was asked or sent), 'thought' (its thinking, where the app
# keeps it), 'said' (its words), 'answer' (what it gave the voice to say), 'todo', 'step' (a tool, with its detail, its output
# once back, and whether it still runs or failed); 'by' names the helper a step is a helper's. A step that changes (its output
# comes back, its command ends) is sent again with the same n.
import calendar, glob, json, os, re, shlex, time

import context

KEPT = 600            # steps the room keeps and shows
TEXT_MOST = 1500      # characters of a thought, words or a message
DETAIL_MOST = 400     # characters of a command or what a tool was given
OUT_MOST = 800        # characters of what a tool gave back
READ_MOST = 8000000   # bytes of a record read at once
LOOK_EVERY = 5        # seconds between looks for the task's record and its helpers'
TALK_BACK = 200000    # bytes of a chat's record read back from its end as a talk opens: its last steps, not its whole history
SKIPPED_TOOLS = ('ToolSearch',)
MEET_VERBS = ('say', 'doing', 'show', 'draw', 'point', 'page', 'screen', 'browse', 'click', 'scroll', 'type', 'decide', 'todo', 'next',
              'open', 'end')
RUNNING = re.compile(r'running in (?:the )?background with ID:\s*(\w+)', re.I)


def _cut(text, most):
    text = str(text or '').strip()
    return text if len(text) <= most else text[:most].rstrip() + ' …'


def _one_line(text):
    return ' '.join(str(text or '').split())


def _name(path):
    return os.path.basename(str(path).rstrip('/\\')) or str(path)


def _at(row):
    try:
        return time.strftime('%H:%M', time.localtime(calendar.timegm(time.strptime(row.get('timestamp', '')[:19], '%Y-%m-%dT%H:%M:%S'))))
    except (ValueError, TypeError, OverflowError):
        return time.strftime('%H:%M')


def _bare(text):
    """What the app adds around a message for the model alone is no part of the chat"""
    text = re.sub(r'<system-reminder[^>]*>[\s\S]*?</system-reminder[^>]*>', '', str(text or ''))
    return text.strip()


def _out_text(content):
    if isinstance(content, str):
        return content
    if isinstance(content, list):
        return '\n'.join(b.get('text', '') if b.get('type') == 'text' else '[a picture]' if b.get('type') == 'image' else ''
                         for b in content if isinstance(b, dict))
    return ''


def _meets(command):
    """Each meet command in a shell line, as (verb, its last words), such as ('say', '<words>')"""
    # (a line's end outside quotes ends a command, as ; does)
    joined, quote, escaped = [], '', False
    for ch in command:
        if escaped:
            escaped = False
        elif ch == '\\' and quote != "'":
            escaped = True
        elif quote:
            quote = '' if ch == quote else quote
        elif ch in '"\'':
            quote = ch
        elif ch == '\n':
            ch = ' ; '
        joined.append(ch)
    command = ''.join(joined)
    try:
        lex = shlex.shlex(command, posix=True, punctuation_chars=True)
        lex.whitespace_split = True
        words = list(lex)
    except ValueError:
        return []
    # (meet named by its path, or through a name given it first, as M=<path>/meet; "$M" say ...)
    names = {'$' + w.split('=', 1)[0] for w in words if re.match(r'^\w+=.*\bmeet$', w)}
    names |= {'${%s}' % n[1:] for n in names}
    out = []
    for i, w in enumerate(words):
        if (w == 'meet' or w.endswith('/meet') or w in names) and i + 1 < len(words) and words[i + 1] in MEET_VERBS:
            rest = []
            for x in words[i + 2:]:
                if x and set(x) <= set(';&|()<>'):
                    break
                rest.append(x)
            given = [x for i2, x in enumerate(rest) if not x.startswith('--') and not (i2 and rest[i2 - 1] == '--to')]
            out.append((words[i + 1], given[-1] if given else ''))
    return out


def step_of(tool, given):
    """One tool call as a step, in the words the panel's Details uses for it (talk.tsx's stepOf)"""
    g = lambda k: given.get(k) if isinstance(given.get(k), str) else ''
    tool = str(tool or '')
    short = re.sub(r'^mcp__[^_]+(?:_[^_]+)*?__', '', tool)
    if tool.endswith('__note'):
        return dict(kind='said', text=_cut(g('text'), TEXT_MOST))
    if tool == 'SubagentHandback' or tool.endswith('__report'):
        return dict(kind='said', text=_cut(g('message'), TEXT_MOST))
    if tool.endswith('__todo'):
        return dict(kind='todo', text='%s: %s' % ({'doing': 'Started', 'done': 'Done', 'dropped': 'Dropped'}.get(g('state'), 'To-do'), g('item')),
                    state=g('state') or 'open')
    if tool in ('Agent', 'Task'):
        return dict(kind='step', tool='Agent', text='Started a helper: ' + (g('description') or 'unnamed'), detail=_cut(g('prompt'), DETAIL_MOST))
    if tool == 'Bash':
        command = g('command')
        meets = _meets(command)
        said = [words for verb, words in meets if verb == 'say' and words]
        if said and len(meets) == 1:
            return dict(kind='answer', text=_cut(said[0], TEXT_MOST))
        text = _one_line(g('description')) or (('meet ' + meets[0][0] + ': ' + meets[0][1]) if meets else '') or 'Ran a command'
        return dict(kind='step', tool='Bash', text=text, detail=_cut(command, DETAIL_MOST), says=[_cut(w, TEXT_MOST) for w in said])
    path = g('file_path') or g('notebook_path')
    if path:
        verb = {'Read': 'Read', 'Edit': 'Changed', 'MultiEdit': 'Changed', 'Write': 'Wrote', 'NotebookEdit': 'Changed'}.get(tool, short)
        return dict(kind='step', tool=tool, text='%s %s' % (verb, _name(path)), detail=_cut(path, DETAIL_MOST))
    if tool == 'Grep':
        return dict(kind='step', tool=tool, text='Searched for ' + _cut(_one_line(g('pattern')), 120), detail=_cut(g('path') or g('glob'), DETAIL_MOST))
    if tool == 'Glob':
        return dict(kind='step', tool=tool, text='Looked for files ' + _cut(g('pattern'), 120), detail=_cut(g('path'), DETAIL_MOST))
    if tool == 'WebFetch':
        return dict(kind='step', tool=tool, text='Read a page', detail=_cut(g('url'), DETAIL_MOST))
    if tool == 'WebSearch':
        return dict(kind='step', tool=tool, text='Searched the web for ' + _cut(g('query'), 120))
    aim = g('description') or g('pattern') or g('query') or g('url') or g('text') or g('message') or g('prompt')
    return dict(kind='step', tool=tool, text=_cut(_one_line(': '.join(x for x in (short.replace('_', ' ').capitalize(), aim) if x)), 160))


class Follow:
    """The records of the meeting's task and its helpers, read as they grow"""

    def __init__(self, path=''):
        self.path = path      # talk mode: the person's own chat's record, followed from near its end
        self.files = {}       # path: {'at': bytes read, 'by': helper title or '', 'told': whether its first message was seen}
        self.steps = []
        self.by_tool = {}     # tool_use_id: step
        self.by_job = {}      # a background command's id: step
        self.n = 0
        self.looked = 0
        self.dropped = 0

    def records(self, root, folder):
        """Where the meeting's task and its helpers keep their records: [(path, helper title or '')]"""
        if self.path:
            return [(self.path, '')] if os.path.isfile(self.path) else []
        found = context.task(root, folder)
        if not found:
            return []
        live, mine = found
        chat, where = live.get('chat') or '', live.get('folder') or ''
        projects = os.path.join(os.path.dirname(os.path.abspath(root)), 'projects')

        def path_of(agent):
            if not chat or not agent:
                return ''
            one = os.path.join(projects, re.sub(r'[^a-zA-Z0-9]', '-', where), chat, 'subagents', 'agent-%s.jsonl' % agent)
            if os.path.isfile(one):
                return one
            near = glob.glob(os.path.join(glob.escape(projects), '*', glob.escape(chat), 'subagents', 'agent-%s.jsonl' % agent))
            return near[0] if near else ''
        out = [(path_of(mine.get('id')), '')]
        for h in live.get('helpers') or []:
            if h.get('parentId') == mine.get('id'):
                out.append((path_of(h.get('id')), h.get('title') or h.get('description') or 'A helper'))
        return [(p, by) for p, by in out if p]

    def add(self, step, by, at, changed):
        self.n += 1
        step = dict(step, n=self.n, at=at)
        if by:
            step['by'] = by
        self.steps.append(step)
        changed[step['n']] = step
        return step

    def row(self, o, by, first, changed):
        kind = o.get('type')
        m = o.get('message') or {}
        content = m.get('content')
        at = _at(o)
        if kind == 'assistant' and isinstance(content, list):
            for b in content:
                if not isinstance(b, dict):
                    continue
                if b.get('type') == 'thinking' and str(b.get('thinking') or '').strip():
                    self.add(dict(kind='thought', text=_cut(b['thinking'], TEXT_MOST)), by, at, changed)
                elif b.get('type') == 'text' and _bare(b.get('text')):
                    self.add(dict(kind='said', text=_cut(_bare(b['text']), TEXT_MOST)), by, at, changed)
                elif b.get('type') == 'tool_use' and b.get('name') not in SKIPPED_TOOLS:
                    s = step_of(b.get('name'), b.get('input') if isinstance(b.get('input'), dict) else {})
                    if self.path and s.get('tool') == 'Agent':
                        s['text'] = s['text'].replace('Started a helper: ', 'Started a task: ', 1)   # (a chat's helpers are its tasks)
                    if s['kind'] == 'step':
                        s['running'] = True
                    says = s.pop('says', [])
                    if s.get('text'):
                        self.by_tool[b.get('id')] = self.add(s, by, at, changed)
                    for words in says:
                        self.add(dict(kind='answer', text=words), by, at, changed)
            return
        if kind != 'user':
            return
        if isinstance(content, str):
            content = [{'type': 'text', 'text': content}]
        if not isinstance(content, list):
            return
        for b in content:
            if not isinstance(b, dict):
                continue
            if b.get('type') == 'tool_result':
                s = self.by_tool.get(b.get('tool_use_id'))
                if not s:
                    continue
                out = _out_text(b.get('content'))
                job = RUNNING.search(out) if s.get('tool') == 'Bash' else None
                if job:
                    s['job'] = job.group(1)
                    self.by_job[s['job']] = s
                else:
                    s.pop('running', None)
                s['out'] = _cut(out, OUT_MOST)
                if b.get('is_error'):
                    s['failed'] = True
                changed[s['n']] = s
            elif b.get('type') == 'text':
                text = str(b.get('text') or '')
                ended = re.search(r'<task-notification>[\s\S]*?</task-notification>', text)
                if ended:
                    note = ended.group(0)
                    tool = re.search(r'<tool-use-id>([^<]+)</tool-use-id>', note)
                    job = re.search(r'<task-id>([^<]+)</task-id>', note)
                    status = re.search(r'<status>([^<]+)</status>', note)
                    s = self.by_tool.get(tool.group(1).strip()) if tool else None
                    s = s or (self.by_job.get(job.group(1).strip()) if job else None)
                    if s:
                        s.pop('running', None)
                        if status and status.group(1).strip() not in ('completed', 'killed'):
                            s['failed'] = True
                        changed[s['n']] = s
                    continue
                text = _bare(text)
                if not text or text.startswith('[SYSTEM NOTIFICATION') or text.startswith('[handback') or text.startswith('<'):
                    continue
                if first and by:
                    continue  # a helper's instructions: its start already shows as a step of the task
                self.add(dict(kind='told', text=_cut(text, TEXT_MOST * 2 if first else TEXT_MOST), first=bool(first)), by, at, changed)

    def start_near_end(self, path):
        """Where a chat's record is read from: the start of a whole row about TALK_BACK bytes from its end"""
        try:
            size = os.path.getsize(path)
            if size <= TALK_BACK:
                return {'at': 0}
            with open(path, 'rb') as h:
                h.seek(size - TALK_BACK)
                got = h.read(TALK_BACK)
            nl = got.find(b'\n')
            return {'at': size - TALK_BACK + nl + 1 if nl >= 0 else size}
        except OSError:
            return {'at': 0}

    def read(self, root, folder):
        """New and changed steps since the last read, in order"""
        now = time.time()
        if now - self.looked >= LOOK_EVERY:
            self.looked = now
            for path, by in self.records(root, folder):
                if path not in self.files:
                    self.files[path] = {'at': 0, 'by': by, 'told': False}
                    if self.path:
                        self.files[path].update(self.start_near_end(path), told=True)
        rows = []
        for path, f in self.files.items():
            try:
                size = os.path.getsize(path)
                if size <= f['at']:
                    continue
                with open(path, 'rb') as h:
                    h.seek(f['at'])
                    got = h.read(min(size - f['at'], READ_MOST))
            except OSError:
                continue
            whole = got.rfind(b'\n') + 1
            if not whole:
                continue
            f['at'] += whole
            for line in got[:whole].splitlines():
                # (the records of each call made to the model are long and are no part of the chat)
                if not line.strip() or line.startswith(b'{"type":"api-') or line.startswith(b'{"type":"data-'):
                    continue
                try:
                    o = json.loads(line)
                except ValueError:
                    continue
                if o.get('type') in ('assistant', 'user') and not o.get('isMeta'):
                    rows.append((o.get('timestamp') or '', len(rows), o, f))
        changed = {}
        for _, _, o, f in sorted(rows, key=lambda r: (r[0], r[1])):
            first = o.get('type') == 'user' and not f['told']
            if first:
                f['told'] = True
            self.row(o, f['by'], first, changed)
        if len(self.steps) > KEPT:
            gone = self.steps[:-KEPT]
            self.dropped += len(gone)
            del self.steps[:-KEPT]
            for s in gone:
                changed.pop(s['n'], None)
            keep = {id(s) for s in self.steps}
            self.by_tool = {k: v for k, v in self.by_tool.items() if id(v) in keep}
            self.by_job = {k: v for k, v in self.by_job.items() if id(v) in keep}
        return [dict(changed[n]) for n in sorted(changed)]


def follow(room, root):
    """Reads what the meeting's task and its helpers did since the last look, and sends the page what is new or changed"""
    if not hasattr(room, 'work'):
        room.work = Follow(getattr(room, 'follow_path', '') if getattr(room, 'talk', False) else '')
    if getattr(room, 'talk', False) and not room.work.path:
        return []
    try:
        new = room.work.read(root, room.folder)
    except Exception as e:  # noqa: BLE001  (the call goes on without the stream)
        new = []
        print('meet: the task\'s work could not be read: %s' % e, flush=True)
    if new:
        with room.lock:
            room.work_shown = [dict(s) for s in room.work.steps]
            dropped = room.work.dropped
        room.to_page('stream', steps=new, dropped=dropped)
    return new


def state(room):
    """What a window that opens now is shown: every step kept so far"""
    with room.lock:
        return dict(stream=list(getattr(room, 'work_shown', [])), stream_dropped=getattr(getattr(room, 'work', None), 'dropped', 0))
