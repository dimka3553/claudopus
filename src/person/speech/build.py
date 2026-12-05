"""build.py STILL SOUND_DIR VIDEO_DIR IDLE_DIR DICT OUT_DIR: makes the recorded face's set from the corpus takes.

Every spoken take (VIDEO_DIR/<name>.mp4 with SOUND_DIR/<name>.json, ElevenLabs' timed letters) is laid back onto the still
frame by frame (MediaPipe's face mesh, a similarity move on the steady points of the face, smoothed over time), and only the
lower face is kept: one patch a frame, colour-matched to the still. Each frame gets its word and phone (the dictionary's
phones, timed within the word ElevenLabs timed) and the mouth's shape from the landmarks (opening, width, rounding, jaw, and
a few numbers of how it looks) for the costs of joining one piece of speech to another. The listening takes (IDLE_DIR's
listen-1 and listen-2) become the loop her head moves in, each frame with where her face is in it.

OUT_DIR gets the set face_recorded.py plays:
  mouth.mp4     every patch, take after take (H.264)
  idle.mp4      the listening loop's frames, whole
  index.npz     per frame: take, features; per phone: phone, take, start, end, word; per idle frame: where the face is
  meta.json     sizes, the patch's place, the phones and words, the takes
  mask.png      how much of the patch covers the face, at each pixel
  dict.txt.gz   the pronunciation dictionary, phones without stress
"""
import gzip, json, os, re, subprocess, sys, tempfile
import cv2
import numpy as np
import mediapipe as mp

STILL, SOUND, VIDEO, IDLE, DICT, OUT = sys.argv[1:7]
W, H, FPS = 640, 800, 25
STEADY = [33, 133, 362, 263, 168, 6, 197, 195, 5, 10, 151, 9, 234, 454, 127, 356, 2, 98, 327]
# while she listens her mouth is shut, so her chin and jaw hold still with her head: the patch is placed by them too
LISTENING = STEADY + [152, 148, 377, 172, 397, 136, 365]
JAW = [234, 93, 132, 58, 172, 136, 150, 149, 176, 148, 152, 377, 400, 378, 379, 365, 397, 288, 361, 323, 454]
os.makedirs(OUT, exist_ok=True)


def log(*a):
    print(*a, flush=True)


def marks_of(mesh, img):
    r = mesh.process(cv2.cvtColor(img, cv2.COLOR_BGR2RGB))
    if not r.multi_face_landmarks:
        return None
    return np.array([[p.x * img.shape[1], p.y * img.shape[0]] for p in r.multi_face_landmarks[0].landmark], np.float32)


def frames(path):
    cap = cv2.VideoCapture(path)
    out = []
    while True:
        ok, f = cap.read()
        if not ok:
            break
        out.append(cv2.resize(f, (W, H), interpolation=cv2.INTER_AREA))
    return out


still = cv2.resize(cv2.imread(STILL), (W, H), interpolation=cv2.INTER_AREA)
S = marks_of(mp.solutions.face_mesh.FaceMesh(static_image_mode=True, max_num_faces=1), still)
assert S is not None, 'no face in the still'
FACE_W = float(np.linalg.norm(S[234] - S[454]))


def soft(poly, grow, blur):
    m = np.zeros((H, W), np.uint8)
    cv2.fillPoly(m, [np.int32(poly)], 255)
    m = cv2.dilate(m, np.ones((grow, grow), np.uint8))
    return cv2.GaussianBlur(m, (0, 0), blur).astype(np.float32) / 255


nose_y = S[2][1]
face_h = S[152][1] - S[10][1]
# the lower face: under the nose, down the jaw (its sides no higher than the nose and drawn in off the hair), the chin
# taken lower so an open jaw stays inside
cx = (S[234][0] + S[454][0]) / 2
CHIN = {148, 152, 377, 176, 400, 149, 378}
LOWER = soft([[cx + (S[i][0] - cx) * 0.75, max(S[i][1], nose_y) + (face_h * 0.06 if i in CHIN else 0)] for i in JAW],
             int(face_h * 0.05) | 1, face_h * 0.03)
