#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
app="${1:-../dist/mac/Pocket Pet.app}"
work="${2:-}"
contents="$app/Contents"
plutil -lint "$contents/Info.plist"
cmp Info.plist "$contents/Info.plist"
test "$(plutil -extract CFBundleIdentifier raw "$contents/Info.plist")" = local.alphaagent.PocketPet
test "$(plutil -extract LSUIElement raw "$contents/Info.plist")" = true
test "$(plutil -extract LSMinimumSystemVersion raw "$contents/Info.plist")" = 13.0
test -x "$contents/MacOS/PocketPet"
test -s "$contents/Resources/PocketPet.icns"
test "$(lipo -archs "$contents/MacOS/PocketPet")" = arm64
cmp "$contents/Resources/names.json" ../src/names.json
if [[ -z "$work" ]]; then
    work="$(mktemp -d "$(dirname "$app")/.check.XXXXXX")"
    trap 'rm -rf "$work"' EXIT
    node renderer.cjs "$work"
fi
cmp "$contents/Resources/Pet.html" "$work/Pet.html"
diff -qr "$contents/Resources/Portraits" "$work/Portraits"
codesign --verify --deep --strict --verbose=2 "$app"
printf 'PASS executable, signed resources, embedded renderer and portraits\n'
mkdir -p "$work/modules"
xcrun swiftc -module-cache-path "$work/modules" Motion.swift CheckMotion.swift -o "$work/check"
"$work/check"
