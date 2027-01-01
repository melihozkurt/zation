//! macOS'a özgü küçük işler (objc2 ile doğrudan AppKit çağrıları):
//! - pencere düğmeleri (kapat, küçült, büyüt) üst çubuğun ortasına hizalanır;
//! - web görünümleri bir kırpma kutusunun içine konur: şeridin kenarından taşan sayfa yarım ama canlı görünür.
#![allow(unsafe_op_in_unsafe_fn)]

use objc2::encode::{Encode, Encoding};
use objc2::runtime::AnyObject;
use objc2::{class, msg_send};

/// NSRect (CGRect): sol alt köşe ve boyut.
#[repr(C)]
#[derive(Clone, Copy, Debug, Default)]
pub struct Kutu {
    pub x: f64,
    pub y: f64,
    pub w: f64,
    pub h: f64,
}

unsafe impl Encode for Kutu {
    const ENCODING: Encoding = Encoding::Struct(
        "CGRect",
        &[
            Encoding::Struct("CGPoint", &[f64::ENCODING, f64::ENCODING]),
            Encoding::Struct("CGSize", &[f64::ENCODING, f64::ENCODING]),
        ],
    );
}

#[repr(C)]
#[derive(Clone, Copy, Debug, Default)]
pub(crate) struct Nokta {
    pub x: f64,
    pub y: f64,
}
unsafe impl Encode for Nokta {
    const ENCODING: Encoding = Encoding::Struct("CGPoint", &[f64::ENCODING, f64::ENCODING]);
}

/// Düğmelerin macOS'in verdiği soldan uzaklıkları (ilk görüldüğünde yazılır): çubuk üste alınınca oraya dönerler.
static DOGAL: std::sync::OnceLock<[f64; 3]> = std::sync::OnceLock::new();

/// Pencere düğmelerini dikeyde, pencerenin üstünden `merkez` nokta aşağıda ortalar. `sutun`: (ilk düğmenin solu, aralık);
/// yoksa macOS'in kendi yerinde kalırlar.
pub unsafe fn isiklari_ortala(ns_window: *mut AnyObject, merkez: f64, sutun: Option<(f64, f64)>) {
    if ns_window.is_null() {
        return;
    }
    let icerik: *mut AnyObject = msg_send![ns_window, contentView];
    if icerik.is_null() {
        return;
    }
    let ic: Kutu = msg_send![icerik, frame];
    let dogal = DOGAL.get_or_init(|| {
        [0usize, 1, 2].map(|tur| {
            let d: *mut AnyObject = msg_send![ns_window, standardWindowButton: tur];
            if d.is_null() { 9.0 + 23.0 * tur as f64 } else { let c: Kutu = msg_send![d, frame]; c.x }
        })
    });
    for tur in 0usize..3 {
        let d: *mut AnyObject = msg_send![ns_window, standardWindowButton: tur];
        if d.is_null() {
            continue;
        }
        let ust: *mut AnyObject = msg_send![d, superview];
        if ust.is_null() {
            continue;
        }
        let sinir: Kutu = msg_send![d, bounds];
        let pencerede: Kutu = msg_send![d, convertRect: sinir, toView: std::ptr::null_mut::<AnyObject>()];
        let simdiki = ic.h - (pencerede.y + pencerede.h / 2.0);
        let fark = simdiki - merkez;
        let cerceve: Kutu = msg_send![d, frame];
        let x = sutun.map_or(dogal[tur], |(ilk, ara)| ilk + ara * tur as f64);
        if fark.abs() < 0.5 && (cerceve.x - x).abs() < 0.5 {
            continue;
        }
        let ters: bool = msg_send![ust, isFlipped];
        let yeni = Nokta { x, y: if ters { cerceve.y - fark } else { cerceve.y + fark } };
        let _: () = msg_send![d, setFrameOrigin: yeni];
        if tur == 0 {
            log::info!("pencere düğmeleri: merkez {simdiki:.1} → {merkez:.1} (düğme {:.0}×{:.0}, soldan {:.0} → {x:.0})", cerceve.w, cerceve.h, cerceve.x);
        }
    }
}

/// Pencere düğmelerini (kapat, küçült, büyüt) yumuşakça gösterir ya da saydam yapar.
pub fn isiklar_gorunsun(ns_window: *mut AnyObject, goster: bool) {
    if ns_window.is_null() {
        return;
    }
    unsafe {
        for tur in 0usize..3 {
            let d: *mut AnyObject = msg_send![ns_window, standardWindowButton: tur];
            if !d.is_null() {
                let a: *mut AnyObject = msg_send![d, animator];
                let _: () = msg_send![a, setAlphaValue: if goster { 1.0f64 } else { 0.0f64 }];
            }
        }
    }
}

