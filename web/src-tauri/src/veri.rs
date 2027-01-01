//! Tarayıcının kayıtları: sayfayı dosyaya kaydetme, çerez ve önbellek silme, profiller.
//! Her profilin kendi site deposu vardır; profili olmayan pencereler ortak depoyu kullanır.
//! DİKKAT: ortak depoda Zation'ın kendi arayüzünün kayıtları da durur. Silme yalnız gerçek sitelerin (adında nokta olan) kayıtlarına dokunur.

use std::path::{Path, PathBuf};
use tauri::{AppHandle, Manager};

use crate::web::{gorunum, yolla};

/// Profil kimliği: 32 onaltılık hane (UUID, çizgisiz).
pub fn profil_no(p: &str) -> Result<[u8; 16], String> {
    if p.len() != 32 || !p.bytes().all(|b| b.is_ascii_hexdigit()) {
        return Err("profil kimliği okunamadı".into());
    }
    let mut o = [0u8; 16];
    for (i, b) in o.iter_mut().enumerate() {
        *b = u8::from_str_radix(&p[i * 2..i * 2 + 2], 16).map_err(|e| e.to_string())?;
    }
    Ok(o)
}

/// Kaydın adı gerçek bir site mi. Arayüzün kendi kaydı (tauri, localhost) ve yerel dosyalar değildir.
fn site_mi(ad: &str) -> bool {
    let a = ad.trim_end_matches('.').to_ascii_lowercase();
    a.contains('.') && !a.ends_with(".localhost") && !a.starts_with("127.") && a != "0.0.0.0"
}

/// Sayfa başlığından dosya adı: klasör ayıracı ve gizli dosya noktası kalmaz, uzunsa kısalır.
fn dosya_adi(ad: &str) -> String {
    let t: String = ad.chars().map(|c| if c.is_control() || matches!(c, '/' | '\\' | ':') { ' ' } else { c }).collect();
    let t = t.split_whitespace().collect::<Vec<_>>().join(" ");
    let t: String = t.trim_start_matches(['.', ' ']).chars().take(80).collect();
    if t.trim().is_empty() { "Sayfa".into() } else { t.trim().to_string() }
}

/// Klasörde boş bir ad bulur: "ad.uz", yoksa "ad 2.uz"…
fn bos_yol(klasor: &Path, ad: &str, uz: &str) -> PathBuf {
    let ilk = klasor.join(format!("{ad}.{uz}"));
    if !ilk.exists() {
        return ilk;
    }
    (2..).map(|n| klasor.join(format!("{ad} {n}.{uz}"))).find(|p| !p.exists()).unwrap_or(ilk)
}

/// Sayfayı İndirilenler klasörüne kaydeder. tur: "sayfa" (resimleriyle tek dosya, Safari'nin web arşivi) ya da "resim" (görünen kısmın PNG'si).
#[tauri::command]
pub async fn web_kaydet(app: AppHandle, id: String, tur: String, ad: String, url: String) -> Result<(), String> {
    let uz = match tur.as_str() {
        "sayfa" => "webarchive",
        "resim" => "png",
        _ => return Err("bilinmeyen tür".into()),
    };
    let v = gorunum(&app, &id)?;
    let klasor = app.path().download_dir().map_err(|e| e.to_string())?;
    let yol = bos_yol(&klasor, &dosya_adi(&ad), uz);
    yolla(&app, &id, "indi-basla", serde_json::json!({ "url": url, "yol": yol.to_string_lossy() }).to_string());
    let (a, i, u) = (app.clone(), id.clone(), url.clone());
    let bitti = move |veri: Option<Vec<u8>>| {
        let tamam = veri.is_some_and(|b| std::fs::write(&yol, b).inspect_err(|e| log::warn!("kaydedilemedi: {e}")).is_ok());
        yolla(&a, &i, "indi-bitti", serde_json::json!({ "url": u, "tamam": tamam }).to_string());
    };
    #[cfg(target_os = "macos")]
    return v
        .with_webview(move |w| unsafe { mac::kaydet(w.inner() as *mut objc2::runtime::AnyObject, tur == "resim", bitti) })
        .map_err(|e| e.to_string());
    #[cfg(not(target_os = "macos"))]
    {
        let _ = v;
        bitti(None);
        Err("yalnız Mac'te".into())
    }
}

