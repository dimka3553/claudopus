# Slides in the meeting: a few slides Claude makes for the question at hand and walks through one at a time on its screen in the
# room, as a colleague presents. A deck is JSON, a slide a few fields; the room draws it (desk.js), so nothing is rendered
# first, and a slide that sets options side by side has a button on each, whose press reaches the task as the person's choice.
#
#   meet slides [folder] <deck.json or ->       opens the deck on Claude's screen at its first slide
#   meet slide [folder] next | back | <number>  turns to that slide
#
# The deck: {"title": "...", "slides": [...]}, or the list of slides alone, at most 12. A slide shows one thing, made of:
#   "title"      its heading (needed)
#   "text"       a sentence or two under it
#   "points"     up to 6 short lines
#   "picture"    a picture in the meeting's pictures/ or anywhere (copied in), with "caption"; or
#   "pictures"   two or three of them side by side, each {"picture", "label"}: a before and an after
#   "options"    two to four ways to go, side by side, each {"name", "text", "facts": {"Cost": "...", ...}, "for": [...],
#                "against": [...], "recommend": true on the one Claude would take}; each has a Choose this button
#   "recommend"  what Claude recommends, in a sentence, with "why": up to 4 short reasons
#   "ask"        the question the person is asked on this slide
#   "say"        what the voice says as the slide comes up, as a presenter's notes
# Each waits its turn on the room's screen (board.ask), returns once shown, and prints one line of what is now on it. The deck
# is kept in the meeting's folder as slides/deck-<n>.json.
import json, os, re, sys

import board

SLIDES_MOST = 12
SAY_MOST = 700
FIELDS = {'title', 'text', 'points', 'picture', 'caption', 'pictures', 'options', 'recommend', 'why', 'ask', 'say'}
OPTION_FIELDS = {'name', 'text', 'facts', 'for', 'against', 'recommend'}
NO_DECK = 'no slides are open: open a deck with meet slides <deck.json or ->'


class Bad(Exception):
    pass


def words(v, most, what):
    """One line of words, at most `most` letters: longer is refused with what to do, so a slide stays a slide"""
    if v is None:
        return ''
    if not isinstance(v, (str, int, float)) or isinstance(v, bool):
        raise Bad('%s is words, in one line' % what)
    s = ' '.join(str(v).split())
    if len(s) > most:
        raise Bad('%s is %d letters, and a slide holds at most %d there: say less, or make two slides' % (what, len(s), most))
    return s


def lines(v, count, most, what):
    if v is None:
        return []
    if isinstance(v, str):
        v = [v]
    if not isinstance(v, list):
        raise Bad('%s is a list of short lines' % what)
    if len(v) > count:
        raise Bad('%s has %d lines, and a slide holds at most %d: keep the ones that decide it, or make two slides' % (what, len(v), count))
    return [s for s in (words(one, most, '%s, line %d' % (what, i + 1)) for i, one in enumerate(v)) if s]


