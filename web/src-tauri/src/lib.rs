// oturan Mac uygulamalarının kodu yalnız macOS'te çağrılır
#![cfg_attr(not(target_os = "macos"), allow(dead_code))]
#[cfg(target_os = "macos")]
mod mac;
#[cfg(target_os = "macos")]
mod ortu;
mod kilit;
mod muzik;
mod pencere;
mod resim;
mod uygulama;
mod tus;
mod term;
#[doc(hidden)]
pub mod veri;
mod web;

/// Çubuk altta mı: alttayken Mac'in pencere düğmeleri klasik yerinde, sekmenin üstündeki boşluktadır (arayüz bir takım da
/// çubuğun solunda çizer); üstteyken çubuğun ortasında durur.
static ALTTA: std::sync::atomic::AtomicBool = std::sync::atomic::AtomicBool::new(true);
pub(crate) fn altta() -> bool {
  ALTTA.load(std::sync::atomic::Ordering::Relaxed)
}
/// Üstteki çubuğun ortası (pencerenin üstünden).
pub(crate) const CUBUK_ORTA: f64 = 32.0;
/// Çubuk alttayken düğmelerin ortası: 20'lik üst boşluğun içinde kalır, sayfanın üstüne binmez.
const BOSLUK_ORTA: f64 = 12.0;
/// Çubuk alttayken: çubuğun solundaki takımla aynı sütun ve aralık (kabuk.css .kb-isik: 20 kenar + 8 iç + 28'lik düğmede 14'lük daire).
const SUTUN: (f64, f64) = (35.0, 28.0);
/// Farenin düğmeleri belirttiği alan: sol üst köşeden en ve boy.
pub(crate) fn isik_alani() -> (f64, f64) {
  if altta() { (SUTUN.0 + 3.0 * SUTUN.1, 28.0) } else { (84.0, 2.0 * CUBUK_ORTA) }
}

/// Çubuktaki pencere düğmeleri: kapat, küçült, tam ekran aç / kapat.
#[tauri::command]
fn pencere_dugme(pencere: tauri::Window, tur: String) -> Result<(), String> {
  match tur.as_str() {
    "kapat" => pencere.close(),
    "kucult" => pencere.minimize(),
    #[cfg(target_os = "windows")]
    "buyut" => pencere.is_maximized().and_then(|t| if t { pencere.unmaximize() } else { pencere.maximize() }),
    #[cfg(not(target_os = "windows"))]
    "buyut" => pencere.is_fullscreen().and_then(|t| pencere.set_fullscreen(!t)),
    _ => return Err("bilinmeyen düğme".into()),
  }
  .map_err(|e| e.to_string())
}

/// Bütün arayüzü büyütür, küçültür. Siteler ayrı görünümlerdir, onların yakınlığı değişmez.
#[tauri::command]
fn arayuz_yakin(arayuz: tauri::Webview, z: f64) -> Result<(), String> {
  arayuz.set_zoom(z.clamp(0.5, 2.0)).map_err(|e| e.to_string())
}

/// Menü açılınca klavye odağı siteden arayüze geçer: yazmaya hemen başlanır, Esc menüyü kapatır.
#[tauri::command]
fn arayuz_odak(arayuz: tauri::Webview) -> Result<(), String> {
  log::info!("odak arayüzde");
  arayuz.set_focus().map_err(|e| e.to_string())
}

/// Zation'dan çıkar. Oturan uygulamalar açık kalır, kendi pencerelerinde durur.
#[tauri::command]
fn cik(app: tauri::AppHandle) {
  app.exit(0);
}

/// Sistemin Dikte'si: imlecin olduğu yazı alanına yazar (Fn Fn ile aynı).
#[tauri::command]
fn dikte() {
  #[cfg(target_os = "macos")]
  mac::uygulamaya(objc2::sel!(startDictation:));
}

/// Sistemin emoji ve simge penceresi.
#[tauri::command]
fn emoji() {
  #[cfg(target_os = "macos")]
  mac::uygulamaya(objc2::sel!(orderFrontCharacterPalette:));
}

#[tauri::command]
fn cubuk_yeri(pencere: tauri::Window, alt: bool) {
  ALTTA.store(alt, std::sync::atomic::Ordering::Relaxed);
  #[cfg(target_os = "macos")]
  isiklar(&pencere);
  #[cfg(not(target_os = "macos"))]
  let _ = pencere;
}

#[cfg(target_os = "macos")]
fn isiklar(w: &tauri::Window) {
  if let Ok(p) = w.ns_window() {
    let p = p as usize;
    let _ = w.run_on_main_thread(move || unsafe {
      let w = p as *mut objc2::runtime::AnyObject;
      if altta() { mac::isiklari_ortala(w, BOSLUK_ORTA, Some(SUTUN)) } else { mac::isiklari_ortala(w, CUBUK_ORTA, None) }
    });
  }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
  tauri::Builder::default()
    .setup(|app| {
      if cfg!(debug_assertions) {
        app.handle().plugin(
          tauri_plugin_log::Builder::default()
            .level(log::LevelFilter::Info)
            .build(),
        )?;
      }
      #[cfg(target_os = "macos")]
      {
        use tauri::Manager;
        if let Some(w) = app.get_window("main") {
          // pencerenin yeri ve boyu macOS'e kaydettirilir: uygulama yeniden açılınca aynı yerde, aynı boyda
          if let Ok(p) = w.ns_window() {
            unsafe { mac::boyu_hatirla(p as *mut objc2::runtime::AnyObject) };
          }
          isiklar(&w);
          pencere::kabuk_oynadi(&w);
        }
        tus::mac::dinle(app.handle());
      }
      Ok(())
    })
    // pencere boyu değişince macOS düğmeleri yeniden dizer: yeniden ortala
    .on_window_event(|w, e| {
      #[cfg(target_os = "macos")]
      if matches!(e, tauri::WindowEvent::Resized(_) | tauri::WindowEvent::Focused(_) | tauri::WindowEvent::ScaleFactorChanged { .. }) {
        isiklar(w);
      }
      // kabuk taşınınca ya da öne gelince yuvalardaki uygulamalar hemen ardından gelsin
      if matches!(e, tauri::WindowEvent::Resized(_) | tauri::WindowEvent::Moved(_) | tauri::WindowEvent::Focused(_)) {
        pencere::kabuk_oynadi(w);
      }
      #[cfg(not(target_os = "macos"))]
      let _ = (w, e);
    })
    .invoke_handler(tauri::generate_handler![
      cubuk_yeri, pencere_dugme, tus::tus_bagli, arayuz_odak, dikte, emoji,
      term::term_ac, term::term_yaz, term::term_boy, term::term_temizle,
      web::web_ac,
      web::web_gizle,
      web::web_kapat,
      web::web_git,
      web::web_yenile,
      web::web_zoom, web::web_resim, web::web_durum, web::web_is, web::dis_ac, web::dosya_goster, muzik::muzik,
      veri::web_kaydet, veri::veri_sil, veri::profil_sil, cik, kilit::kilit_sor, arayuz_yakin,
      uygulama::uyg_liste, uygulama::uyg_ac, uygulama::uyg_calisan,
      pencere::ax_izin, pencere::ax_yuvalar, pencere::ax_alan, pencere::ortu_renk, pencere::ax_birak, pencere::ax_komut, pencere::ax_ayar_ac,
      resim::ekran_izni, resim::goruntu_ac, resim::ekran_ayar_ac,
    ])
    .run(tauri::generate_context!())
    .expect("error while building tauri application");
}
