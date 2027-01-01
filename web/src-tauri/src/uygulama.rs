//! Mac'te kurulu uygulamalar: listele (ad, ikon, çalışıyor mu) ve aç.
//! Yalnız uygulama klasörlerinde bulunan .app'ler açılır; arayüzden gelen başka yol reddedilir.
#![allow(unsafe_op_in_unsafe_fn)]

use serde::Serialize;
use std::path::PathBuf;

#[derive(Serialize, Clone)]
pub struct Uygulama {
    ad: String,
    yol: String,
    /// data: adresi (PNG); alınamazsa boş
    ikon: String,
}

fn klasorler() -> Vec<PathBuf> {
    let mut k: Vec<PathBuf> = ["/Applications", "/System/Applications"].iter().map(PathBuf::from).collect();
    if let Some(ev) = std::env::var_os("HOME") {
        k.push(PathBuf::from(ev).join("Applications"));
    }
    k
}

/// Uygulama klasörleri ve bir alt klasörleri (Utilities gibi).
fn yollar() -> Vec<PathBuf> {
    let app = |p: &PathBuf| p.extension().is_some_and(|e| e == "app");
    let oku = |p: &PathBuf| -> Vec<PathBuf> { std::fs::read_dir(p).map(|d| d.flatten().map(|e| e.path()).collect()).unwrap_or_default() };
    let mut o = Vec::new();
    for k in klasorler() {
        for p in oku(&k) {
            if app(&p) {
                o.push(p);
            } else if p.is_dir() {
                o.extend(oku(&p).into_iter().filter(app));
            }
        }
    }
    // Safari ayrı bir sistem bölümünde durur, klasör listesinde çıkmayabilir
    let safari = PathBuf::from("/Applications/Safari.app");
    if safari.exists() {
        o.push(safari);
    }
    o.sort();
    o.dedup();
    o
}

#[tauri::command(async)]
pub fn uyg_liste() -> Vec<Uygulama> {
    let mut o: Vec<Uygulama> = yollar()
        .into_iter()
        .map(|p| {
            let yol = p.to_string_lossy().into_owned();
            Uygulama { ad: p.file_stem().unwrap_or_default().to_string_lossy().into_owned(), ikon: ikon(&yol).unwrap_or_default(), yol }
        })
        .collect();
    o.sort_by_key(|u| u.ad.to_lowercase());
    o
}

#[tauri::command(async)]
pub fn uyg_ac(yol: String) -> Result<(), String> {
    if !yollar().iter().any(|p| p.as_os_str() == yol.as_str()) {
        return Err("listede olmayan uygulama".into());
    }
    let s = std::process::Command::new("/usr/bin/open").arg(&yol).status().map_err(|e| e.to_string())?;
    if s.success() { Ok(()) } else { Err(format!("açılamadı: {yol}")) }
}

/// Şu an çalışan uygulamaların yolları.
#[tauri::command(async)]
pub fn uyg_calisan() -> Vec<String> {
    #[cfg(target_os = "macos")]
    return objc2::rc::autoreleasepool(|_| unsafe { yerli::calisan() });
    #[cfg(not(target_os = "macos"))]
    Vec::new()
}

fn ikon(yol: &str) -> Option<String> {
    #[cfg(target_os = "macos")]
    return objc2::rc::autoreleasepool(|_| unsafe { yerli::ikon(yol) });
    #[cfg(not(target_os = "macos"))]
    {
        let _ = yol;
        None
    }
}

#[cfg(target_os = "macos")]
mod yerli {
    use base64::Engine;
    use objc2::encode::{Encode, Encoding, RefEncode};
    use objc2::runtime::AnyObject;
    use objc2::{class, msg_send};
    use std::ffi::{CStr, CString};

    #[repr(C)]
    #[derive(Clone, Copy)]
    struct Boy(f64, f64);
    unsafe impl Encode for Boy {
        const ENCODING: Encoding = Encoding::Struct("CGSize", &[f64::ENCODING, f64::ENCODING]);
    }
    #[repr(C)]
    struct CGImage([u8; 0]);
    unsafe impl RefEncode for CGImage {
        const ENCODING_REF: Encoding = Encoding::Pointer(&Encoding::Struct("CGImage", &[]));
    }

