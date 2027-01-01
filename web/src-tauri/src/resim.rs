//! Yuvadaki Mac uygulamasının görüntüsü (ScreenCaptureKit; Ekran Kaydı izni ister).
//! Kaydırırken ve menü açıkken canlı pencerenin yerinde bu görüntü durur. Yalnız yuvada oturan pencere çekilir,
//! görüntü diske yazılmaz ve uygulamadan dışarı çıkmaz.
#![allow(unsafe_op_in_unsafe_fn)]

use serde::Serialize;

/// Görüntünün yuva içindeki yeri (yuvadan küçük pencere ortadadır).
#[derive(Serialize, Clone, Copy, Debug)]
pub struct Yer {
    pub x: f64,
    pub y: f64,
    pub en: f64,
    pub boy: f64,
}

#[cfg(target_os = "macos")]
mod yerli {
    use super::Yer;
    use base64::Engine;
    use objc2::encode::{Encoding, RefEncode};
    use objc2::runtime::AnyObject;
    use objc2::{class, msg_send};
    use serde::Serialize;
    use std::collections::{HashMap, HashSet};
    use std::ffi::c_void;
    use std::hash::{DefaultHasher, Hash, Hasher};
    use std::sync::Mutex;
    use tauri::{AppHandle, Emitter};

    #[link(name = "ScreenCaptureKit", kind = "framework")]
    unsafe extern "C" {}
    #[link(name = "CoreGraphics", kind = "framework")]
    unsafe extern "C" {
        fn CGPreflightScreenCaptureAccess() -> bool;
        fn CGRequestScreenCaptureAccess() -> bool;
    }

    #[repr(C)]
    struct CGImage([u8; 0]);
    unsafe impl RefEncode for CGImage {
        const ENCODING_REF: Encoding = Encoding::Pointer(&Encoding::Struct("CGImage", &[]));
    }

    #[derive(Serialize, Clone)]
    struct Olay {
        id: String,
        url: String,
        yer: Yer,
    }

    /// pencere numarası → tutulan SCContentFilter
    static SUZGEC: Mutex<Option<HashMap<u32, usize>>> = Mutex::new(None);
    /// şu an çekilenler ve son yollanan görüntünün özeti
    static SURUYOR: Mutex<Option<HashSet<String>>> = Mutex::new(None);
    static OZET: Mutex<Option<HashMap<String, u64>>> = Mutex::new(None);

    pub fn izin(sor: bool) -> bool {
        unsafe { CGPreflightScreenCaptureAccess() || (sor && CGRequestScreenCaptureAccess()) }
    }

    fn bitti(id: &str) {
        if let Some(s) = SURUYOR.lock().unwrap().as_mut() {
            s.remove(id);
        }
    }

    pub fn unut(id: &str, no: u32) {
        if let Some(o) = OZET.lock().unwrap().as_mut() {
            o.remove(id);
        }
        if let Some(f) = SUZGEC.lock().unwrap().as_mut().and_then(|s| s.remove(&no)) {
            unsafe {
                let _: () = msg_send![f as *mut AnyObject, release];
            }
        }
    }

    /// Pencerenin görüntüsünü ister; hazır olunca `mac-resim` yollar. Aynı sekme için önceki istek sürüyorsa bir şey yapmaz.
    pub fn cek(app: &AppHandle, id: &str, no: u32, yer: Yer) {
        if no == 0 || !SURUYOR.lock().unwrap().get_or_insert_with(HashSet::new).insert(id.to_string()) {
            return;
        }
        let (app, id) = (app.clone(), id.to_string());
        let hazir = SUZGEC.lock().unwrap().get_or_insert_with(HashMap::new).get(&no).copied();
        unsafe {
            if let Some(f) = hazir {
                return goruntu(f as *mut AnyObject, app, id, yer);
            }
            let blok = block2::RcBlock::new(move |icerik: *mut AnyObject, _hata: *mut AnyObject| {
                let f = if icerik.is_null() { None } else { suzgec(icerik, no) };
                match f {
                    Some(f) => goruntu(f, app.clone(), id.clone(), yer),
                    None => bitti(&id),
                }
            });
            let _: () = msg_send![class!(SCShareableContent), getShareableContentExcludingDesktopWindows: true, onScreenWindowsOnly: false, completionHandler: &*blok];
        }
    }

    unsafe fn suzgec(icerik: *mut AnyObject, no: u32) -> Option<*mut AnyObject> {
        let l: *mut AnyObject = msg_send![icerik, windows];
        let n: usize = msg_send![l, count];
        for i in 0..n {
            let w: *mut AnyObject = msg_send![l, objectAtIndex: i];
            let k: u32 = msg_send![w, windowID];
            if k == no {
                let f: *mut AnyObject = msg_send![class!(SCContentFilter), alloc];
                let f: *mut AnyObject = msg_send![f, initWithDesktopIndependentWindow: w];
                if f.is_null() {
                    return None;
                }
                SUZGEC.lock().unwrap().get_or_insert_with(HashMap::new).insert(no, f as usize);
                return Some(f);
            }
        }
        None
    }

