"""shapes.py SET MARKS.npy OUT_DIR: her fifteen mouth shapes, cut from her recorded speech.

One shape for each group of sounds that look alike on the lips, each a real frame of her saying such a sound: of the frames
in the middle of that sound, one where she holds her head as in the still (as she speaks she tips and turns it, and a
lower face cut from a tipped head sits wrong on a level one), where her mouth holds still, and where it shows the sound
clearly (further from her average mouth than most, and the most typical of those). Each patch is moved so the foot of her
nose lies where the still's does. With each shape go the places of her face's points in it, so the page can move one shape
into another (person.js) rather than fade between two pictures.

OUT_DIR gets
  talk.webp      the fifteen lower-face patches side by side, each with a small edge around it
  talk-mask.png  how much of a patch covers her face, at each pixel
  shapes.json    the patch's place, the shapes' names, each shape's points (in the patch's pixels), the triangles between
                 them, and what train.py needs: each shape's lips as numbers, and which frames were picked
  lips.npy       every frame's lips as the same numbers (against the foot of her nose in that frame, in face widths)
  sheet.jpg      the fifteen shapes with their names, to look at
"""
import json, os, sys
import cv2
import numpy as np
from scipy.spatial import Delaunay

SET, MARKS, OUT = sys.argv[1:4]
os.makedirs(OUT, exist_ok=True)
FPS = 25
# the groups of sounds, by how they look on the lips (the fifteen of Oculus's lip sync), each with CMUdict's phones
GROUPS = [('sil', ['sil']), ('PP', ['P', 'B', 'M']), ('FF', ['F', 'V']), ('TH', ['TH', 'DH']), ('DD', ['T', 'D']),
          ('kk', ['K', 'G', 'NG', 'HH']), ('CH', ['CH', 'JH', 'SH', 'ZH']), ('SS', ['S', 'Z']), ('nn', ['N', 'L']),
          ('RR', ['R', 'ER']), ('aa', ['AA', 'AE', 'AH', 'AY', 'AW']), ('E', ['EH', 'EY']), ('I', ['IH', 'IY', 'Y']),
          ('O', ['AO', 'OW', 'OY']), ('U', ['UW', 'UH', 'W'])]
OUTER = [61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291, 409, 270, 269, 267, 0, 37, 39, 40, 185]
INNER = [78, 95, 88, 178, 87, 14, 317, 402, 318, 324, 308, 415, 310, 311, 312, 13, 82, 81, 80, 191]
JAW = [152, 148, 377, 176, 400, 149, 378]
LIPS = OUTER + INNER + JAW          # what the sound is taught to follow: the lips, and the chin for the jaw
NOSE = [2, 98, 327, 97, 326, 94]    # the foot of her nose, which speech doesn't move
HEAD = [33, 133, 362, 263, 168, 6, 197, 195, 5, 10, 151, 9, 234, 454, 127, 356, 1, 4] + NOSE      # what shows how she holds her head
PAD = 2                             # pixels of each patch's own edge repeated around it in talk.webp
COLS = 5

meta = json.load(open(os.path.join(SET, 'meta.json')))
X0, Y0, PW, PH = meta['patch']
z = np.load(os.path.join(SET, 'index.npz'))
L = np.load(MARKS)                  # the still's points, then each frame's: 468 x 2, in the still's pixels
S, L = L[0], L[1:]
N = len(L)
take_first, take_len = z['take_first'], z['take_len']
U, UT = z['units'], z['unit_times']
phones = meta['phones']
group_of = {p: gi for gi, (_, ps) in enumerate(GROUPS) for p in ps}
FACE_W = float(np.linalg.norm(S[234] - S[454]))
nose = L[:, NOSE].mean(1)                              # the foot of her nose in each frame
G = ((L[:, LIPS] - nose[:, None]) / FACE_W).reshape(N, -1).astype(np.float32)
moved = nose - S[NOSE].mean(0)                         # how far a frame's patch is moved to put her nose's foot on the still's
tipped = np.sqrt(((L[:, HEAD] - S[HEAD]) ** 2).sum(2).mean(1))      # how far her head is from the still's, in pixels
np.save(os.path.join(OUT, 'lips.npy'), G)
# how fast the mouth moves at each frame, within its take
V = np.zeros(N, np.float32)
for f0, n in zip(take_first, take_len):
    g = G[f0:f0 + n]
    V[f0 + 1:f0 + n - 1] = np.linalg.norm(g[2:] - g[:-2], axis=1)
    V[f0], V[f0 + n - 1] = V[f0 + 1], V[f0 + n - 2]
