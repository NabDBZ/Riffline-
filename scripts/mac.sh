#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
out="$PWD/dist"
mkdir -p "$out"
temp=$(mktemp -d "$out/stage.XXXXXXXX")
app="$temp/Riffline.app"
mac="$app/Contents/MacOS"
res="$app/Contents/Resources"
mkdir -p "$mac" "$res"
export COPYFILE_DISABLE=1
cp mac/Info.plist "$app/Contents/"
cp -R game/. "$res/"
cp assets/Riffline.icns "$res/"
clang -arch arm64 -arch x86_64 -mmacosx-version-min=13.0 -O2 -Wall -fobjc-arc \
  -framework Cocoa -framework WebKit -framework IOKit -framework Accelerate -framework AVFoundation \
  mac/main.m -o "$mac/Riffline"
archs=$(lipo -archs "$mac/Riffline")
[[ "$archs" == *arm64* && "$archs" == *x86_64* ]]
plutil -lint "$app/Contents/Info.plist"
codesign --force --sign - "$app"
codesign --verify --deep --strict "$app"
ln -s /Applications "$temp/Applications"
image="$out/Riffline-macOS-Universal.dmg"
hdiutil create -quiet -ov -format UDZO -fs HFS+ -srcfolder "$temp" -volname Riffline "$image"
hdiutil verify -quiet "$image"
echo "Image prête  $image"