LIPS = [61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291, 409, 270, 269, 267, 0, 37, 39, 40, 185]
ys, xs = np.nonzero(LOWER > 0.004)
X0, Y0 = int(xs.min()) & ~1, int(ys.min()) & ~1
X1, Y1 = (int(xs.max()) + 2) & ~1, (int(ys.max()) + 2) & ~1
PW, PH = X1 - X0, Y1 - Y0
MASK = LOWER[Y0:Y1, X0:X1]
RING = (MASK > 0.15) & (MASK < 0.6)
STILL_RING = still[Y0:Y1, X0:X1][RING].astype(np.float32).mean(0)
MOUTH = soft([S[i] for i in LIPS], int(face_h * 0.1) | 1, face_h * 0.04)[Y0:Y1, X0:X1][..., None]
STILL_LOW = cv2.GaussianBlur(still[Y0:Y1, X0:X1].astype(np.float32), (0, 0), 16)
UPPER = np.clip((S[14][1] - Y0 - np.arange(PH, dtype=np.float32)) / (face_h * 0.08) + 0.5, 0, 1)[:, None, None]
log('The patch: %dx%d at %d,%d' % (PW, PH, X0, Y0))


def similarity(L):
    m, _ = cv2.estimateAffinePartial2D(L[STEADY], S[STEADY], method=cv2.LMEDS)
    return m


def params(m):
    s = np.hypot(m[0, 0], m[1, 0])
    return np.array([s, np.arctan2(m[1, 0], m[0, 0]), m[0, 2], m[1, 2]])


def matrix(p):
    s, a, tx, ty = p
    return np.array([[s * np.cos(a), -s * np.sin(a), tx], [s * np.sin(a), s * np.cos(a), ty]], np.float32)


def smooth(P, sigma):
    """Each column smoothed over time (missing rows, NaN, filled from their neighbours first)"""
    P = P.copy()
    n = len(P)
    for c in range(P.shape[1]):
        ok = ~np.isnan(P[:, c])
        P[:, c] = np.interp(np.arange(n), np.nonzero(ok)[0], P[ok, c])
    k = np.exp(-0.5 * (np.arange(-4 * sigma, 4 * sigma + 1) / sigma) ** 2)
    k /= k.sum()
    pad = len(k) // 2
    Q = np.pad(P, ((pad, pad), (0, 0)), mode='edge')
    return np.stack([np.convolve(Q[:, c], k, mode='valid') for c in range(P.shape[1])], 1)


def mouth_numbers(L):
    """Opening (inner and outer lips), width, jaw drop and rounding, in face widths"""
    inner = np.linalg.norm(L[13] - L[14])
    outer = np.linalg.norm(L[0] - L[17])
    width = np.linalg.norm(L[61] - L[291])
    jaw = np.linalg.norm(L[2] - L[152])
    return np.array([inner, outer, width, jaw, outer / max(width, 1e-3) * FACE_W]) / FACE_W


# The dictionary: phones without stress; a word not in it is said by letter rules (face_recorded.py has the same rules)
cmu = {}
for line in open(DICT, encoding='utf-8', errors='replace'):
    p = line.split('#')[0].split()
    if len(p) > 1:
        w = p[0].split('(')[0].lower()
        if w not in cmu:
            cmu[w] = [re.sub(r'\d', '', x) for x in p[1:]]
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', 'mods', 'claudopus', 'meet'))
import face_recorded as fr  # noqa: E402  (the face's own word rules: words, numbers, letters, phone timing)

def label(name, ti, n_frames, units, words):
    """The take's phones, timed as the face times the words it is given (face_recorded.phones_timed), pauses as sil"""
    al = json.load(open(os.path.join(SOUND, name + '.json')))
    ws = fr.words_of(al['characters'], al['character_start_times_seconds'], al['character_end_times_seconds'])
    first = len(units)
    units.append(['sil', ti, 0.0, ws[0][1], -1, 0, 0])
    for p, a0, a1, text, k, n in fr.phones_timed(ws, cmu):
        if k == 0 and p != 'sil':
            words.append(text)
        units.append([p, ti, a0, a1, len(words) - 1 if p != 'sil' else -1, k, n])
    units.append(['sil', ti, units[-1][3], n_frames / FPS, -1, 0, 0])
    units[first:] = [u for u in units[first:] if u[3] > u[2]]


if os.environ.get('LABELS_ONLY'):
    # only the labels again, on a set already made: its takes and their lengths as they are
    meta = json.load(open(os.path.join(OUT, 'meta.json')))
    z = dict(np.load(os.path.join(OUT, 'index.npz')))
    units, words = [], []
    for ti, name in enumerate(meta['takes']):
        label(name, ti, int(z['take_len'][ti]), units, words)
    phones = sorted({u[0] for u in units} | set(meta['phones']))
    pid = {p: i for i, p in enumerate(phones)}
    z['units'] = np.array([[pid[u[0]], u[1], u[4], u[5], u[6]] for u in units], np.int32)
    z['unit_times'] = np.array([[u[2], u[3]] for u in units], np.float32)
    np.savez_compressed(os.path.join(OUT, 'index.npz'), **z)
    meta.update(phones=phones, words=words)
    json.dump(meta, open(os.path.join(OUT, 'meta.json'), 'w'))
    log('Labelled again: %d phones of %d words' % (len(units), len(words)))
    sys.exit(0)

