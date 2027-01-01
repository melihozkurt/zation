//! WebKit çağrılarının gerçekten çalıştığını dener: sayfayı kaydetme ve site verisi silme.
//! Geçici bir profil kullanır; Zation'ın kendi kayıtlarına dokunmaz.
#[cfg(not(target_os = "macos"))]
fn main() {}

#[cfg(target_os = "macos")]
fn main() {
    use objc2::runtime::AnyObject;
    use objc2::{class, msg_send};
    use std::sync::mpsc::channel;
    use zation_lib::veri::mac;
    type Nesne = *mut AnyObject;

    #[repr(C)]
    #[derive(Clone, Copy)]
    struct Kare([f64; 4]);
    unsafe impl objc2::Encode for Kare {
        const ENCODING: objc2::Encoding = {
            use objc2::Encoding as E;
            const C: E = E::Struct("CGPoint", &[E::Double, E::Double]);
            const B: E = E::Struct("CGSize", &[E::Double, E::Double]);
            E::Struct("CGRect", &[C, B])
        };
    }
    fn don(sn: f64) {
        unsafe {
            let d: Nesne = msg_send![class!(NSRunLoop), currentRunLoop];
            let t: Nesne = msg_send![class!(NSDate), dateWithTimeIntervalSinceNow: sn];
            let _: () = msg_send![d, runUntilDate: t];
        }
    }
    fn bekle<T>(al: &std::sync::mpsc::Receiver<T>, ne: &str) -> T {
        for _ in 0..100 {
            if let Ok(x) = al.try_recv() {
                return x;
            }
            don(0.1);
        }
        panic!("{ne}: yanıt gelmedi");
    }
    unsafe {
        let _: Nesne = msg_send![class!(NSApplication), sharedApplication];
        let html = std::ffi::CString::new("<title>Deneme</title><body style='background:#0a0'>merhaba").unwrap();
        let yazi = |c: &std::ffi::CStr| -> Nesne { msg_send![class!(NSString), stringWithUTF8String: c.as_ptr()] };
        let wk: Nesne = msg_send![class!(WKWebView), alloc];
        let wk: Nesne = msg_send![wk, initWithFrame: Kare([0.0, 0.0, 300.0, 200.0])];
        let bos: Nesne = std::ptr::null_mut();
        let _: Nesne = msg_send![wk, loadHTMLString: yazi(&html), baseURL: bos];
        don(1.5);
        for (resim, bas) in [(true, &b"\x89PNG"[..]), (false, &b"bplist"[..])] {
            let (y, al) = channel();
            mac::kaydet(wk, resim, move |v| y.send(v).unwrap());
            let v = bekle(&al, "kaydet").expect("boş geldi");
            assert!(v.starts_with(bas), "beklenen tür değil");
            println!("kaydet (resim: {resim}): {} bayt", v.len());
        }
        let (y, al) = channel();
        mac::sil(true, true, Some([7u8; 16]), y);
        println!("boş profil: {} site silindi", bekle(&al, "sil"));
    }
    println!("webkit: tamam");
}
