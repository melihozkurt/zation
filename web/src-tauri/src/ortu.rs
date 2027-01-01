//! Kaydırırken yuvadaki uygulamanın üstüne gelen örtü: zemin renginde, tıklanmayan küçük bir pencere. Oranı artınca
//! uygulama saydamlaşıyor gibi görünür (başka uygulamanın saydamlığını doğrudan değiştirmeye macOS izin vermez).
//! Hepsi ana iş parçacığında çalışır.
#![allow(unsafe_op_in_unsafe_fn)]

use crate::mac::Kutu;
use objc2::runtime::AnyObject;
use objc2::{class, msg_send};
use std::cell::RefCell;
use std::collections::HashMap;

struct Ortu {
    pencere: *mut AnyObject,
    gorunur: bool,
}

thread_local! {
    static ORTULER: RefCell<HashMap<String, Ortu>> = RefCell::new(HashMap::new());
}

/// Zeminin rengi (0–255), arayüzden gelir.
static RENK: std::sync::atomic::AtomicU32 = std::sync::atomic::AtomicU32::new(0x1c1c1e);
pub fn renk(r: u8, g: u8, b: u8) {
    RENK.store((r as u32) << 16 | (g as u32) << 8 | b as u32, std::sync::atomic::Ordering::Relaxed);
}

unsafe fn kur() -> *mut AnyObject {
    let w: *mut AnyObject = msg_send![class!(NSWindow), alloc];
    // 0 = kenarlıksız, 2 = NSBackingStoreBuffered
    let w: *mut AnyObject = msg_send![w, initWithContentRect: Kutu { x: 0.0, y: 0.0, w: 100.0, h: 100.0 }, styleMask: 0usize, backing: 2usize, defer: false];
    let _: () = msg_send![w, setReleasedWhenClosed: false];
    let _: () = msg_send![w, setOpaque: false];
    let _: () = msg_send![w, setIgnoresMouseEvents: true];
    let _: () = msg_send![w, setHasShadow: false];
    // 2 = NSWindowAnimationBehaviorNone
    let _: () = msg_send![w, setAnimationBehavior: 2isize];
    // bütün uygulamalara katıl (Sahne Yöneticisi) · yardımcı pencere · pencere döngüsüne girmez
    let _: () = msg_send![w, setCollectionBehavior: (1usize << 18) | (1usize << 6)];
    // 3 = NSFloatingWindowLevel: altındaki uygulamalar yer değiştirirken de üstte kalsın
    let _: () = msg_send![w, setLevel: 3isize];
    let _: () = msg_send![w, setAlphaValue: 0.0f64];
    w
}

/// Örtüyü yerine koyar. `x, y`: ekranın sol üstünden; `oran`: 0 saydam, 1 tam kapalı.
pub fn koy(id: &str, x: f64, y: f64, en: f64, boy: f64, oran: f64) {
    ORTULER.with_borrow_mut(|o| unsafe {
        let gorunur = oran > 0.01 && en > 1.0 && boy > 1.0;
        if !gorunur && !o.get(id).is_some_and(|b| b.gorunur) {
            return;
        }
        let b = o.entry(id.to_string()).or_insert_with(|| Ortu { pencere: kur(), gorunur: false });
        if !gorunur {
            b.gorunur = false;
            let _: () = msg_send![b.pencere, setAlphaValue: 0.0f64];
            let _: () = msg_send![b.pencere, orderOut: std::ptr::null_mut::<AnyObject>()];
            return;
        }
        // AppKit'te sıfır noktası ana ekranın sol altıdır
        let ekranlar: *mut AnyObject = msg_send![class!(NSScreen), screens];
        let n: usize = msg_send![ekranlar, count];
        if n == 0 {
            return;
        }
        let e: *mut AnyObject = msg_send![ekranlar, objectAtIndex: 0usize];
        let ek: Kutu = msg_send![e, frame];
        let _: () = msg_send![b.pencere, setFrame: Kutu { x, y: ek.h - y - boy, w: en, h: boy }, display: true];
        let r = RENK.load(std::sync::atomic::Ordering::Relaxed);
        let k = |n: u32| ((r >> n) & 255) as f64 / 255.0;
        let zemin: *mut AnyObject = msg_send![class!(NSColor), colorWithSRGBRed: k(16), green: k(8), blue: k(0), alpha: 1.0f64];
        let _: () = msg_send![b.pencere, setBackgroundColor: zemin];
        let _: () = msg_send![b.pencere, setAlphaValue: oran.clamp(0.0, 1.0)];
        if !b.gorunur {
            b.gorunur = true;
            let _: () = msg_send![b.pencere, orderFrontRegardless];
        }
    });
}

pub fn kaldir(id: &str) {
    ORTULER.with_borrow_mut(|o| {
        if let Some(b) = o.remove(id) {
            unsafe {
                let _: () = msg_send![b.pencere, orderOut: std::ptr::null_mut::<AnyObject>()];
                let _: () = msg_send![b.pencere, release];
            }
        }
    });
}

#[cfg(test)]
mod test {
    use super::*;
    use objc2::runtime::Bool;
    use objc2::sel;

    /// İmza uyuşmazlığı uygulamayı çökertir: kullanılan çağrılar bu sistemde doğru mu.
    #[test]
    fn ortu_cagrilari() {
        let w = class!(NSWindow);
        w.verify_sel::<(Kutu, usize, usize, Bool), *mut AnyObject>(sel!(initWithContentRect:styleMask:backing:defer:)).unwrap();
        w.verify_sel::<(Kutu, Bool), ()>(sel!(setFrame:display:)).unwrap();
        w.verify_sel::<(isize,), ()>(sel!(setAnimationBehavior:)).unwrap();
        w.verify_sel::<(f64,), ()>(sel!(setAlphaValue:)).unwrap();
        w.verify_sel::<(isize,), ()>(sel!(setLevel:)).unwrap();
        w.verify_sel::<(), ()>(sel!(orderFrontRegardless)).unwrap();
        w.verify_sel::<(*mut AnyObject,), ()>(sel!(orderOut:)).unwrap();
        assert!(class!(NSColor).class_method(sel!(colorWithSRGBRed:green:blue:alpha:)).is_some());
        class!(NSScreen).verify_sel::<(), Kutu>(sel!(frame)).unwrap();
    }
}
