#!/bin/bash
# Build and verify using the same illustrations and renderer as the web stage.
set -euo pipefail
cd "$(dirname "$0")"
out="$(cd .. && pwd)/dist/mac"
mkdir -p "$out"
work="$(mktemp -d "$out/.build.XXXXXX")"
trap 'rm -rf "$work"' EXIT
mkdir -p "$work/modules"
node -e "require('@napi-rs/canvas')" || {
    echo 'Install the Mac build dependencies with npm install --prefix mac from the repository root.' >&2
    exit 1
}
node renderer.cjs "$work"
SDK="$(xcrun --sdk macosx --show-sdk-path)"
app="$work/Pocket Pet.app"
contents="$app/Contents"
mkdir -p "$contents/MacOS" "$contents/Resources"
cp Info.plist "$contents/Info.plist"
cp ../src/names.json "$work/Pet.html" "$contents/Resources/"
cp -R "$work/Portraits" "$contents/Resources/"
plutil -lint "$contents/Info.plist" Sandbox.plist
icons="$work/PocketPet.iconset"
mkdir -p "$icons"
for z in 16 32 128 256 512; do
    input="$work/DeepSeek.png"
    if [[ "$z" -lt 128 ]]; then input="$work/DeepSeek-small.png"; fi
    sips -Z "$z" "$input" --out "$icons/icon_${z}x${z}.png" >/dev/null
    sips -Z "$((2*z))" "$input" --out "$icons/icon_${z}x${z}@2x.png" >/dev/null
done
xcrun swift -module-cache-path "$work/modules" Assemble.swift ../src/names.json "$icons" "$contents/Resources/PocketPet.icns"
xcrun swiftc -swift-version 5 -O -sdk "$SDK" -target arm64-apple-macosx13.0 \
    -module-cache-path "$work/modules" Motion.swift PocketPet.swift \
    -framework AppKit -framework WebKit -o "$contents/MacOS/PocketPet"
codesign --force --sign - --entitlements Sandbox.plist --timestamp=none "$app"
./verify.sh "$app" "$work"
target="$out/Pocket Pet.app"
if [[ -e "$target" ]]; then
    if [[ -L "$target" || ! -f "$target/Contents/MacOS/PocketPet" || "$(plutil -extract CFBundleIdentifier raw "$target/Contents/Info.plist")" != local.alphaagent.PocketPet ]]; then
        echo "Another item already exists at $target." >&2
        exit 1
    fi
    mv "$target" "$work/old.app"
fi
if ! mv "$app" "$target"; then
    if [[ -e "$work/old.app" ]]; then mv "$work/old.app" "$target"; fi
    exit 1
fi
printf 'Built %s\n' "$target"