    unsafe fn goruntu(f: *mut AnyObject, app: AppHandle, id: String, yer: Yer) {
        let kat: f32 = msg_send![f, pointPixelScale];
        let kat = if kat > 0.0 { kat as f64 } else { 2.0 };
        let ayar: *mut AnyObject = msg_send![class!(SCStreamConfiguration), new];
        let _: () = msg_send![ayar, setWidth: (yer.en * kat).round() as usize];
        let _: () = msg_send![ayar, setHeight: (yer.boy * kat).round() as usize];
        let _: () = msg_send![ayar, setShowsCursor: false];
        let _: () = msg_send![ayar, setIgnoreShadowsSingleWindow: true];
        let blok = block2::RcBlock::new(move |cg: *mut c_void, _hata: *mut AnyObject| {
            objc2::rc::autoreleasepool(|_| {
                if !cg.is_null()
                    && let Some(b) = jpeg(cg as *mut CGImage)
                {
                    let mut h = DefaultHasher::new();
                    b.hash(&mut h);
                    let ozet = h.finish();
                    // değişmeyen görüntü yeniden yollanmaz
                    let ayni = OZET.lock().unwrap().get_or_insert_with(HashMap::new).insert(id.clone(), ozet) == Some(ozet);
                    if !ayni {
                        let url = format!("data:image/jpeg;base64,{}", base64::engine::general_purpose::STANDARD.encode(&b));
                        let _ = app.emit("mac-resim", Olay { id: id.clone(), url, yer });
                    }
                }
                bitti(&id);
            });
        });
        let _: () = msg_send![class!(SCScreenshotManager), captureImageWithFilter: f, configuration: ayar, completionHandler: &*blok];
        let _: () = msg_send![ayar, release];
    }

    unsafe fn jpeg(cg: *mut CGImage) -> Option<Vec<u8>> {
        let rep: *mut AnyObject = msg_send![class!(NSBitmapImageRep), alloc];
        let rep: *mut AnyObject = msg_send![rep, initWithCGImage: cg];
        if rep.is_null() {
            return None;
        }
        let anahtar: *mut AnyObject = msg_send![class!(NSString), stringWithUTF8String: c"NSImageCompressionFactor".as_ptr()];
        let oran: *mut AnyObject = msg_send![class!(NSNumber), numberWithDouble: 0.82f64];
        let oz: *mut AnyObject = msg_send![class!(NSDictionary), dictionaryWithObject: oran, forKey: anahtar];
        // 3 = JPEG
        let veri: *mut AnyObject = msg_send![rep, representationUsingType: 3usize, properties: oz];
        let mut o = None;
        if !veri.is_null() {
            let uz: usize = msg_send![veri, length];
            let bas: *const c_void = msg_send![veri, bytes];
            if !bas.is_null() && uz > 0 {
                o = Some(std::slice::from_raw_parts(bas as *const u8, uz).to_vec());
            }
        }
        let _: () = msg_send![rep, release];
        o
    }

    #[cfg(test)]
    mod test {
        use super::*;
        use objc2::{sel, runtime::Bool};

        /// Kullanılan sistem çağrıları bu macOS'te var ve imzaları doğru mu (izin gerektirmez).
        #[test]
        fn ekran_yakalama_cagrilari() {
            let c = class!(SCStreamConfiguration);
            c.verify_sel::<(usize,), ()>(sel!(setWidth:)).unwrap();
            c.verify_sel::<(usize,), ()>(sel!(setHeight:)).unwrap();
            c.verify_sel::<(Bool,), ()>(sel!(setShowsCursor:)).unwrap();
            c.verify_sel::<(Bool,), ()>(sel!(setIgnoreShadowsSingleWindow:)).unwrap();
            class!(SCWindow).verify_sel::<(), u32>(sel!(windowID)).unwrap();
            class!(SCContentFilter).verify_sel::<(), f32>(sel!(pointPixelScale)).unwrap();
            class!(SCContentFilter).verify_sel::<(*mut AnyObject,), *mut AnyObject>(sel!(initWithDesktopIndependentWindow:)).unwrap();
            assert!(class!(SCShareableContent).class_method(sel!(getShareableContentExcludingDesktopWindows:onScreenWindowsOnly:completionHandler:)).is_some());
            assert!(class!(SCScreenshotManager).class_method(sel!(captureImageWithFilter:configuration:completionHandler:)).is_some());
            println!("ekran kaydı izni: {}", izin(false));
        }
    }
}

#[cfg(target_os = "macos")]
pub use yerli::{cek, unut};

static ACIK: std::sync::atomic::AtomicBool = std::sync::atomic::AtomicBool::new(false);

/// Görüntü kullanımı seçmelidir ve kapalı başlar; kapalıyken ekran izni hiç sorulmaz ve hiçbir şey çekilmez.
#[tauri::command]
pub fn goruntu_ac(acik: bool) {
    ACIK.store(acik, std::sync::atomic::Ordering::Relaxed);
}
pub fn acik() -> bool {
    ACIK.load(std::sync::atomic::Ordering::Relaxed) && ekran_izni(false)
}

/// Ekran Kaydı izni var mı; `sor` doğruysa macOS sorar (verilince uygulamanın yeniden açılması gerekebilir).
#[tauri::command]
pub fn ekran_izni(sor: bool) -> bool {
    #[cfg(target_os = "macos")]
    return yerli::izin(sor);
    #[cfg(not(target_os = "macos"))]
    {
        let _ = sor;
        false
    }
}

/// Sistem Ayarları'nda Ekran Kaydı sayfasını açar.
#[tauri::command]
pub fn ekran_ayar_ac() -> Result<(), String> {
    let s = std::process::Command::new("/usr/bin/open")
        .arg("x-apple.systempreferences:com.apple.preference.security?Privacy_ScreenCapture")
        .status()
        .map_err(|e| e.to_string())?;
    if s.success() { Ok(()) } else { Err("ayarlar açılamadı".into()) }
}
