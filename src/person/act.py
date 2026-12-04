"""act.py STILL OUT_DIR: records the moves the avatar model would not do (looking down to type, reading, thinking, showing,
waving) with Kling O3 on fal, each starting and ending on the still, so each loops back to it. Needs FAL_KEY."""
import json, os, sys, time, threading, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
STILL, OUT = sys.argv[1:3]
os.makedirs(OUT, exist_ok=True)
AUTH = {'Authorization': 'Key ' + os.environ['FAL_KEY']}
MODEL = 'fal-ai/kling-video/o3/pro/image-to-video'
KEEP = ' Static camera, the same framing throughout. She ends exactly as she started, looking into the camera with a soft closed-mouth smile.'
ACTS = [
    ('think', 6, 'She thinks hard about a question: her eyes and head turn up and to the side, she presses her lips together and taps her chin once with a finger, then she looks back into the camera.'),
    ('type', 8, 'She looks down at the laptop in front of her and types quickly on its keyboard with both hands, concentrating, then looks back up into the camera.'),
    ('read', 8, 'She turns her eyes down to her laptop screen and reads, her eyes moving along the lines, nodding slightly, then looks back up into the camera.'),
    ('show', 6, 'She glances down at her laptop and points at its screen with one hand as if presenting something on it, then looks back into the camera with a small smile.'),
    ('wave', 5, 'She smiles warmly and waves hello at the camera with one raised hand, then lowers her hand.'),
]


def call(url, data=None):
    h = dict(AUTH)
    if isinstance(data, dict):
        data = json.dumps(data).encode(); h['Content-Type'] = 'application/json'
    with urllib.request.urlopen(urllib.request.Request(url, data, h), timeout=300) as r:
        return json.loads(r.read())


up = call('https://rest.alpha.fal.ai/storage/upload/initiate?storage_type=fal-cdn-v3', {'file_name': 'still.png', 'content_type': 'image/png'})
urllib.request.urlopen(urllib.request.Request(up['upload_url'], open(STILL, 'rb').read(), {'Content-Type': 'image/png'}, method='PUT'), timeout=300).read()
image = up['file_url']
state, lock = {}, threading.Lock()


def one(name, secs, prompt):
    try:
        q = call('https://queue.fal.run/' + MODEL, {'image_url': image, 'end_image_url': image, 'prompt': prompt + KEEP,
                                                     'duration': str(secs), 'generate_audio': False})
        while True:
            s = call(q['status_url'])
            with lock: state[name] = s.get('status', '?').lower()
            if s.get('status') == 'COMPLETED':
                break
            time.sleep(5)
        r = call(q['response_url'])
        open(os.path.join(OUT, name + '.mp4'), 'wb').write(urllib.request.urlopen(r['video']['url'], timeout=300).read())
        with lock: state[name] = 'done'
    except Exception as e:
        with lock: state[name] = 'failed'
        print('%s failed: %s %s' % (name, e, getattr(e, 'read', lambda: b'')()[:300]), flush=True)


todo = [a for a in ACTS if not os.path.exists(os.path.join(OUT, a[0] + '.mp4'))]
threads = [threading.Thread(target=one, args=a) for a in todo]
for t in threads: t.start()
print('Recording %d moves' % len(todo), flush=True)
while any(t.is_alive() for t in threads):
    time.sleep(8)
    with lock:
        print('progress: %d/%d moves recorded' % (sum(v in ('done', 'failed') for v in state.values()), len(todo)), flush=True)
bad = [k for k, v in state.items() if v != 'done']
print('Recorded %d moves%s' % (len(todo) - len(bad), ('; failed: ' + ' '.join(bad)) if bad else ''), flush=True)