    unsafe impl RefEncode for crate::mac::Kutu {
        const ENCODING_REF: Encoding = Encoding::Pointer(&<crate::mac::Kutu as Encode>::ENCODING);
    }

    unsafe fn metin(s: *mut AnyObject) -> Option<String> {
        if s.is_null() {
            return None;
        }
        let c: *const std::ffi::c_char = msg_send![s, UTF8String];
        (!c.is_null()).then(|| CStr::from_ptr(c).to_string_lossy().into_owned())
    }

    /// Uygulamanın ikonu, 64 nokta, PNG.
    pub unsafe fn ikon(yol: &str) -> Option<String> {
        let c = CString::new(yol).ok()?;
        let y: *mut AnyObject = msg_send![class!(NSString), stringWithUTF8String: c.as_ptr()];
        let ws: *mut AnyObject = msg_send![class!(NSWorkspace), sharedWorkspace];
        let img: *mut AnyObject = msg_send![ws, iconForFile: y];
        if img.is_null() {
            return None;
        }
        let _: () = msg_send![img, setSize: Boy(64.0, 64.0)];
        let cg: *mut CGImage = msg_send![img, CGImageForProposedRect: std::ptr::null_mut::<crate::mac::Kutu>(), context: std::ptr::null_mut::<AnyObject>(), hints: std::ptr::null_mut::<AnyObject>()];
        if cg.is_null() {
            return None;
        }
        let rep: *mut AnyObject = msg_send![class!(NSBitmapImageRep), alloc];
        let rep: *mut AnyObject = msg_send![rep, initWithCGImage: cg];
        if rep.is_null() {
            return None;
        }
        let bos: *mut AnyObject = msg_send![class!(NSDictionary), dictionary];
        // 4 = PNG
        let veri: *mut AnyObject = msg_send![rep, representationUsingType: 4usize, properties: bos];
        let mut o = None;
        if !veri.is_null() {
            let uz: usize = msg_send![veri, length];
            let bas: *const std::ffi::c_void = msg_send![veri, bytes];
            if !bas.is_null() && uz > 0 {
                let b = std::slice::from_raw_parts(bas as *const u8, uz);
                o = Some(format!("data:image/png;base64,{}", base64::engine::general_purpose::STANDARD.encode(b)));
            }
        }
        let _: () = msg_send![rep, release];
        o
    }

    pub unsafe fn calisan() -> Vec<String> {
        let ws: *mut AnyObject = msg_send![class!(NSWorkspace), sharedWorkspace];
        let l: *mut AnyObject = msg_send![ws, runningApplications];
        let n: usize = msg_send![l, count];
        let mut o = Vec::new();
        for i in 0..n {
            let a: *mut AnyObject = msg_send![l, objectAtIndex: i];
            let u: *mut AnyObject = msg_send![a, bundleURL];
            if u.is_null() {
                continue;
            }
            let p: *mut AnyObject = msg_send![u, path];
            o.extend(metin(p));
        }
        o
    }
}

#[cfg(test)]
mod test {
    use super::*;

    #[test]
    fn liste_ve_ikon() {
        let l = uyg_liste();
        assert!(l.len() > 20, "{}", l.len());
        let ikonsuz: Vec<_> = l.iter().filter(|u| u.ikon.is_empty()).map(|u| &u.ad).collect();
        let bayt: usize = l.iter().map(|u| u.ikon.len()).sum();
        println!("{} uygulama, ikonsuz {:?}, {} kB, Safari {}, çalışan {}", l.len(), ikonsuz, bayt / 1024, l.iter().any(|u| u.ad == "Safari"), uyg_calisan().len());
        assert!(ikonsuz.is_empty());
    }

    #[test]
    fn baska_yol_acilmaz() {
        assert!(uyg_ac("/bin/sh".into()).is_err());
        assert!(uyg_ac("/Applications/../bin/sh".into()).is_err());
    }
}