def checked(deck, picture):
    """The deck as the room keeps and draws it, or Bad with the reason in plain words. picture(name) gives the name a picture
    has in the meeting's pictures/, or '' when it has none"""
    if isinstance(deck, list):
        deck = {'slides': deck}
    if not isinstance(deck, dict) or not isinstance(deck.get('slides'), list) or not deck['slides']:
        raise Bad('a deck is {"title": "...", "slides": [...]} with at least one slide')
    if len(deck['slides']) > SLIDES_MOST:
        raise Bad('the deck has %d slides, and a meeting holds at most %d: keep what the decision needs' % (len(deck['slides']), SLIDES_MOST))
    out = dict(title=words(deck.get('title'), 80, "the deck's title"), slides=[])
    for n, s in enumerate(deck['slides'], 1):
        at = 'slide %d' % n
        if not isinstance(s, dict):
            raise Bad('%s is not a slide: a slide is {"title": "...", ...}' % at)
        odd = sorted(set(s) - FIELDS)
        if odd:
            raise Bad('%s has %s, which a slide does not have: it has %s' % (at, ', '.join('"%s"' % o for o in odd), ', '.join(sorted(FIELDS))))
        one = dict(title=words(s.get('title'), 90, at + "'s title"))
        if not one['title']:
            raise Bad('%s needs a title' % at)
        for k, most in (('text', 280), ('caption', 140), ('recommend', 220), ('ask', 160), ('say', SAY_MOST)):
            v = words(s.get(k), most, '%s\'s "%s"' % (at, k))
            if v:
                one[k] = v
        for k, count, most in (('points', 6, 140), ('why', 4, 120)):
            v = lines(s.get(k), count, most, '%s\'s "%s"' % (at, k))
            if v:
                one[k] = v
        pics = s.get('pictures') if s.get('pictures') is not None else ([s['picture']] if s.get('picture') else [])
        if not isinstance(pics, list) or len(pics) > 3:
            raise Bad('%s\'s "pictures" is a list of at most 3, side by side' % at)
        shown = []
        for p in pics:
            p = p if isinstance(p, dict) else {'picture': p}
            name = picture(str(p.get('picture') or ''))
            if not name:
                raise Bad('%s names a picture the meeting does not have: %s' % (at, str(p.get('picture'))[:120]))
            shown.append(dict(name=name, label=words(p.get('label'), 40, at + "'s picture label")))
        if shown:
            one['pictures'] = shown
        opts = s.get('options')
        if opts is not None:
            if not isinstance(opts, list) or not 2 <= len(opts) <= 4:
                raise Bad('%s\'s "options" are two to four ways to go, side by side' % at)
            if shown or one.get('points'):
                raise Bad('%s shows one thing: its options, or its points and pictures. Put the rest on a slide of its own' % at)
            one['options'] = []
            for i, o in enumerate(opts, 1):
                oat = '%s, option %d' % (at, i)
                if not isinstance(o, dict):
                    raise Bad('%s is {"name": "...", ...}' % oat)
                odd = sorted(set(o) - OPTION_FIELDS)
                if odd:
                    raise Bad('%s has %s, which an option does not have: it has %s' % (oat, ', '.join('"%s"' % x for x in odd), ', '.join(sorted(OPTION_FIELDS))))
                opt = dict(name=words(o.get('name'), 50, oat + "'s name"), text=words(o.get('text'), 160, oat + "'s text"),
                           recommend=o.get('recommend') is True)
                if not opt['name']:
                    raise Bad('%s needs a name' % oat)
                facts = o.get('facts') or {}
                if not isinstance(facts, dict) or len(facts) > 4:
                    raise Bad('%s\'s "facts" are at most 4, as {"Cost": "...", "Time": "..."}' % oat)
                opt['facts'] = [[words(k, 24, oat + "'s fact"), words(v, 44, oat + "'s fact")] for k, v in facts.items()]
                opt['for'] = lines(o.get('for'), 4, 90, oat + '\'s "for"')
                opt['against'] = lines(o.get('against'), 4, 90, oat + '\'s "against"')
                one['options'].append(opt)
            if sum(o['recommend'] for o in one['options']) > 1:
                raise Bad('%s recommends more than one option: recommend one' % at)
        one['told'] = told(one)
        out['slides'].append(one)
    return out


def told(s):
    """A slide in words, for the voice, which can't see the screen, and for the task's own line of what is on it"""
    parts = ['"%s"' % s['title']]
    if s.get('text'):
        parts.append(s['text'])
    if s.get('points'):
        parts.append('Points: ' + '; '.join(s['points']))
    if s.get('pictures'):
        named = [p['label'] for p in s['pictures'] if p['label']]
        parts.append(('A picture' if len(s['pictures']) == 1 else '%d pictures side by side' % len(s['pictures'])) +
                     (': ' + ', '.join(named) if named else '') + ('. ' + s['caption'] if s.get('caption') else ''))
    for o in s.get('options') or []:
        bits = [o['text']] + ['%s: %s' % (k, v) for k, v in o['facts']]
        if o['for']:
            bits.append('for it: ' + ' / '.join(o['for']))
        if o['against']:
            bits.append('against it: ' + ' / '.join(o['against']))
        bits = [b for b in bits if b]
        parts.append('Option "%s"%s%s' % (o['name'], ' (the one you recommend)' if o['recommend'] else '', ': ' + '; '.join(bits) if bits else ''))
    if s.get('recommend'):
        parts.append('You recommend: ' + s['recommend'] + (' Because: ' + '; '.join(s['why']) if s.get('why') else ''))
    if s.get('ask'):
        parts.append('It asks: ' + s['ask'])
    return ' · '.join(parts)[:1400]


def now(room):
    """What Claude's screen in the room shows now, in a line for the task, or '' while it shows the board"""
    s = getattr(room, 'screen_now', None)
    if not s:
        return ''
    if s.get('slides'):
        deck, at = s['slides'], s.get('at') or 0
        return 'slide %d of %d, "%s"' % (at + 1, len(deck['slides']), deck['slides'][at]['title'])
    if s.get('live'):
        return 'your browser, on %s' % (s.get('title') or 'a page')
    return 'a picture, %s' % (s.get('title') or s.get('url') or '')


def show(room, at, opened=False):
    """Shows slide `at` of the room's deck in its turn, and says what is on it"""
    deck = room.deck
    one = deck['slides'][at]
    code, j = board.ask(room, 'slides', deck=deck, at=at, opened=bool(opened))
    if code != 200:
        return code, j
    with room.lock:
        room.deck_at = at
        room.screen_now = dict(slides=deck, at=at)
    last = at == len(deck['slides']) - 1
    text = 'slide %d of %d is on your screen: %s' % (at + 1, len(deck['slides']), one['told'])
    text += ' · the voice is saying its words' if one.get('say') else ''
    text += ' · that is the last slide' if last else ' · the next is "%s"' % deck['slides'][at + 1]['title']
    return 200, dict(text=text, at=at + 1, of=len(deck['slides']))


