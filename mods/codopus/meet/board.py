# The meeting room's whiteboard: what the room's server keeps of it, and the commands Claude runs on it.
#
#   meet show [folder] <picture>                puts a picture on the board: a name in the meeting's pictures/, or a path to
#                                               a picture anywhere, which is first copied into pictures/
#   meet draw [folder] --mermaid <file or ->    draws a Mermaid diagram on the board as shapes, arrows and labels
#   meet draw [folder] --elements <file or ->   draws Excalidraw elements (a list, or an .excalidraw file's JSON)
#   meet point [folder] <words>                 rings what the words name on the board: the words of a label or shape, a
#                                               picture's name, or x,y in pixels of the newest picture of the board
#   meet page [folder]                          keeps the page shown and starts a clean one
#
# The board itself is Excalidraw in the page (board/, built from board-src/). Whenever the board changed and the drawing
# stops for two seconds, at each new page and at the call's end, the page sends a picture of the page and its scene: they
# are kept as board/page-<n>.png and board/page-<n>.excalidraw in the meeting's folder, the latest of each page over the last.
import base64, json, os, re, shutil, sys, time, urllib.parse

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.join(HERE, 'board')
PAGE = re.compile(r'^page-([1-9][0-9]{0,3})\.(png|excalidraw)$')
NAME = re.compile(r'^[\w][\w.-]{0,120}\.(png|jpe?g|gif|webp)$', re.I)
SAVE_MOST = 200 * 1024 * 1024
PICTURE_MOST = 25 * 1024 * 1024
DRAW_MOST = 5 * 1024 * 1024
WAIT = 180             # seconds a command waits: what the room shows takes its turn, each thing on screen for a while
NO_WINDOW = "the room's window isn't open, so nothing reached the board. Open it again with: meet join"
KINDS = {'.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2'}


def _files():
    # Only the board's own built files are served, by their exact names
    out = set()
    for top, _, names in os.walk(APP):
        for n in names:
            rel = os.path.relpath(os.path.join(top, n), APP).replace(os.sep, '/')
            if os.path.splitext(n)[1] in KINDS:
                out.add(rel)
    return out


APP_FILES = _files()


def replace(part, path):
    """os.replace, which on Windows fails while another process has the file open (a command reading room.json, a page
    being served): tried again for a second or so there"""
    for _ in range(40):
        try:
            return os.replace(part, path)
        except PermissionError:
            if os.name != 'nt':
                raise
            time.sleep(0.05)
    os.replace(part, path)


def picture_kind(head):
    if head.startswith(b'\x89PNG\r\n\x1a\n'):
        return 'image/png', '.png'
    if head.startswith(b'\xff\xd8\xff'):
        return 'image/jpeg', '.jpg'
    if head.startswith((b'GIF87a', b'GIF89a')):
        return 'image/gif', '.gif'
    if head[:4] == b'RIFF' and head[8:12] == b'WEBP':
        return 'image/webp', '.webp'
    return None, None


def folder(room):
    d = os.path.join(room.folder, 'board')
    os.makedirs(d, exist_ok=True)
    return d


def state(room):
    with room.lock:
        s = getattr(room, 'board_state', None)
        if s is None:
            pages = [int(m.group(1)) for m in map(PAGE.match, os.listdir(folder(room))) if m]
            s = room.board_state = dict(pages=max(pages + [1]), asks={}, next=1)
        return s


def latest(room):
    """The newest picture of the board in the meeting's folder, or '' while there is none"""
    d = os.path.join(room.folder, 'board')
    try:
        pngs = [os.path.join(d, n) for n in os.listdir(d) if PAGE.match(n) and n.endswith('.png')]
    except OSError:
        return ''
    return max(pngs, key=os.path.getmtime) if pngs else ''


def get(room, r):
    """A GET the board answers: (code, body, kind), or None when it isn't the board's"""
    if r.startswith('board/'):
        rel = r[6:]
        if rel in APP_FILES:
            with open(os.path.join(APP, *rel.split('/')), 'rb') as f:
                return 200, f.read(), KINDS[os.path.splitext(rel)[1]]
        return 404, b'', 'text/plain'
    if r == 'pages/state':
        kept = sorted({int(m.group(1)) for m in map(PAGE.match, os.listdir(folder(room))) if m and m.group(2) == 'excalidraw'})
        return 200, json.dumps({'pages': state(room)['pages'], 'kept': kept, 'window': bool(room.windows)}).encode(), 'application/json'
    if r.startswith('pages/'):
        m = PAGE.match(r[6:])
        p = m and os.path.join(room.folder, 'board', r[6:])
        if m and os.path.isfile(p):
            with open(p, 'rb') as f:
                return 200, f.read(), 'image/png' if m.group(2) == 'png' else 'application/json'
        return 404, b'', 'text/plain'
    return None