/// Sitelerin çerezlerini ve kayıtlarını (`cerez`) ya da önbelleğini (`onbellek`) siler. Silinen site sayısını döner.
#[tauri::command(async)]
pub fn veri_sil(app: AppHandle, cerez: bool, onbellek: bool, profil: Option<String>) -> Result<usize, String> {
    let no = profil.as_deref().map(profil_no).transpose()?;
    if !cerez && !onbellek {
        return Ok(0);
    }
    #[cfg(target_os = "macos")]
    {
        let (yolla, al) = std::sync::mpsc::channel();
        app.run_on_main_thread(move || unsafe { mac::sil(cerez, onbellek, no, yolla) }).map_err(|e| e.to_string())?;
        let n = al.recv_timeout(std::time::Duration::from_secs(20)).map_err(|_| "silme bitmedi".to_string())?;
        log::info!("site verisi silindi: {n} site (çerez: {cerez}, önbellek: {onbellek})");
        Ok(n)
    }
    #[cfg(not(target_os = "macos"))]
    {
        let _ = (app, no);
        Err("yalnız Mac'te".into())
    }
}

/// Profilin site deposunu diskten kaldırır. O profille açık pencere kalmamış olmalı.
#[tauri::command]
pub async fn profil_sil(app: AppHandle, profil: String) -> Result<(), String> {
    // Linux'ta Tauri'nin bu çağrısı yok: profilin ayrı görünümü de yoktur
    #[cfg(target_os = "linux")]
    {
        let _ = (app, profil);
        Ok(())
    }
    #[cfg(not(target_os = "linux"))]
    app.remove_profile(profil_no(&profil)?).await.map_err(|e| e.to_string())
}

#[cfg(target_os = "macos")]
pub mod mac {
    use block2::RcBlock;
    use objc2::runtime::AnyObject;
    use objc2::{class, msg_send};
    use std::ffi::{CStr, CString};
    use std::sync::mpsc::Sender;

    type Nesne = *mut AnyObject;

    unsafe fn baytlar(veri: Nesne) -> Option<Vec<u8>> {
        if veri.is_null() {
            return None;
        }
        unsafe {
            let uz: usize = msg_send![veri, length];
            let bas: *const u8 = msg_send![veri, bytes];
            (!bas.is_null() && uz > 0).then(|| std::slice::from_raw_parts(bas, uz).to_vec())
        }
    }

    /// # Safety
    /// `wk` yaşayan bir WKWebView (ya da boş) olmalı; ana iş parçacığında çağrılır.
    pub unsafe fn kaydet(wk: Nesne, resim: bool, bitti: impl FnOnce(Option<Vec<u8>>) + 'static) {
        if wk.is_null() {
            return bitti(None);
        }
        let bitti = std::cell::RefCell::new(Some(bitti));
        let blok = RcBlock::new(move |sonuc: Nesne, _hata: Nesne| {
            let veri = unsafe { if resim { png(sonuc) } else { baytlar(sonuc) } };
            if let Some(f) = bitti.borrow_mut().take() {
                f(veri);
            }
        });
        unsafe {
            if resim {
                let bos: Nesne = std::ptr::null_mut();
                let _: () = msg_send![wk, takeSnapshotWithConfiguration: bos, completionHandler: &*blok];
            } else {
                let _: () = msg_send![wk, createWebArchiveDataWithCompletionHandler: &*blok];
            }
        }
    }

    unsafe fn png(img: Nesne) -> Option<Vec<u8>> {
        if img.is_null() {
            return None;
        }
        unsafe {
            let tiff: Nesne = msg_send![img, TIFFRepresentation];
            if tiff.is_null() {
                return None;
            }
            let rep: Nesne = msg_send![class!(NSBitmapImageRep), imageRepWithData: tiff];
            if rep.is_null() {
                return None;
            }
            let ozellik: Nesne = msg_send![class!(NSDictionary), dictionary];
            // NSBitmapImageFileTypePNG = 4
            let veri: Nesne = msg_send![rep, representationUsingType: 4usize, properties: ozellik];
            baytlar(veri)
        }
    }

    /// Önbellek türleri; ötekiler (çerez, yerel kayıt, veritabanı…) "çerezler ve site verileri"dir.
    const ONBELLEK: [&str; 4] =
        ["WKWebsiteDataTypeDiskCache", "WKWebsiteDataTypeMemoryCache", "WKWebsiteDataTypeFetchCache", "WKWebsiteDataTypeOfflineWebApplicationCache"];

    unsafe fn yazi(s: &str) -> Nesne {
        let c = CString::new(s).unwrap_or_default();
        unsafe { msg_send![class!(NSString), stringWithUTF8String: c.as_ptr()] }
    }

