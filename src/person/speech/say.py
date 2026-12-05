"""say.py SOUND_DIR: the sound of every take in corpus.json (ElevenLabs, with each letter's timing), as SOUND_DIR/<name>.mp3
and <name>.json, and how long the speech is in all, which is what recording it costs. Needs ELEVENLABS_API_KEY."""
import base64, json, os, subprocess, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
C = json.load(open(os.path.join(HERE, 'corpus.json')))
KEY = os.environ['ELEVENLABS_API_KEY']


def tts(t):
    path = os.path.join(OUT, t['name'] + '.mp3')
    if os.path.exists(path):
        return
    url = 'https://api.elevenlabs.io/v1/text-to-speech/%s/with-timestamps?output_format=mp3_44100_128' % C['voice']
    body = json.dumps({'text': t['text'], 'model_id': 'eleven_multilingual_v2',
                       'voice_settings': {'stability': 0.6, 'similarity_boost': 0.8}}).encode()
    req = urllib.request.Request(url, body, {'xi-api-key': KEY, 'Content-Type': 'application/json'})
    d = json.loads(urllib.request.urlopen(req, timeout=300).read())
    open(path, 'wb').write(base64.b64decode(d['audio_base64']))
    json.dump(d['alignment'], open(path[:-4] + '.json', 'w'))


done = 0
with ThreadPoolExecutor(4) as ex:
    for _ in ex.map(tts, C['takes']):
        done += 1
        print('progress: %d/%d takes sounded' % (done, len(C['takes'])), flush=True)
total = 0
for t in C['takes']:
    s = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0',
                              os.path.join(OUT, t['name'] + '.mp3')], capture_output=True, text=True).stdout)
    total += s
    print('%s %.1f s' % (t['name'], s))
print('In all %.1f s of speech: %.2f dollars to record at 0.10 a second' % (total, total * 0.1))