def ask(room, do, wait=WAIT, before=None, **data):
    """Has the page do something on the board or the screen, and waits for what it says it did. The page does what it is asked
    one thing at a time, in order, each staying on screen a while (room.js's stage), so the answer comes once it is shown.
    before(id), when given, is called with the ask's id before the page hears of it"""
    s = state(room)
    with room.lock:
        if room.ended:
            return 409, {'error': 'the call has ended'}
        if not room.windows:
            return 409, {'error': NO_WINDOW}
        aid = s['next']
        s['next'] += 1
        s['asks'][aid] = None
    if before:
        before(aid)
    room.to_page('board', id=aid, do=do, **data)
    with room.lock:
        room.lock.wait_for(lambda: s['asks'][aid] is not None or room.ended, wait)
        got = s['asks'].pop(aid)
    if got is None:
        return 504, {'error': 'the room did not show it within %d seconds. If the room\'s window was closed, open it again with: meet join' % wait}
    if got.get('ok') and do in ('show', 'draw', 'point', 'page'):
        room.screen_now = None       # the board is shown again, so a window opened now shows it too
    return (200 if got.get('ok') else 422), ({'text': got.get('text') or 'done'} if got.get('ok') else
                                             {'error': got.get('text') or 'the board could not do it'})


def shown_name(room, name):
    name = str(name or '')
    p = os.path.join(room.folder, 'pictures', name)
    if not NAME.match(name) or '..' in name or not os.path.isfile(p):
        return ''
    with open(p, 'rb') as f:
        return name if picture_kind(f.read(16))[0] else ''


def save(room, data):
    s = state(room)
    try:
        page = int(data.get('page'))
    except (TypeError, ValueError):
        return 400, {'error': 'no page'}
    scene = data.get('scene')
    png = str(data.get('png') or '')
    if not 1 <= page <= s['pages'] or not isinstance(scene, dict) or not isinstance(scene.get('elements'), list):
        return 400, {'error': 'not a page of this board'}
    if not png.startswith('data:image/png;base64,'):
        return 400, {'error': 'only a picture'}
    try:
        raw = base64.b64decode(png[22:], validate=True)
    except ValueError:
        return 400, {'error': 'only a picture'}
    if picture_kind(raw[:16])[0] != 'image/png':
        return 400, {'error': 'only a picture'}
    d = folder(room)
    stem = os.path.join(d, 'page-%d' % page)
    with open(stem + '.excalidraw.part', 'w', encoding='utf-8') as f:
        json.dump(scene, f, ensure_ascii=False)
    replace(stem + '.excalidraw.part', stem + '.excalidraw')
    with open(stem + '.png.part', 'wb') as f:
        f.write(raw)
    replace(stem + '.png.part', stem + '.png')
    return 200, {'png': stem + '.png'}


def post(room, r, body):
    """A POST the board answers, from the page or a command: (code, reply), or None when it isn't the board's"""
    if not r.startswith('pages/'):
        return None
    try:
        data = json.loads(body(SAVE_MOST if r == 'pages/save' else DRAW_MOST) or b'{}')
        if not isinstance(data, dict):
            raise ValueError
    except ValueError:
        return 400, {'error': 'not understood'}
    s = state(room)
    what = r[6:]
    if what == 'save':
        return save(room, data)
    if what == 'did':
        with room.lock:
            try:
                aid = int(data.get('id'))
            except (TypeError, ValueError):
                aid = 0
            if aid in s['asks'] and s['asks'][aid] is None:
                s['asks'][aid] = dict(ok=bool(data.get('ok')), text=' '.join(str(data.get('text') or '').split())[:600])
                room.lock.notify_all()
        return 200, {}
    if what == 'new':
        with room.lock:
            s['pages'] += 1
            return 200, {'page': s['pages']}
    if what == 'show':
        name = shown_name(room, data.get('name'))
        if not name:
            return 404, {'error': 'no picture named %s in the meeting\'s pictures' % str(data.get('name'))[:120]}
        return ask(room, 'show', name=name)
    if what == 'draw':
        if isinstance(data.get('mermaid'), str) and data['mermaid'].strip():
            return ask(room, 'draw', mermaid=data['mermaid'])
        if isinstance(data.get('elements'), list) and data['elements']:
            files = data.get('files') if isinstance(data.get('files'), dict) else {}
            return ask(room, 'draw', elements=data['elements'], files=files)
        return 400, {'error': 'nothing to draw'}
    if what == 'point':
        words = ' '.join(str(data.get('words') or '').split())[:300]
        if not words:
            return 400, {'error': 'nothing to point at'}
        return ask(room, 'point', words=words)
    if what == 'page':
        with room.lock:
            n = s['pages'] + 1
        code, j = ask(room, 'page', page=n)
        if code == 200:
            with room.lock:
                s['pages'] = max(s['pages'], n)
            kept = os.path.join(room.folder, 'board', 'page-%d.png' % (n - 1))
            j = {'text': 'started page %d of the board' % n +
                 (' · page %d is kept as %s and page-%d.excalidraw' % (n - 1, kept, n - 1) if os.path.isfile(kept) else '')}
        return code, j
    return 404, {'error': 'no such thing on the board'}