    /// # Safety
    /// Ana iş parçacığında çağrılır.
    pub unsafe fn sil(cerez: bool, onbellek: bool, no: Option<[u8; 16]>, yolla: Sender<usize>) {
        unsafe {
            let depo: Nesne = match no {
                Some(b) => {
                    let h: String = b.iter().map(|x| format!("{x:02x}")).collect();
                    let h = format!("{}-{}-{}-{}-{}", &h[..8], &h[8..12], &h[12..16], &h[16..20], &h[20..]);
                    let u: Nesne = msg_send![class!(NSUUID), alloc];
                    let u: Nesne = msg_send![u, initWithUUIDString: yazi(&h)];
                    let d: Nesne = msg_send![class!(WKWebsiteDataStore), dataStoreForIdentifier: u];
                    let _: () = msg_send![u, release];
                    d
                }
                None => msg_send![class!(WKWebsiteDataStore), defaultDataStore],
            };
            let hepsi: Nesne = msg_send![class!(WKWebsiteDataStore), allWebsiteDataTypes];
            let turler: Nesne = msg_send![class!(NSMutableSet), setWithSet: hepsi];
            for t in ONBELLEK {
                let _: () = msg_send![turler, removeObject: yazi(t)];
            }
            if !cerez {
                let _: () = msg_send![turler, removeAllObjects];
            }
            if onbellek {
                for t in ONBELLEK {
                    let _: () = msg_send![turler, addObject: yazi(t)];
                }
            }
            // blok bitene kadar yaşasınlar; bitince bırakılır
            let _: Nesne = msg_send![turler, retain];
            let _: Nesne = msg_send![depo, retain];
            let blok = RcBlock::new(move |kayitlar: Nesne| {
                let secilen: Nesne = msg_send![class!(NSMutableArray), array];
                let n: usize = if kayitlar.is_null() { 0 } else { msg_send![kayitlar, count] };
                for i in 0..n {
                    let k: Nesne = msg_send![kayitlar, objectAtIndex: i];
                    let ad: Nesne = msg_send![k, displayName];
                    let c: *const std::ffi::c_char = if ad.is_null() { std::ptr::null() } else { msg_send![ad, UTF8String] };
                    if !c.is_null() && super::site_mi(&CStr::from_ptr(c).to_string_lossy()) {
                        let _: () = msg_send![secilen, addObject: k];
                    }
                }
                let kac: usize = msg_send![secilen, count];
                let y = yolla.clone();
                let son = RcBlock::new(move || {
                    let _ = y.send(kac);
                });
                let _: () = msg_send![depo, removeDataOfTypes: turler, forDataRecords: secilen, completionHandler: &*son];
                let _: () = msg_send![turler, release];
                let _: () = msg_send![depo, release];
            });
            let _: () = msg_send![depo, fetchDataRecordsOfTypes: turler, completionHandler: &*blok];
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn arayuzun_kaydi_silinmez() {
        for ad in ["localhost", "tauri", "tauri.localhost", "127.0.0.1", "", "Local documents on your computer"] {
            assert!(!site_mi(ad), "{ad}");
        }
        for ad in ["google.com", "tr.wikipedia.org"] {
            assert!(site_mi(ad), "{ad}");
        }
    }

    #[test]
    fn dosya_adi_klasorden_cikmaz() {
        assert_eq!(dosya_adi("../../.ssh/config"), "ssh config");
        assert!(!dosya_adi("a/b\\c:d\n").contains(['/', '\\', ':', '\n']));
        assert_eq!(dosya_adi("  "), "Sayfa");
        assert_eq!(dosya_adi("Vikipedi, özgür ansiklopedi"), "Vikipedi, özgür ansiklopedi");
        assert!(dosya_adi(&"ç".repeat(300)).chars().count() <= 80);
    }

    #[test]
    fn dolu_adin_ustune_yazilmaz() {
        let k = std::env::temp_dir().join(format!("zation-veri-{}", std::process::id()));
        std::fs::create_dir_all(&k).unwrap();
        std::fs::write(k.join("a.png"), b"x").unwrap();
        assert_eq!(bos_yol(&k, "a", "png"), k.join("a 2.png"));
        assert_eq!(bos_yol(&k, "b", "png"), k.join("b.png"));
        std::fs::remove_dir_all(&k).unwrap();
    }

    #[test]
    fn profil_kimligi() {
        assert_eq!(profil_no("000102030405060708090a0b0c0d0e0f").unwrap()[15], 15);
        assert!(profil_no("kısa").is_err());
        assert!(profil_no("zz0102030405060708090a0b0c0d0e0f").is_err());
    }
}
