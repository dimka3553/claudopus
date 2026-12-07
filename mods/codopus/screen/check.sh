#!/bin/sh
# Fails when the committed screen program, or a file it is built from, differs from its SHA-256 in checksums.txt (written by
# build.sh). Runs in CI and in the release's checks, so the program that ships is the one built from the source beside it.
set -eu
cd "$(dirname "$0")"
# shasum on a Mac and most Linux, sha256sum where perl's shasum is not (Git for Windows)
sha256() { if command -v shasum >/dev/null 2>&1; then shasum -a 256 "$@"; else sha256sum "$@"; fi; }
grep -v '^#' checksums.txt | sha256 -c - >/dev/null || { grep -v '^#' checksums.txt | sha256 -c - | grep -v ': OK$'; echo "screen: a file differs from checksums.txt; run build.sh and commit what it makes" >&2; exit 1; }
echo "screen: the program matches checksums.txt"
