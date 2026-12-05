"""Her words as phones, timed: the word rules build.py labels her recorded speech by (they were the recorded face's own).

words_of turns timed letters (ElevenLabs') into timed words; phones_timed turns timed words into timed phones, each word's
phones from the dictionary (load_dict reads CMUdict, phones without stress) or, for a word it lacks, from numbers said as
words and letter rules, spread over the word by how long each phone usually takes.
"""
import gzip, re

WEIGHT = dict(AA=1.5, AE=1.5, AH=1.0, AO=1.5, AW=1.8, AY=1.8, EH=1.3, ER=1.4, EY=1.7, IH=1.0, IY=1.3, OW=1.7, OY=1.8, UH=1.0,
              UW=1.4, P=0.8, B=0.75, T=0.75, D=0.7, K=0.8, G=0.75, CH=1.0, JH=1.0, F=1.0, V=0.8, TH=0.9, DH=0.55, S=1.2,
              Z=1.0, SH=1.2, ZH=1.0, HH=0.7, M=0.9, N=0.85, NG=0.9, L=0.8, R=0.8, W=0.7, Y=0.6)
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen ' \
       'eighteen nineteen'.split()
TENS = 'twenty thirty forty fifty sixty seventy eighty ninety'.split()
# letters to phones, for a word the dictionary lacks: pairs first, then single letters
LTS2 = {'th': ['TH'], 'sh': ['SH'], 'ch': ['CH'], 'ph': ['F'], 'ng': ['NG'], 'ck': ['K'], 'qu': ['K', 'W'], 'wh': ['W'], 'ee': ['IY'], 'ea': ['IY'],
        'oo': ['UW'], 'ou': ['AW'], 'ow': ['OW'], 'oa': ['OW'], 'ai': ['EY'], 'ay': ['EY'], 'ey': ['EY'], 'ie': ['IY'], 'igh': ['AY'], 'au': ['AO'],
        'aw': ['AO'], 'oi': ['OY'], 'oy': ['OY'], 'er': ['ER'], 'ir': ['ER'], 'ur': ['ER'], 'ar': ['AA', 'R'], 'or': ['AO', 'R'], 'gh': [], 'kn': ['N'],
        'wr': ['R'], 'mb': ['M'], 'tion': ['SH', 'AH', 'N'], 'sion': ['ZH', 'AH', 'N']}
LTS1 = dict(a=['AE'], b=['B'], c=['K'], d=['D'], e=['EH'], f=['F'], g=['G'], h=['HH'], i=['IH'], j=['JH'], k=['K'], l=['L'],
            m=['M'], n=['N'], o=['AA'], p=['P'], q=['K'], r=['R'], s=['S'], t=['T'], u=['AH'], v=['V'], w=['W'], x=['K', 'S'],
            y=['IY'], z=['Z'])


def number_words(n):
    n = int(n)
    if n < 20:
        return [ONES[n]]
    if n < 100:
        return [TENS[n // 10 - 2]] + ([ONES[n % 10]] if n % 10 else [])
    if n < 1000:
        return [ONES[n // 100], 'hundred'] + (number_words(n % 100) if n % 100 else [])
    for size, name in ((10 ** 9, 'billion'), (10 ** 6, 'million'), (1000, 'thousand')):
        if n >= size:
            return number_words(n // size) + [name] + (number_words(n % size) if n % size else [])
    return []


def letters_to_phones(w):
    w = re.sub(r'[^a-z]', '', w)
    out, k = [], 0
    while k < len(w):
        for size in (4, 3, 2):
            part = w[k:k + size]
            if len(part) == size and part in LTS2:
                out += LTS2[part]
                k += size
                break
        else:
            c = w[k]
            if c == 'e' and k == len(w) - 1 and k > 1:
                k += 1
                continue
            if c == 'c' and k + 1 < len(w) and w[k + 1] in 'eiy':
                out.append('S')
            elif c == 'y' and k == 0:
                out.append('Y')
            else:
                out += LTS1.get(c, [])
            k += 1
    return out or ['AH']


def phones_of(word, cmu):
    w = word.lower().replace('’', "'").strip("'")
    if w in cmu:
        return list(cmu[w])
    if w.isdigit() and len(w) < 10:
        return [p for x in number_words(w) for p in cmu.get(x, letters_to_phones(x))]
    if w.replace("'", '') in cmu:
        return list(cmu[w.replace("'", '')])
    if w.endswith("'s") and w[:-2] in cmu:
        return list(cmu[w[:-2]]) + ['Z']
    return letters_to_phones(w)


def timed(phones, t0, t1):
    """Each phone with its time within the word, by how long such a phone usually takes"""
    total = sum(WEIGHT.get(p, 1.0) for p in phones) or 1
    out, at = [], t0
    for p in phones:
        d = (t1 - t0) * WEIGHT.get(p, 1.0) / total
        out.append((p, at, at + d))
        at += d
    return out


SIL_GAP = 0.15             # seconds between words that are a pause; a shorter gap is speech running on


def phones_timed(ws, cmu):
    """Timed words to timed phones: (phone, start, end, word, its place in the word, the word's length); a pause between
    words is 'sil', and a gap too short for one is shared by the words either side"""
    b = [[t0, t1] for _, t0, t1 in ws]
    for i in range(1, len(b)):
        gap = b[i][0] - b[i - 1][1]
        if gap < 0:
            b[i][0] = b[i - 1][1]
        elif gap < SIL_GAP:
            b[i - 1][1] = b[i][0] = (b[i][0] + b[i - 1][1]) / 2
        b[i][1] = max(b[i][1], b[i][0] + 0.02)
    out = []
    for i, (text, _, _) in enumerate(ws):
        if i and b[i][0] > b[i - 1][1]:
            out.append(('sil', b[i - 1][1], b[i][0], '', 0, 0))
        ph = phones_of(text, cmu)
        for k, (p, a0, a1) in enumerate(timed(ph, b[i][0], b[i][1])):
            out.append((p, a0, a1, text, k, len(ph)))
    return out


def words_of(chars, starts, ends):
    """Timed letters to timed words: (word in lower case, start, end)"""
    out, cur = [], []
    for i, c in enumerate(chars):
        if c.isalnum() or (c in "'’" and cur):
            cur.append(i)
        elif cur:
            out.append(cur)
            cur = []
    if cur:
        out.append(cur)
    return [(''.join(chars[i] for i in idx).lower().replace('’', "'"), float(starts[idx[0]]), float(ends[idx[-1]]))
            for idx in out]


def load_dict(path):
    cmu = {}
    with gzip.open(path, 'rt', encoding='utf-8') as fh:
        for line in fh:
            p = line.split()
            if len(p) > 1:
                cmu[p[0]] = p[1:]
    return cmu
