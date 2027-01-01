// GERÇEK TERMİNAL: her terminal penceresi bilgisayarın kendi kabuğudur (Mac'te zsh, Windows'ta PowerShell).
// Yalnız Zation'ın arayüzü çağırabilir: sitelerin görünümleri buraya ulaşamaz.
use portable_pty::{native_pty_system, ChildKiller, CommandBuilder, MasterPty, PtySize};
use std::collections::HashMap;
use std::io::{Read, Write};
use std::sync::mpsc::{channel, Sender};
use std::sync::{Mutex, OnceLock};
use tauri::ipc::{Channel, InvokeResponseBody};

struct Oturum {
  ana: Box<dyn MasterPty + Send>,
  /// yazılanlar ayrı iş parçacığından gider: kabuk okumuyorsa arayüz donmaz, sıra da bozulmaz
  yaz: Sender<Vec<u8>>,
  oldur: Box<dyn ChildKiller + Send + Sync>,
}

impl Drop for Oturum {
  fn drop(&mut self) {
    let _ = self.oldur.kill();
  }
}

fn oturumlar() -> std::sync::MutexGuard<'static, HashMap<String, Oturum>> {
  static O: OnceLock<Mutex<HashMap<String, Oturum>>> = OnceLock::new();
  O.get_or_init(Default::default).lock().unwrap_or_else(|e| e.into_inner())
}

fn boy(en: u16, sira: u16) -> PtySize {
  PtySize { cols: en.max(2), rows: sira.max(1), pixel_width: 0, pixel_height: 0 }
}

fn kabuk() -> CommandBuilder {
  #[cfg(windows)]
  let (mut k, ev) = (CommandBuilder::new("powershell.exe"), std::env::var("USERPROFILE"));
  #[cfg(not(windows))]
  let (mut k, ev) = {
    let mut k = CommandBuilder::new(std::env::var("SHELL").unwrap_or_else(|_| if cfg!(target_os = "macos") { "/bin/zsh" } else { "/bin/bash" }.into()));
    // giriş kabuğu: Finder'dan açılan uygulamada da PATH kullanıcınınki olur
    k.arg("-l");
    if std::env::var_os("LANG").is_none() {
      k.env("LANG", "en_US.UTF-8");
    }
    (k, std::env::var("HOME"))
  };
  k.env("TERM", "xterm-256color");
  k.env("COLORTERM", "truecolor");
  if let Ok(ev) = ev {
    k.cwd(ev);
  }
  k
}

/// Kabuğu açar ve çıktısını `al`a verir; boş parça kabuğun kapandığıdır.
fn ac(id: String, en: u16, sira: u16, al: impl Fn(Vec<u8>) -> bool + Send + 'static) -> Result<(), String> {
  let cift = native_pty_system().openpty(boy(en, sira)).map_err(|e| e.to_string())?;
  let mut cocuk = cift.slave.spawn_command(kabuk()).map_err(|e| e.to_string())?;
  drop(cift.slave);
  let mut oku = cift.master.try_clone_reader().map_err(|e| e.to_string())?;
  let mut yazan = cift.master.take_writer().map_err(|e| e.to_string())?;
  let (yaz, gelen) = channel::<Vec<u8>>();
  std::thread::spawn(move || {
    for v in gelen {
      if yazan.write_all(&v).and_then(|_| yazan.flush()).is_err() {
        break;
      }
    }
  });
  let oldur = cocuk.clone_killer();
  std::thread::spawn(move || {
    let mut t = [0u8; 8192];
    while let Ok(n) = oku.read(&mut t) {
      if n == 0 || !al(t[..n].to_vec()) {
        break;
      }
    }
    let _ = cocuk.wait();
    al(Vec::new());
  });
  // aynı pencerenin eskisi (arayüz yeniden yüklendiyse) burada kapanır
  oturumlar().insert(id, Oturum { ana: cift.master, yaz, oldur });
  Ok(())
}

fn arayuz_mu(v: &tauri::Webview) -> Result<(), String> {
  if v.label() == "main" { Ok(()) } else { Err("terminal yalnız arayüzden açılır".into()) }
}

#[tauri::command]
pub fn term_ac(gorunum: tauri::Webview, id: String, en: u16, sira: u16, cikti: Channel<InvokeResponseBody>) -> Result<(), String> {
  arayuz_mu(&gorunum)?;
  ac(id, en, sira, move |v| cikti.send(InvokeResponseBody::Raw(v)).is_ok())
}

#[tauri::command]
pub fn term_yaz(gorunum: tauri::Webview, id: String, veri: String) -> Result<(), String> {
  arayuz_mu(&gorunum)?;
  if let Some(o) = oturumlar().get(&id) {
    let _ = o.yaz.send(veri.into_bytes());
  }
  Ok(())
}

#[tauri::command]
pub fn term_boy(gorunum: tauri::Webview, id: String, en: u16, sira: u16) -> Result<(), String> {
  arayuz_mu(&gorunum)?;
  if let Some(o) = oturumlar().get(&id) {
    o.ana.resize(boy(en, sira)).map_err(|e| e.to_string())?;
  }
  Ok(())
}

/// Kapatılan pencerelerin kabukları biter: `kalan` dışındakiler.
#[tauri::command]
pub fn term_temizle(gorunum: tauri::Webview, kalan: Vec<String>) -> Result<(), String> {
  arayuz_mu(&gorunum)?;
  oturumlar().retain(|id, _| kalan.contains(id));
  Ok(())
}

#[cfg(test)]
mod dene {
  use super::*;
  use std::sync::mpsc::RecvTimeoutError;
  use std::time::{Duration, Instant};

  #[test]
  fn kabuk_acilir_komut_calisir_ve_kapanir() {
    let (g, a) = channel::<Vec<u8>>();
    ac("d1".into(), 80, 24, move |v| g.send(v).is_ok()).unwrap();
    let komut = if cfg!(windows) { "echo ($(6*7))\r" } else { "echo $((6*7))\r" };
    oturumlar()["d1"].yaz.send(komut.into()).unwrap();
    let bekle = |aranan: &str| {
      let son = Instant::now() + Duration::from_secs(20);
      let mut hepsi = String::new();
      while Instant::now() < son {
        match a.recv_timeout(Duration::from_millis(200)) {
          Ok(v) if v.is_empty() => return aranan.is_empty(),
          Ok(v) => hepsi.push_str(&String::from_utf8_lossy(&v)),
          Err(RecvTimeoutError::Timeout) => {}
          Err(_) => return false,
        }
        if !aranan.is_empty() && hepsi.contains(aranan) {
          return true;
        }
      }
      false
    };
    assert!(bekle("42"), "komutun çıktısı gelmedi");
    oturumlar().clear();
    assert!(bekle(""), "kabuk kapanmadı");
  }
}