takes = sorted(n[:-4] for n in os.listdir(VIDEO) if n.endswith('.mp4') and os.path.exists(os.path.join(SOUND, n[:-4] + '.json')))
log('Laying %d spoken takes onto the still' % len(takes))
tmp = tempfile.mkdtemp(dir=OUT)
mouth_raw = os.path.join(tmp, 'mouth.yuv')
raw = open(mouth_raw, 'wb')
feats, frame_take, take_first, take_len, opens, louds = [], [], [], [], [], []
units = []           # phone, take, t0, t1, word index, position in word, word length
words = []
for ti, name in enumerate(takes):
    fs = frames(os.path.join(VIDEO, name + '.mp4'))
    mesh = mp.solutions.face_mesh.FaceMesh(static_image_mode=False, max_num_faces=1)
    Ls = [marks_of(mesh, f) for f in fs]
    P = np.array([params(similarity(L)) if L is not None else [np.nan] * 4 for L in Ls])
    P = smooth(P, 1.5)
    take_first.append(len(frame_take)); take_len.append(len(fs))
    gains = []
    patches = []
    for k, f in enumerate(fs):
        m = matrix(P[k])
        g = cv2.warpAffine(f, m, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)[Y0:Y1, X0:X1]
        patches.append(g)
        gains.append(STILL_RING / np.maximum(g[RING].astype(np.float32).mean(0), 1))
        L = Ls[k]
        if L is not None:
            Ls_still = cv2.transform(L[None], m)[0]
            feats.append(mouth_numbers(Ls_still))
        else:
            feats.append(np.full(5, np.nan))
        frame_take.append(ti)
    gains = smooth(np.array(gains), 6)
    # the take's own light and colour, as it lies across the face (the mouth aside, which moves), made the still's
    mean_p = np.mean([g.astype(np.float32) * c for g, c in zip(patches, gains)], 0)
    field = np.clip(STILL_LOW / np.maximum(cv2.GaussianBlur(mean_p, (0, 0), 16), 1), 0.85, 1.18)
    flat = np.median(field.reshape(-1, 3), 0)
    keep = (1 - MOUTH) * UPPER      # the cheeks only: below the mouth the jaw's own shadow moves with it
    field = field * keep + flat * (1 - keep)
    for g, c in zip(patches, gains):
        p = np.clip(g.astype(np.float32) * c * field, 0, 255).astype(np.uint8)
        raw.write(cv2.cvtColor(p, cv2.COLOR_BGR2YUV_I420).tobytes())
    # how loud the take's sound is at each frame, to find how far the lips run from the sound
    pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(SOUND, name + '.mp3'), '-f', 's16le', '-ac', '1', '-ar', '16000', '-'],
                         capture_output=True, check=True).stdout
    a = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
    hop = 16000 // FPS
    loud = np.array([np.sqrt(np.mean(a[i * hop:(i + 1) * hop] ** 2)) if i * hop < len(a) else 0 for i in range(len(fs))])
    louds.append(loud)
    opens.append(np.array([x[1] for x in feats[take_first[-1]:]]))
    # words and phones
    al = json.load(open(os.path.join(SOUND, name + '.json')))
    label(name, ti, len(fs), units, words)
    log('progress: %d/%d takes laid and labelled' % (ti + 1, len(takes)))
raw.close()

# how far the lips run behind the sound: the shift that best lines up the mouth's opening with how loud it is
best, best_r = 0, -1
for lag in range(-6, 7):
    xs_, ys_ = [], []
    for o, l in zip(opens, louds):
        o = np.nan_to_num(o, nan=np.nanmean(o))
        if lag >= 0:
            xs_.append(o[lag:]); ys_.append(l[:len(l) - lag])
        else:
            xs_.append(o[:lag]); ys_.append(l[-lag:])
    r = np.corrcoef(np.concatenate(xs_), np.concatenate(ys_))[0, 1]
    if r > best_r:
        best, best_r = lag, r
# only said, not undone: the recording's own timing between lips and sound (lips leading a little) is natural speech
log('The lips run %d frames behind the sound by how open they are against how loud it is (r=%.2f)' % (best, best_r))

