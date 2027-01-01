//! KISAYOLLAR SİTE ÖNDEYKEN. Web sitesi ayrı bir görünümdür, odak ondayken basılan tuş arayüze ulaşmaz.
//! Burada uygulamanın kendi tuş olayları siteden önce görülür (başka uygulamaların tuşları değil, izin istemez):
//! arayüzün bildirdiği kısayollardan biriyse siteye gitmez, arayüze yollanır. Öteki her tuş olduğu gibi siteye geçer.
use std::collections::HashSet;
use std::sync::Mutex;

/// Arayüzün verdiği kısayollar: "meta+shift+KeyP" gibi.
static BAGLI: Mutex<Option<HashSet<String>>> = Mutex::new(None);

#[tauri::command]
pub fn tus_bagli(l: Vec<String>) {
    if let Ok(mut b) = BAGLI.lock() {
        *b = Some(l.into_iter().collect());
    }
}

#[derive(Clone, serde::Serialize, Debug, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct Basim {
    pub code: String,
    pub key: String,
    pub meta_key: bool,
    pub ctrl_key: bool,
    pub alt_key: bool,
    pub shift_key: bool,
}

impl Basim {
    fn imza(&self) -> String {
        let mut s = String::new();
        for (v, n) in [(self.meta_key, "meta+"), (self.ctrl_key, "ctrl+"), (self.alt_key, "alt+"), (self.shift_key, "shift+")] {
            if v {
                s.push_str(n);
            }
        }
        s + &self.code
    }
}

/// macOS tuş numarası → tarayıcının tuş adı (KeyboardEvent.code). Yere göredir, klavye dili değişse de aynıdır.
fn kod(n: u16) -> Option<&'static str> {
    Some(match n {
        0 => "KeyA", 1 => "KeyS", 2 => "KeyD", 3 => "KeyF", 4 => "KeyH", 5 => "KeyG", 6 => "KeyZ", 7 => "KeyX", 8 => "KeyC", 9 => "KeyV",
        11 => "KeyB", 12 => "KeyQ", 13 => "KeyW", 14 => "KeyE", 15 => "KeyR", 16 => "KeyY", 17 => "KeyT",
        18 => "Digit1", 19 => "Digit2", 20 => "Digit3", 21 => "Digit4", 22 => "Digit6", 23 => "Digit5", 24 => "Equal", 25 => "Digit9",
        26 => "Digit7", 27 => "Minus", 28 => "Digit8", 29 => "Digit0", 30 => "BracketRight", 31 => "KeyO", 32 => "KeyU", 33 => "BracketLeft",
        34 => "KeyI", 35 => "KeyP", 36 => "Enter", 37 => "KeyL", 38 => "KeyJ", 39 => "Quote", 40 => "KeyK", 41 => "Semicolon", 42 => "Backslash",
        43 => "Comma", 44 => "Slash", 45 => "KeyN", 46 => "KeyM", 47 => "Period", 48 => "Tab", 49 => "Space", 50 => "Backquote", 51 => "Backspace",
        96 => "F5", 97 => "F6", 98 => "F7", 99 => "F3", 100 => "F8", 101 => "F9", 103 => "F11", 109 => "F10", 111 => "F12", 118 => "F4",
        120 => "F2", 122 => "F1", 115 => "Home", 116 => "PageUp", 117 => "Delete", 119 => "End", 121 => "PageDown",
        123 => "ArrowLeft", 124 => "ArrowRight", 125 => "ArrowDown", 126 => "ArrowUp",
        _ => return None,
    })
}

fn bagli_mi(b: &Basim) -> bool {
    BAGLI.lock().ok().and_then(|l| l.as_ref().map(|l| l.contains(&b.imza()))).unwrap_or(false)
}

#[cfg(target_os = "macos")]
pub mod mac {
    #![allow(unsafe_op_in_unsafe_fn)]
    use super::{Basim, bagli_mi, kod};
    use objc2::runtime::{AnyObject, Bool, Imp, Sel};
    use objc2::{class, msg_send, sel};
    use std::sync::OnceLock;
    use tauri::{AppHandle, Emitter, Manager};

    const TUS: usize = 10; // NSEventTypeKeyDown
    const FARE: usize = 25; // NSEventTypeOtherMouseDown

