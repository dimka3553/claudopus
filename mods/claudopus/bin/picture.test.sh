#!/bin/bash
# Tests bin/picture for real with a headless browser, everything under a folder of its own:
#   bash mods/claudopus/bin/picture.test.sh
# Sizes are read from each PNG's header; a page's dark look is told apart by a width only dark mode gives
set -u
here=$(cd "$(dirname "$0")" && pwd)
tmp=$(mktemp -d "${TMPDIR:-/tmp}/claudopus-picture-test.XXXXXX") && tmp=$(cd "$tmp" && pwd) || exit 1
trap 'rm -rf "$tmp"' EXIT
pic=$here/picture
# a path as picture prints it: on Windows (Git's bash) in Windows' own form
case $(uname -s) in MINGW* | MSYS* | CYGWIN*) shown() { cygpath -w "$1"; } ;; *) shown() { printf '%s\n' "$1"; } ;; esac
fails=0
ok() { printf 'ok   %s\n' "$1"; }
no() { printf 'FAIL %s\n' "$1"; fails=$((fails + 1)); }
size() { [ -f "$1" ] && od -An -tu1 -j16 -N8 "$1" | head -1 | awk '{ printf "%dx%d", $1*16777216+$2*65536+$3*256+$4, $5*16777216+$6*65536+$7*256+$8 }'; }
command -v node >/dev/null 2>&1 || { echo "skip: no Node here"; exit 0; }
if ! "$pic" "$tmp/probe.png" - <<<'<p>hi</p>' >"$tmp/probe.log" 2>&1; then
  grep -q 'no headless browser here' "$tmp/probe.log" && { echo "skip: no headless browser here"; exit 0; }
  no "a first picture is drawn: $(cat "$tmp/probe.log")"; exit 1