inner_open = np.linalg.norm(L[:, 13] - L[:, 14], axis=1) / FACE_W

# each group's frames: the middle of each of its sounds, a frame early as her lips lead the sound
frames_of = [[] for _ in GROUPS]
for (p, take, word, pos, wlen), (t0, t1) in zip(U, UT):
    gi = group_of.get(phones[p])
    if gi is None:
        continue
    if phones[p] == 'sil' and t1 - t0 < 0.3:
        continue
    k = int(np.clip(np.floor((t0 + t1) / 2 * FPS) - (0 if phones[p] == 'sil' else 1), 0, take_len[take] - 1))
    frames_of[gi].append(int(take_first[take]) + k)
mean_all = G.mean(0)
picked = []
for gi, (name, _) in enumerate(GROUPS):
    fs = np.array(sorted(set(frames_of[gi])))
    if name == 'sil':
        # at rest: lips shut, of her pauses
        keep = fs[inner_open[fs] <= np.quantile(inner_open[fs], 0.3)]
    else:
        d = G[fs].mean(0) - mean_all
        proj = (G[fs] - mean_all) @ d / (np.linalg.norm(d) + 1e-9)
        lo, hi = np.quantile(proj, [0.6, 0.92])
        keep = fs[(proj >= lo) & (proj <= hi)]
    level = keep[np.argsort(tipped[keep])[:max(8, len(keep) // 5)]]
    still = level[V[level] <= np.quantile(V[level], 0.6)]
    keep = still if len(still) >= 4 else level
    D = np.linalg.norm(G[keep][:, None] - G[keep][None], axis=2).sum(1)
    picked.append(int(keep[np.argmin(D)]))
    print('%-3s frame %5d of %4d: inner lips %.3f apart, her head %.1f pixels from the still, the patch moved %.1f, %.1f'
          % (name, picked[-1], len(fs), inner_open[picked[-1]], tipped[picked[-1]], *moved[picked[-1]]), flush=True)

# the patches
cap = cv2.VideoCapture(os.path.join(SET, 'mouth.mp4'))
want, patches, i = set(picked), {}, 0
while len(patches) < len(want):
    ok, f = cap.read()
    if not ok:
        break
    if i in want:
        patches[i] = cv2.warpAffine(f, np.float32([[1, 0, -moved[i, 0]], [0, 1, -moved[i, 1]]]), (PW, PH),
                                    flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    i += 1
rows = -(-len(GROUPS) // COLS)
cw, ch = PW + 2 * PAD, PH + 2 * PAD
atlas = np.zeros((rows * ch, COLS * cw, 3), np.uint8)
for k, f in enumerate(picked):
    r, c = divmod(k, COLS)
    atlas[r * ch:(r + 1) * ch, c * cw:(c + 1) * cw] = cv2.copyMakeBorder(patches[f], PAD, PAD, PAD, PAD, cv2.BORDER_REPLICATE)
cv2.imwrite(os.path.join(OUT, 'talk.webp'), atlas, [cv2.IMWRITE_WEBP_QUALITY, 94])
mask = cv2.imread(os.path.join(SET, 'mask.png'), cv2.IMREAD_GRAYSCALE)
cv2.imwrite(os.path.join(OUT, 'talk-mask.png'), mask)

# the points that move a shape: her face's points inside the patch, and a ring on the patch's edge that never moves
at = {f: L[f] - moved[f] - [X0, Y0] for f in picked}
inside = [v for v in range(468) if all(3 < at[f][v, 0] < PW - 3 and 3 < at[f][v, 1] < PH - 3 for f in picked)]
ring = []
for t in np.linspace(0, 1, 9)[:-1]:
    ring += [[t * PW, 0], [PW, t * PH], [(1 - t) * PW, PH], [0, (1 - t) * PH]]
ring = np.array(ring, np.float32)
verts = np.stack([np.concatenate([at[f][inside], ring]) for f in picked]).astype(np.float32)   # shapes x verts x 2
tris = Delaunay(verts.mean(0)).simplices.astype(int)
# a triangle with no size in the average is of no use
a, b, c = (verts.mean(0)[tris[:, k]] for k in range(3))
area = np.abs((b[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (b[:, 1] - a[:, 1]) * (c[:, 0] - a[:, 0])) / 2
tris = tris[area > 0.05]
flips = 0
for s in range(len(picked)):
    a, b, c = (verts[s][tris[:, k]] for k in range(3))
    flips += int((((b[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (b[:, 1] - a[:, 1]) * (c[:, 0] - a[:, 0])) < 0).sum())
print('%d points, %d triangles, %d turned over in some shape' % (verts.shape[1], len(tris), flips), flush=True)

# how much of her real mouth the fifteen can make between them: each frame's lips as the nearest mix of the shapes
K = G[picked]
def mix(g, steps=3000):
    # the mixes are one whole, so only how the shapes differ from their middle counts
    Kc, g = K - K.mean(0), g - K.mean(0)
    w = np.full((len(g), len(K)), 1 / len(K), np.float32)
    lr = 1 / (np.linalg.norm(Kc @ Kc.T, 2) + 1e-9)
    for _ in range(steps):
        w -= lr * ((w @ Kc - g) @ Kc.T)
        # onto the mixes: no shape less than none, all of them one whole
        u = np.sort(w, 1)[:, ::-1]
        css = np.cumsum(u, 1) - 1
        k = (u - css / np.arange(1, w.shape[1] + 1) > 0).sum(1)
        w = np.maximum(w - (css[np.arange(len(w)), k - 1] / k)[:, None], 0)
    return w
sample = G[::7]
w = mix(sample)
err = np.linalg.norm(w @ K - sample, axis=1)
spread = np.linalg.norm(sample - mean_all, axis=1)
print('The shapes between them reach her mouth to within %.0f%% of how far it moves (median), %.0f%% at worst in ten'
      % (100 * np.median(err) / np.median(spread), 100 * np.quantile(err, 0.9) / np.median(spread)), flush=True)

json.dump(dict(width=meta['width'], height=meta['height'], patch=[X0, Y0, PW, PH], pad=PAD, cols=COLS,
               shapes=[g[0] for g in GROUPS], groups={g[0]: g[1] for g in GROUPS}, frames=picked,
               verts=np.round(verts, 2).tolist(), tris=tris.tolist(), lips=LIPS, face_w=FACE_W, keys=K.tolist()),
          open(os.path.join(OUT, 'shapes.json'), 'w'))
# to look at
sheet = []
for k, f in enumerate(picked):
    p = cv2.resize(patches[f], None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC)
    cv2.putText(p, GROUPS[k][0], (8, 28), cv2.FONT_HERSHEY_SIMPLEX, 0.9, (255, 255, 255), 2, cv2.LINE_AA)
    sheet.append(p)
while len(sheet) % COLS:
    sheet.append(np.zeros_like(sheet[0]))
cv2.imwrite(os.path.join(OUT, 'sheet.jpg'), np.vstack([np.hstack(sheet[r * COLS:(r + 1) * COLS]) for r in range(len(sheet) // COLS)]))
print('Made the shapes: %d KB' % (os.path.getsize(os.path.join(OUT, 'talk.webp')) >> 10), flush=True)
