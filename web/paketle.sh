#!/bin/sh
# Mac uygulamasını derler, kimliğini sabitler ve açar.
# Sabit kimlik: macOS izinleri imzaya bağlar; imza her derlemede değişince verilen izin düşer. Burada kimlik
# yalnız uygulamanın adına bağlanır, izin yeniden derlemede kalır. Yalnız geliştirme içindir, dağıtım imzası değildir.
set -e
cd "$(dirname "$0")"
A=src-tauri/target/debug/bundle/macos/Zation.app
cargo tauri build --debug --bundles app
codesign --force --deep -s - -i app.zation.desktop -r='designated => identifier "app.zation.desktop"' "$A"
codesign --verify "$A"
pkill -f "$A/Contents/MacOS/zation" 2>/dev/null && sleep 1 || true
open "$A"