fi
w=$("$pic" --which 2>&1) && [ -x "$w" ] && [ "$(ls -A "$tmp")" = "$(printf 'probe.log\nprobe.png')" ] && ok "--which says where its browser is, and draws nothing" || no "--which: $w"
cat >"$tmp/page.html" <<'HTML'
<!doctype html><style>body{margin:0} .part{width:200px;height:100px;background:#c63} #tall{width:50px;height:3000px}
#mode{width:100px;height:40px;background:#36c} @media (prefers-color-scheme: dark) { #mode { width: 300px } }</style>
<div class="part" id="one"></div><div class="part"></div><div class="part"></div><div id="mode"></div><div id="tall"></div>
HTML

"$pic" "$tmp/one.png" "$tmp/page.html" --element '#one' >"$tmp/a.log" 2>&1
[ "$(size "$tmp/one.png")" = 400x200 ] && ok "--element draws only that part, at twice its size" || no "--element: $(size "$tmp/one.png") $(cat "$tmp/a.log")"
grep -qxF "wrote $(shown "$tmp/one.png") 400x200" "$tmp/a.log" && ok "it says what it wrote and how big" || no "it says what it wrote: $(cat "$tmp/a.log")"

"$pic" "$tmp/part.png" "$tmp/page.html" --each .part --scale 1 >/dev/null 2>&1
[ "$(size "$tmp/part-1.png") $(size "$tmp/part-3.png")" = "200x100 200x100" ] && [ ! -e "$tmp/part-4.png" ] && ok "--each draws each part, numbered" || no "--each: $(ls "$tmp")"

"$pic" "$tmp/full.png" "$tmp/page.html" --full --width 300 --scale 1 >/dev/null 2>&1
[ "$(size "$tmp/full.png")" = 300x3340 ] && ok "--full draws the whole page" || no "--full: $(size "$tmp/full.png")"
"$pic" "$tmp/view.png" "$tmp/page.html" --width 300 --height 200 --scale 1 >/dev/null 2>&1
[ "$(size "$tmp/view.png")" = 300x200 ] && ok "without --full only what the window shows" || no "window: $(size "$tmp/view.png")"

cat >"$tmp/click.html" <<'HTML'
<button id="b" onclick="document.getElementById('box').style.width='150px'">Make it wide</button>
<div id="box" style="width:50px;height:20px;background:#000"></div><p id="c">x</p><script>document.getElementById('c').textContent = document.cookie</script>
HTML
"$pic" "$tmp/click.png" "$tmp/click.html" --click 'text=Make it' --element '#box' --scale 1 >/dev/null 2>&1
[ "$(size "$tmp/click.png")" = 150x20 ] && ok "--click clicks by words before the picture" || no "--click: $(size "$tmp/click.png")"
# A cookie reaches a page served over http: the page's part is as wide as the cookie's value says
node -e 'require("http").createServer((q, r) => { const w = /size=(\d+)/.exec(q.headers.cookie || "")?.[1] || 10; r.end(`<div id="w" style="width:${w}px;height:10px;background:#000"></div>`) }).listen(0, "127.0.0.1", function () { console.log(this.address().port) })' >"$tmp/port" &
server=$!
for _ in $(seq 50); do [ -s "$tmp/port" ] && break; sleep 0.1; done
printf '77' >"$tmp/size.txt"
"$pic" "$tmp/c1.png" "http://127.0.0.1:$(cat "$tmp/port")/" --cookie size=64 --element '#w' --scale 1 >/dev/null 2>&1
(cd "$tmp" && "$pic" c2.png "http://127.0.0.1:$(cat port)/" --cookie size=@size.txt --element '#w' --scale 1 >/dev/null 2>&1)
# A page kept while served is drawn again, changed, once nothing serves it
"$pic" "$tmp/k.png" "http://127.0.0.1:$(cat "$tmp/port")/" --cookie size=33 --keep "$tmp/kept.mhtml" >/dev/null 2>&1
kill "$server" 2>/dev/null; wait "$server" 2>/dev/null
"$pic" "$tmp/k2.png" "$tmp/kept.mhtml" --css '#w { height: 5px !important }' --element '#w' --scale 1 >/dev/null 2>&1
[ "$(size "$tmp/k2.png")" = 33x5 ] && ok "--keep keeps a page to draw again with no server" || no "--keep: $(size "$tmp/k2.png") $(ls "$tmp")"

# Only the changed bits are given, in turn: the real page is drawn with them
printf '<i id="new" style="display:block;width:40px;height:10px;background:#000"></i>' >"$tmp/frag.html"
(cd "$tmp" && "$pic" e1.png page.html --fill '#one' frag.html --element '#new' --scale 1 >/dev/null 2>&1)
"$pic" "$tmp/e2.png" "$tmp/page.html" --replace '#one' '<p id="one" style="width:70px;height:7px;margin:0;background:#000"></p>' --element '#one' --scale 1 >/dev/null 2>&1
"$pic" "$tmp/e3.png" "$tmp/click.html" --text 'text=Make it' 'Make it wider than this' --js "document.getElementById('box').style.width = document.getElementById('b').textContent.length + 'px'" --element '#box' --scale 1 >/dev/null 2>&1
"$pic" "$tmp/e4.png" "$tmp/page.html" --hide .part --css '#mode { width: 90px }' --each 'body > div' --scale 1 >/dev/null 2>&1
[ "$(size "$tmp/e1.png") $(size "$tmp/e2.png") $(size "$tmp/e3.png") $(size "$tmp/e4-1.png")" = "40x10 70x7 23x20 90x40" ] && ok "--fill, --replace, --text, --js, --hide and --css change the real page, in turn" || no "changes: $(size "$tmp/e1.png") $(size "$tmp/e2.png") $(size "$tmp/e3.png") $(size "$tmp/e4-1.png")"
"$pic" "$tmp/e5.png" "$tmp/page.html" --fill '#none' '<b>x</b>' >"$tmp/e5.log" 2>&1
[ $? = 1 ] && grep -q 'nothing on the page to fill matches #none' "$tmp/e5.log" && ok "a change with nothing to change says so" || no "a missing part: $(cat "$tmp/e5.log")"
[ "$(size "$tmp/c1.png") $(size "$tmp/c2.png")" = "64x10 77x10" ] && ok "--cookie gives the page its cookie, from the words or a file" || no "--cookie: $(size "$tmp/c1.png") $(size "$tmp/c2.png")"

"$pic" "$tmp/dark.png" "$tmp/page.html" --element '#mode' --dark --scale 1 >/dev/null 2>&1
"$pic" "$tmp/light.png" "$tmp/page.html" --element '#mode' --scale 1 >/dev/null 2>&1
[ "$(size "$tmp/dark.png") $(size "$tmp/light.png")" = "300x40 100x40" ] && ok "--dark draws the page's dark look" || no "--dark: $(size "$tmp/dark.png") $(size "$tmp/light.png")"

printf '<div id="x" style="width:120px;height:30px;background:#000"></div>' | "$pic" "$tmp/in.png" - --element '#x' >/dev/null 2>&1
[ "$(size "$tmp/in.png")" = 240x60 ] && ok "HTML given on the input is drawn" || no "input: $(size "$tmp/in.png")"

"$pic" --beside "$tmp/pair.png" "$tmp/one.png" "$tmp/in.png" --labels 'Before|After' >/dev/null 2>&1
w=$(size "$tmp/pair.png"); w=${w%x*}
# each picture at its own size (400 and 240 at a scale of 2), with their borders, gap and margins between
[ "${w:-0}" -ge 700 ] && [ "${w:-0}" -le 760 ] && ok "--beside puts pictures side by side at their own size" || no "--beside: $(size "$tmp/pair.png")"
"$pic" --beside "$tmp/pages.png" "$tmp/page.html" "$tmp/page.html" --element '#mode' --dark --labels 'Before|After' >"$tmp/b.log" 2>&1
w=$(size "$tmp/pages.png"); w=${w%x*}
# two pages drawn first with the line's options (the dark part, 300 wide at a scale of 2), and nothing of them left behind
[ "${w:-0}" -ge 1260 ] && [ "${w:-0}" -le 1320 ] && [ "$(grep -c '^wrote' "$tmp/b.log")" = 1 ] && ! ls "$tmp" | grep -q '\.part-' && ok "--beside draws pages first, with its options" || no "--beside pages: $(size "$tmp/pages.png") $(cat "$tmp/b.log") $(ls "$tmp")"

cd "$tmp" && printf '# two and a fault\nl1.png page.html --element "#one" --scale 1\nl2.png page.html --element .nothing\nsub/l3.png page.html --element "#mode"\n' >list.txt
"$pic" --list list.txt >"$tmp/l.log" 2>&1; rc=$?
[ "$rc" = 1 ] && [ "$(size l1.png)" = 200x100 ] && [ "$(size sub/l3.png)" = 200x80 ] && [ ! -e l2.png ] && ok "--list draws every line it can, paths from the list's folder, and ends 1 for the one it could not" || no "--list: rc $rc $(cat "$tmp/l.log")"
grep -q 'l2.png not drawn: nothing on the page matches .nothing' "$tmp/l.log" && grep -q '^progress: 3/3 pictures drawn' "$tmp/l.log" && grep -q '^2 of 3 pictures drawn' "$tmp/l.log" && ok "it says which failed and why, and how far it is" || no "--list says: $(cat "$tmp/l.log")"
ls -a "$tmp" | grep -q picture-profile && no "the browser's profile is left behind" || ok "the browser's profile is removed"

"$pic" "$tmp/x.gif" "$tmp/page.html" >/dev/null 2>&1; [ $? = 2 ] && ok "wrong words end 2" || no "wrong words end 2"
"$pic" "$tmp/x.png" "$tmp/missing.html" >/dev/null 2>&1; [ $? = 2 ] && ok "a missing file ends 2" || no "a missing file ends 2"

[ "$fails" = 0 ] && echo "all picture tests passed" || { echo "$fails picture tests failed"; exit 1; }
