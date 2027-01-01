//! Alan kilidi: Mac'in kendi doğrulama penceresi (parmak izi; yoksa ya da istenirse bilgisayarın şifresi).
//! Şifre bize hiç gelmez, yalnız doğrulandı mı bilgisi gelir.

/// Boş yazı: doğrulandı. Dolu yazı: neden açılmadığı.
#[tauri::command(async)]
pub fn kilit_sor() -> String {
    #[cfg(target_os = "macos")]
    return mac::sor();
    #[cfg(not(target_os = "macos"))]
    "Yalnız Mac'te".into()
}

#[cfg(target_os = "macos")]
mod mac {
    #![allow(unsafe_op_in_unsafe_fn)]
    use block2::RcBlock;
    use objc2::runtime::{AnyObject, Bool};
    use objc2::{class, msg_send};
    use std::ffi::CString;

    #[link(name = "LocalAuthentication", kind = "framework")]
    unsafe extern "C" {}

    /// LAPolicyDeviceOwnerAuthentication: parmak izi, Apple Watch ya da şifre.
    const SAHIBI: isize = 2;

    /// Hatanın kullanıcıya yazılan hâli (LAError kodları).
    pub fn neden(kod: isize) -> &'static str {
        match kod {
            // kullanıcı ya da sistem vazgeçti
            -2 | -4 | -9 => "Kilit açılmadı",
            -5 => "Mac'in şifresi yok. Sistem Ayarları'ndan bir şifre belirle",
            _ => "Şifre sorulamadı",
        }
    }

    pub fn sor() -> String {
        let (yolla, al) = std::sync::mpsc::channel::<isize>();
        unsafe {
            let c: *mut AnyObject = msg_send![class!(LAContext), new];
            if c.is_null() {
                return neden(0).into();
            }
            let yazi = CString::new("kilitli alanı aç").unwrap_or_default();
            let y: *mut AnyObject = msg_send![class!(NSString), stringWithUTF8String: yazi.as_ptr()];
            let cevap = RcBlock::new(move |tamam: Bool, hata: *mut AnyObject| {
                let kod: isize = if tamam.as_bool() {
                    1
                } else if hata.is_null() {
                    0
                } else {
                    msg_send![hata, code]
                };
                let _ = yolla.send(kod);
            });
            let _: () = msg_send![c, evaluatePolicy: SAHIBI, localizedReason: y, reply: &*cevap];
            let kod = al.recv().unwrap_or(0);
            let _: () = msg_send![c, release];
            if kod == 1 { String::new() } else { neden(kod).into() }
        }
    }

    #[cfg(test)]
    mod testler {
        #[test]
        fn mac_dogrulama_penceresini_taniyor() {
            // pencere açılmaz: yalnız sınıfın yüklendiğine ve çağrının var olduğuna bakılır
            use objc2::{class, msg_send, sel};
            let var_: bool = unsafe { msg_send![class!(LAContext), instancesRespondToSelector: sel!(evaluatePolicy:localizedReason:reply:)] };
            assert!(var_);
            assert_eq!(super::neden(-2), "Kilit açılmadı");
        }
    }
}
