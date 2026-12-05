# The recorded face: Claudopus's person speaking as one video made from recordings of her, on the CPU alone, as the room's
# face command (face.py says how the room starts it and what goes in and out). `meet face setup recorded` installs it.
#
# The set (--set) is about eleven minutes of her speaking, recorded once: every frame's lower face laid onto one still, with
# the word and the phone (speech sound) it belongs to and the mouth's shape there; and her listening loop, whole frames with
# where her face is in each. For each phrase of Claudopus's words (the words messages, timed) it picks pieces of that
# speech by unit selection: the same word where she said it, else the longest run of phones that look the same on the lips,
# each piece costing what it must be sped up or slowed down and how far the mouth's shape jumps where it joins the next. Each piece is stretched to
# its time, a join blends in a few frames along the movement between them (optical flow), and the lower face is laid onto
# her listening loop where her face is in that frame, so her head keeps moving while she listens and speaks.
#
# Sound and words meet on one clock: the voice's PCM comes in as it is heard (face.py), and the words' own times (on the
# voice session's timeline) are set against it where speech starts after a pause, and kept in line with where the sound is
# loud. The mouth moves only while the voice is
# heard; with sound and no words for it, she says something of the same rhythm.
#
#   <python> face_recorded.py --set <folder>      the face command
#   <python> face_recorded.py --prepare <folder>  makes the set's frames quick to read (setup runs it once)
import gzip, json, mmap, os, re, struct, sys, threading, time

FPS = 25
LAG = 0.34                 # seconds the frames run behind the sound reaching it: room for the words to come first
RATE = 16000
JOIN = 0.06                # seconds either side of a join that are blended
QUIET_GAP = 0.25           # seconds without sound after which the next sound is speech starting again
JOIN_COST = 1.2            # what a join costs, before how far the mouth's shape jumps there
SWAP = 0.5                 # what a different phone that looks the same on the lips costs
STRETCH = 1.4              # what stretching a phone costs, by how many times (in log) it is sped up or slowed down
DEBUG = bool(os.environ.get('FACE_DEBUG'))     # a line on stderr for each frame: what it shows and why
LEAD_GAP = 0.3             # seconds between words after which the next word starts a phrase

# ---------------------------------------------------------------------------------------------------------------- words
WEIGHT = dict(AA=1.5, AE=1.5, AH=1.0, AO=1.5, AW=1.8, AY=1.8, EH=1.3, ER=1.4, EY=1.7, IH=1.0, IY=1.3, OW=1.7, OY=1.8, UH=1.0,
              UW=1.4, P=0.8, B=0.75, T=0.75, D=0.7, K=0.8, G=0.75, CH=1.0, JH=1.0, F=1.0, V=0.8, TH=0.9, DH=0.55, S=1.2,
              Z=1.0, SH=1.2, ZH=1.0, HH=0.7, M=0.9, N=0.85, NG=0.9, L=0.8, R=0.8, W=0.7, Y=0.6)
CLASS = dict(P='pbm', B='pbm', M='pbm', F='fv', V='fv', TH='th', DH='th', T='td', D='td', N='td', L='l', S='sz', Z='sz',
             SH='sh', ZH='sh', CH='sh', JH='sh', K='kg', G='kg', NG='kg', HH='kg', R='r', ER='r', W='w', UW='w', UH='o', OW='o',
             AO='o', OY='o', IY='ee', IH='ee', EY='ee', Y='ee', AA='aa', AE='aa', AH='aa', AY='aa', AW='aa', EH='aa', sil='sil')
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


