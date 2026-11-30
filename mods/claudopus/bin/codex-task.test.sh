#!/bin/bash
# Tests bin/codex-task with a stand-in for the Codex CLI that prints what a real one prints, everything under a folder of its own:
#   bash mods/claudopus/bin/codex-task.test.sh
set -u
here=$(cd "$(dirname "$0")" && pwd)
tmp=$(mktemp -d "${TMPDIR:-/tmp}/claudopus-codex-test.XXXXXX") && tmp=$(cd "$tmp" && pwd -P) || exit 1
trap 'rm -rf "$tmp"' EXIT
run=$here/codex-task
fails=0
ok() { printf 'ok   %s\n' "$1"; }
no() { printf 'FAIL %s\n' "$1"; fails=$((fails + 1)); }
has() { grep -qF -- "$2" "$1"; }

# The stand-in: answers --version and login status, and for exec keeps its arguments and what it was told, prints a session's
# events and writes its last message where -o says
fake=$tmp/codex
cat >"$fake" <<'EOF'
#!/bin/bash
[ "$1" = --version ] && { echo 'codex-cli 9.9.9'; exit 0; }
if [ "$1" = login ]; then [ -n "${FAKE_OUT:-}" ] && { echo 'Not logged in'; exit 1; }; echo 'Logged in using ChatGPT'; exit 0; fi
n=$(ls "$FAKE_DIR"/args.* 2>/dev/null | wc -l | tr -d ' ')
printf '%s\n' "$@" >"$FAKE_DIR/args.$n"
cat >"$FAKE_DIR/told.$n"
last=''; model=''; prev=''
for a; do [ "$prev" = -o ] && last=$a; [ "$prev" = -m ] && model=$a; prev=$a; done
echo '{"type":"thread.started","thread_id":"thread-1"}'
echo '{"type":"turn.started"}'
if [ -n "${FAKE_REFUSE:-}" ] && [ "$model" != "${FAKE_OPEN:-}" ]; then
  echo '{"type":"turn.failed","error":{"message":"The model is not supported when using Codex with a ChatGPT account."}}'; exit 1
fi
[ -n "${FAKE_FAIL:-}" ] && { echo '{"type":"turn.failed","error":{"message":"stream disconnected"}}'; exit 1; }
echo '{"type":"item.started","item":{"id":"i1","type":"command_execution","command":"/bin/zsh -lc '"'"'ls -la'"'"'","status":"in_progress"}}'
echo '{"type":"item.completed","item":{"id":"i1","type":"command_execution","command":"ls -la","exit_code":0,"status":"completed"}}'
echo '{"type":"item.completed","item":{"id":"i2","type":"file_change","changes":[{"path":"/x/a.txt","kind":"add"}]}}'
echo '{"type":"item.completed","item":{"id":"i3","type":"agent_message","text":"Making the file now."}}'
echo '{"type":"item.completed","item":{"id":"i4","type":"error","message":"Under-development features enabled: chronicle."}}'
[ -z "${FAKE_SILENT:-}" ] && printf '%s' "${FAKE_POINT:-}" >"$last"
echo '{"type":"turn.completed","usage":{"input_tokens":10,"output_tokens":2}}'
EOF
chmod +x "$fake"
export CLAUDOPUS_CODEX=$fake FAKE_DIR=$tmp/fake CODEX_HOME=$tmp/codex-home
mkdir -p "$FAKE_DIR" "$CODEX_HOME" "$tmp/repo"
git -C "$tmp/repo" init -q && git -C "$tmp/repo" -c user.name=t -c user.email=t@t commit -q --allow-empty -m one && git -C "$tmp/repo" worktree add -q -b task "$tmp/folder"
printf 'Make a.txt holding hi.\n' >"$tmp/brief.md"
cat >"$CODEX_HOME/models_cache.json" <<'EOF'
{"models":[{"slug":"m-new","display_name":"M New","visibility":"list","priority":1},{"slug":"m-hidden","visibility":"hide","priority":2},{"slug":"m-old","display_name":"M Old","visibility":"list","priority":3}]}
EOF
POINT='{"status":"question","todos":[{"text":"Make the file","state":"done"},{"text":"Check it","state":"doing"}],"note":"I made the file.","part":null,"question":{"text":"Keep it?","details":null,"choices":["Keep it","Remove it"],"pictures":[]},"help":null,"release":null,"result":null,"memory":null,"state":null}'

# Not installed, then not signed in: the person is asked for that one step
CLAUDOPUS_CODEX=$tmp/none "$run" start "$tmp/folder" "$tmp/s0" "$tmp/brief.md" >"$tmp/o0" 2>&1
r=$?
[ $r = 4 ] && has "$tmp/o0" 'needs: install' && ok 'no Codex: exit 4, needs install' || no "no Codex: exit $r, $(cat "$tmp/o0")"
FAKE_OUT=1 "$run" start "$tmp/folder" "$tmp/s0" "$tmp/brief.md" >"$tmp/o1" 2>&1
r=$?
[ $r = 4 ] && has "$tmp/o1" 'needs: sign-in' && ok 'not signed in: exit 4, needs sign-in' || no "not signed in: exit $r, $(cat "$tmp/o1")"

