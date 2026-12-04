"""The room's letter-to-mouth rules (person.js shapesOf), on ElevenLabs' timed characters: each shape with when it is said.
A pause of 180 ms or more between words, or a sentence's end, is the rest shape."""
SHAPES = ['rest', 'mbp', 'ai', 'e', 'o', 'u', 'fv', 'l', 'th', 'cdg']
PAIR = {'th': 'th', 'sh': 'cdg', 'ch': 'cdg', 'ee': 'e', 'oo': 'u', 'ou': 'o', 'ph': 'fv', 'wh': 'u', 'qu': 'u', 'ck': 'cdg', 'ng': 'cdg', 'gh': None}
ONE = {'a': 'ai', 'i': 'ai', 'e': 'e', 'y': 'e', 'o': 'o', 'u': 'u', 'w': 'u', 'q': 'u', 'r': 'o', 'm': 'mbp', 'b': 'mbp', 'p': 'mbp', 'f': 'fv',
       'v': 'fv', 'l': 'l', 't': 'l', 'd': 'l', 'n': 'l', 'c': 'cdg', 'g': 'cdg', 'k': 'cdg', 'j': 'cdg', 's': 'cdg', 'x': 'cdg', 'z': 'cdg'}


def shapes_timed(al):
    chars, st, en = al['characters'], al['character_start_times_seconds'], al['character_end_times_seconds']
    words, cur = [], []
    for i, c in enumerate(chars):
        if c.isalnum() or c in "'’":
            cur.append(i)
        else:
            if cur: words.append((cur, c)); cur = []
            elif words and c in '.,!?;:': words[-1] = (words[-1][0], c)
    if cur: words.append((cur, ''))
    out = []

    def add(shape, t0, t1):
        if out and out[-1]['shape'] == shape:
            out[-1]['end'] = t1
        else:
            out.append({'shape': shape, 'start': t0, 'end': t1})

    add('rest', 0, st[0] if chars else 0)
    for wi, (idx, after) in enumerate(words):
        w = ''.join(chars[i] for i in idx).lower().replace("'", '').replace('’', '')
        k = 0
        while k < len(w):
            c, two = w[k], PAIR.get(w[k:k + 2], 'x')
            t0 = st[idx[k]]
            if c.isdigit():
                add('ai', t0, en[idx[k]]); k += 1; continue
            if two != 'x':
                if two: add(two, t0, en[idx[min(k + 1, len(idx) - 1)]])
                k += 2; continue
            if c == 'e' and k == len(w) - 1 and len(w) > 3 and w[k - 1] not in 'aeiouy':
                k += 1; continue
            if c in ONE: add(ONE[c], t0, en[idx[k]])
            k += 1
        nxt = st[words[wi + 1][0][0]] if wi + 1 < len(words) else en[idx[-1]] + 0.4
        last = en[idx[-1]]
        if after in '.!?;:,' and after or nxt - last >= 0.18:
            add('rest', last, nxt)
    return out
