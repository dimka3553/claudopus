"""pack.py SET SHAPES_DIR HEAR.json PERSON_DIR: puts her talking into the person's set the room plays (meet/person.js).

From the set of her recorded speech (speech/build.py), her mouth shapes (shapes.py) and what the sound was taught
(train.py) it writes into PERSON_DIR
  talk-loop.webm   her listening loop, each of its two takes forwards then backwards so it never jumps, as one clip
  talk.webp        the mouth shapes side by side
  talk-mask.webp   how much of a patch covers her face
  manifest.json    its "talk" part: those files, where the still lies in each frame of the loop and how its light differs,
                   the shapes' names, points and triangles, and the hearing; "rest", and the states it had, bar the ones
                   her talking now covers
and takes away the stills and clips the manifest no longer names. The hearing's own answers for a second of sound go to
check.json beside this script, which the room's test reads.
"""
import json, os, subprocess, sys
import cv2
import numpy as np

SET, SHAPES, HEAR, PERSON = sys.argv[1:5]
meta = json.load(open(os.path.join(SET, 'meta.json')))
shapes = json.load(open(os.path.join(SHAPES, 'shapes.json')))
hear = json.load(open(HEAR))
W, H, FPS = meta['width'], meta['height'], meta['fps']
z = np.load(os.path.join(SET, 'index.npz'))

print('Making her listening loop', flush=True)
cap = cv2.VideoCapture(os.path.join(SET, 'idle.mp4'))
frames = []
while True:
    ok, f = cap.read()
    if not ok:
        break
    frames.append(f)
n = len(frames)
half = n // 2
a, b = list(range(half)), list(range(half, n))
order = a + a[-2:0:-1] + b + b[-2:0:-1]
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', '%dx%d' % (W, H), '-r', str(FPS),
                        '-i', '-', '-c:v', 'libvpx-vp9', '-crf', '33', '-b:v', '0', '-g', '50', '-pix_fmt', 'yuv420p', '-row-mt', '1',
                        '-deadline', 'good', '-cpu-used', '2', '-an', os.path.join(PERSON, 'talk-loop.webm')], stdin=subprocess.PIPE)
for i, k in enumerate(order):
    enc.stdin.write(frames[k].tobytes())
    if i % 100 == 99 or i == len(order) - 1:
        print('progress: %d/%d frames of the loop written' % (i + 1, len(order)), flush=True)
enc.stdin.close()
if enc.wait():
    raise SystemExit('ffmpeg could not write the loop')

cv2.imwrite(os.path.join(PERSON, 'talk.webp'), cv2.imread(os.path.join(SHAPES, 'talk.webp')), [cv2.IMWRITE_WEBP_QUALITY, 101])
cv2.imwrite(os.path.join(PERSON, 'talk-mask.webp'), cv2.imread(os.path.join(SHAPES, 'talk-mask.png')), [cv2.IMWRITE_WEBP_QUALITY, 101])

check = hear.pop('check')
check.update(names=shapes['shapes'])
json.dump(check, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'check.json'), 'w'))
old = json.load(open(os.path.join(PERSON, 'manifest.json')))
gone = {'listening'}
man = dict(width=W, height=H, fps=FPS, rest='rest.webp',
           talk=dict(loop='talk-loop.webm',
                     place=[[round(float(v), 5 if c % 3 < 2 else 2) for c, v in enumerate(z['idle_m'][k].ravel())] for k in order],
                     gain=[[round(float(v), 3) for v in z['idle_gain'][k][::-1]] for k in order],     # as red, green, blue
                     shapes='talk.webp', mask='talk-mask.webp', cols=shapes['cols'], pad=shapes['pad'], patch=shapes['patch'],
                     names=shapes['shapes'], verts=[[[round(x, 1), round(y, 1)] for x, y in v] for v in shapes['verts']],
                     tris=shapes['tris'], hear=hear),
           states={k: v for k, v in old.get('states', {}).items() if k not in gone})
json.dump(man, open(os.path.join(PERSON, 'manifest.json'), 'w'), separators=(',', ':'))


def named(v, out):
    if isinstance(v, str):
        out.add(v)
    elif isinstance(v, dict):
        for x in v.values():
            named(x, out)
    elif isinstance(v, list):
        for x in v:
            named(x, out)
    return out


keep = named(man, {'manifest.json'})
for name in sorted(os.listdir(PERSON)):
    if name not in keep:
        os.remove(os.path.join(PERSON, name))
size = sum(os.path.getsize(os.path.join(PERSON, f)) for f in os.listdir(PERSON))
print('Made the person\'s set: %d files, %.1f MB, its loop %d frames, its manifest %d KB'
      % (len(os.listdir(PERSON)), size / 1e6, len(order), os.path.getsize(os.path.join(PERSON, 'manifest.json')) >> 10), flush=True)
