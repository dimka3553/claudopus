"""cut.py STILL SOUND_DIR VIDEO_DIR OUT_DIR [WIDTH]: cuts the recorded takes into the set the room's person plays
(person/manifest.json, as person.js reads it).

Every frame is laid back onto the still: its face is found (MediaPipe's face mesh) and moved to where the still's face is, so
nothing jumps from piece to piece. Speech only lends the still its lower face, so the head stays put while the mouth moves:
each mouth shape is one frame, and each change from one shape to another (90 of them) a short clip whose first and last frames
are those shapes. A blink lends only the eyes. The moves (listening, nodding, thinking, typing, reading, showing, waving,
laughing) are whole frames that start on the still; the ones that loop play forward then back, so they end on it too."""
import json, os, shutil, subprocess, sys, tempfile
import cv2
import numpy as np
import mediapipe as mp

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from shapes import shapes_timed, SHAPES

STILL, SOUND, VIDEO, OUT = sys.argv[1:5]
W = int(sys.argv[5]) if len(sys.argv) > 5 else 640
H = W * 5 // 4
T = json.load(open(os.path.join(HERE, 'takes.json')))
STEADY = [33, 133, 362, 263, 168, 6, 197, 195, 5, 10, 151, 9, 234, 454, 127, 356]
JAW = [234, 93, 132, 58, 172, 136, 150, 149, 176, 148, 152, 377, 400, 378, 379, 365, 397, 288, 361, 323, 454]
EYES = [[33, 246, 161, 160, 159, 158, 157, 173, 133, 155, 154, 153, 145, 144, 163, 7],
        [362, 398, 384, 385, 386, 387, 388, 466, 263, 249, 390, 373, 374, 380, 381, 382]]
mesh = mp.solutions.face_mesh.FaceMesh(static_image_mode=False, max_num_faces=1, refine_landmarks=False)
mesh_still = mp.solutions.face_mesh.FaceMesh(static_image_mode=True, max_num_faces=1)


def marks(img, m=None):
    r = (m or mesh).process(cv2.cvtColor(img, cv2.COLOR_BGR2RGB))
    if not r.multi_face_landmarks:
        return None
    h, w = img.shape[:2]
    return np.array([[p.x * w, p.y * h] for p in r.multi_face_landmarks[0].landmark], np.float32)


still = cv2.resize(cv2.imread(STILL), (W, H), interpolation=cv2.INTER_AREA)
S = marks(still, mesh_still)
assert S is not None, 'no face in the still'


def soft(poly_sets, grow, blur):
    m = np.zeros((H, W), np.uint8)
    for p in poly_sets:
        cv2.fillPoly(m, [np.int32(p)], 255)
    m = cv2.dilate(m, np.ones((grow, grow), np.uint8))
    m = cv2.GaussianBlur(m, (0, 0), blur)
    return (m.astype(np.float32) / 255)[..., None]


# the lower face: from just under the nose down the jaw, grown so an open jaw stays inside
nose_y = S[2][1]
lower = [S[i] for i in JAW] + [[S[454][0], nose_y], [S[234][0], nose_y]]
face_h = S[152][1] - S[10][1]
LOWER = soft([lower], int(face_h * 0.12) | 1, face_h * 0.035)
EYEM = soft([S[e] for e in EYES], int(face_h * 0.09) | 1, face_h * 0.025)


def frames(path):
    cap = cv2.VideoCapture(path)
    fps = cap.get(cv2.CAP_PROP_FPS) or 25
    out = []
    while True:
        ok, f = cap.read()
        if not ok:
            break
        out.append(f)
    return out, fps


def onto_still(f, fixed=None):
    """The frame moved so its face sits where the still's does (fixed: one move for every frame of a take)."""
    m = fixed
    if m is None:
        L = marks(f)
        if L is None:
            return None, None
        m, _ = cv2.estimateAffinePartial2D(L[STEADY], S[STEADY], method=cv2.LMEDS)
    return cv2.warpAffine(f, m, (W, H), flags=cv2.INTER_AREA if f.shape[1] > W else cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE), m


