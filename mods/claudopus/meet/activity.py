# What Claude is doing while you meet, shown in the room so waiting is never staring at nothing: each step it takes, said in a
# line (`meet doing`), and its screen, a picture of the page, file or thing it is looking at or built (`meet screen`), shown in
# place of the board until you go back to it. The voice is told each step quietly, so it can say what Claude is up to.
#
#   meet doing [folder] <words>                 one line of what Claude is doing now, such as "Reading the plan's checkout code"
#   meet screen [folder] <picture | web address> [--title <words>]
#                                               shows Claude's screen: a picture in the meeting's pictures/, a picture file from
#                                               anywhere (copied in), or a web page, drawn as a picture first
#   meet screen [folder] --off                  back to the board
import json, os, re, subprocess, sys, time

import board

DOING_MOST = 200
KEPT = 8               # steps the room shows


def steps(room):
    if not hasattr(room, 'steps'):
        room.steps = []
    return room.steps


def post(room, r, data):
    """The routes of the room's server for what Claude is doing: (status, body), or None for a route that is not one of these"""
    if r == 'doing':
        text = ' '.join(str(data.get('text') or '').split())[:DOING_MOST]
        if not text:
            return 400, {'error': 'nothing to show'}
        at = time.strftime('%H:%M')
        with room.lock:
            kept = steps(room)
            kept.append(dict(text=text, at=at))
            del kept[:-KEPT]
            shown = list(kept)
        with open(os.path.join(room.folder, 'work.md'), 'a', encoding='utf-8') as f:
            f.write('- %s %s\n' % (at, text))
        room.to_page('doing', text=text, steps=shown)
        return 200, {'shown': len(shown)}
    if r == 'screen':
        # Shown in its turn, as everything that changes what the room shows (board.ask); going back to the board ends the
        # live browser too
        if data.get('off'):
            code, j = board.ask(room, 'screen', off=True)
            if code == 200:
                import browser
                browser.close(room)
                room.screen_now = None
            return code, j
        name = board.shown_name(room, data.get('name'))
        if not name:
            return 404, {'error': 'no such picture in the meeting'}
        title = ' '.join(str(data.get('title') or '').split())[:120]
        shown = dict(url='pictures/' + name, title=title)
        code, j = board.ask(room, 'screen', **shown)
        if code == 200:
            room.screen_now = shown
            j = dict(j, name=name)
        return code, j
    return None


def state(room):
    """What a window that opens now is shown: the steps so far and the screen, if one is shown"""
    with room.lock:
        return dict(steps=list(steps(room)), screen=getattr(room, 'screen_now', None))


def command(what, rest, folder_of, find_open, call):
    rest = list(rest)
    if what == 'doing':
        folder = rest.pop(0) if len(rest) > 1 and os.path.isdir(folder_of(rest[0])) else ''
        meeting, url, port = find_open(folder)
        code, j = call(url, port, 'doing', {'text': ' '.join(rest)})
        if code != 200:
            sys.exit('meet: ' + ((j or {}).get('error') or 'the room did not answer'))
        print('shown in the room: ' + ' '.join(' '.join(rest).split())[:DOING_MOST])
        return
    title = ''
    if '--title' in rest:
        i = rest.index('--title')
        title = ' '.join(rest[i + 1:])
        del rest[i:]
    off = '--off' in rest
    if off:
        rest.remove('--off')
    folder = rest.pop(0) if rest and (len(rest) > 1 or off) and os.path.isdir(folder_of(rest[0])) else ''
    meeting, url, port = find_open(folder)
    if off:
        code, j = call(url, port, 'screen', {'off': True}, wait=board.WAIT + 10)
        if code != 200:
            sys.exit('meet: ' + ((j or {}).get('error') or 'the room did not answer'))
        print('back to the board')
        return
    if len(rest) != 1:
        sys.exit('usage: meet screen [folder] <picture | web address> [--title <words>] | meet screen [folder] --off')
    what_shown = rest[0]
    if re.match(r'^https?://', what_shown):
        name = time.strftime('%H%M%S') + '-screen.png'
        os.makedirs(os.path.join(meeting, 'pictures'), exist_ok=True)
        out = os.path.join(meeting, 'pictures', name)
        import browser
        try:
            drawn = subprocess.run(browser.picture() + [out, what_shown, '--width', '1280'], stdout=subprocess.PIPE,
                                   stderr=subprocess.STDOUT, text=True, timeout=90)
        except OSError:
            sys.exit('meet: the page could not be drawn: it needs Node.js, as bin/picture does')
        if drawn.returncode != 0 or not os.path.isfile(out):
            sys.exit('meet: the page could not be drawn: ' + (drawn.stdout.strip().splitlines() or ['no reason given'])[-1])
        title = title or what_shown
    elif os.path.isfile(os.path.expanduser(what_shown)):
        name = board.keep_picture(meeting, os.path.expanduser(what_shown))
        title = title or os.path.basename(what_shown)
    else:
        name = os.path.basename(what_shown)
    code, j = call(url, port, 'screen', {'name': name, 'title': title}, wait=board.WAIT + 10)
    if code != 200:
        sys.exit('meet: ' + ((j or {}).get('error') or 'the room did not answer'))
    print('your screen in the room shows %s' % (title or name))