# The commands, run by Claude: each prints one plain line of what happened, or ends with a plain reason

def keep_picture(meeting, path):
    """A picture file from anywhere, copied into the meeting's pictures/; its new name"""
    if os.path.getsize(path) > PICTURE_MOST:
        sys.exit('meet: %s is bigger than 25 MB, too big for the board' % path)
    with open(path, 'rb') as f:
        kind, ext = picture_kind(f.read(16))
    if not kind:
        sys.exit('meet: %s is not a picture the board takes (PNG, JPEG, GIF or WebP)' % path)
    stem = re.sub(r'[^\w-]+', '-', os.path.splitext(os.path.basename(path))[0]).strip('-')[:40] or 'picture'
    name = '%s-%s%s' % (time.strftime('%H%M%S'), stem, ext)
    os.makedirs(os.path.join(meeting, 'pictures'), exist_ok=True)
    shutil.copyfile(path, os.path.join(meeting, 'pictures', name))
    return name


def read_input(arg):
    if arg == '-':
        return sys.stdin.read()
    try:
        with open(os.path.expanduser(arg), encoding='utf-8') as f:
            return f.read(DRAW_MOST + 1)
    except (OSError, UnicodeDecodeError) as e:
        sys.exit('meet: could not read %s: %s' % (arg, e.strerror if isinstance(e, OSError) else 'it is not text'))


def window(url, port, call):
    code, j = call(url, port, 'pages/state')
    if code == 200 and not (j or {}).get('window'):
        sys.exit('meet: ' + NO_WINDOW)


def command(what, rest, folder_of, find_open, call):
    rest = list(rest)
    if what == 'draw':
        how = [a for a in rest if a in ('--mermaid', '--elements')]
        if len(how) != 1 or rest.index(how[0]) + 1 >= len(rest):
            sys.exit('usage: meet draw [folder] --mermaid <file or -> | --elements <file or ->')
        i = rest.index(how[0])
        source = rest[i + 1]
        del rest[i:i + 2]
        if len(rest) > 1:
            sys.exit('usage: meet draw [folder] --mermaid <file or -> | --elements <file or ->')
        meeting, url, port = find_open(rest[0] if rest else '')
        window(url, port, call)
        text = read_input(source)
        if len(text) > DRAW_MOST:
            sys.exit('meet: the drawing is bigger than 5 MB')
        if how[0] == '--mermaid':
            data = {'mermaid': text}
        else:
            try:
                j = json.loads(text)
            except ValueError as e:
                sys.exit('meet: the elements are not JSON: %s' % e)
            j = {'elements': j} if isinstance(j, list) else j
            if not isinstance(j, dict) or not isinstance(j.get('elements'), list) or not j['elements']:
                sys.exit('meet: the elements must be a list of Excalidraw elements, or an Excalidraw file with them')
            data = {'elements': j['elements'], 'files': j.get('files') or {}}
        code, j = call(url, port, 'pages/draw', data, wait=WAIT + 10)
    elif what == 'show':
        if not rest or len(rest) > 2:
            sys.exit('usage: meet show [folder] <picture>')
        meeting, url, port = find_open(rest[0] if len(rest) == 2 else '')
        window(url, port, call)
        pic = rest[-1]
        if NAME.match(pic) and os.path.isfile(os.path.join(meeting, 'pictures', pic)):
            name = pic
        else:
            path = os.path.abspath(os.path.expanduser(pic))
            if not os.path.isfile(path):
                sys.exit('meet: no picture %s in the meeting\'s pictures, and no file at %s' % (pic, path))
            name = keep_picture(meeting, path)
        code, j = call(url, port, 'pages/show', {'name': name}, wait=WAIT + 10)
    elif what == 'point':
        folder_arg = rest.pop(0) if len(rest) > 1 and os.path.isdir(folder_of(rest[0])) else ''
        if not rest:
            sys.exit('usage: meet point [folder] <words>')
        meeting, url, port = find_open(folder_arg)
        window(url, port, call)
        code, j = call(url, port, 'pages/point', {'words': ' '.join(rest)}, wait=WAIT + 10)
    else:
        if len(rest) > 1:
            sys.exit('usage: meet page [folder]')
        meeting, url, port = find_open(rest[0] if rest else '')
        window(url, port, call)
        code, j = call(url, port, 'pages/page', {}, wait=WAIT + 10)
    if code != 200:
        sys.exit('meet: ' + ((j or {}).get('error') or 'the room did not answer'))
    print(j.get('text') or 'done')