/// Pencerenin yerini ve boyunu macOS'in kendi kaydından geri yükler, bundan sonra da kaydettirir.
pub unsafe fn boyu_hatirla(ns_window: *mut AnyObject) {
    if ns_window.is_null() {
        return;
    }
    let ad: *mut AnyObject = msg_send![class!(NSString), stringWithUTF8String: c"ZationAna".as_ptr()];
    let _: bool = msg_send![ns_window, setFrameUsingName: ad];
    let _: bool = msg_send![ns_window, setFrameAutosaveName: ad];
    // saydam pencerede macOS gölgeyi görünen her parçanın kenarına çizer (menünün çevresinde siyah çizgi): kapalı
    let _: () = msg_send![ns_window, setHasShadow: false];
    // düğmeler saydam başlar; fare alanlarına gelince belirir
    isiklar_gorunsun(ns_window, false);
}

const KAP: &std::ffi::CStr = c"zation-kap";

/// Web görünümünü kırpma kutusuna koyar (yoksa kurar) ve yerleştirir. `tam` sayfanın tamamı, `kirp` görünen
/// parçası; ikisi de pencerenin sol üstünden, mantıksal nokta.
pub unsafe fn kirpip_yerlestir(wk: *mut AnyObject, tam: Kutu, kirp: Kutu) {
    if wk.is_null() {
        return;
    }
    let kap = kutusu(wk);
    if kap.is_null() {
        return;
    }
    let kok: *mut AnyObject = msg_send![kap, superview];
    if kok.is_null() {
        return;
    }
    let kb: Kutu = msg_send![kok, bounds];
    let ters: bool = msg_send![kok, isFlipped];
    let kc = Kutu { x: kirp.x, y: if ters { kirp.y } else { kb.h - kirp.y - kirp.h }, w: kirp.w, h: kirp.h };
    // kutunun içinde (kutu ters değil): sayfanın sol alt köşesi
    let ic = Kutu { x: tam.x - kirp.x, y: kirp.h - (tam.y - kirp.y) - tam.h, w: tam.w, h: tam.h };
    let _: () = msg_send![kap, setFrame: kc];
    let _: () = msg_send![wk, setFrame: ic];
    let _: () = msg_send![kap, setHidden: false];
}

/// Görünümün kırpma kutusu; yoksa kurulur ve görünüm içine taşınır.
unsafe fn kutusu(wk: *mut AnyObject) -> *mut AnyObject {
    let ust: *mut AnyObject = msg_send![wk, superview];
    if ust.is_null() {
        return ust;
    }
    if kutu_mu(ust) {
        return ust;
    }
    let kap: *mut AnyObject = msg_send![class!(NSView), alloc];
    let kap: *mut AnyObject = msg_send![kap, initWithFrame: Kutu::default()];
    let _: () = msg_send![kap, setWantsLayer: true];
    let katman: *mut AnyObject = msg_send![kap, layer];
    if !katman.is_null() {
        let _: () = msg_send![katman, setMasksToBounds: true];
    }
    let ad: *mut AnyObject = msg_send![class!(NSString), stringWithUTF8String: KAP.as_ptr()];
    let _: () = msg_send![kap, setIdentifier: ad];
    let _: () = msg_send![ust, addSubview: kap];
    let _: () = msg_send![kap, addSubview: wk];
    // üst görünüm kutuyu tutar
    let _: () = msg_send![kap, release];
    kap
}

unsafe fn kutu_mu(v: *mut AnyObject) -> bool {
    let ad: *mut AnyObject = msg_send![v, identifier];
    if ad.is_null() {
        return false;
    }
    let bizim: *mut AnyObject = msg_send![class!(NSString), stringWithUTF8String: KAP.as_ptr()];
    msg_send![ad, isEqualToString: bizim]
}

/// Görünüm gizlenince kutusu da gizlenir (boş kutu tıklamaları yutmasın).
pub unsafe fn kutuyu_gizle(wk: *mut AnyObject, gizle: bool) {
    if wk.is_null() {
        return;
    }
    let ust: *mut AnyObject = msg_send![wk, superview];
    if !ust.is_null() && kutu_mu(ust) {
        let _: () = msg_send![ust, setHidden: gizle];
    }
}

/// Görünüm kapanmadan önce kutusu pencereden kaldırılır.
pub unsafe fn kutuyu_kaldir(wk: *mut AnyObject) {
    if wk.is_null() {
        return;
    }
    let ust: *mut AnyObject = msg_send![wk, superview];
    if !ust.is_null() && kutu_mu(ust) {
        let kok: *mut AnyObject = msg_send![ust, superview];
        // görünüm köke geri döner (kapatan kod onu oradan kaldırır), kutu kalkar
        if !kok.is_null() {
            let _: () = msg_send![kok, addSubview: wk];
        }
        let _: () = msg_send![ust, removeFromSuperview];
    }
}

/// Bir menü komutunu yanıt zincirine yollar (odaktaki alan alır). Ana iş parçacığında çağrılır: eşzamanlı Tauri komutları orada çalışır.
pub fn uygulamaya(komut: objc2::runtime::Sel) {
  unsafe {
    let app: *mut AnyObject = msg_send![class!(NSApplication), sharedApplication];
    let bos: *mut AnyObject = std::ptr::null_mut();
    let _: objc2::runtime::Bool = msg_send![app, sendAction: komut, to: bos, from: bos];
  }
}
