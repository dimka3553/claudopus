"""train.py SET SHAPES_DIR SOUND_DIR OUT.json [--try]: teaches the sound of a voice which mouth shapes to show.

Her recorded speech is the lesson: for every hundredth of a second of its sound, where her lips really were in the video.
A small network (a few tens of thousands of numbers, run by the page itself as the voice plays: person.js) hears a
quarter of a second of sound around a moment, as 32 bands of loudness by pitch, and answers how much of each of the fifteen
shapes makes her mouth at that moment: the mix whose lips lie nearest hers, leaning to the shape of the sound being said.
So that it follows a voice other than the one she was recorded with, it hears each lesson louder and quieter, brighter and
duller, with a longer and a shorter throat, and over a little noise.

--try holds three takes back and says how well each of a few settings does on them; without it, it learns from all of it
and writes OUT.json, the part of the person's manifest named "hear", with a few of its own answers for the page's test.
"""
import base64, json, os, subprocess, sys
import numpy as np
import torch

SET, SHAPES, SOUND, OUT = sys.argv[1:5]
TRY = '--try' in sys.argv
RATE, WIN, HOP, FFT, MELS, FMIN, FMAX, FLOOR = 16000, 400, 160, 512, 32, 80.0, 7600.0, 1e-6
FPS = 25
WARPS = [0.88, 0.92, 0.96, 1.0, 1.04, 1.08, 1.12]
torch.manual_seed(1)
np.random.seed(1)


def log(*a):
    print(*a, flush=True)


