// oturan Mac uygulamalarının kodu yalnız macOS'te çağrılır
#![cfg_attr(not(target_os = "macos"), allow(dead_code))]
// Masaüstünün her şeyi masaustu.rs'te: ayrı pencereler, yerel komutlar, terminal. Telefonda bunlar yoktur;
// orada yalnız arayüz tek web görünümünde açılır.
#[cfg(desktop)]
include!("masaustu.rs");

#[cfg(mobile)]
#[tauri::mobile_entry_point]
fn run() {
  tauri::Builder::default().run(tauri::generate_context!()).expect("Zation açılamadı");
}
