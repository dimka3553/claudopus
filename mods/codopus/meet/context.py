# What the voice knows before it says a word, gathered by the room itself as the call opens (and again each time the voice
# connects), never written by a model: what this meeting is about (its about.json, which Meet writes: the plan with its phases and
# to-dos, the to-do or phase it is about, each delivered task's result), the topic's page, and the whole of Codopus besides
# (every topic, every plan and where it stands, the work running now, the newest results), so the person can ask about anything.
# Kept in the meeting's folder as context.md, so the meeting's task reads the same.
#
# And the meeting's own task as Codopus's panel shows it (its to-dos, its note, its commands and its helpers), read from the
# file each chat keeps of its work (live/<chat>.json), found by the meeting's folder on its card; its steps are stream.py's.
import glob, json, os, re, time

PARTS = (('this', 30000), ('topic', 8000), ('topics', 6000), ('plans', 14000), ('running', 5000), ('results', 7000))


def _read(path, most=None):
    try:
        with open(path, encoding='utf-8') as f:
            text = f.read()
    except (OSError, UnicodeDecodeError):
        return ''
    return text[:most] if most else text


def _json(path):
    try:
        return json.loads(_read(path) or 'null')
    except ValueError:
        return None


def slug(name):
    return re.sub(r'[^a-z0-9]+', '-', str(name).lower()).strip('-')


def _cut(text, most):
    text = str(text or '').strip()
    return text if len(text) <= most else text[:most].rsplit(' ', 1)[0] + ' ...'


def _when(at):
    try:
        return time.strftime('%d %b %H:%M', time.localtime(float(at) / (1000 if float(at) > 1e11 else 1)))
    except (TypeError, ValueError, OverflowError):
        return ''


def _plan_lines(plan, focus=None):
    """A plan as lines: its idea, each phase with its to-dos and their stage; the to-dos in focus in full"""
    out = ['Plan "%s" (%s)' % (plan.get('title', ''), plan.get('id', ''))]
    if plan.get('about'):
        out.append(_cut(plan['about'], 3000))
    groups = [p.get('name', '') for p in plan.get('phases') or []]
    items = plan.get('items') or []
    for g in groups + sorted({i.get('group', '') for i in items} - set(groups)):
        phase = next((p for p in plan.get('phases') or [] if p.get('name') == g), {})
        out.append('\n## %s%s' % (g or 'Other', (': ' + phase['about']) if phase.get('about') else ''))
        for i in items:
            if i.get('group', '') != g:
                continue
            mark = {'done': 'done', 'delivered': 'delivered', 'working': 'being built'}.get(i.get('state', ''), 'to do')
            mine = focus and focus(i)
            line = '- [%s] %s%s' % (mark, i.get('text', ''), ' (only you can do this)' if i.get('you') else '')
            if i.get('detail') and (mine or not focus):
                line += '\n  ' + _cut(i['detail'], 2500 if mine else 400).replace('\n', '\n  ')
            out.append(('>> ' + line[2:]) if mine else line)
    return out


def _result_of(root, task_id):
    best = None
    for meta_path in glob.glob(os.path.join(root, 'reports', '*', 'meta.json')):
        m = _json(meta_path) or {}
        if m.get('agent') == task_id and (best is None or (m.get('at') or 0) > (best[0].get('at') or 0)):
            best = (m, os.path.join(os.path.dirname(meta_path), 'report.md'))
    return best[1] if best else ''


def this_meeting(root, folder):
    about = _json(os.path.join(folder, 'about.json')) or {}
    if not about:
        return '', None
    kind, what = about.get('kind', ''), about.get('about', '')
    out = ['What this meeting is about: %s "%s".' % ({'plan': 'the plan', 'phase': 'a phase of the plan', 'todo': 'one to-do of the plan',
                                                       'delivery': 'work that was delivered', 'idea': 'a new idea'}.get(kind, kind),
                                                      about.get('title', ''))]
    # (what the person wrote as they pressed Meet: the meeting is prepared for it, and the voice starts from it)
    wants = ' '.join(str(about.get('context') or '').split())
    if wants:
        out.append('What the person wants from this meeting, in their own words as they pressed Meet: "%s". Start from that.' % _cut(wants, 2000))
    plan = _json(about.get('plan') or '') if about.get('plan') else None
    if isinstance(plan, dict):
        rest = what.split('/', 1)[1] if '/' in what else ''
        focus = (lambda i: i.get('id') == rest) if kind == 'todo' else (lambda i: i.get('group', '') == rest) if kind == 'phase' else None
        out += _plan_lines(plan, focus)
    for t in about.get('tasks') or []:
        report = t.get('result') or _result_of(root, t.get('id', ''))
        out.append('\n# Delivered: %s\n%s' % (t.get('title', ''), _cut(_read(report), 6000) or '(no result written)'))
    return '\n'.join(out), plan if isinstance(plan, dict) else None