def post(room, r, data):
    """The routes of the room's server for the slides: (status, body), or None for a route that is not one of these"""
    if r == 'slides':
        try:
            deck = checked(data.get('deck'), lambda name: board.shown_name(room, name))
        except Bad as e:
            return 400, {'error': str(e)}
        d = os.path.join(room.folder, 'slides')
        os.makedirs(d, exist_ok=True)
        n = len([f for f in os.listdir(d) if re.match(r'^deck-\d+\.json$', f)]) + 1
        with open(os.path.join(d, 'deck-%d.json' % n), 'w', encoding='utf-8') as f:
            json.dump(deck, f, indent=2, ensure_ascii=False)
        room.deck, had = deck, getattr(room, 'deck', None)
        code, j = show(room, 0, opened=True)
        if code != 200:
            room.deck = had
        return code, j
    if r == 'slide':
        deck = getattr(room, 'deck', None)
        if not deck:
            return 409, {'error': NO_DECK}
        at, to, count = getattr(room, 'deck_at', 0), str(data.get('to') or '').strip().lower(), len(deck['slides'])
        if to == 'next':
            if at + 1 >= count:
                return 409, {'error': 'slide %d was the last. Go back to the board with: meet screen --off' % count}
            at += 1
        elif to == 'back':
            if at == 0:
                return 409, {'error': 'this is the first slide'}
            at -= 1
        elif to.isdigit() and 1 <= int(to) <= count:
            at = int(to) - 1
        else:
            return 400, {'error': 'turn to next, back, or a slide from 1 to %d' % count}
        return show(room, at)
    if r == 'slides/turn':
        # The person turned the slides themselves, with the arrows in the room
        deck = getattr(room, 'deck', None)
        try:
            at = int(data.get('at'))
        except (TypeError, ValueError):
            at = -1
        if not deck or not 0 <= at < len(deck['slides']):
            return 404, {'error': 'no such slide'}
        with room.lock:
            room.deck_at = at
            if (getattr(room, 'screen_now', None) or {}).get('slides'):
                room.screen_now = dict(slides=deck, at=at)
        return 200, {}
    if r == 'slides/chose':
        # The person pressed Choose this on an option: it reaches the task as their choice, as what the voice hands over does
        deck = getattr(room, 'deck', None)
        try:
            at, i = int(data.get('slide')), int(data.get('option'))
        except (TypeError, ValueError):
            at = i = -1
        opts = (deck['slides'][at].get('options') or []) if deck and 0 <= at < len(deck['slides']) else []
        if not 0 <= i < len(opts):
            return 404, {'error': 'no such option'}
        with room.lock:
            room.choices = getattr(room, 'choices', 0) + 1
            cid = 'choice-%d' % room.choices
            deck['slides'][at]['chosen'] = i
        room.delegate(cid, 'choice', 'pressed "%s" on your slide "%s"' % (opts[i]['name'], deck['slides'][at]['title']))
        return 200, {'id': cid}
    return None


def command(what, rest, folder_of, find_open, call):
    rest = list(rest)
    folder = rest.pop(0) if len(rest) > 1 and os.path.isdir(folder_of(rest[0])) else ''
    if len(rest) != 1:
        sys.exit('usage: meet slides [folder] <deck.json or -> | meet slide [folder] next | back | <number>')
    meeting, url, port = find_open(folder)
    board.window(url, port, call)
    if what == 'slide':
        code, j = call(url, port, 'slide', {'to': rest[0]}, wait=board.WAIT + 10)
    else:
        try:
            if rest[0] == '-':
                deck = json.load(sys.stdin)
            else:
                with open(os.path.expanduser(rest[0]), encoding='utf-8') as f:
                    deck = json.load(f)
        except OSError:
            sys.exit('meet: no deck at ' + rest[0])
        except ValueError as e:
            sys.exit('meet: the deck is not JSON: %s' % e)
        # A picture from anywhere is first copied into the meeting's pictures/, as meet show does
        def kept(v):
            if isinstance(v, dict):
                return dict(v, picture=kept(v.get('picture')))
            if isinstance(v, str) and os.path.isfile(os.path.expanduser(v)):
                return board.keep_picture(meeting, os.path.expanduser(v))
            return os.path.basename(v) if isinstance(v, str) else v
        for s in (deck.get('slides') if isinstance(deck, dict) else deck if isinstance(deck, list) else None) or []:
            if isinstance(s, dict) and s.get('picture'):
                s['picture'] = kept(s['picture'])
            if isinstance(s, dict) and isinstance(s.get('pictures'), list):
                s['pictures'] = [kept(v) for v in s['pictures']]
        code, j = call(url, port, 'slides', {'deck': deck}, wait=board.WAIT + 10)
    if code != 200:
        sys.exit('meet: ' + ((j or {}).get('error') or 'the room did not answer'))
    print(j.get('text') or 'shown')