    unsafe fn basim(ev: *mut AnyObject) -> Option<Basim> {
        let tur: usize = msg_send![ev, type];
        let m: usize = msg_send![ev, modifierFlags];
        let (code, key) = if tur == TUS {
            let n: u16 = msg_send![ev, keyCode];
            let y: *mut AnyObject = msg_send![ev, charactersIgnoringModifiers];
            let mut key = String::new();
            if !y.is_null() {
                let p: *const std::ffi::c_char = msg_send![y, UTF8String];
                if !p.is_null() {
                    key = std::ffi::CStr::from_ptr(p).to_string_lossy().into_owned();
                }
            }
            (kod(n)?.to_string(), key)
        } else {
            // tarayıcıda: 1 orta, 3 geri, 4 ileri. AppKit'te: 2 orta, 3 geri, 4 ileri
            let n: isize = msg_send![ev, buttonNumber];
            (format!("Fare{}", if n == 2 { 1 } else { n }), String::new())
        };
        Some(Basim { code, key, shift_key: m & (1 << 17) != 0, ctrl_key: m & (1 << 18) != 0, alt_key: m & (1 << 19) != 0, meta_key: m & (1 << 20) != 0 })
    }

    /// Odaktaki (fare içinse altındaki) görünümün WKWebView'ı.
    unsafe fn gorunumu(ev: *mut AnyObject) -> *mut AnyObject {
        let bos = std::ptr::null_mut();
        let w: *mut AnyObject = msg_send![ev, window];
        if w.is_null() {
            return bos;
        }
        let tur: usize = msg_send![ev, type];
        let mut v: *mut AnyObject = if tur == TUS {
            msg_send![w, firstResponder]
        } else {
            let ic: *mut AnyObject = msg_send![w, contentView];
            let yer: crate::mac::Nokta = msg_send![ev, locationInWindow];
            if ic.is_null() { bos } else { msg_send![ic, hitTest: yer] }
        };
        while !v.is_null() {
            let wk: Bool = msg_send![v, isKindOfClass: class!(WKWebView)];
            if wk.as_bool() {
                return v;
            }
            let gorunum: Bool = msg_send![v, isKindOfClass: class!(NSView)];
            if !gorunum.as_bool() {
                return bos;
            }
            v = msg_send![v, superview];
        }
        bos
    }

    type Gonder = unsafe extern "C-unwind" fn(*mut AnyObject, Sel, *mut AnyObject);
    static ESKI: OnceLock<Gonder> = OnceLock::new();
    /// (uygulama, arayüzün WKWebView'ı)
    static KIM: OnceLock<(AppHandle, usize)> = OnceLock::new();

    /// Uygulamanın bütün olayları buradan geçer. Verilmiş bir kısayolsa ve odak bir sitedeyse arayüze gider; öteki her olay eski yoluna.
    unsafe extern "C-unwind" fn gonder(bu: *mut AnyObject, sel: Sel, ev: *mut AnyObject) {
        if !ev.is_null() {
            let tur: usize = msg_send![ev, type];
            if (tur == TUS || tur == FARE) && siteden_al(ev) {
                return;
            }
        }
        if let Some(f) = ESKI.get() {
            f(bu, sel, ev)
        }
    }
    unsafe fn siteden_al(ev: *mut AnyObject) -> bool {
        let (Some((app, ana)), Some(b)) = (KIM.get(), basim(ev)) else { return false };
        if !bagli_mi(&b) {
            return false;
        }
        let wk = gorunumu(ev) as usize;
        // arayüzün kendisindeyse zaten kendi duyar
        if wk == 0 || wk == *ana {
            return false;
        }
        log::info!("kısayol siteden arayüze: {}", b.imza());
        app.emit("tus-olay", b).is_ok()
    }

    /// Uygulama açılırken bir kez: uygulama nesnesinin `sendEvent:`i sarılır.
    pub fn dinle(app: &AppHandle) {
        let Some(arayuz) = app.get_webview("main") else { return };
        let a = app.clone();
        let _ = arayuz.with_webview(move |w| unsafe {
            if KIM.set((a, w.inner() as usize)).is_err() {
                return;
            }
            let u: *mut AnyObject = msg_send![class!(NSApplication), sharedApplication];
            let Some(m) = (*u).class().instance_method(sel!(sendEvent:)) else { return };
            let _ = ESKI.set(std::mem::transmute::<Imp, Gonder>(m.implementation()));
            m.set_implementation(std::mem::transmute::<Gonder, Imp>(gonder));
        });
    }
}

#[cfg(test)]
mod testler {
    use super::*;
    #[test]
    fn yalniz_verilen_kisayollar_yakalanir() {
        tus_bagli(vec!["meta+KeyN".into(), "meta+alt+ArrowLeft".into()]);
        let b = |code: &str, meta: bool, alt: bool| Basim { code: code.into(), key: String::new(), meta_key: meta, ctrl_key: false, alt_key: alt, shift_key: false };
        assert!(bagli_mi(&b("KeyN", true, false)));
        assert!(bagli_mi(&b(kod(123).unwrap(), true, true)));
        // düz harf, kopyala ve aynı tuşun başka birleşimi siteye geçer
        assert!(!bagli_mi(&b("KeyN", false, false)));
        assert!(!bagli_mi(&b("KeyC", true, false)));
        assert!(!bagli_mi(&b("KeyN", true, true)));
    }
}
