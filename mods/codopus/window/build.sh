#!/bin/sh
# Builds CodopusTalk.app, the talking window (main.swift): one program for Apple silicon and Intel, with the mod's icon, signed
# ad hoc. Needs Xcode or the Command Line Tools; only the author runs it, the built app is committed so installs need neither.
# Last it writes checksums.txt: the SHA-256 of each file of the app and of what it is built from, with the compiler and SDK used;
# check.sh, run in CI and by the release, fails when a committed file differs from it.
set -eu
here=$(cd "$(dirname "$0")" && pwd)
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
for arch in arm64 x86_64; do
  swiftc -O -swift-version 5 -target "$arch-apple-macos13.0" -o "$work/CodopusTalk-$arch" "$here/main.swift"
done
app="$here/CodopusTalk.app"
rm -rf "$app"
mkdir -p "$app/Contents/MacOS" "$app/Contents/Resources"
lipo -create -output "$app/Contents/MacOS/CodopusTalk" "$work/CodopusTalk-arm64" "$work/CodopusTalk-x86_64"
cp "$here/Info.plist" "$app/Contents/Info.plist"
swift "$here/../notifier/icon.swift" "$here/../.claude-plugin/icon.png" "$work/icon.iconset"
iconutil -c icns -o "$app/Contents/Resources/Codopus.icns" "$work/icon.iconset"
codesign --force --sign - --timestamp=none "$app"
codesign --verify --strict "$app"
echo "built $app"
cd "$here"
{
  echo "# SHA-256 of the talking window's app and of what it is built from, written by build.sh; check.sh compares them."
  echo "# Built with $(swiftc --version 2>&1 | head -1), macOS SDK $(xcrun --show-sdk-version)."
  echo "# The same compiler and SDK give the same bytes; another gives another program, so a rebuild is compared with that in mind."
  find CodopusTalk.app -type f | LC_ALL=C sort | while read -r f; do shasum -a 256 "$f"; done
  shasum -a 256 main.swift Info.plist build.sh
} > checksums.txt
echo "wrote checksums.txt"