# ------------------------------------------------------------------------------------------------------------------ the set
def prepare(home):
    """mouth.mp4 and idle.mp4 to frames read at once: <name>.bin (one JPEG after another) and <name>.off.npy (where each starts)"""
    import cv2
    import numpy as np
    for name, q in (('mouth', 90), ('idle', 90)):
        if os.path.exists(os.path.join(home, name + '.off.npy')):
            continue
        cap = cv2.VideoCapture(os.path.join(home, name + '.mp4'))
        offs, at = [0], 0
        with open(os.path.join(home, name + '.bin.part'), 'wb') as fh:
            while True:
                ok, f = cap.read()
                if not ok:
                    break
                data = cv2.imencode('.jpg', f, [cv2.IMWRITE_JPEG_QUALITY, q])[1].tobytes()
                fh.write(data)
                at += len(data)
                offs.append(at)
        if len(offs) < 2:
            raise SystemExit('the set\'s %s.mp4 could not be read' % name)
        os.replace(os.path.join(home, name + '.bin.part'), os.path.join(home, name + '.bin'))
        np.save(os.path.join(home, name + '.off.npy'), np.array(offs, np.int64))


class Frames:
    """JPEG frames read at once from a .bin, the newest few kept decoded"""

    def __init__(self, home, name):
        import numpy as np
        self.off = np.load(os.path.join(home, name + '.off.npy'))
        self.fh = open(os.path.join(home, name + '.bin'), 'rb')
        self.mm = mmap.mmap(self.fh.fileno(), 0, access=mmap.ACCESS_READ)
        self.cache, self.order = {}, []
        self.n = len(self.off) - 1

    def jpeg(self, i):
        return self.mm[int(self.off[i]):int(self.off[i + 1])]

    def get(self, i):
        import cv2
        import numpy as np
        i = max(0, min(self.n - 1, int(i)))
        f = self.cache.get(i)
        if f is None:
            f = cv2.imdecode(np.frombuffer(self.jpeg(i), np.uint8), cv2.IMREAD_COLOR)
            self.cache[i] = f
            self.order.append(i)
            if len(self.order) > 96:
                self.cache.pop(self.order.pop(0), None)
        return f


class Corpus:
    def __init__(self, home):
        import numpy as np
        self.np = np
        self.meta = json.load(open(os.path.join(home, 'meta.json')))
        z = np.load(os.path.join(home, 'index.npz'))
        self.feat, self.take_first, self.take_len = z['feat'], z['take_first'], z['take_len']
        U, UT = z['units'], z['unit_times']
        self.phones = self.meta['phones']
        self.pid = {p: i for i, p in enumerate(self.phones)}
        self.u_phone, self.u_take, self.u_word, self.u_pos, self.u_wlen = U[:, 0], U[:, 1], U[:, 2], U[:, 3], U[:, 4]
        self.u_t0, self.u_t1 = UT[:, 0].astype(np.float64), UT[:, 1].astype(np.float64)
        self.u_dur = np.maximum(self.u_t1 - self.u_t0, 0.02)
        n = len(U)
        same_prev = np.r_[False, self.u_take[1:] == self.u_take[:-1]]
        same_next = np.r_[self.u_take[:-1] == self.u_take[1:], False]
        sil = self.pid['sil']
        self.u_left = np.where(same_prev, np.r_[sil, self.u_phone[:-1]], sil)
        self.u_right = np.where(same_next, np.r_[self.u_phone[1:], sil], sil)
        self.u_next_ok = same_next
        words = self.meta['words']
        self.u_text = [words[w] if w >= 0 else '' for w in self.u_word]
        self.classes = sorted(set(CLASS.values()))
        cid = {c: i for i, c in enumerate(self.classes)}
        self.p_class = np.array([cid.get(CLASS.get(p, 'aa'), 0) for p in self.phones])
        self.u_class = self.p_class[self.u_phone]
        self.by_phone = {p: np.nonzero(self.u_phone == p)[0] for p in range(len(self.phones))}
        self.by_class = {c: np.nonzero(self.u_class == c)[0] for c in range(len(self.classes))}
        self.text_id = {t: i for i, t in enumerate(sorted(set(self.u_text)))}
        self.u_textid = np.array([self.text_id[t] for t in self.u_text])
        self.by_text = {}
        for i, t in enumerate(self.u_text):
            if t and self.u_pos[i] == 0:
                self.by_text.setdefault(t, []).append(i)
        self.f_start = self.feat[self.frame_of(self.u_take, self.u_t0)]
        self.f_end = self.feat[self.frame_of(self.u_take, self.u_t1 - 0.5 / FPS)]
        self.f_mid = self.feat[self.frame_of(self.u_take, (self.u_t0 + self.u_t1) / 2)]
        # the mouth at rest: the frame of a pause whose mouth is most shut
        sils = self.by_phone[sil]
        mids = self.frame_of(self.u_take[sils], (self.u_t0[sils] + self.u_t1[sils]) / 2)
        self.rest = int(mids[np.argmin(self.feat[mids, 1])])
        self.rest_feat = self.feat[self.rest]
        self.open_mid = self.feat[self.frame_of(self.u_take, (self.u_t0 + self.u_t1) / 2), 1]
        self.n_units = n

    def frame_of(self, take, t):
        np = self.np
        k = np.clip(np.floor(np.asarray(t) * FPS).astype(np.int64), 0, self.take_len[take] - 1)
        return self.take_first[take] + k