def bank(warp=1.0):
    """MELS triangles over the FFT's bins, evenly spaced by pitch as the ear hears it (mel), from FMIN to FMAX"""
    mel = lambda f: 2595 * np.log10(1 + f / 700)
    inv = lambda m: 700 * (10 ** (m / 2595) - 1)
    edges = np.minimum(inv(np.linspace(mel(FMIN), mel(FMAX), MELS + 2)) * warp, RATE / 2)
    f = np.arange(FFT // 2 + 1) * RATE / FFT
    B = np.zeros((MELS, FFT // 2 + 1), np.float32)
    for m in range(MELS):
        lo, c, hi = edges[m:m + 3]
        B[m] = np.maximum(0, np.minimum((f - lo) / max(c - lo, 1e-6), (hi - f) / max(hi - c, 1e-6)))
    return B


def sound_of(path):
    """A file's sound as the page hears it: 48 kHz, each three samples made one (mouth-hear.js)"""
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', '48000', '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    a = np.frombuffer(raw, np.float32)
    return a[:len(a) // 3 * 3].reshape(-1, 3).mean(1)


def power(a):
    n = 1 + (len(a) - WIN) // HOP
    idx = np.arange(WIN)[None] + HOP * np.arange(n)[:, None]
    w = (0.5 - 0.5 * np.cos(2 * np.pi * np.arange(WIN) / WIN)).astype(np.float32)
    return (np.abs(np.fft.rfft(a[idx] * w, FFT)) ** 2).astype(np.float32)


shapes = json.load(open(os.path.join(SHAPES, 'shapes.json')))
K = np.array(shapes['keys'], np.float32)                  # shapes x lips
names = shapes['shapes']
group_of = {p: gi for gi, n in enumerate(names) for p in shapes['groups'][n]}
meta = json.load(open(os.path.join(SET, 'meta.json')))
z = np.load(os.path.join(SET, 'index.npz'))
G = np.load(os.path.join(SHAPES, 'lips.npy'))            # frames x lips: where her lips really were (shapes.py)
SIGMA = float(G.std(0).mean())
take_first, take_len, U, UT = z['take_first'], z['take_len'], z['units'], z['unit_times']

log('Hearing %d takes' % len(meta['takes']))
takes = []
for ti, name in enumerate(meta['takes']):
    P = power(sound_of(os.path.join(SOUND, name + '.mp3')))
    t = (np.arange(len(P)) * HOP + WIN / 2) / RATE                    # the middle of each piece of sound
    g = G[take_first[ti]:take_first[ti] + take_len[ti]]
    at = np.clip(t * FPS - 0.5, 0, len(g) - 1)                        # frame k shows the moment (k + 0.5) / FPS
    i0 = np.floor(at).astype(int)
    i1 = np.minimum(i0 + 1, len(g) - 1)
    f = (at - i0)[:, None]
    keep = t < len(g) / FPS
    lab = np.zeros(len(t), np.int64)
    for (p, take, *_), (t0, t1) in zip(U, UT):
        if take == ti:
            lab[(t >= t0) & (t < t1)] = group_of.get(meta['phones'][p], 0)
    takes.append(dict(P=P[keep], g=(g[i0] * (1 - f) + g[i1] * f)[keep], lab=lab[keep]))
    log('progress: %d/%d takes heard' % (ti + 1, len(meta['takes'])))
banks = [bank(w) for w in WARPS]
for T in takes:
    T['F'] = np.stack([np.log(T['P'] @ B.T + FLOOR) for B in banks])  # warps x pieces x bands
allF = np.concatenate([T['F'][WARPS.index(1.0)] for T in takes])
MEAN, STD = float(allF.mean()), float(allF.std())
Kt = torch.tensor(K)


def windows(T, offsets, warp):
    F = T['F'][warp]
    n = len(F)
    idx = np.clip(np.arange(n)[:, None] + np.array(offsets)[None], 0, n - 1)
    return F[idx]                                                     # pieces x offsets x bands


def batches(ts, offsets, size, rng):
    X, Y, C = [], [], []
    for T in ts:
        for w in rng.choice(len(WARPS), 3, replace=False):
            X.append(windows(T, offsets, w)); Y.append(T['g']); C.append(T['lab'])
    X, Y, C = np.concatenate(X), np.concatenate(Y), np.concatenate(C)
    order = rng.permutation(len(X))
    band = (np.arange(MELS) - (MELS - 1) / 2) / (MELS / 2)
    for i in range(0, len(order) - size + 1, size):
        j = order[i:i + size]
        j = np.concatenate([j, np.minimum(j + 1, len(X) - 1)])        # each moment with the one after it
        x = X[j].copy()
        n = len(j) // 2
        gain = rng.uniform(-1.6, 0.8, (n, 1, 1))                      # louder and quieter (as natural logs of power)
        tilt = rng.uniform(-0.8, 0.8, (n, 1, 1)) * band[None, None]   # brighter and duller
        bump = rng.normal(0, 0.25, (n, 1, 4))                         # and unevenly so, band by band
        bump = np.stack([np.interp(np.arange(MELS), np.linspace(0, MELS - 1, 4), b[0]) for b in bump])[:, None]
        noise = rng.uniform(np.log(FLOOR), -9.5, (n, 1, 1))           # over a little noise
        x = np.logaddexp(x + np.tile(gain + tilt + bump, (2, 1, 1)), np.tile(noise, (2, 1, 1)))
        yield (torch.tensor((x - MEAN) / STD, dtype=torch.float32).flatten(1), torch.tensor(Y[j]), torch.tensor(C[j]))


def net(n_in, hidden):
    layers, last = [], n_in
    for h in hidden:
        layers += [torch.nn.Linear(last, h), torch.nn.ReLU()]
        last = h
    return torch.nn.Sequential(*layers, torch.nn.Linear(last, len(K)))


def learn(ts, offsets, hidden, lam, epochs, quiet=False, even=float(os.environ.get('EVEN', 2))):
    """lam: how far it leans to the shape of the sound being said; even: how much it is held to move from one moment to
    the next as her lips did, which keeps it from trembling"""
    rng = np.random.default_rng(1)
    model = net(len(offsets) * MELS, hidden)
    opt = torch.optim.AdamW(model.parameters(), 2e-3, weight_decay=1e-4)
    sched = torch.optim.lr_scheduler.OneCycleLR(opt, 4e-3, total_steps=epochs * (sum(len(T['g']) for T in ts) * 3 // 512 + 1))
    for e in range(epochs):
        tot, n = 0, 0
        for x, y, c in batches(ts, offsets, 512, rng):
            out = model(x)
            w = torch.softmax(out, 1)
            p, h = w @ Kt, len(y) // 2
            loss = (((p - y) / SIGMA) ** 2).mean() + lam * torch.nn.functional.cross_entropy(out, c) + \
                even * ((((p[h:] - p[:h]) - (y[h:] - y[:h])) / SIGMA) ** 2).mean() * 25
            opt.zero_grad(); loss.backward(); opt.step(); sched.step()
            tot += float(loss.detach()); n += 1
        if not quiet:
            log('progress: %d/%d rounds learnt' % (e + 1, epochs))
    return model.eval()


def answer(model, T, offsets):
    x = torch.tensor((windows(T, offsets, WARPS.index(1.0)) - MEAN) / STD, dtype=torch.float32).flatten(1)
    with torch.no_grad():
        return torch.softmax(model(x), 1).numpy()


def opening(g):
    """How far apart the inner lips' middles are, from the lips as numbers"""
    lips = shapes['lips']
    g = g.reshape(len(g), -1, 2)
    return np.linalg.norm(g[:, lips.index(13)] - g[:, lips.index(14)], axis=1)


def marks(model, ts, offsets, sharp=1.0, steady=0.0):
    """How the answers do against her real lips, made surer (sharp) and steadied over `steady` ms as the page does
    (mouth.js), and then read that much later, which the page makes up for by playing the voice later"""
    ws, gs, labs = [], [], []
    for T in ts:
        w = answer(model, T, offsets) ** sharp
        w /= w.sum(1, keepdims=True)
        k = int(round(steady / (1000 * HOP / RATE)))
        if steady:
            keep = np.exp(-(1000 * HOP / RATE) / steady)
            for i in range(1, len(w)):
                w[i] = w[i - 1] * keep + w[i] * (1 - keep)
        ws.append(w[k:]); gs.append(T['g'][:len(w) - k]); labs.append(T['lab'][:len(w) - k])
    w, g, lab = np.concatenate(ws), np.concatenate(gs), np.concatenate(labs)
    p = w @ K
    r2 = 1 - ((p - g) ** 2).sum() / ((g - g.mean(0)) ** 2).sum()
    po, go = opening(p), opening(g)
    return dict(r2=r2, open_r=np.corrcoef(po, go)[0, 1], open_size=po.std() / go.std(), named=(w.argmax(1) == lab).mean(),
                shake=np.abs(np.diff(po, 2)).mean() / np.abs(np.diff(go, 2)).mean())


def offsets_for(ahead):
    return [-10, -7, -5, -3, -2, -1, 0] + [o for o in (1, 2, 3, 4, 5, 6, 8, 10, 12, 14, 16) if o <= ahead]


if TRY:
    held, rest = takes[-3:], takes[:-3]
    log('Trying settings on three takes held back (how much of her lips\' movement it gets, how well the opening follows, '
        'how large it is against hers, how often the sound is named right, how shaky against hers)')
    for ahead, hidden, lam, even in ((8, (128, 64), 0.1, 0.0), (8, (128, 64), 0.1, 2.0), (8, (128, 64), 0.1, 6.0),
                                     (12, (128, 64), 0.1, 2.0), (8, (192, 96), 0.1, 2.0)):
        off = offsets_for(ahead)
        m = learn(rest, off, hidden, lam, 24, quiet=True, even=even)
        for sharp, steady in ((1.0, 0), (1.5, 0), (1.5, 20), (1.5, 30), (2.0, 30), (2.0, 45)):
            r = marks(m, held, off, sharp, steady)
            log('ahead %2d  net %-9s  lean %.2f  even %.0f  sharp %.1f  steady %2d:  lips %.2f  opening %.2f  size %.2f  named %.2f  shake %.2f'
                % (ahead, hidden, lam, even, sharp, steady, r['r2'], r['open_r'], r['open_size'], r['named'], r['shake']))
    sys.exit(0)

AHEAD, HIDDEN, LAM = int(os.environ.get('AHEAD', 12)), tuple(int(x) for x in os.environ.get('HIDDEN', '128,64').split(',')), \
    float(os.environ.get('LEAN', 0.1))
off = offsets_for(AHEAD)
log('Learning from all %d takes' % len(takes))
model = learn(takes, off, HIDDEN, LAM, 40)
# as small numbers: each layer's weights as bytes with one scale
layers = []
for lin in [m for m in model if isinstance(m, torch.nn.Linear)]:
    Wt = lin.weight.detach().numpy()
    s = float(np.abs(Wt).max() / 127)
    q = np.clip(np.round(Wt / s), -127, 127).astype(np.int8)
    lin.weight.data = torch.tensor(q.astype(np.float32) * s)
    layers.append(dict(rows=Wt.shape[0], cols=Wt.shape[1], scale=s, w=base64.b64encode(q.tobytes()).decode(),
                       b=[round(float(x), 5) for x in lin.bias.detach().numpy()]))
r = marks(model, takes, off)
log('As small numbers it gets %.2f of her lips\' movement on what it learnt from' % r['r2'])
# a second of her own sound and what it answers, for the page's test (mouth.test.mjs)
T = takes[0]
a = sound_of(os.path.join(SOUND, meta['takes'][0] + '.mp3'))[RATE:RATE * 2 + WIN]
a = np.clip(np.round(a * 32767), -32768, 32767).astype(np.float32) / 32767
w = answer(model, dict(F=np.stack([np.log(power(a) @ B.T + FLOOR) for B in banks])), off)
json.dump(dict(rate=RATE, win=WIN, hop=HOP, fft=FFT, mels=MELS, fmin=FMIN, fmax=FMAX, floor=FLOOR, mean=MEAN, std=STD,
               offsets=off, layers=layers, sharp=float(os.environ.get('SHARP', 3)), steady=float(os.environ.get('STEADY', 30)),
               check=dict(pcm=base64.b64encode(np.clip(np.round(a * 32767), -32768, 32767).astype('<i2').tobytes()).decode(),
                          mix=[[round(float(x), 4) for x in row] for row in w[20:80:6]], first=20, step=6)),
          open(OUT, 'w'))
log('Wrote what it learnt: %d KB' % (os.path.getsize(OUT) >> 10))
