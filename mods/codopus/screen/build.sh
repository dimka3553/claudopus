#!/bin/sh
# Builds `screen`, the program behind bin/screen (a task's own screen on a Mac), from main.swift: one program for Apple silicon
# and Intel, signed ad hoc. Needs Xcode or the Command Line Tools; only the author runs it, the built program is committed so
# installs need neither. Last it writes checksums.txt: the SHA-256 of the program and of what it is built from, with the
# compiler and SDK used; check.sh, run in CI and by the release, fails when a committed file differs from it.
set -eu
here=$(cd "$(dirname "$0")" && pwd)
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
for arch in arm64 x86_64; do
  swiftc -O -swift-version 5 -target "$arch-apple-macos14.0" -import-objc-header "$here/VirtualDisplay.h" -o "$work/screen-$arch" "$here/main.swift"
done
lipo -create -output "$here/screen" "$work/screen-arm64" "$work/screen-x86_64"
codesign --force --sign - --timestamp=none "$here/screen"
codesign --verify --strict "$here/screen"
echo "built $here/screen"
cd "$here"
{
  echo "# SHA-256 of the screen program and of what it is built from, written by build.sh; check.sh compares them."
  echo "# Built with $(swiftc --version 2>&1 | head -1), macOS SDK $(xcrun --show-sdk-version)."
  echo "# The same compiler and SDK give the same bytes; another gives another program, so a rebuild is compared with that in mind."
  shasum -a 256 screen main.swift VirtualDisplay.h build.sh
} > checksums.txt
echo "wrote checksums.txt"
