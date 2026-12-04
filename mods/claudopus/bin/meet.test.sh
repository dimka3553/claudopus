#!/bin/bash
# Tests bin/meet against a stand-in for OpenAI: the key reaches only OpenAI and never the page, a file or the log; the room
# answers only its own token, address and page; what the voice hands Claude reaches the task with what was said, and Claude's
# words go back to the voice; what is said, decided and noted to build is kept in the meeting's folder; and the call ends on
# `meet end`. The voice itself is tried in a real call.
#   bash mods/claudopus/bin/meet.test.sh
set -u
here=$(cd "$(dirname "$0")" && pwd)
tmp=$(mktemp -d "${TMPDIR:-/tmp}/claudopus-meet-test.XXXXXX") || exit 1
pids=()
trap 'for p in ${pids[@]+"${pids[@]}"}; do kill $p 2>/dev/null; done; wait 2>/dev/null; rm -rf "$tmp"' EXIT
fails=0
ok() { printf 'ok   %s\n' "$1"; }
no() { printf 'FAIL %s\n' "$1"; fails=$((fails + 1)); }
check() { if eval "$2"; then ok "$1"; else no "$1"; fi; }
within() { local n=0; while ! eval "$1"; do sleep 0.2; n=$((n + 1)); [ "$n" -ge $(($2 * 5)) ] && return 1; done; return 0; }
py=()
for one in python3 python; do command -v "$one" >/dev/null 2>&1 && "$one" -c 'import sys; sys.exit(sys.version_info[0] != 3)' >/dev/null 2>&1 && { py=("$one"); break; }; done
[ ${#py[@]} = 0 ] && command -v py >/dev/null 2>&1 && py -3 -c 'import sys' >/dev/null 2>&1 && py=(py -3)
[ ${#py[@]} = 0 ] && { echo "meet: no Python 3 here, so nothing is tested"; exit 1; }

KEY=sk-test-$RANDOM$RANDOM-not-a-real-key
export MEET_HOME=$tmp/home MEET_WINDOW=none
mkdir -p "$MEET_HOME"
printf '{"name": "Sam", "meetVoice": "gpt-live-1.1 vesper"}\n' > "$MEET_HOME/config.json"

# The stand-in for OpenAI: keeps what it was sent, answers with a short-lived secret
"${py[@]}" -I -u - "$tmp" <<'PY' > "$tmp/openai.log" 2>&1 & pids+=($!)
import http.server, json, sys
out = sys.argv[1]
class H(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_POST(self):
        body = self.rfile.read(int(self.headers.get('Content-Length') or 0))
        with open(out + '/openai-got.json', 'w') as f:
            json.dump({'path': self.path, 'auth': self.headers.get('Authorization'), 'body': json.loads(body)}, f)
        b = json.dumps({'session': {'id': 'live_123'}, 'transport': {'type': 'webrtc', 'sdp': 'v=0 answer-from-openai'}}).encode()
        self.send_response(201); self.send_header('Content-Type', 'application/json'); self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)
s = http.server.HTTPServer(('127.0.0.1', 0), H)
print('port', s.server_address[1], flush=True)
s.serve_forever()
PY
within 'grep -q "^port" "$tmp/openai.log"' 10 || { echo "FAIL the stand-in for OpenAI did not start"; exit 1; }
export MEET_OPENAI=http://127.0.0.1:$(awk '/^port/ {print $2}' "$tmp/openai.log")

use=$("$here/meet" 2>&1); check "with nothing named it says how it is used" '[ $? = 2 ] && case $use in "A meeting with Claudopus:"*) true ;; *) false ;; esac'

# No key kept: it says to ask with the key box and opens nothing; a kept key comes through bin/secret
printf '#!/bin/bash\n[ "$1" = --list ] && exit 0\nexit 9\n' > "$tmp/secret-none"
printf '#!/bin/bash\n[ "$1" = --list ] && { echo OPENAI_API_KEY; exit 0; }\nOPENAI_API_KEY=%s exec /bin/sh -c "$3"\n' "$KEY" > "$tmp/secret-kept"
chmod +x "$tmp/secret-none" "$tmp/secret-kept"
said=$(MEET_SECRET=$tmp/secret-none OPENAI_API_KEY= "$here/meet" open nothing 2>&1); got=$?
check "with no key kept it opens nothing and says to ask for it with the key box, and where to get it" '[ $got = 3 ] && case $said in *"key box: key OPENAI_API_KEY, from https://platform.openai.com/api-keys"*) true ;; *) false ;; esac && [ ! -d "$MEET_HOME/meetings" ]'

MEET_SECRET=$tmp/secret-kept OPENAI_API_KEY= "$here/meet" open "Plan review!" > "$tmp/log" 2>&1 & pids+=($!)
room=$MEET_HOME/meetings/$(date +%Y-%m-%d)-plan-review
check "it opens a meeting's folder under meetings, dated and named" 'within "[ -f \"$room/room.json\" ]" 10'
check "it says where the meeting is kept and counts what is said" 'within "grep -q \"^progress: 0 lines of talk\" \"$tmp/log\"" 15 && grep -q "folder: $room" "$tmp/log"'
port=$("${py[@]}" -c 'import json,sys; print(json.load(open(sys.argv[1]))["port"])' "$room/room.json")
token=$("${py[@]}" -c 'import json,sys; print(json.load(open(sys.argv[1]))["token"])' "$room/room.json")
base=http://127.0.0.1:$port/$token
check "the call's address is the same port each time where it is free, so the microphone is allowed once" '[ "$port" -ge 47831 ] && [ "$port" -le 47839 ]'
check "only you can read the call's token" '[ "$(ls -l "$room/room.json" | cut -c1-10)" = "-rw-------" ]'
check "its token is long and random" '[ ${#token} -ge 30 ]'

# Only this call's page, by this address
code() { curl -s -o /dev/null -w '%{http_code}' "$@"; }
check "it serves the room's page, which may reach nothing but the room" 'curl -s -D - -o /dev/null "$base/" | grep -qi "^Content-Security-Policy: default-src .self.; connect-src .self.;"'
check "it serves the page's script, style and art" '[ "$(code "$base/room.js")" = 200 ] && [ "$(code "$base/room.css")" = 200 ] && [ "$(code "$base/art/happy.svg")" = 200 ]'
# The 3D Claudopus in its tile: the page loads both scripts, served as scripts under the token and nowhere else
script() { curl -s -D - -o /dev/null "$base/$1" | grep -qi "^Content-Type: text/javascript" && grep -q "<script src=\"$1\"></script>" "$here/../meet/room.html"; }
check "it serves the 3D Claudopus's scripts as scripts, and the page loads them" 'script octo3d.js && script tile.js'
for q in "/" "/$token" "/wrong$token/" "/${token%?}x/" "/$token/art/../meet.py" "/$token/meet.py" "/$token/pictures/../room.json" "/$token/octo3d.js/" "/$token/art/tile.js" "/octo3d.js" "/wrong$token/tile.js"; do
  check "it answers $q with nothing" '[ "$(code "http://127.0.0.1:$port$q")" = 404 ]'
done
check "it answers another Host with nothing" '[ "$(code -H "Host: evil.example" "$base/state")" = 404 ]'
check "it takes nothing posted from another page" '[ "$(code -X POST -H "Origin: https://evil.example" -d "{}" "$base/end")" = 404 ]'

# The session: the page's connection offer goes to OpenAI with the key, from the room; the page gets only OpenAI's answer
s=$(curl -s -X POST -H "Origin: http://127.0.0.1:$port" -d '{"sdp": "v=0 offer-from-the-page"}' "$base/session")
check "the page gets only OpenAI's answer to its connection" 'case $s in *'"'"'"sdp": "v=0 answer-from-openai"'"'"'*) true ;; *) false ;; esac && ! printf %s "$s" | grep -qF -- "$KEY"'
check "the key goes to OpenAI with the page's offer, to start the session" '"${py[@]}" -c "import json,sys; g=json.load(open(sys.argv[1])); sys.exit(not (g[\"auth\"] == \"Bearer \" + sys.argv[2] and g[\"path\"] == \"/v1/live/sessions\" and g[\"body\"][\"transport\"] == {\"type\": \"webrtc\", \"sdp\": \"v=0 offer-from-the-page\"}))" "$tmp/openai-got.json" "$KEY"'
check "the model and voice are the one setting, Claude does the thinking, and the voice greets first" '"${py[@]}" -c "import json,sys; s=json.load(open(sys.argv[1]))[\"body\"][\"session\"]; sys.exit(not (s[\"model\"] == \"gpt-live-1.1\" and s[\"audio\"][\"output\"][\"voice\"] == \"vesper\" and s[\"delegation\"] == {\"type\": \"client\"} and \"Sam\" in s[\"instructions\"] and \"Delegate to Claude\" in s[\"instructions\"] and \"Greet Sam now\" in s[\"input\"][0][\"content\"][0][\"text\"]))" "$tmp/openai-got.json"'
check "no connection offer, no session" '[ "$(code -X POST -H "Origin: http://127.0.0.1:$port" -d "{}" "$base/session")" = 400 ]'

# What is said, in the order it was said, and what is decided
p() { curl -s -X POST -H "Origin: http://127.0.0.1:$port" -d "$2" "$base/$1"; }
p line '{"seq": 1, "who": "claudopus", "text": "Hi Sam, shall we look at the plan?"}' >/dev/null
p line '{"seq": 2, "who": "you", "text": "Yes, but first the colours."}' >/dev/null
p line '{"seq": 0, "who": "you", "text": "Hello?"}' >/dev/null
p line '{"seq": 1, "who": "claudopus", "text": "Hi Sam, shall we look at the plan?", "cut": true}' >/dev/null
check "the transcript holds both sides in the order they spoke, and marks speech cut off" '[ "$(grep "^\*\*" "$room/transcript.md")" = "$(printf "**You:** Hello?\n**Claudopus:** Hi Sam, shall we look at the plan? (cut off)\n**You:** Yes, but first the colours.")" ]'
curl -sN --max-time 3 "$base/events" > "$tmp/events" & ev=$!
sleep 0.5
check "Claude records a decision" '"$here/meet" decide "$room" "Colours" "Keep the green" "keep the green one" | grep -q "decided: Keep the green (1 so far)"'
check "a decision is kept with your words and shows in the room at once" 'grep -q "keep the green one" "$room/decisions.json" && within "grep -q \"\\\"type\\\": \\\"decisions\\\"\" \"$tmp/events\"" 5'
check "something to build is noted, kept and shown" '"$here/meet" todo "A Meet button on each plan" | grep -q "noted to build (1 so far)" && grep -q "A Meet button on each plan" "$room/todos.json"'

# The voice hands Claude something: the task's watch ends with what was said last, and Claude's answer goes back to the voice
"$here/meet" next "$room" > "$tmp/next" 2>&1 & nx=$!
p delegate '{"id": "item_abc123"}' >/dev/null
check "the task's watch ends with what the voice handed over and what was said last" 'within "! kill -0 $nx 2>/dev/null" 30 && grep -q "^question item_abc123:" "$tmp/next" && grep -q "^You: Yes, but first the colours." "$tmp/next"'
check "with one meeting open the task need not name it" '"$here/meet" say --to item_abc123 "The trials come first." | grep -q "passed on to the voice, for item_abc123"'
check "an answer to nothing handed over is refused" '! "$here/meet" say "$room" --to item_nothing "No." 2>/dev/null'
check "Claude can let the voice know something without it being said" '"$here/meet" say --quiet "Recorded." | grep -q "given to the voice to know"'
"$here/meet" say "$room" "The build passed." > /dev/null
wait $ev
check "Claude's words for the voice reach the room, as an answer, as news, or to know quietly" 'grep -q "\"text\": \"The trials come first.\", \"to\": \"item_abc123\", \"quiet\": false" "$tmp/events" && grep -q "\"text\": \"The build passed.\", \"to\": null, \"quiet\": false" "$tmp/events" && grep -q "\"text\": \"Recorded.\", \"to\": null, \"quiet\": true" "$tmp/events"'

# A picture you show is kept in the meeting's folder
printf '\x89PNG\r\n\x1a\nfake' > "$tmp/shot.png"
pic=$(curl -s -X POST -H "Origin: http://127.0.0.1:$port" -H 'Content-Type: image/png' -H 'X-Name: my%20shot.png' --data-binary @"$tmp/shot.png" "$base/picture")
name=$(printf '%s' "$pic" | "${py[@]}" -c 'import json,sys; print(json.load(sys.stdin)["name"])')
check "a picture you show is kept in the folder's pictures and served back" '[ -f "$room/pictures/$name" ] && [ "$(code "$base/pictures/$name")" = 200 ]'
check "a picture you show is handed to Claude to look at" '"$here/meet" next "$room" > "$tmp/next3" 2>&1 & n3=$!; p shown "{\"name\": \"$name\"}" >/dev/null; within "! kill -0 $n3 2>/dev/null" 30 && grep -q "^picture picture-$name: the person put .*plan-review/pictures/$name on the board" "$tmp/next3"'
check "only a picture is taken" '[ "$(code -X POST -H "Content-Type: text/html" --data "<b>x</b>" "$base/picture")" = 400 ]'

# The end: the room, its token and the task's watch all end, and nothing kept holds the key
"$here/meet" next "$room" > "$tmp/next2" 2>&1 & nx=$!
sleep 0.3
check "meet end ends the call" '"$here/meet" end "$room" | grep -q "ending" && within "! [ -f \"$room/room.json\" ]" 15 && within "grep -q \"the call ended\" \"$tmp/log\"" 5'
check "the task's watch ends with the call" 'within "! kill -0 $nx 2>/dev/null" 10 && grep -q "the call has ended" "$tmp/next2"'
check "the room no longer answers" '[ "$(code "$base/state")" = 000 ]'
check "nothing in the meeting's folder or the log holds the key" '! grep -rqF "$KEY" "$room" "$tmp/log" "$MEET_HOME"'
check "meet next with no meeting open says so" '! "$here/meet" next 2>/dev/null'

[ $fails = 0 ] && echo "meet: all passed" || { echo "meet: $fails failed"; exit 1; }
