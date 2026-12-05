"""marks.py STILL VIDEO_DIR SET OUT.npy: where her face's points are in every frame of her recorded speech.

Each take (VIDEO_DIR/<name>.mp4, the takes of the set's meta.json in their order) is read as speech/build.py read it, and
MediaPipe's face mesh finds her face's 468 points in each frame; they are then laid onto the still exactly as build.py
laid the frame itself (the same steady points, the same smoothing over time), so a point here is where that part of her
face is in the set's lower-face patch of that frame (mouth.mp4), in the still's own pixels. shapes.py picks the mouth shapes
by them, and train.py teaches the sound to follow them.

OUT.npy is (1 + frames) x 468 x 2, float32: the still's own points first, then each frame's; a frame with no face found
repeats the one before. It says how well a few patches made again from the takes match the set's, which shows that the
points and the patches belong together.
"""
import json, os, sys
import cv2
import numpy as np
import mediapipe as mp

STILL, VIDEO, SET, OUT = sys.argv[1:5]
meta = json.load(open(os.path.join(SET, 'meta.json')))
W, H = meta['width'], meta['height']
X0, Y0, PW, PH = meta['patch']
STEADY = [33, 133, 362, 263, 168, 6, 197, 195, 5, 10, 151, 9, 234, 454, 127, 356, 2, 98, 327]      # as build.py's


def marks_of(mesh, img):
    r = mesh.process(cv2.cvtColor(img, cv2.COLOR_BGR2RGB))
    if not r.multi_face_landmarks:
        return None
    return np.array([[p.x * img.shape[1], p.y * img.shape[0]] for p in r.multi_face_landmarks[0].landmark[:468]], np.float32)


def params(m):
    s = np.hypot(m[0, 0], m[1, 0])
    return np.array([s, np.arctan2(m[1, 0], m[0, 0]), m[0, 2], m[1, 2]])


def matrix(p):
    s, a, tx, ty = p
    return np.array([[s * np.cos(a), -s * np.sin(a), tx], [s * np.sin(a), s * np.cos(a), ty]], np.float32)


def smooth(P, sigma):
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


still = cv2.resize(cv2.imread(STILL), (W, H), interpolation=cv2.INTER_AREA)
S = marks_of(mp.solutions.face_mesh.FaceMesh(static_image_mode=True, max_num_faces=1), still)
z = np.load(os.path.join(SET, 'index.npz'))
n = int(meta['frames'])
out = np.zeros((1 + n, 468, 2), np.float32)
out[0] = S
set_cap = cv2.VideoCapture(os.path.join(SET, 'mouth.mp4'))
at, missed, match = 0, 0, []
print('Finding her face in %d takes' % len(meta['takes']), flush=True)
for ti, name in enumerate(meta['takes']):
    cap = cv2.VideoCapture(os.path.join(VIDEO, name + '.mp4'))
    mesh = mp.solutions.face_mesh.FaceMesh(static_image_mode=False, max_num_faces=1)
    Ls, sample = [], None
    while True:
        ok, f = cap.read()
        if not ok:
            break
        f = cv2.resize(f, (W, H), interpolation=cv2.INTER_AREA)
        Ls.append(marks_of(mesh, f))
        if len(Ls) == 101:
            sample = f
    if len(Ls) != int(z['take_len'][ti]):
        raise SystemExit('%s has %d frames, the set %d' % (name, len(Ls), z['take_len'][ti]))
    P = smooth(np.array([params(cv2.estimateAffinePartial2D(L[STEADY], S[STEADY], method=cv2.LMEDS)[0]) if L is not None
                         else [np.nan] * 4 for L in Ls]), 1.5)
    for k, L in enumerate(Ls):
        if L is None:
            out[1 + at + k] = out[at + k]
            missed += 1
        else:
            out[1 + at + k] = cv2.transform(L[None], matrix(P[k]))[0]
    # the take's frame 100 as a patch made again, against the set's own
    mine = cv2.warpAffine(sample, matrix(P[100]), (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)[Y0:Y0 + PH, X0:X0 + PW]
    set_cap.set(cv2.CAP_PROP_POS_FRAMES, at + 100)
    theirs = set_cap.read()[1]
    g = lambda x: cv2.cvtColor(x, cv2.COLOR_BGR2GRAY).astype(np.float32)
    r = cv2.matchTemplate(cv2.copyMakeBorder(g(mine), 4, 4, 4, 4, cv2.BORDER_REPLICATE), g(theirs), cv2.TM_CCOEFF_NORMED)
    _, best, _, loc = cv2.minMaxLoc(r)
    match.append((best, loc[0] - 4, loc[1] - 4))
    at += len(Ls)
    print('progress: %d/%d takes found' % (ti + 1, len(meta['takes'])), flush=True)
np.save(OUT, out)
print('Found her face in all but %d of %d frames; the patches made again match the set\'s to %.3f at worst, moved by at '
      'most %d pixels' % (missed, n, min(m[0] for m in match), max(max(abs(m[1]), abs(m[2])) for m in match)), flush=True)