# ------------------------------------------------------------------------------------------------------------- choosing
class Target:
    __slots__ = ('p', 't0', 't1', 'word', 'pos', 'wlen', 'left', 'right', 'unit', 'loud')

    def __init__(self, p, t0, t1, word='', pos=0, wlen=0, loud=None):
        self.p, self.t0, self.t1, self.word, self.pos, self.wlen, self.loud = p, t0, t1, word, pos, wlen, loud
        self.left = self.right = 0
        self.unit = None


def choose(C, targets, before):
    """Unit selection: one recorded phone for each target, by Viterbi over what it costs to say it and to join it; before is
    the unit said just before the first target, or None"""
    np = C.np
    sil = C.pid['sil']
    K = 48
    cands, tcost = [], []
    prev = np.array([before], np.int64) if before is not None else np.zeros(0, np.int64)
    for i, T in enumerate(targets):
        p = T.p
        # any recorded phone that looks the same on the lips will do, the same phone a little better
        pool = C.by_class[C.p_class[p]]
        mismatch = SWAP * (C.u_phone[pool] != p)
        d = max(T.t1 - T.t0, 0.02)
        ratio = np.log(d / C.u_dur[pool])
        if p == sil:
            # a pause: long enough, and a mouth at rest like hers as she listens, not a grin held after a word
            dur = np.where(ratio > 0, 0.4 * ratio, 0.05 * -ratio) + \
                0.35 * np.sqrt(((C.f_mid[pool] - C.rest_feat) ** 2).sum(-1)) + \
                0.35 * np.sqrt(((C.f_end[pool] - C.rest_feat) ** 2).sum(-1))
        else:
            dur = STRETCH * np.abs(ratio)
        ctx = 0.35 * (C.u_left[pool] != T.left) + 0.25 * (C.p_class[C.u_left[pool]] != C.p_class[T.left]) + \
            0.35 * (C.u_right[pool] != T.right) + 0.25 * (C.p_class[C.u_right[pool]] != C.p_class[T.right])
        score = dur + ctx + mismatch
        if T.loud is not None:
            score = score + 3.0 * np.abs(C.open_mid[pool] - T.loud)
        if T.word and T.word in C.text_id:
            same = (C.u_textid[pool] == C.text_id[T.word]) & (C.u_pos[pool] == T.pos) & (C.u_wlen[pool] == T.wlen)
            score = score - 0.9 * same
        keep = pool[np.argsort(score)[:K]] if len(pool) > K else pool
        # the recorded phone after each of the last target's candidates, so a run can go on
        nxt = prev[(prev + 1 < C.n_units)] + 1 if len(prev) else prev
        if len(nxt):
            nxt = nxt[C.u_next_ok[nxt - 1]]
            nxt = nxt[C.u_class[nxt] == C.p_class[p]]
        # the same word said where it was recorded: its phone in that word
        if T.word and T.word in C.by_text:
            starts = np.array(C.by_text[T.word], np.int64) + T.pos
            starts = starts[starts < C.n_units]
            nxt = np.r_[nxt, starts[C.u_phone[starts] == p]]
        c = np.unique(np.r_[keep, nxt]).astype(np.int64)
        idx = np.searchsorted(pool, c)
        idx = np.clip(idx, 0, len(pool) - 1)
        inpool = pool[idx] == c
        sc = np.full(len(c), 0.0)
        sc[inpool] = score[idx[inpool]]
        if (~inpool).any():
            sc[~inpool] = 3.0
        cands.append(c)
        tcost.append(sc)
        prev = c
    # Viterbi
    n = len(targets)
    if not n:
        return []
    cost = tcost[0].copy()
    if before is not None:
        cost = cost + join_cost(C, np.array([before]), cands[0])[0]
    back = []
    for i in range(1, n):
        J = join_cost(C, cands[i - 1], cands[i])
        tot = cost[:, None] + J
        b = np.argmin(tot, 0)
        back.append(b)
        cost = tot[b, np.arange(len(cands[i]))] + tcost[i]
    k = int(np.argmin(cost))
    path = [k]
    for b in reversed(back):
        k = int(b[k])
        path.append(k)
    path.reverse()
    return [int(cands[i][k]) for i, k in enumerate(path)]


