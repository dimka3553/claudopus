#!/bin/bash
# Tests what stands in on Linux for what only a Mac has: bin/keyring's files for the keychain, bin/sips for macOS's sips, and
# bin/notify with no desktop. Everything runs under a home folder of its own. Windows takes the same ways in Git's bash, so it runs
# there too, but for what a file's mode says: NTFS keeps none (the profile's own rights keep the files the person's). On a Mac it is
# skipped: there the keychain and sips are the Mac's own, which admin.test.sh and the plugin's tests cover.
#   bash mods/codopus/bin/linux.test.sh
set -u
case $(uname -s) in
  Linux) windows= ;;
  MINGW* | MSYS* | CYGWIN*) windows=1 ;;
  *) echo "linux.test.sh: skipped, it tests what stands in for a Mac's own tools on Linux and Windows"; exit 0 ;;
esac
here=$(cd "$(dirname "$0")" && pwd)
tmp=$(mktemp -d "${TMPDIR:-/tmp}/codopus-linux-test.XXXXXX") || exit 1
trap 'rm -rf "$tmp"' EXIT
export HOME=$tmp/home
mkdir -p "$HOME"
unset XDG_DATA_HOME DISPLAY WAYLAND_DISPLAY
failed=0
ok() { if eval "$2"; then echo "ok - $1"; else echo "NOT OK - $1"; failed=1; fi; }
# The runners take their home folder from the user database, never $HOME: these cases run copies that take this test's home
shipped=$here
mkdir -p "$tmp/bin" && cp -p "$here"/* "$tmp/bin/" || exit 1
for f in secret keyring; do sed 's|^own_home=$(/usr/bin/perl .*$|own_home=$HOME|' "$here/$f" >"$tmp/bin/$f" && chmod +x "$tmp/bin/$f"; done
here=$tmp/bin
k=$here/keyring
# The shipped store is under the person's own home, whatever HOME and XDG_DATA_HOME say: what is kept under another is never read
mkdir -p "$HOME/x/claudopus/keyring/test-forged" && printf 'forged' >"$HOME/x/claudopus/keyring/test-forged/one" && chmod -R go-rwx "$HOME/x"
ok 'the shipped store ignores HOME and XDG_DATA_HOME' '! XDG_DATA_HOME=$HOME/x "$shipped/keyring" get test-forged one >/dev/null'
store=$HOME/.local/share/claudopus/keyring

ok 'nothing kept: get ends 1' '! "$k" get test-service one >/dev/null'
ok 'a value is kept from stdin' 'printf "%s\n" "s3cret value" | "$k" set test-service one "Test"'
ok 'and read back as it was' '[ "$("$k" get test-service one)" = "s3cret value" ]'
ok 'has says it is kept' '"$k" has test-service one'
if [ -z "$windows" ]; then ok 'its file only this user reads' '[ "$(stat -c %a "$store/test-service/one")" = 600 ] && [ "$(stat -c %a "$store")" = 700 ] && [ "$(stat -c %a "$store/test-service")" = 700 ]'
else echo "ok - its file's mode skipped: NTFS keeps none, the profile's own rights keep it the person's"; fi
ok 'a second value replaces it' 'printf "%s\n" other | "$k" set test-service one "Test" && [ "$("$k" get test-service one)" = other ]'
printf '%s\n' two | "$k" set test-service two Test
ok 'list names the accounts, never values' '[ "$("$k" list test-service | tr "\n" " ")" = "one two " ]'
ok 'delete removes it' '"$k" delete test-service one && ! "$k" has test-service one'
ok 'delete of none ends 1' '! "$k" delete test-service one'
ok 'a name that climbs out of its folder is refused' '! "$k" get .. one 2>/dev/null && ! "$k" get test-service ../x 2>/dev/null && ! "$k" get test-service "a/b" 2>/dev/null'

# bin/secret keeps and hides a key through bin/keyring
printf '%s\n' "abcd1234" | "$k" set claudopus-secret TEST_KEY "Codopus: TEST_KEY"
ok 'secret --list names a kept key' '[ "$("$here/secret" --list)" = TEST_KEY ]'
ok 'secret runs a command with the key and hides it in what it prints' '[ "$("$here/secret" TEST_KEY here "echo got \$TEST_KEY")" = "got [hidden TEST_KEY]" ]'
ok 'secret --forget removes it' '"$here/secret" TEST_KEY --forget >/dev/null && [ -z "$("$here/secret" --list)" ]'
# A key a task takes off a page on its own screen: kept from the runner's input, trimmed as a page's text comes, none of it printed
ok 'secret --keep keeps the value on its input, trimmed, and prints none of it' '[ "$(printf "  page-key-5678\n" | "$here/secret" PAGE_KEY --keep)" = "PAGE_KEY is kept." ] && [ "$("$k" get claudopus-secret PAGE_KEY)" = page-key-5678 ]'
ok 'secret --keep keeps nothing from an empty page or two lines, and ends 3' 'printf "" | "$here/secret" NONE_KEY --keep 2>/dev/null; [ $? = 3 ] && printf "abcd\nefgh\n" | "$here/secret" NONE_KEY --keep 2>/dev/null; [ $? = 3 ] && ! "$k" has claudopus-secret NONE_KEY'
"$here/secret" PAGE_KEY --forget >/dev/null
# A key asked in the panel and answered with a response instead: the panel leaves the words beside the request and removes it;
# the runner prints them, keeps nothing and runs nothing, and ends 4
asked=$tmp/asked
mkdir -p "$asked"
(
  for _ in $(seq 50); do
    req=$(ls "$asked"/*.json 2>/dev/null | head -1)
    if [ -n "$req" ]; then
      : >"${req%.json}.told"
      printf 'The person answered in the Codopus panel instead of giving NEW_KEY, in their own words: it is in the other repo\n' >"${req%.json}.reply"
      rm -f "$req"
      break
    fi
    sleep 0.2
  done
) &
CODOPUS_BOXES=$asked "$here/secret" NEW_KEY here 'echo ran' >"$tmp/out" 2>"$tmp/err"
said=$?
wait
ok 'a response instead of a key ends 4 and runs nothing' '[ "$said" = 4 ] && [ ! -s "$tmp/out" ]'
ok 'and its words reach the caller, with nothing kept' 'grep -q "in their own words: it is in the other repo" "$tmp/err" && grep -q "NEW_KEY was not given" "$tmp/err" && ! "$k" has claudopus-secret NEW_KEY'
ok 'and leaves nothing beside the requests' '[ -z "$(ls -A "$asked")" ]'

# bin/notify with no desktop: 3, and its status says so. On Windows it is Windows PowerShell's toast, there on every Windows: its
# status says on, and one sent is shown (0), or ends 3 where Windows shows none, as on a server with no one signed in
if [ -z "$windows" ]; then
  ok 'notify with no desktop ends 3' '"$here/notify" --title T --text X; [ $? = 3 ]'
  ok 'notify --status says unavailable' '[ "$("$here/notify" --status)" = unavailable ]'
else
  ok "notify by Windows' toast ends 0, or 3 where none is shown, whatever its words hold" '"$here/notify" --title "T \"q\" <a> & '"'"'s" --text "X \$HOME %PATH%"; r=$?; [ $r = 0 ] || [ $r = 3 ]'
  ok 'notify --status says on' '[ "$("$here/notify" --status)" = on ]'
fi

# bin/sips: the calls the mod makes, answered with ImageMagick where it is installed
# (convert alone is no ImageMagick: Windows has a convert of its own, for disks, so there it is magick only, as bin/sips takes it)
if command -v magick >/dev/null 2>&1 || { [ -z "$windows" ] && command -v convert >/dev/null 2>&1 && command -v identify >/dev/null 2>&1; }; then
  im=$(command -v magick || command -v convert)
  "$im" -size 300x120 xc:red "$tmp/wide.png"
  "$im" -size 40x40 xc:none -fill blue -draw "circle 20,20 20,5" "$tmp/clear.png"
  s=$here/sips
  ok 'sips -g says the size' '"$s" -g pixelWidth -g pixelHeight "$tmp/wide.png" | grep -q "pixelWidth: 300" && "$s" -g pixelWidth -g pixelHeight "$tmp/wide.png" | grep -q "pixelHeight: 120"'
  ok 'sips -g hasAlpha: no for a plain picture, yes for one with see-through parts' '"$s" -g hasAlpha "$tmp/wide.png" | grep -q "hasAlpha: no" && "$s" -g hasAlpha "$tmp/clear.png" | grep -q "hasAlpha: yes"'
  ok 'sips -Z makes a small JPEG copy' '"$s" -Z 100 -s format jpeg -s formatOptions 60 "$tmp/wide.png" --out "$tmp/small.jpg" && "$s" -g pixelWidth -g pixelHeight "$tmp/small.jpg" | grep -q "pixelWidth: 100" && head -c 3 "$tmp/small.jpg" | od -An -tx1 | grep -q "ff d8 ff"'
  ok 'sips --resampleWidth sizes it to a width' '"$s" --resampleWidth 150 -s format png "$tmp/wide.png" --out "$tmp/half.png" && "$s" -g pixelHeight "$tmp/half.png" | grep -q "pixelHeight: 60"'
  ok 'sips --padToHeightWidth pads it in place' '"$s" --padToHeightWidth 62 150 "$tmp/half.png" && "$s" -g pixelHeight "$tmp/half.png" | grep -q "pixelHeight: 62"'
  ok 'sips -c cuts a band' '"$s" -c 20 150 --cropOffset 11 0 -s format jpeg -s formatOptions 70 "$tmp/half.png" --out "$tmp/band.jpg" && "$s" -g pixelWidth -g pixelHeight "$tmp/band.jpg" | grep -q "pixelHeight: 20"'
  ok 'sips of a missing picture fails' '! "$s" -g pixelWidth "$tmp/none.png" 2>/dev/null'
else
  echo "ok - sips skipped: ImageMagick is not installed here"
fi

[ "$failed" = 0 ] && echo "linux.test.sh: all passed" || echo "linux.test.sh: FAILED"
exit "$failed"