def match_colour(f, mask):
    """Gain per channel so the borrowed part's ring matches the still's: no seam where it is laid in."""
    ring = ((mask[..., 0] > 0.15) & (mask[..., 0] < 0.6))
    a, b = f[ring].astype(np.float32).mean(0), still[ring].astype(np.float32).mean(0)
    return np.clip(f.astype(np.float32) * (b / np.maximum(a, 1)), 0, 255)


def lay(f, mask):
    return (still.astype(np.float32) * (1 - mask) + match_colour(f, mask) * mask).astype(np.uint8)


os.makedirs(OUT, exist_ok=True)
tmp = tempfile.mkdtemp(dir=OUT)


def clip(name, fs, fps):
    d = tempfile.mkdtemp(dir=tmp)
    for i, f in enumerate(fs):
        cv2.imwrite(os.path.join(d, '%04d.png' % i), f)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', '%g' % fps, '-i', os.path.join(d, '%04d.png'), '-c:v', 'libvpx-vp9',
                    '-pix_fmt', 'yuv420p', '-crf', '33', '-b:v', '0', '-row-mt', '1', '-deadline', 'good', '-cpu-used', '2', '-an',
                    os.path.join(OUT, name)], check=True)
    shutil.rmtree(d)
    return name


def still_out(name, f):
    cv2.imwrite(os.path.join(OUT, name), f, [cv2.IMWRITE_WEBP_QUALITY, 88])
    return name