def gather(root, folder):
    """The context, as one text with a heading a part"""
    parts = {}
    parts['this'], plan = this_meeting(root, folder)
    topic = (plan or {}).get('topic') or ''
    if topic:
        page = _read(os.path.join(root, 'streams', slug(topic) + '.md'))
        if page:
            parts['topic'] = 'The topic "%s", as its page has it:\n%s' % (topic, page)
    index = _read(os.path.join(root, 'index.md'))
    if index:
        parts['topics'] = 'Every topic Codopus keeps (name | repo | session | state | summary):\n' + index
    plans = []
    for path in sorted(glob.glob(os.path.join(root, 'plans', '*.json')), key=os.path.getmtime, reverse=True):
        p = _json(path)
        if not isinstance(p, dict) or (plan and p.get('id') == plan.get('id')):
            continue
        items = p.get('items') or []
        count = lambda *s: sum(1 for i in items if i.get('state') in s)
        left = [i.get('text', '') for i in items if i.get('state') not in ('done', 'delivered', 'dropped')][:6]
        plans.append('- "%s" (%s): %d to-dos, %d done, %d delivered, %d being built.%s' % (
            p.get('title', ''), p.get('id', ''), len(items), count('done'), count('delivered'), count('working'),
            (' Next: ' + '; '.join(left)) if left else ''))
    if plans:
        parts['plans'] = 'Every other plan, newest first:\n' + '\n'.join(plans)
    running = []
    for path in glob.glob(os.path.join(root, 'live', '*.json')):
        s = _json(path) or {}
        for c in s.get('cards') or []:
            if c.get('meet'):
                continue
            doing = next((i.get('text') for i in c.get('items') or [] if i.get('state') == 'doing'), '')
            note = next((e.get('text') for e in reversed(c.get('entries') or []) if e.get('kind') == 'note'), '')
            running.append('- %s: %s%s' % (c.get('title') or c.get('description') or 'a task', doing or note or c.get('status', ''),
                                           (' (asks: %s)' % c['ask'].get('text', '')) if isinstance(c.get('ask'), dict) else ''))
    if running:
        parts['running'] = 'Work running now in the chats:\n' + '\n'.join(running[:40])
    metas = [m for m in (_json(p) for p in glob.glob(os.path.join(root, 'reports', '*', 'meta.json'))) if isinstance(m, dict)]
    metas.sort(key=lambda m: m.get('at') or 0, reverse=True)
    if metas:
        parts['results'] = 'The newest results, newest first:\n' + '\n'.join(
            '- %s %s: %s' % (_when(m.get('at')), m.get('title', ''), _cut(m.get('gist', ''), 300)) for m in metas[:25])
    heads = {'this': '# This meeting', 'topic': '# Its topic', 'topics': '# All of Codopus: the topics',
             'plans': '# All of Codopus: the plans', 'running': '# All of Codopus: running now', 'results': '# All of Codopus: recent results'}
    return '\n\n'.join('%s\n%s' % (heads[k], _cut(parts[k], most)) for k, most in PARTS if parts.get(k))


def write(root, folder):
    text = gather(root, folder)
    try:
        with open(os.path.join(folder, 'context.md'), 'w', encoding='utf-8') as f:
            f.write(text + '\n')
    except OSError:
        pass
    return text


def tasks(root, chat):
    """A chat's tasks working or waiting now, for the talk window: [{id, title, status, doing}], from its file of its work"""
    if not re.match(r'^[A-Za-z0-9_-]{1,80}$', str(chat or '')):
        return []
    s = _json(os.path.join(root, 'live', chat + '.json')) or {}
    out = []
    for c in s.get('cards') or []:
        if not isinstance(c, dict) or c.get('meet'):
            continue
        status = 'waiting' if isinstance(c.get('ask'), dict) else c.get('status') or 'working'
        if status not in ('working', 'waiting'):
            continue
        items = c.get('items') or []
        at = next((n for n, i in enumerate(items) if i.get('state') == 'doing'), -1)
        note = next((e.get('text') for e in reversed(c.get('entries') or []) if e.get('kind') == 'note'), '')
        if status == 'waiting':
            doing = _cut((c.get('ask') or {}).get('text') or note, 200)
        elif at >= 0:
            doing = 'To-do %d of %d · %s' % (at + 1, len(items), _cut(items[at].get('text', ''), 160))
        else:
            doing = _cut(note, 200)
        out.append({'id': c.get('id') or '', 'title': c.get('title') or c.get('description') or '', 'status': status, 'doing': doing})
    return out


def task(root, folder):
    """The chat's file of its work that lists the meeting's own task, and that task's card: (live, card), or None"""
    want = os.path.realpath(folder)
    for path in glob.glob(os.path.join(root, 'live', '*.json')):
        s = _json(path) or {}
        cards = (s.get('cards') or []) + (s.get('ended') or [])
        mine = next((c for c in cards if isinstance(c.get('meet'), dict) and os.path.realpath(c['meet'].get('folder', '')) == want), None)
        if mine:
            return s, mine
    return None


def card(root, folder):
    """The meeting's own task as the panel shows it, or None while no chat lists it"""
    found = task(root, folder)
    if not found:
        return None
    s, mine = found

    def view(c):
        seen = c.get('seenJobs') or {}
        jobs = []
        for j in c.get('bg') or []:
            k = seen.get(j.get('id'), {})
            jobs.append({'id': j.get('id') or '', 'what': j.get('what') or '', 'latest': k.get('now') or k.get('latest') or '',
                         'done': k.get('done'), 'total': k.get('total'), 'pct': k.get('pct'), 'watch': bool(j.get('isWatch'))})
        note = next((e.get('text') for e in reversed(c.get('entries') or []) if e.get('kind') == 'note'), '')
        return {'id': c.get('id'), 'title': c.get('title') or c.get('description') or '', 'status': c.get('status') or '',
                'items': [{'text': i.get('text', ''), 'state': i.get('state', 'open')} for i in c.get('items') or []],
                'note': note, 'jobs': jobs}
    out = view(mine)
    out['helpers'] = [view(h) for h in s.get('helpers') or [] if h.get('parentId') == mine.get('id')]
    return out