# features: the numbers from the landmarks, filled where none were found, and a few of how the mouth looks
F = np.array(feats, np.float32)
for c in range(F.shape[1]):
    bad = np.isnan(F[:, c])
    if bad.any():
        F[bad, c] = np.interp(np.nonzero(bad)[0], np.nonzero(~bad)[0], F[~bad, c])
N = len(F)
small = np.zeros((N, 24 * 32), np.float32)
fsz = PW * PH * 3 // 2
with open(mouth_raw, 'rb') as fh:
    for i in range(N):
        y = np.frombuffer(fh.read(fsz), np.uint8)[:PW * PH].reshape(PH, PW)
        small[i] = cv2.resize(y, (32, 24), interpolation=cv2.INTER_AREA).ravel() / 255.0
mean = small.mean(0)
_, sv, vt = np.linalg.svd(small[::4] - mean, full_matrices=False)
pca = (small - mean) @ vt[:8].T
geo = (F - F.mean(0)) / (F.std(0) + 1e-6)
look = pca / (pca[:, :1].std() + 1e-6)
feat = np.concatenate([geo * 1.0, look * 0.6], 1).astype(np.float32)

log('Encoding the patches')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'yuv420p', '-s', '%dx%d' % (PW, PH), '-r', str(FPS),
                '-i', mouth_raw, '-c:v', 'libx264', '-preset', 'slow', '-crf', os.environ.get('CRF', '17'), '-g', '50',
                '-pix_fmt', 'yuv420p', '-movflags', '+faststart', os.path.join(OUT, 'mouth.mp4')], check=True)
os.remove(mouth_raw)

# the listening loop: her head moving while she listens, with where her face is in each frame
log('Making the listening loop')
idle_raw = os.path.join(tmp, 'idle.yuv')
IM, IG = [], []
with open(idle_raw, 'wb') as fh:
    for name in ('listen-1', 'listen-2'):
        fs = frames(os.path.join(IDLE, name + '.mp4'))
        mesh = mp.solutions.face_mesh.FaceMesh(static_image_mode=False, max_num_faces=1)
        P = []
        for f in fs:
            L = marks_of(mesh, f)
            if L is None:
                P.append([np.nan] * 4); continue
            m, _ = cv2.estimateAffinePartial2D(S[LISTENING], L[LISTENING], method=cv2.LMEDS)    # still -> this frame
            P.append(params(m))
        P = smooth(np.array(P), 1.5)
        gains = []
        for k, f in enumerate(fs):
            m = matrix(P[k])
            IM.append(m)
            back = cv2.invertAffineTransform(m)
            g = cv2.warpAffine(f, back, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)[Y0:Y1, X0:X1]
            gains.append(g[RING].astype(np.float32).mean(0) / STILL_RING)
            fh.write(cv2.cvtColor(f, cv2.COLOR_BGR2YUV_I420).tobytes())
        IG.extend(smooth(np.array(gains), 6))
        log('progress: %s laid' % name)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'yuv420p', '-s', '%dx%d' % (W, H), '-r', str(FPS),
                '-i', idle_raw, '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-g', '50', '-pix_fmt', 'yuv420p',
                os.path.join(OUT, 'idle.mp4')], check=True)
os.remove(idle_raw)
os.rmdir(tmp)

phones = sorted({u[0] for u in units})
pid = {p: i for i, p in enumerate(phones)}
U = np.array([[pid[u[0]], u[1], u[4], u[5], u[6]] for u in units], np.int32)
UT = np.array([[u[2], u[3]] for u in units], np.float32)
np.savez_compressed(os.path.join(OUT, 'index.npz'), feat=feat, frame_take=np.array(frame_take, np.int16),
                    take_first=np.array(take_first, np.int32), take_len=np.array(take_len, np.int32), units=U, unit_times=UT,
                    idle_m=np.array(IM, np.float32), idle_gain=np.array(IG, np.float32))
cv2.imwrite(os.path.join(OUT, 'mask.png'), np.uint8(np.clip(MASK * 255, 0, 255)))
json.dump(dict(fps=FPS, width=W, height=H, patch=[X0, Y0, PW, PH], phones=phones, words=words, takes=takes,
               lips_behind=best, frames=N), open(os.path.join(OUT, 'meta.json'), 'w'))
with gzip.open(os.path.join(OUT, 'dict.txt.gz'), 'wt', compresslevel=9) as fh:
    for w, ph in cmu.items():
        if re.match(r"^[a-z][a-z']*$", w):
            fh.write(w + ' ' + ' '.join(ph) + '\n')
size = sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT))
log('Made the set: %d frames, %d phones of %d words, %.1f MB' % (N, len(units), len(words), size / 1e6))
