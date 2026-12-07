#!/bin/bash
# Every test once, as GitHub's check runs them after a release: the shell tests beside the mod's tests (most of their time is
# waiting), then the strict checks. A piece of work runs this once before it asks for its release, which itself runs only the
# build check and the strict checks, so a release goes out seconds after the person's press. ENGINE: the engine to test with
# (the desktop app's by default). They run on GitHub instead (below), unless --here. What failed is said last: a shell test's failing lines, then the mod's tests' failures and count
#
# The mod's tests run here in their turn on the Mac (bin/turn), a few files at a time.
#
# --changed [<base>] runs only the tests that touch what the branch changed since <base>, where it left main by default (guard.mjs changed): the areas of the parts it changed, the
# shell tests of the runners it changed, the welcome's load check and the strict checks, here even on battery, as they are few.
# A change to a shared part (world.tsx, build.mjs, a part with no area of its own) runs every test as above. It is the quick run
# before a release: GitHub runs every test again after main is pushed
cd "$(dirname "$0")/../.." || exit 1
ENGINE=${ENGINE:-${CLAUDE_CODE_EXECPATH:-claude}}
node src/codopus/build.mjs --check && sh mods/codopus/notifier/check.sh && sh mods/codopus/screen/check.sh && sh mods/codopus/window/check.sh || exit 1
if [ "${1:-}" = --changed ]; then
  shift; from=; case "${1:-}" in ''|--here) ;; *) from=$1; shift ;; esac
  picked=$(node src/codopus/guard.mjs changed $from) || exit 1
  if [ "$picked" != all ]; then
    areas=$(printf '%s\n' "$picked" | sed -n 's/^areas: *//p'); shells=$(printf '%s\n' "$picked" | sed -n 's/^shell: *//p')
    echo "Only the tests that touch this branch's changes: the areas $areas${shells:+, the shell tests $shells}"
    o=$(mktemp -d)
    trap 'kill $(jobs -p) 2>/dev/null; rm -rf "$o"' EXIT
    trap 'exit 1' INT TERM HUP
    for t in $shells; do { bash mods/codopus/bin/$t.test.sh >"$o/$t" 2>&1 && echo 0 || echo 1; } >"$o/$t.rc" & done
    # shellcheck disable=SC2086
    ENGINE="$ENGINE" mods/codopus/bin/turn node src/codopus/guard.mjs area $areas; r=$?
    "$ENGINE" plugin validate --strict mods/codopus >"$o/strict" 2>&1 && "$ENGINE" plugin validate --strict . >>"$o/strict" 2>&1 || { tail -8 "$o/strict"; echo "the strict checks failed"; r=1; }
    wait
    for t in $shells; do [ "$(cat "$o/$t.rc")" = 0 ] || { grep -E 'NOT OK|^FAIL|failed|FAILED' "$o/$t" | cut -c1-300 | head -4; echo "$t.test.sh failed"; r=1; }; done
    [ $r = 0 ] && echo "the tests that touch this branch's changes and the strict checks passed; GitHub runs every test after main is pushed"
    exit $r
  fi
  echo "This branch changed a part every area shares, so every test runs"
fi
# Every test runs on GitHub instead, as after a release, on this branch's commit: run here, the mod's test kit starts a claude for
# each test file, about seventy, and the Mac drew 50 to 60 W on its battery (27 Nov); on 4 Dec several tasks' runs at once had it at
# a load of 102 on 18 cores. --here runs them here anyway, a few files at a time (guard.mjs all)
here=; [ "${1:-}" = --here ] && here=1
away=1; [ -n "$here" ] && away=
if [ -n "$away" ]; then
  command -v gh >/dev/null && gh auth status >/dev/null 2>&1 || { echo "gh is not signed in to GitHub, so the tests run here, a few files at a time (sh src/codopus/test-all.sh --here does so without this line)"; away=; }
fi
if [ -n "$away" ]; then
  [ -z "$(git status --porcelain --untracked-files=no)" ] || { echo "Every test runs on GitHub, on what is committed: commit first, or run them here with --here"; exit 1; }
  sha=$(git rev-parse HEAD)
  repo=$(git remote get-url origin | sed -E 's#/+$##; s#\.git$##' | awk -F'[/:]' '{ print $(NF-1) "/" $NF }')
  ref="refs/release-check/test-$(git rev-parse --short HEAD)"
  echo "Every test runs on GitHub, on Linux and a Mac, on this commit"
  git push -q origin "HEAD:$ref" || { echo "The commit could not be pushed for GitHub to check"; exit 1; }
  trap 'git push -q origin ":$ref" 2>/dev/null' EXIT
  since=$(date -u -r $(( $(date +%s) - 60 )) +%Y-%m-%dT%H:%M:%SZ 2>/dev/null || date -u -d "@$(( $(date +%s) - 60 ))" +%Y-%m-%dT%H:%M:%SZ)
  gh api -X POST "repos/$repo/actions/workflows/check.yml/dispatches" -f ref=refs/heads/main -f "inputs[sha]=$sha" || { echo "GitHub would not start its checks"; exit 1; }
  run=; n=0
  while [ -z "$run" ] && [ $n -lt 20 ]; do
    n=$((n + 1)); echo "progress: $n tries finding the run on GitHub"; sleep 6
    run=$(gh api "repos/$repo/actions/workflows/check.yml/runs?event=workflow_dispatch&branch=main&per_page=30" --jq ".workflow_runs[] | select(.display_title == \"Release check $sha\" and .created_at >= \"$since\") | .id" 2>/dev/null | head -n 1)
  done
  [ -n "$run" ] || { echo "GitHub started no run for the checks"; exit 1; }
  echo "Following GitHub's run: https://github.com/$repo/actions/runs/$run"
  gh run watch "$run" --repo "$repo" --interval 20 --exit-status; r=$?
  gh run view "$run" --repo "$repo" --json jobs --jq '.jobs[] | "\(.name): \(.conclusion)"'
  [ $r = 0 ] && echo "every test passed on GitHub" || { gh run view "$run" --repo "$repo" --log-failed 2>/dev/null | grep -E '\(fail\)|NOT OK|failed' | cut -c1-300 | head -8; echo "tests failed on GitHub"; }
  exit $r
fi
o=$(mktemp -d)
# Stopped partway, it stops the shell tests it started and leaves no folder behind
trap 'kill $(jobs -p) 2>/dev/null; rm -rf "$o"' EXIT
trap 'exit 1' INT TERM HUP
for t in admin revive linux run-it pane-file meet picture screen catch-up tidy allow-tool install load turn; do { bash mods/codopus/bin/$t.test.sh >"$o/$t" 2>&1 && echo 0 || echo 1; } >"$o/$t.rc" & done
{ ENGINE="$ENGINE" mods/codopus/bin/turn node src/codopus/guard.mjs all && "$ENGINE" plugin validate --strict mods/codopus && "$ENGINE" plugin validate --strict .; } >"$o/mod" 2>&1; r=$?
wait
for t in admin revive linux run-it pane-file meet picture screen catch-up tidy allow-tool install load turn; do [ "$(cat "$o/$t.rc")" = 0 ] || { grep -E 'NOT OK|^FAIL|failed|FAILED' "$o/$t" | cut -c1-300 | head -4; echo "$t.test.sh failed"; r=1; }; done
if [ $r != 0 ]; then grep -E -A8 'failed in every area|rror' "$o/mod" | cut -c1-300 | tail -10 | grep . || tail -8 "$o/mod"; else echo "every test and strict check passed"; fi
rm -rf "$o"; exit $r