try:
    # Speech: every frame's lower face on the still, and the shapes said in it
    print('Laying each spoken frame onto the still', flush=True)
    talk, occ, fps = {}, [], 25
    for n, t in enumerate(T['speech']):
        fs, fps = frames(os.path.join(VIDEO, t['name'] + '.mp4'))
        laid = []
        for f in fs:
            g, _ = onto_still(f)
            laid.append(lay(g, LOWER) if g is not None else None)
        talk[t['name']] = laid
        al = json.load(open(os.path.join(SOUND, t['name'] + '.json')))
        seq = shapes_timed(al)
        for i, s in enumerate(seq):
            occ.append(dict(s, take=t['name'], i=i, seq=seq))
        print('progress: %d/%d spoken takes laid' % (n + 1, len(T['speech'])), flush=True)

    def at(take, t):
        fs = talk[take]
        k = min(len(fs) - 1, max(0, int(round(t * fps))))
        while fs[k] is None and k > 0:
            k -= 1
        return fs[k]

    # each shape: the middle frame of its longest saying (rest is the still itself)
    shape = {'rest': still}
    for s in SHAPES[1:]:
        best = max((o for o in occ if o['shape'] == s), key=lambda o: o['end'] - o['start'])
        shape[s] = at(best['take'], (best['start'] + best['end']) / 2)
    names = {s: still_out('mouth-%s.webp' % s, shape[s]) for s in SHAPES}

    # each change: the middle of one shape to the middle of the next, at a natural pace, ends set to the shapes themselves
    print('Cutting the mouth changes', flush=True)
    moves = {}
    pairs = [(a, b) for a in SHAPES for b in SHAPES if a != b]
    for n, (a, b) in enumerate(pairs):
        cands = []
        for o in occ:
            if o['shape'] != a or o['i'] + 1 >= len(o['seq']) or o['seq'][o['i'] + 1]['shape'] != b:
                continue
            nx = o['seq'][o['i'] + 1]
            t0 = (o['start'] + min(o['end'], o['start'] + 0.4)) / 2 if a == 'rest' else (o['start'] + o['end']) / 2
            t1 = (nx['start'] + min(nx['end'], nx['start'] + 0.4)) / 2 if b == 'rest' else (nx['start'] + nx['end']) / 2
            cands.append((abs((t1 - t0) - 0.16), o['take'], t0, t1))
        if not cands:
            continue
        _, take, t0, t1 = min(cands)
        k0, k1 = int(round(t0 * fps)), int(round(t1 * fps))
        fs = [at(take, k / fps) for k in range(k0, max(k1, k0 + 2) + 1)]
        fs[0], fs[-1] = shape[a], shape[b]
        moves[a + '>' + b] = clip('move-%s-%s.webm' % (a, b), fs, fps)
        print('progress: %d/%d mouth changes cut' % (n + 1, len(pairs)), flush=True)

    # the moves: whole frames, placed by their first frame's face, faded in from the still
    print('Cutting the moves', flush=True)
    made = {}

    def take_move(name, seconds=None, loop=True, where=VIDEO):
        fs, mfps = frames(os.path.join(where, name + '.mp4'))
        if seconds:
            fs = fs[:int(seconds * mfps)]
        g0, m = onto_still(fs[0])
        out = [onto_still(f, m)[0] for f in fs]
        for i in range(min(6, len(out))):
            w = (i + 1) / 7
            out[i] = (still.astype(np.float32) * (1 - w) + out[i].astype(np.float32) * w).astype(np.uint8)
        out = [still] + out
        if where == ACTS:
            for i in range(1, min(7, len(out))):
                w = i / 7
                out[-i] = (still.astype(np.float32) * (1 - w) + out[-i].astype(np.float32) * w).astype(np.uint8)
            out.append(still)
        if loop:
            out = out + out[-2::-1]
        made[name] = clip('%s.webm' % name, out, mfps)
        return made[name]

    # the acts were recorded from the still back to the still, so they loop as they are
    ACTS = os.path.join(os.path.dirname(VIDEO.rstrip('/')), 'acts')
    plan = [('listen-1', 4, True, VIDEO), ('listen-2', 4, True, VIDEO), ('nod', None, True, VIDEO), ('laugh', None, False, VIDEO),
            ('think', None, False, ACTS), ('type', None, False, ACTS), ('read', None, False, ACTS), ('show', None, False, ACTS),
            ('wave', None, False, ACTS)]
    for n, (name, secs, loop, where) in enumerate(plan):
        take_move(name, secs, loop, where)
        print('progress: %d/%d moves cut' % (n + 1, len(plan)), flush=True)

    # a blink: the eyes of the listening take's deepest blink, on the still
    fs, bfps = frames(os.path.join(VIDEO, 'listen-1.mp4'))
    open_ = []
    for f in fs:
        L = marks(f)
        open_.append(9 if L is None else (np.linalg.norm(L[159] - L[145]) + np.linalg.norm(L[386] - L[374])) / np.linalg.norm(L[33] - L[263]))
    k = int(np.argmin(open_))
    blink = [still]
    for f in fs[max(0, k - 4):k + 5]:
        g, _ = onto_still(f)
        blink.append(lay(g, EYEM) if g is not None else still)
    blink.append(still)
    clip('blink.webm', blink, bfps)

    still_out('rest.webp', still)
    man = {'width': W, 'height': H, 'fps': round(fps),
           'talk': {'shapes': names, 'moves': moves},
           'blink': 'blink.webm',
           'idle': {'head': [made['listen-1'], made['listen-2'], made['nod']]},
           'states': {'listening': ['rest.webp'],
                      'thinking': [made['think']], 'working': [made['type']], 'reading': [made['read']],
                      'showing': [made['show']],
                      'laughing': {'loop': False, 'units': [made['laugh']]},
                      'waving': {'loop': False, 'units': [made['wave']]}}}
    json.dump(man, open(os.path.join(OUT, 'manifest.json'), 'w'), indent=1)
    size = sum(os.path.getsize(os.path.join(dp, f)) for dp, _, fl in os.walk(OUT) for f in fl)
    print('Made the set: %d mouth shapes, %d mouth changes, %d moves, %.1f MB' % (len(names), len(moves), len(made), size / 1e6), flush=True)
finally:
    shutil.rmtree(tmp, ignore_errors=True)
