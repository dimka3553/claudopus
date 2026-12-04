"""say.py DIR: makes the sound of every take in takes.json into DIR: speech with each letter's timing (ElevenLabs, with
timestamps), a laugh, and silence for the moves. Then says which mouth changes the speech covers, by the room's own letter rules.
Needs ELEVENLABS_API_KEY in the environment."""
import base64, json, os, subprocess, sys, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
T = json.load(open(os.path.join(HERE, 'takes.json')))
KEY = os.environ['ELEVENLABS_API_KEY']


def tts(text, model, path, stamps):
    url = 'https://api.elevenlabs.io/v1/text-to-speech/%s%s?output_format=mp3_44100_128' % (T['voice'], '/with-timestamps' if stamps else '')
    body = json.dumps({'text': text, 'model_id': model, 'voice_settings': {'stability': 0.6, 'similarity_boost': 0.8}}).encode()
    req = urllib.request.Request(url, body, {'xi-api-key': KEY, 'Content-Type': 'application/json'})
    data = urllib.request.urlopen(req, timeout=180).read()
    if stamps:
        d = json.loads(data)
        open(path, 'wb').write(base64.b64decode(d['audio_base64']))
        json.dump(d['alignment'], open(path[:-4] + '.json', 'w'))
    else:
        open(path, 'wb').write(data)


sys.path.insert(0, HERE)
from shapes import shapes_timed, SHAPES

todo = [t for t in T['speech']] + [m for m in T['moves']]
print('Making the sound of each take', flush=True)
for i, t in enumerate(todo):
    path = os.path.join(OUT, t['name'] + '.mp3')
    if not os.path.exists(path):
        if 'text' in t and t['name'].startswith('talk'):
            tts(t['text'], 'eleven_multilingual_v2', path, True)
        elif 'text' in t:
            tts(t['text'], 'eleven_v3', path, False)
        else:
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono', '-t', str(t['seconds']),
                            '-q:a', '9', '-acodec', 'libmp3lame', path], check=True)
    print('progress: %d/%d takes sounded' % (i + 1, len(todo)), flush=True)

seen = {}
for t in T['speech']:
    al = json.load(open(os.path.join(OUT, t['name'] + '.json')))
    seq = shapes_timed(al)
    for a, b in zip(seq, seq[1:]):
        if a['shape'] != b['shape']:
            seen[a['shape'] + '>' + b['shape']] = seen.get(a['shape'] + '>' + b['shape'], 0) + 1
want = [a + '>' + b for a in SHAPES for b in SHAPES if a != b]
miss = [p for p in want if p not in seen]
print('Covered %d of %d mouth changes; once only: %s' % (len(want) - len(miss), len(want), ' '.join(p for p in want if seen.get(p) == 1)))
print('Missing: ' + ' '.join(miss))
