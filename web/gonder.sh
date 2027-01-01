#!/bin/sh
# Başkasına göndermek için: Mac uygulaması, Windows exe'si ve kaynak kodu, her biri ayrı zip. Çıktı: ../gonderilecek/
# Windows için bir kez: brew install mingw-w64 && rustup target add x86_64-pc-windows-gnu
# Android için JAVA_HOME, ANDROID_HOME ve NDK_HOME tanımlı olmalı; tanımlı değilse APK atlanır
set -e
cd "$(dirname "$0")"
K="$(cd .. && pwd)"; C="$K/gonderilecek"; G="$(mktemp -d)"
W=src-tauri/target/win/x86_64-pc-windows-gnu/release
npm run build
touch src-tauri/src/lib.rs
cargo tauri build --bundles app --config '{"build":{"beforeBuildCommand":""}}'
codesign --force --deep -s - src-tauri/target/release/bundle/macos/Zation.app
(cd src-tauri && CARGO_TARGET_X86_64_PC_WINDOWS_GNU_LINKER=x86_64-w64-mingw32-gcc cargo build --release --features tauri/custom-protocol --target x86_64-pc-windows-gnu --target-dir target/win)
mkdir -p "$C" "$G/Zation-Windows" "$G/Zation-kaynak-kod"
rm -f "$C/Zation-Mac.zip" "$C/Zation-Windows.zip" "$C/Zation-kaynak-kod.zip"
ditto -c -k --norsrc --noextattr --keepParent src-tauri/target/release/bundle/macos/Zation.app "$C/Zation-Mac.zip"
cp "$W/zation.exe" "$G/Zation-Windows/Zation.exe"
cp "$W/WebView2Loader.dll" "$G/Zation-Windows/"
# AMAC.md ve PLAN.md kişisel notlardır, gönderilmez
rsync -a --exclude build --exclude .gradle --exclude jniLibs --exclude local.properties --exclude tauri.properties --exclude node_modules --exclude target --exclude dist --exclude .DS_Store --exclude .git --exclude .claude --exclude gonderilecek --exclude AMAC.md --exclude PLAN.md "$K/" "$G/Zation-kaynak-kod/"
(cd "$G" && zip -qr "$C/Zation-Windows.zip" Zation-Windows && zip -qr "$C/Zation-kaynak-kod.zip" Zation-kaynak-kod)
cp "$K/NASIL-ACILIR.txt" "$C/"
rm -f "$C/Zation-Android.apk"
if [ -n "$NDK_HOME" ]; then
  cargo tauri android build --apk --target aarch64
  cp src-tauri/gen/android/app/build/outputs/apk/universal/release/app-universal-release.apk "$C/Zation-Android.apk"
fi
rm -rf "$G"
ls -lh "$C"
