#!/bin/bash
# Tests bin/turn for real with harmless commands, its turn in a folder of its own:
#   bash mods/codopus/bin/turn.test.sh
set -u
here=$(cd "$(dirname "$0")" && pwd)
tmp=$(mktemp -d "${TMPDIR:-/tmp}/codopus-turn-test.XXXXXX") && tmp=$(cd "$tmp" && pwd) || exit 1
trap 'pkill -f "$tmp/" 2>/dev/null; rm -rf "$tmp"' EXIT
turn=$here/turn
fails=0
ok() { printf 'ok   %s\n' "$1"; }
no() { printf 'FAIL %s\n' "$1"; fails=$((fails + 1)); }
within() { local n=0; while ! eval "$1"; do sleep 0.2; n=$((n + 1)); [ "$n" -ge $(($2 * 5)) ] && return 1; done; return 0; }
# Never busy here, so only the turn itself makes a command wait
export TURN_LOCKS=$tmp/locks TURN_BUSY=101 TURN_SLOTS=1
unset CODOPUS_TURN CODOPUS_TEST_PROCS MAKEFLAGS

# A command runs as written, with few workers and its exit code
out=$("$turn" 'echo "procs=$CODOPUS_TEST_PROCS make=$MAKEFLAGS"; echo "it'"'"'s; quoted"; exit 3'); rc=$?
[ $rc = 3 ] && ok "its exit is the command's" || no "its exit is the command's (got $rc)"
grep -Eq '^procs=[23] make=-j[23]$' <<<"$out" && ok "its test processes and build jobs are few" || no "its test processes and build jobs are few: $out"
grep -qx "it's; quoted" <<<"$out" && ok "the command runs as written, quotes and all" || no "the command runs as written: $out"
"$turn" sh -c 'exit 0' >/dev/null && ok "a program and its words run as given" || no "a program and its words run as given"

# Two at once: the second starts only once the first has ended, and says it waits
"$turn" "echo start-a >>$tmp/order; sleep 3; echo end-a >>$tmp/order" >"$tmp/a.log" 2>&1 &
within "[ -s $tmp/order ]" 10 || no "the first starts"
"$turn" "echo start-b >>$tmp/order" >"$tmp/b.log" 2>&1 &
wait
[ "$(tr '\n' ' ' <"$tmp/order")" = 'start-a end-a start-b ' ] && ok "one heavy command at a time, first come first served" || no "one heavy command at a time: $(tr '\n' ' ' <"$tmp/order")"
grep -q 'Waiting for its turn on this computer: 1 heavy command of other tasks first' "$tmp/b.log" && ok "the one that waits says what it waits for" || no "the one that waits says so: $(cat "$tmp/b.log")"
[ ! -e "$TURN_LOCKS/turn/held" ] && [ -z "$(ls "$TURN_LOCKS/turn/queue")" ] && ok "the turn is let go as each ends" || no "the turn is let go as each ends"

# A turn whose holder is gone is taken back; a command that runs turn again runs in the turn it holds
mkdir -p "$TURN_LOCKS/turn/held" && echo 999999 >"$TURN_LOCKS/turn/held/pid"
out=$("$turn" "'$turn' 'echo inner'"); rc=$?
[ $rc = 0 ] && [ "$(grep -c . <<<"$out")" -ge 1 ] && grep -qx inner <<<"$out" && ok "a turn left by a runner that is gone is taken back, and a turn within a turn runs at once" || no "a gone runner's turn and a turn within a turn: $out"

# Stopped while it runs, it stops what it started and lets go of the turn
"$turn" "sleep 30; echo late >$tmp/late" >/dev/null 2>&1 &
r=$!
within "[ -d $TURN_LOCKS/turn/held ]" 10
sleep 0.5
kill -TERM $r; wait $r 2>/dev/null
sleep 0.5
[ ! -e "$TURN_LOCKS/turn/held" ] && ! pgrep -f "sleep 30; echo late" >/dev/null && ok "stopped, it stops its command and lets go of the turn" || no "stopped, it stops its command and lets go of the turn"

# Where ps lists processes by group (not on Windows): a command that hangs gives up its place, one that works keeps it
if ps -A -o pgid= -o time= >/dev/null 2>&1; then
# A command that hangs, printing nothing and using no processor, lets go of the turn and keeps running, and says so
TURN_IDLE=3 TURN_CHECK=1 "$turn" "sleep 30; echo late >$tmp/late3" >"$tmp/hung.log" 2>&1 &
r=$!
within "[ -d $TURN_LOCKS/turn/held ]" 10
out=$("$turn" 'echo next')
[ "$out" != "${out%next}" ] && [ ! -e "$tmp/late3" ] && kill -0 $r 2>/dev/null && grep -q 'lets go of its turn' "$tmp/hung.log" && ok "a hung command lets go of the turn and keeps running" || no "a hung command lets go of the turn: $out / $(cat "$tmp/hung.log")"
kill -TERM $r; wait $r 2>/dev/null

# One that keeps printing, or keeps the processor busy, keeps its turn
: >"$tmp/order3"
for held in "for i in 1 2 3 4 5 6 7 8; do echo tick; sleep 0.5; done" "perl -e '1 while times < 4'"; do
  TURN_IDLE=2 TURN_CHECK=1 "$turn" "$held; echo end >>$tmp/order3" >"$tmp/kept.log" 2>&1 &
  within "[ -d $TURN_LOCKS/turn/held ]" 10
  "$turn" "echo next >>$tmp/order3" >/dev/null 2>&1
  wait
done
[ "$(tr '\n' ' ' <"$tmp/order3")" = 'end next end next ' ] && ok "a command that prints or works keeps its turn" || no "a working command keeps its turn: $(tr '\n' ' ' <"$tmp/order3")"
fi

# With places for two, two run at once and a third waits for one of them
: >"$tmp/order4"
for x in a b; do TURN_SLOTS=2 "$turn" "echo start-$x >>$tmp/order4; sleep 3; echo end-$x >>$tmp/order4" >/dev/null 2>&1 & done
within "[ \$(grep -c start $tmp/order4) = 2 ]" 10
TURN_SLOTS=2 "$turn" "echo start-c >>$tmp/order4" >"$tmp/c.log" 2>&1
wait
[ "$(head -n 2 "$tmp/order4" | grep -c start)" = 2 ] && [ "$(sed -n 3p "$tmp/order4")" != start-c ] && grep -q 'Waiting for its turn on this computer: 2 heavy commands' "$tmp/c.log" && [ -z "$(ls "$TURN_LOCKS/turn" | grep held)" ] && ok "several run at once up to their places, the next waits, and every place is let go" || no "several at once: $(tr '\n' ' ' <"$tmp/order4") / $(cat "$tmp/c.log")"

[ $fails = 0 ] && echo "every turn test passed" || echo "$fails turn tests failed"
exit $fails