# A fresh session: Codex is told its rules with its folder, then the task; it may write only in its folder, the repo's git folder
# and the task's state; what it does shows in plain lines; where it stands is saved
FAKE_POINT=$POINT "$run" start "$tmp/folder" "$tmp/s" "$tmp/brief.md" >"$tmp/o2" 2>&1
r=$?
[ $r = 0 ] && ok 'start: exit 0' || no "start: exit $r, $(cat "$tmp/o2")"
has "$FAKE_DIR/told.0" "Your folder is $tmp/folder." && has "$FAKE_DIR/told.0" 'Make a.txt holding hi.' && ok 'start: Codex is told its rules and the task' || no 'start: what Codex was told'
grep -qx exec "$FAKE_DIR/args.0" && ! grep -qx resume "$FAKE_DIR/args.0" && has "$FAKE_DIR/args.0" "\"$tmp/folder\"" && has "$FAKE_DIR/args.0" "\"$tmp/repo/.git/worktrees/folder\"" && has "$FAKE_DIR/args.0" "\"$tmp/repo/.git/objects\"" && ! has "$FAKE_DIR/args.0" "\"$tmp/repo/.git\"" && has "$FAKE_DIR/args.0" "\"$tmp/s\"" && has "$FAKE_DIR/args.0" 'sandbox_mode="workspace-write"' && ! has "$FAKE_DIR/args.0" dangerously && ok "start: sandboxed to its folder, its worktree's git folder and the repo's objects, refs and logs, and its state" || no "start: arguments $(tr '\n' ' ' <"$FAKE_DIR/args.0")"
has "$tmp/o2" 'Codex runs: ls -la' && has "$tmp/o2" 'Codex changed a file: a.txt' && has "$tmp/o2" 'Codex: Making the file now.' && has "$tmp/o2" 'progress: 2 done' && has "$tmp/o2" 'progress: 1/2 to-dos' && has "$tmp/o2" 'Codex has a question for you: I made the file.' && ! has "$tmp/o2" 'Under-development' && ok 'start: its row shows what Codex does, in plain lines' || no "start: lines $(cat "$tmp/o2")"
node -e 'const p=require(process.argv[1]); process.exit(p.question.choices[1]==="Remove it"?0:1)' "$tmp/s/checkpoint.json" && has "$tmp/s/session.json" thread-1 && ok 'start: where Codex stands and its session are saved' || no 'start: checkpoint or session not saved'

# Carrying on: the same session, told the message alone
printf 'Keep it\n' >"$tmp/answer.txt"
FAKE_POINT=${POINT/question/done} "$run" go-on "$tmp/s" "$tmp/answer.txt" >"$tmp/o3" 2>&1
r=$?
[ $r = 0 ] && grep -qx resume "$FAKE_DIR/args.1" && grep -qx thread-1 "$FAKE_DIR/args.1" && [ "$(cat "$FAKE_DIR/told.1")" = 'Keep it' ] && has "$tmp/o3" 'Codex is done' && ok 'go-on: the same session gets the answer word for word' || no "go-on: exit $r, $(tr '\n' ' ' <"$FAKE_DIR/args.1") $(cat "$tmp/o3")"

# A model the plan doesn't open: the next one Codex lists, never a hidden one, and the row says so
rm -f "$FAKE_DIR"/*
FAKE_REFUSE=1 FAKE_OPEN=m-old FAKE_POINT=$POINT "$run" start "$tmp/folder" "$tmp/s2" "$tmp/brief.md" m-x >"$tmp/o4" 2>&1
r=$?
[ $r = 0 ] && has "$FAKE_DIR/args.1" m-new && has "$FAKE_DIR/args.2" m-old && ! ls "$FAKE_DIR"/args.3 >/dev/null 2>&1 && has "$tmp/o4" "isn't open to your plan, so Codex uses M Old instead." && has "$tmp/s2/session.json" '"model":"m-old"' && ok 'refused model: falls back to the next listed one' || no "refused model: exit $r, $(cat "$tmp/o4")"

# A failure ends with its reason; an end with nothing saved asks Codex to say where it stands
FAKE_FAIL=1 "$run" start "$tmp/folder" "$tmp/s3" "$tmp/brief.md" >"$tmp/o5" 2>&1
r=$?
[ $r = 3 ] && tail -1 "$tmp/o5" | grep -q 'Codex failed: stream disconnected' && ok 'failure: exit 3 with its reason' || no "failure: exit $r, $(cat "$tmp/o5")"
FAKE_SILENT=1 "$run" start "$tmp/folder" "$tmp/s4" "$tmp/brief.md" >"$tmp/o6" 2>&1
r=$?
[ $r = 5 ] && ok 'no checkpoint: exit 5' || no "no checkpoint: exit $r, $(cat "$tmp/o6")"
"$run" go-on "$tmp/none" "$tmp/answer.txt" >"$tmp/o7" 2>&1
[ $? = 2 ] && ok 'go-on with no session: exit 2' || no "go-on with no session: $(cat "$tmp/o7")"

[ $fails = 0 ] && echo 'all passed' || { echo "$fails failed"; exit 1; }