def join_cost(C, A, B):
    np = C.np
    d = np.sqrt(((C.f_end[A][:, None, :] - C.f_start[B][None, :, :]) ** 2).sum(-1))
    J = JOIN_COST + 0.45 * d
    run = (B[None, :] == A[:, None] + 1) & C.u_next_ok[A][:, None]
    return np.where(run, 0.0, J)


# ------------------------------------------------------------------------------------------------------------- the face
class Face:
    def __init__(self, home):
        import cv2
        import numpy as np
        self.cv2, self.np = cv2, np
        self.C = Corpus(home)
        self.cmu = load_dict(os.path.join(home, 'dict.txt.gz'))
        self.mouth = Frames(home, 'mouth')
        self.idle = Frames(home, 'idle')
        z = np.load(os.path.join(home, 'index.npz'))
        self.idle_m, self.idle_gain = z['idle_m'], z['idle_gain']
        x0, y0, pw, ph = self.C.meta['patch']
        self.x0, self.y0, self.pw, self.ph = x0, y0, pw, ph
        self.mask = cv2.imread(os.path.join(home, 'mask.png'), cv2.IMREAD_GRAYSCALE).astype(np.float32) / 255
        self.W, self.H = self.C.meta['width'], self.C.meta['height']
        n = self.idle.n
        half = n // 2
        a, b = list(range(half)), list(range(half, n))
        self.loop = a + a[-2:0:-1] + b + b[-2:0:-1]
        self.dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_FAST)
        self.lock = threading.Lock()
        # sound: when it was heard, on this process's clock
        self.loud = []             # (time, loud) every 20 ms of sound
        self.sound_end = None
        self.onsets = []
        # words: letters with their session times, and what they map to here
        self.chars, self.cstart, self.cend = [], [], []
        self.leads, self.offset, self.last_session = [], None, -1.0
        self.targets, self.dirty = [], False
        self.alpha = 0.0
        self.refined = -1e9
        self.stats = []

    # -- the sound
    def heard(self, pcm, now):
        np = self.np
        a = np.frombuffer(pcm[:len(pcm) // 2 * 2], '<i2').astype(np.float32) / 32768
        dur = len(a) / RATE
        start = now - dur
        gap = self.sound_end is None or start - self.sound_end > QUIET_GAP
        if not gap and start < self.sound_end + 0.25:
            start = self.sound_end
        step = RATE // 50
        onset = None
        for i in range(0, len(a) - step + 1, step):
            rms = float(np.sqrt(np.mean(a[i:i + step] ** 2)))
            t = start + i / RATE
            loud = rms > 0.012
            self.loud.append((t, loud))
            if loud and onset is None and (gap or (self.loud and self._quiet_before(t))):
                onset = t
        if onset is not None:
            self.onsets.append(onset)
            self.pair()
        self.sound_end = start + dur
        if self.offset is not None and self.sound_end - self.refined > 0.5:
            self.refine()
        cut = now - 20
        while self.loud and self.loud[0][0] < cut:
            self.loud.pop(0)
        self.dirty = True

    def _quiet_before(self, t):
        for tt, ld in reversed(self.loud[:-1]):
            if t - tt > QUIET_GAP:
                return True
            if ld:
                return False
        return True

    def paused(self):
        self.sound_end = None

    def sounding(self, t0, t1):
        for t, ld in reversed(self.loud):
            if t < t0:
                return False
            if ld and t <= t1:
                return True
        return False

    # -- the words
    def words(self, delta, start, end):
        if not isinstance(delta, str) or not delta:
            return
        try:
            s = float(start) / 1000
        except (TypeError, ValueError):
            s = self.last_session if self.last_session >= 0 else 0
        try:
            e = float(end) / 1000
        except (TypeError, ValueError):
            e = None
        if s < self.last_session - 5:          # the voice connected again: a new session's timeline
            self.chars, self.cstart, self.cend, self.leads, self.offset = [], [], [], [], None
        if not e or e <= s:
            e = s + 0.07 * max(1, len(delta.strip()))
        n = len(delta)
        prev_end = self.cend[-1] if self.cend else None
        for i, c in enumerate(delta):
            self.chars.append(c)
            self.cstart.append(s + (e - s) * i / n)
            self.cend.append(s + (e - s) * (i + 1) / n)
        if prev_end is None or s - prev_end >= LEAD_GAP:
            self.leads.append(s)
            self.pair()
        self.last_session = max(self.last_session, e)
        self.dirty = True

    def pair(self):
        """The words' timeline set against the sound's: a phrase's first word where speech started after a pause"""
        now = time.monotonic()
        self.onsets = [o for o in self.onsets if now - o < 3]
        while self.onsets and self.leads:
            o, s = self.onsets[0], self.leads[0]
            if self.offset is None:
                self.offset = o - s
            else:
                want = s + self.offset
                if o < want - 0.7:
                    self.onsets.pop(0)
                    continue
                if o > want + 0.7:
                    self.leads.pop(0)
                    continue
                self.offset = o - s
            self.onsets.pop(0)
            self.leads.pop(0)
            self.dirty = True

    def refine(self):
        """The words' timeline set closer against the sound's: the shift (at most 0.3 s) that best lines up where the words
        of the last few seconds are said with where the sound is loud"""
        np = self.np
        self.refined = self.sound_end
        end = self.sound_end
        loud = [(t, ld) for t, ld in self.loud if t > end - 4]
        if sum(ld for _, ld in loud) < 50:          # a second of speech at least
            return
        ws = [(s0 + self.offset, s1 + self.offset) for _, s0, s1 in words_of(self.chars, self.cstart, self.cend)
              if s1 + self.offset > end - 4.5]
        if not ws:
            return
        t = np.array([x for x, _ in loud])
        L = np.array([ld for _, ld in loud], np.float32)
        a = np.array([w[0] for w in ws])
        b = np.array([w[1] for w in ws])
        best, score0, best_score = 0.0, None, -1
        for d in np.arange(-0.3, 0.301, 0.02):
            tt = t - d
            inside = ((tt[:, None] >= a[None]) & (tt[:, None] < b[None])).any(1)
            covered = (tt >= a.min()) & (tt < b.max())
            if covered.sum() < 50:
                continue
            sc = float((inside[covered] == (L[covered] > 0)).mean())
            if abs(d) < 1e-6:
                score0 = sc
            if sc > best_score + 1e-9:
                best, best_score = float(d), sc
        if score0 is not None and best_score > score0 + 0.02:
            self.offset += best
            self.dirty = True

    # -- the plan
    def plan(self, tau):
        """The targets from now on: phones of the words timed on this clock, the sound's rhythm where no words cover it, each
        with its chosen recorded phone; what is already being shown stays as it was"""
        C = self.C
        sil = C.pid['sil']
        commit = tau + 0.1
        new, span = [], None
        if self.offset is not None and self.chars:
            ws = words_of(self.chars, self.cstart, self.cend)
            ws = [(text, s0 + self.offset, s1 + self.offset) for text, s0, s1 in ws if s1 + self.offset > tau - 2]
            if ws:
                new.append(Target(sil, ws[0][1] - 0.5, ws[0][1]))      # a phrase starts from the mouth at rest
                for p, a0, a1, text, k, n in phones_timed(ws, self.cmu):
                    new.append(Target(C.pid.get(p, sil), a0, a1, text, k, n))
                span = (new[0].t0, new[-1].t1)
            # drop the letters long past
            if ws and len(self.chars) > 4000:
                keep = len(self.chars) - 2000
                self.chars, self.cstart, self.cend = self.chars[keep:], self.cstart[keep:], self.cend[keep:]
        # sound no word covers: a rhythm of syllables, open as loud as it is; then the mouth at rest
        new += self.babble(tau, span)
        if new:
            end = max(T.t1 for T in new)
            new.append(Target(sil, end, end + 1.0))
        new.sort(key=lambda T: T.t0)
        for i, T in enumerate(new):
            T.left = new[i - 1].p if i else sil
            T.right = new[i + 1].p if i + 1 < len(new) else sil
        # keep the targets already showing, with their units
        kept = [T for T in self.targets if T.t0 < commit and T.unit is not None and T.t1 > tau - 2]
        # a pause already showing goes on as long as the plan now has it, or gives way to speech that came since for its time
        if kept and kept[-1].p == sil and kept[-1].t1 > commit:
            here = next((T for T in new if T.t0 <= commit < T.t1), None)
            if here is not None and here.p == sil:
                kept[-1].t1 = here.t1
            elif any(T.p != sil and T.t1 > commit and T.t0 < kept[-1].t1 for T in new):
                kept[-1].t1 = max(commit, kept[-1].t0 + 0.04)
        edge = kept[-1].t1 if kept else -1e9
        rest = [T for T in new if T.t1 > edge + 0.02]
        if kept and rest and abs(rest[0].t0 - edge) > 1e-3:
            rest[0].t0 = edge
        if kept and not rest:
            return
        before = kept[-1].unit if kept else None
        units = choose(C, rest, before)
        for T, u in zip(rest, units):
            T.unit = u
        self.targets = kept + rest

    def babble(self, tau, span):
        """Targets for the sound no words cover yet (outside span, the words' time): a syllable every 0.2 s or so, its vowel
        as open as the sound is loud"""
        out = []
        horizon = tau + LAG + 0.2
        t = tau + 0.1
        loud = [(tt, ld) for tt, ld in self.loud if tt >= tau - 0.5]
        if not loud:
            return out
        C = self.C
        cons = [C.pid[p] for p in ('M', 'T', 'L', 'D', 'N', 'S', 'K', 'W') if p in C.pid]
        vow = {'hi': C.pid.get('AA'), 'mid': C.pid.get('AH'), 'lo': C.pid.get('IH')}
        while t < horizon:
            covered = span is not None and span[0] - 0.1 <= t <= span[1] + 0.1
            if covered or not self.sounding(t - 0.05, t + 0.05):
                t += 0.04
                continue
            # a syllable here: how loud, from the 20 ms steps in it
            lv = [ld for tt, ld in loud if t <= tt < t + 0.2]
            share = sum(lv) / max(1, len(lv))
            v = vow['hi'] if share > 0.8 else vow['mid'] if share > 0.4 else vow['lo']
            c = cons[(int(t * 7.3)) % len(cons)]
            out.append(Target(c, t, t + 0.07))
            out.append(Target(v, t + 0.07, t + 0.2, loud=0.02 + 0.06 * share))
            t += 0.2
        return out

    # -- a frame
    def corpus_time(self, T, tau):
        C = self.C
        u = T.unit
        a, b = C.u_t0[u], C.u_t1[u]
        if T.p == C.pid['sil']:      # a pause: its recording's end, at its own pace, so it runs on into what follows it
            return u, max(a, b - (T.t1 - tau))
        return u, a + (tau - T.t0) * (b - a) / max(T.t1 - T.t0, 1e-3)

    def patch(self, tau):
        """The lower face for this moment, or None when none is planned"""
        C, np = self.C, self.np
        ts = self.targets
        i = None
        for j in range(len(ts)):
            if ts[j].t0 <= tau < ts[j].t1:
                i = j
                break
        if i is None:
            return None
        T = ts[i]
        u, c = self.corpus_time(T, tau)
        frame = int(C.frame_of(C.u_take[u], c))
        # a join near: blend along the movement between the two pieces
        for j, b in ((i, T.t1), (i - 1, T.t0)):
            if j < 0 or j + 1 >= len(ts) or abs(tau - b) > JOIN:
                continue
            A, B = ts[j], ts[j + 1]
            if A.unit is None or B.unit is None or (B.unit == A.unit + 1 and C.u_next_ok[A.unit]):
                continue
            ra = (C.u_t1[A.unit] - C.u_t0[A.unit]) / max(A.t1 - A.t0, 1e-3)
            rb = (C.u_t1[B.unit] - C.u_t0[B.unit]) / max(B.t1 - B.t0, 1e-3)
            if A.p == C.pid['sil']:
                ra = 1.0
            if B.p == C.pid['sil']:
                rb = 1.0
            fa = int(C.frame_of(C.u_take[A.unit], C.u_t1[A.unit] + (tau - b) * ra))
            fb = int(C.frame_of(C.u_take[B.unit], C.u_t0[B.unit] + (tau - b) * rb))
            w = (tau - (b - JOIN)) / (2 * JOIN)
            w = w * w * (3 - 2 * w)
            return self.morph(self.mouth.get(fa), self.mouth.get(fb), w)
        return self.mouth.get(frame)

    def morph(self, a, b, w):
        cv2, np = self.cv2, self.np
        ga = cv2.cvtColor(a, cv2.COLOR_BGR2GRAY)
        gb = cv2.cvtColor(b, cv2.COLOR_BGR2GRAY)
        flow = self.dis.calc(ga, gb, None)
        h, wd = ga.shape
        gx, gy = np.meshgrid(np.arange(wd, dtype=np.float32), np.arange(h, dtype=np.float32))
        wa = cv2.remap(a, gx - w * flow[..., 0], gy - w * flow[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        wb = cv2.remap(b, gx + (1 - w) * flow[..., 0], gy + (1 - w) * flow[..., 1], cv2.INTER_LINEAR,
                       borderMode=cv2.BORDER_REPLICATE)
        return cv2.addWeighted(wa, 1 - w, wb, w, 0)

    def frame(self, n, tau):
        """Frame n: her listening loop, with the lower face laid on while she speaks"""
        cv2, np = self.cv2, self.np
        k = self.loop[n % len(self.loop)]
        if self.dirty:
            self.plan(tau)
            self.dirty = False
        elif self.sound_end and self.sound_end > tau and (not self.targets or self.targets[-1].t1 < tau + LAG):
            self.plan(tau)          # sound past what is planned: its rhythm, until words come for it
        # speaking: words near and the voice heard near, so a short pause keeps the lower face on
        speaking = any(T.t0 - 0.15 <= tau <= T.t1 + 0.35 for T in self.targets if T.p != self.C.pid['sil']) and \
            self.sounding(tau - 0.6, tau + 0.25)
        goal = 1.0 if speaking else 0.0
        self.alpha = min(goal, self.alpha + 0.34) if goal > self.alpha else max(goal, self.alpha - 0.2)
        if DEBUG:
            cur = [T for T in self.targets if T.t0 <= tau < T.t1]
            sys.stderr.write('debug n=%d tau=%.3f alpha=%.2f speaking=%d offset=%s target=%s\n' % (
                n, tau, self.alpha, speaking, None if self.offset is None else '%.3f' % self.offset,
                ' '.join('%s/%s/%s' % (self.C.phones[T.p], T.word, T.unit) for T in cur)))
        if self.alpha <= 0:
            return self.idle.jpeg(k)
        p = self.patch(tau) if speaking or self.alpha > 0 else None
        if p is None:
            p = self.mouth.get(self.C.rest)
        img = self.idle.get(k).copy()
        m = self.idle_m[k].astype(np.float64)
        corners = np.array([[self.x0, self.y0], [self.x0 + self.pw, self.y0], [self.x0, self.y0 + self.ph],
                            [self.x0 + self.pw, self.y0 + self.ph]], np.float64)
        pts = corners @ m[:, :2].T + m[:, 2]
        bx0, by0 = np.floor(pts.min(0)).astype(int)
        bx1, by1 = np.ceil(pts.max(0)).astype(int)
        bx0, by0 = max(0, bx0), max(0, by0)
        bx1, by1 = min(self.W, bx1), min(self.H, by1)
        A = m.copy()
        A[:, 2] = m[:, :2] @ np.array([self.x0, self.y0]) + m[:, 2] - np.array([bx0, by0])
        size = (bx1 - bx0, by1 - by0)
        g = self.idle_gain[k]
        src = np.clip(p.astype(np.float32) * (g / 1.0), 0, 255)
        wp = cv2.warpAffine(src, A, size, flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        wm = cv2.warpAffine(self.mask, A, size, flags=cv2.INTER_LINEAR)[..., None] * self.alpha
        region = img[by0:by1, bx0:bx1].astype(np.float32)
        img[by0:by1, bx0:bx1] = (region * (1 - wm) + wp * wm).astype(np.uint8)
        return cv2.imencode('.jpg', img, [cv2.IMWRITE_JPEG_QUALITY, 86])[1].tobytes()


def run(home):
    prepare(home)
    face = Face(home)
    lock = face.lock

    def hear():
        inp = sys.stdin.buffer
        while True:
            head = inp.read(4)
            if len(head) < 4:
                os._exit(0)
            n = struct.unpack('<I', head)[0]
            body = inp.read(n & 0x7fffffff) if n & 0x7fffffff else b''
            now = time.monotonic()
            with lock:
                if n & 0x80000000:
                    try:
                        m = json.loads(body.decode('utf-8'))
                    except ValueError:
                        continue
                    if isinstance(m, dict) and m.get('type') == 'words':
                        face.words(m.get('delta'), m.get('start'), m.get('end'))
                elif n:
                    face.heard(body, now)
                else:
                    face.paused()
    threading.Thread(target=hear, daemon=True).start()
    sys.stderr.write('ready %d\n' % int(LAG * 1000))
    sys.stderr.flush()
    out = sys.stdout.buffer
    t0, n = time.monotonic(), 0
    busy, count = 0.0, 0
    while True:
        at = t0 + n / FPS
        wait = at - time.monotonic()
        if wait > 0:
            time.sleep(wait)
        elif wait < -0.5:          # fell behind: skip ahead rather than run late
            n += int(-wait * FPS)
            continue
        c0 = time.process_time()
        with lock:
            data = face.frame(n, at - LAG)
        busy += time.process_time() - c0
        count += 1
        if count % 250 == 0:
            sys.stderr.write('cpu %.1f ms a frame\n' % (busy / count * 1000))
            sys.stderr.flush()
        try:
            out.write(struct.pack('<II', n, len(data)) + data)
            out.flush()
        except (BrokenPipeError, OSError):
            os._exit(0)
        n += 1


def main():
    a = sys.argv[1:]
    if len(a) == 2 and a[0] == '--prepare':
        prepare(a[1])
        return
    home = a[a.index('--set') + 1] if '--set' in a and a.index('--set') + 1 < len(a) else '.'
    run(home)


if __name__ == '__main__':
    main()
