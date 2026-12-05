"""record.py STILL SOUND_DIR VIDEO_DIR [NAME...]: records each take of corpus.json as a HeyGen Avatar 6 video on fal (1080p,
motion "less", the corpus's prompt keeping her head steady), from the still and the take's sound, all at once. Takes already
recorded are left; a take that fails is tried again twice. Needs FAL_KEY."""
import json, os, sys, time, urllib.request, threading

HERE = os.path.dirname(os.path.abspath(__file__))
STILL, SOUND, OUT = sys.argv[1:4]
ONLY = set(sys.argv[4:])
os.makedirs(OUT, exist_ok=True)
C = json.load(open(os.path.join(HERE, 'corpus.json')))
AUTH = {'Authorization': 'Key ' + os.environ['FAL_KEY']}
MODEL = 'heygen/avatar-6/image-to-video'


def call(url, data=None, method=None):
    h = dict(AUTH)
    if isinstance(data, dict):
        data = json.dumps(data).encode(); h['Content-Type'] = 'application/json'
    req = urllib.request.Request(url, data, h, method=method)
    with urllib.request.urlopen(req, timeout=300) as r:
        body = r.read()
    return json.loads(body) if body[:1] in (b'{', b'[') else body


def upload(path):
    kind = 'image/png' if path.endswith('.png') else 'audio/mpeg'
    up = call('https://rest.alpha.fal.ai/storage/upload/initiate?storage_type=fal-cdn-v3',
              {'file_name': os.path.basename(path), 'content_type': kind})
    req = urllib.request.Request(up['upload_url'], open(path, 'rb').read(), {'Content-Type': kind}, method='PUT')
    urllib.request.urlopen(req, timeout=300).read()
    return up['file_url']


takes = [t for t in C['takes'] if (not ONLY or t['name'] in ONLY) and not os.path.exists(os.path.join(OUT, t['name'] + '.mp4'))]
print('Sending the picture and %d sounds' % len(takes), flush=True)
image = upload(STILL)
state, lock = {}, threading.Lock()


def one(t):
    for attempt in range(3):
        try:
            audio = upload(os.path.join(SOUND, t['name'] + '.mp3'))
            args = {'image_url': image, 'audio_url': audio, 'resolution': '1080p', 'motion_prompt': C['prompt'],
                    'motion_expressiveness': 'less'}
            q = call('https://queue.fal.run/' + MODEL, args)
            with lock: state[t['name']] = 'queued'
            while True:
                s = call(q['status_url'])
                with lock: state[t['name']] = s.get('status', '?').lower()
                if s.get('status') == 'COMPLETED':
                    break
                time.sleep(5)
            r = call(q['response_url'])
            if 'video' not in r:
                raise RuntimeError(json.dumps(r)[:300])
            data = urllib.request.urlopen(r['video']['url'], timeout=300).read()
            open(os.path.join(OUT, t['name'] + '.mp4'), 'wb').write(data)
            with lock: state[t['name']] = 'done'
            return
        except Exception as e:
            body = getattr(e, 'read', lambda: b'')()[:300]
            with lock: state[t['name']] = 'failed'
            print('%s failed (try %d): %s %s' % (t['name'], attempt + 1, e, body), flush=True)
            time.sleep(10)


threads = [threading.Thread(target=one, args=(t,)) for t in takes]
for th in threads: th.start()
print('Recording the takes', flush=True)
while any(th.is_alive() for th in threads):
    time.sleep(10)
    with lock:
        done = sum(1 for v in state.values() if v == 'done')
        busy = sum(1 for v in state.values() if v == 'in_progress')
    print('progress: %d/%d takes recorded (%d being made)' % (done, len(takes), busy), flush=True)
with lock:
    bad = [k for k, v in state.items() if v != 'done']
print('Recorded %d takes%s' % (len(takes) - len(bad), ('; failed: ' + ' '.join(bad)) if bad else ''), flush=True)
