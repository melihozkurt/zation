//! Mac uygulamalarını şeritteki yuvasında tutar (Erişilebilirlik izniyle).
//!
//! Başka bir uygulamanın penceresi bizim pencerenin içine alınamaz. Onun yerine:
//! - yuva görünürken uygulamanın penceresi yuvanın tam üstüne getirilir ve kabuk onun HEMEN ALTINDA durur;
//! - yuva görünmezken (menü açık, başka sekme, kaydırma) kabuk öne geçer ve pencereyi örter. Pencere ekran dışına atılmaz:
//!   macOS buna izin vermez, pencere ekranın dibinde kalır;
//! - Sahne Yöneticisi açıkken kabuk "bütün uygulamalara katıl" davranışını alır; yoksa uygulama açılınca sahneden iner.
//!
//! İşi tek bir iş parçacığı yapar: arayüz istenen yuvaları yollar (`ax_yuvalar`), iş parçacığı uygular ve olanları
//! `mac-olay` ile bildirir. Yalnız arayüzden istenen uygulamaların pencerelerine dokunulur.
#![allow(unsafe_op_in_unsafe_fn)]

use serde::{Deserialize, Serialize};

/// Arayüzün istediği yuva. Ölçüler kabuğun penceresinin sol üstünden, mantıksal nokta.
#[derive(Deserialize, Clone, Debug, PartialEq)]
pub struct Yuva {
    /// sekmenin kimliği
    id: String,
    /// uygulamanın yolu (/Applications/….app)
    yol: String,
    x: f64,
    y: f64,
    en: f64,
    boy: f64,
    gorunur: bool,
    /// kaydırırken üstüne gelen örtünün oranı (0–1) ve yeri (yuvanın görünen kısmı)
    #[serde(default)]
    ortu: f64,
    #[serde(default)]
    bx: f64,
    #[serde(default)]
    ben: f64,
}

#[derive(Serialize, Clone)]
struct Olay {
    id: String,
    /// oturdu | bekliyor | kapandi | cikti | gizlendi · sürükleme: uzerinde | ayrildi | icine
    /// boyut: kullanıcı pencereyi boyutlandırdı · enaz: pencere yuvaya sığacak kadar küçülmüyor (x: genişlik)
    tur: &'static str,
    /// icine: bırakılan uygulama; uzerinde ve icine: farenin kabuk içindeki yatay yeri
    yol: String,
    ad: String,
    x: f64,
}

/// Dışarıdan pencere bırakılabilen yer (şerit), kabuğun penceresinin sol üstünden.
#[derive(Deserialize, Clone, Copy, Debug)]
pub struct Yer {
    x: f64,
    y: f64,
    en: f64,
    boy: f64,
}

/// Pencere tutulup sürükleniyor mu: yeri değişti, boyu aynı (boyutlandırma sürükleme sayılmaz).
fn suruklendi(ilk: &Kutu, simdi: &Kutu) -> bool {
    (ilk.en - simdi.en).abs() < 2.0 && (ilk.boy - simdi.boy).abs() < 2.0 && ((ilk.x - simdi.x).abs() > 20.0 || (ilk.y - simdi.y).abs() > 20.0)
}

/// Kullanıcı pencereyi kenarından tutup boyutlandırıyor mu.
fn boyutlandi(ilk: &Kutu, simdi: &Kutu) -> bool {
    (ilk.en - simdi.en).abs() > 6.0 || (ilk.boy - simdi.boy).abs() > 6.0
}

/// Nokta kutunun kenarında mı (pencere buradan tutulup boyutlandırılır).
fn kenarda(k: &Kutu, x: f64, y: f64) -> bool {
    const PAY: f64 = 12.0;
    let ic = Kutu { x: k.x + PAY, y: k.y + PAY, en: k.en - 2.0 * PAY, boy: k.boy - 2.0 * PAY };
    k.icinde(x, y, PAY) && !ic.icinde(x, y, 0.0)
}

/// Ekrandaki bir kutu; sol üst köşe ve boyut.
#[derive(Clone, Copy, Debug, PartialEq, Default)]
struct Kutu {
    x: f64,
    y: f64,
    en: f64,
    boy: f64,
}

impl Kutu {
    fn yakin(&self, o: &Kutu, pay: f64) -> bool {
        (self.x - o.x).abs() <= pay && (self.y - o.y).abs() <= pay && (self.en - o.en).abs() <= pay && (self.boy - o.boy).abs() <= pay
    }
    /// Nokta kutunun `pay` kadar genişletilmiş hâlinin içinde mi.
    fn icinde(&self, x: f64, y: f64, pay: f64) -> bool {
        x >= self.x - pay && x <= self.x + self.en + pay && y >= self.y - pay && y <= self.y + self.boy + pay
    }
}

/// Yuvadan küçük kalan (boyutu değişmeyen) pencere ortalanır; büyük kalan yuvanın sol üstünden başlar.
fn ortala(yuva: &Kutu, gercek: (f64, f64)) -> (f64, f64) {
    (yuva.x + ((yuva.en - gercek.0) / 2.0).max(0.0), yuva.y + ((yuva.boy - gercek.1) / 2.0).max(0.0))
}

/// Pencere sırası (0 en önde) için karar: öne alınacak görünen pencereler ve kabuğun yeri (-1 altına, 1 üstüne; hangi sıradakinin).
/// Örtülmesi gereken bir pencere görünecek olanın önündeyse kabuk altta bırakılmaz, ikisini de örter: yoksa yuvada
/// yanlış uygulama görünür. Doğru uygulama öne gelince kabuk onun altına iner.
fn sira_karari(kabuk: usize, gorunen: &[usize], ortulen: &[usize]) -> (Vec<usize>, Option<(isize, usize)>) {
    let ilk = ortulen.iter().min().copied();
    let ort = ilk.filter(|o| *o < kabuk).map(|o| (1, o));
    let Some(alt) = gorunen.iter().max().copied() else { return (Vec::new(), ort) };
    let arkada: Vec<usize> = gorunen.iter().copied().filter(|g| ilk.is_some_and(|o| o < *g)).collect();
    if arkada.is_empty() { (arkada, (kabuk != alt + 1).then_some((-1, alt))) } else { (arkada, ort) }
}

/// Örtülecek pencerenin yeri: kabuğun içinde kalsın ki kabuk onu tamamen kapatsın.
fn iceri_al(p: &Kutu, kabuk: &Kutu) -> (f64, f64) {
    let ara = |v: f64, en_az: f64, en_cok: f64| v.min(en_cok).max(en_az);
    (ara(p.x, kabuk.x, kabuk.x + kabuk.en - p.en), ara(p.y, kabuk.y, kabuk.y + kabuk.boy - p.boy))
}

#[cfg(target_os = "macos")]
mod yerli {
    use super::{Kutu, Olay, Yer, Yuva, boyutlandi, kenarda, iceri_al, ortala, sira_karari, suruklendi};
    use objc2::runtime::AnyObject;
    use objc2::{class, msg_send};
    use std::collections::HashMap;
    use std::ffi::{CStr, c_void};
    use std::sync::{Condvar, Mutex, Once};
    use std::time::{Duration, Instant};
    use tauri::{AppHandle, Emitter, Manager};

    type Ref = *const c_void;

    #[repr(C)]
    #[derive(Clone, Copy, Default)]
    struct Cift(f64, f64);

    #[link(name = "ApplicationServices", kind = "framework")]
    unsafe extern "C" {
        fn AXIsProcessTrustedWithOptions(secenek: Ref) -> u8;
        fn AXUIElementCreateApplication(pid: i32) -> Ref;
        fn AXUIElementSetMessagingTimeout(el: Ref, saniye: f32) -> i32;
        fn AXUIElementCopyAttributeValue(el: Ref, ad: Ref, deger: *mut Ref) -> i32;
        fn AXUIElementSetAttributeValue(el: Ref, ad: Ref, deger: Ref) -> i32;
        fn AXUIElementPerformAction(el: Ref, eylem: Ref) -> i32;
        fn AXValueCreate(tur: u32, veri: *const c_void) -> Ref;
        fn AXValueGetValue(deger: Ref, tur: u32, veri: *mut c_void) -> u8;
        // Belgelenmemiş ama pencere yöneticilerinin ortak yolu: AX penceresinin ekran listesindeki numarası.
        fn _AXUIElementGetWindow(el: Ref, no: *mut u32) -> i32;
        fn CGWindowListCopyWindowInfo(secenek: u32, no: u32) -> Ref;
        fn CGEventSourceButtonState(kaynak: i32, dugme: u32) -> bool;
        fn CGEventCreate(kaynak: Ref) -> Ref;
        fn CGEventGetLocation(olay: Ref) -> Cift;
    }
    #[link(name = "CoreFoundation", kind = "framework")]
    unsafe extern "C" {
        fn CFRelease(c: Ref);
        fn CFRetain(c: Ref) -> Ref;
        fn CFArrayGetCount(a: Ref) -> isize;
        fn CFArrayGetValueAtIndex(a: Ref, i: isize) -> Ref;
    }

    /// NSWindowCollectionBehaviorCanJoinAllApplications
    const HERKESE_KATIL: usize = 1 << 18;
    const NOKTA: u32 = 1;
    const BOYUT: u32 = 2;

    /// NSString ile CFString aynı şeydir; havuz boşalınca bırakılır.
    unsafe fn yazi(s: &CStr) -> Ref {
        let n: *mut AnyObject = msg_send![class!(NSString), stringWithUTF8String: s.as_ptr()];
        n as Ref
    }

    pub unsafe fn izin(sor: bool) -> bool {
        let anahtar = yazi(c"AXTrustedCheckOptionPrompt") as *mut AnyObject;
        let deger: *mut AnyObject = msg_send![class!(NSNumber), numberWithBool: sor];
        let sozluk: *mut AnyObject = msg_send![class!(NSDictionary), dictionaryWithObject: deger, forKey: anahtar];
        AXIsProcessTrustedWithOptions(sozluk as Ref) != 0
    }

    // ---- AX yardımcıları

    unsafe fn oku(el: Ref, ad: &CStr) -> Option<Ref> {
        let mut v: Ref = std::ptr::null();
        (AXUIElementCopyAttributeValue(el, yazi(ad), &mut v) == 0 && !v.is_null()).then_some(v)
    }

    unsafe fn cift(el: Ref, ad: &CStr, tur: u32) -> Option<(f64, f64)> {
        let v = oku(el, ad)?;
        let mut c = Cift::default();
        let ok = AXValueGetValue(v, tur, &mut c as *mut Cift as *mut c_void) != 0;
        CFRelease(v);
        ok.then_some((c.0, c.1))
    }

    unsafe fn cift_yaz(el: Ref, ad: &CStr, tur: u32, a: f64, b: f64) -> bool {
        let c = Cift(a, b);
        let v = AXValueCreate(tur, &c as *const Cift as *const c_void);
        let ok = AXUIElementSetAttributeValue(el, yazi(ad), v) == 0;
        CFRelease(v);
        ok
    }

    unsafe fn mantik(el: Ref, ad: &CStr) -> bool {
        let Some(v) = oku(el, ad) else { return false };
        let b: bool = msg_send![v as *mut AnyObject, boolValue];
        CFRelease(v);
        b
    }

    unsafe fn mantik_yaz(el: Ref, ad: &CStr, deger: bool) {
        let v: *mut AnyObject = msg_send![class!(NSNumber), numberWithBool: deger];
        AXUIElementSetAttributeValue(el, yazi(ad), v as Ref);
    }

    /// Sıradan bir belge penceresi mi (iletişim kutusu, araç penceresi değil).
    unsafe fn siradan(el: Ref) -> bool {
        let Some(v) = oku(el, c"AXSubrole") else { return false };
        let b: bool = msg_send![v as *mut AnyObject, isEqualToString: yazi(c"AXStandardWindow") as *mut AnyObject];
        CFRelease(v);
        b
    }

    unsafe fn numara(el: Ref) -> Option<u32> {
        let mut n = 0u32;
        (_AXUIElementGetWindow(el, &mut n) == 0 && n != 0).then_some(n)
    }

    /// Uygulamanın yuvaya oturacak penceresi: istenen numaradaki (sürüklenen) pencere; yoksa ana pencere sıradansa o, değilse ilk sıradan pencere, o da yoksa ana pencere.
    unsafe fn pencere_bul(pid: i32, istenen: Option<u32>) -> Option<Ref> {
        let uyg = AXUIElementCreateApplication(pid);
        if uyg.is_null() {
            return None;
        }
        AXUIElementSetMessagingTimeout(uyg, 0.4);
        if let Some(no) = istenen
            && let Some(l) = oku(uyg, c"AXWindows")
        {
            let w = (0..CFArrayGetCount(l)).map(|i| CFArrayGetValueAtIndex(l, i)).find(|w| numara(*w) == Some(no)).map(|w| CFRetain(w));
            CFRelease(l);
            if w.is_some() {
                CFRelease(uyg);
                return w;
            }
        }
        let ana = oku(uyg, c"AXMainWindow");
        let mut sonuc = ana.filter(|w| siradan(*w));
        if sonuc.is_none()
            && let Some(l) = oku(uyg, c"AXWindows")
        {
            for i in 0..CFArrayGetCount(l) {
                let w = CFArrayGetValueAtIndex(l, i);
                if siradan(w) {
                    sonuc = Some(CFRetain(w));
                    break;
                }
            }
            CFRelease(l);
        }
        CFRelease(uyg);
        match (sonuc, ana) {
            (None, a) => a,
            (Some(s), Some(a)) if s != a => {
                CFRelease(a);
                Some(s)
            }
            (s, _) => s,
        }
    }

    /// Yolu verilen uygulama çalışıyorsa NSRunningApplication'ı ve süreç numarası.
    unsafe fn calisan(yol: &str) -> Option<(*mut AnyObject, i32)> {
        let ws: *mut AnyObject = msg_send![class!(NSWorkspace), sharedWorkspace];
        let l: *mut AnyObject = msg_send![ws, runningApplications];
        let n: usize = msg_send![l, count];
        for i in 0..n {
            let a: *mut AnyObject = msg_send![l, objectAtIndex: i];
            let u: *mut AnyObject = msg_send![a, bundleURL];
            if u.is_null() {
                continue;
            }
            let p: *mut AnyObject = msg_send![u, path];
            if p.is_null() {
                continue;
            }
            let c: *const std::ffi::c_char = msg_send![p, UTF8String];
            if !c.is_null() && CStr::from_ptr(c).to_string_lossy() == yol {
                let pid: i32 = msg_send![a, processIdentifier];
                return Some((a, pid));
            }
        }
        None
    }

    unsafe fn etkinlestir(yol: &str) {
        if let Some((a, pid)) = calisan(yol) {
            let _: bool = msg_send![a, activateWithOptions: 2usize];
            // macOS öndeki uygulama değilken etkinleştirmeyi geri çevirebilir; Erişilebilirlik yolu çevrilmez
            let u = AXUIElementCreateApplication(pid);
            if !u.is_null() {
                AXUIElementSetMessagingTimeout(u, 0.4);
                mantik_yaz(u, c"AXFrontmost", true);
                CFRelease(u);
            }
        }
    }

    // ---- ekrandaki pencereler

    #[derive(Clone, Copy)]
    struct Pencere {
        no: u32,
        pid: i32,
        kutu: Kutu,
    }

    unsafe fn sayi(d: *mut AnyObject, ad: &CStr) -> f64 {
        let v: *mut AnyObject = msg_send![d, objectForKey: yazi(ad) as *mut AnyObject];
        if v.is_null() { 0.0 } else { msg_send![v, doubleValue] }
    }

    /// Ekrandaki sıradan pencereler, önden arkaya.
    unsafe fn ekrandakiler() -> Vec<Pencere> {
        // 1 = yalnız ekrandakiler, 16 = masaüstü öğeleri hariç
        let l = CGWindowListCopyWindowInfo(1 | 16, 0);
        let mut o = Vec::new();
        if l.is_null() {
            return o;
        }
        for i in 0..CFArrayGetCount(l) {
            let d = CFArrayGetValueAtIndex(l, i) as *mut AnyObject;
            if sayi(d, c"kCGWindowLayer") != 0.0 {
                continue;
            }
            let b: *mut AnyObject = msg_send![d, objectForKey: yazi(c"kCGWindowBounds") as *mut AnyObject];
            if b.is_null() {
                continue;
            }
            let kutu = Kutu { x: sayi(b, c"X"), y: sayi(b, c"Y"), en: sayi(b, c"Width"), boy: sayi(b, c"Height") };
            // Sahne Yöneticisi'nin küçük resimleri ve ufak yardımcı pencereler sıralamada sayılmaz
            if kutu.en < 100.0 || kutu.boy < 60.0 {
                continue;
            }
            o.push(Pencere { no: sayi(d, c"kCGWindowNumber") as u32, pid: sayi(d, c"kCGWindowOwnerPID") as i32, kutu });
        }
        CFRelease(l);
        o
    }

    unsafe fn fare() -> (bool, f64, f64) {
        let basili = CGEventSourceButtonState(0, 0);
        let e = CGEventCreate(std::ptr::null());
        if e.is_null() {
            return (basili, 0.0, 0.0);
        }
        let p = CGEventGetLocation(e);
        CFRelease(e);
        (basili, p.0, p.1)
    }

    // ---- durum

    #[derive(Default)]
    struct Istek {
        yuvalar: Vec<Yuva>,
        kapat: Vec<String>,
        birak: Vec<String>,
        komut: Vec<(String, char)>,
        alan: Option<Yer>,
    }
    static ISTEK: Mutex<Istek> = Mutex::new(Istek { yuvalar: Vec::new(), kapat: Vec::new(), birak: Vec::new(), komut: Vec::new(), alan: None });
    static UYAN: Condvar = Condvar::new();
    static BASLA: Once = Once::new();
    /// kabuğun penceresi (pencere olaylarından)
    static KABUK: Mutex<Kutu> = Mutex::new(Kutu { x: 0.0, y: 0.0, en: 0.0, boy: 0.0 });

    pub fn kabuk_yeri(app: &AppHandle, k: Kutu) {
        basla(app);
        *KABUK.lock().unwrap() = k;
    }

    /// Yuvaya bağlı pencere.
    struct Bagli {
        el: Ref,
        no: u32,
        pid: i32,
        yol: String,
        /// son istenen yer ve sonunda olduğu yer (boyutu değişmeyen pencerede farklıdır)
        istenen: Kutu,
        beklenen: Kutu,
        siradan: bool,
        cekiliyor: bool,
        bakildi: Instant,
        /// son yerleştirme: hareket sürerken ekran listesi geriden gelir
        kondu: Instant,
        gorunuyordu: bool,
        boyutlaniyor: bool,
        /// kullanıcı boyutlandırdı: arayüz sekmeyi ona göre ayarlayana kadar eski boya çekme
        dur: Option<Instant>,
        /// arayüze bildirilen yer (yuvaya göre): zemin tam buradan kesilir
        bildirilen: Kutu,
        /// en az genişlik bir yuva genişliği için bir kez bildirilir
        enaz: f64,
        cekildi: Option<Instant>,
        /// arayüze bildirilen: yuvasında ve gerçekten önde
        onde: bool,
    }

    #[derive(Default)]
    struct Bekleyen {
        acildi: bool,
        haber: bool,
        etkin: Option<Instant>,
    }

    fn uyar(app: &AppHandle, id: &str, tur: &'static str) {
        log::info!("mac {id}: {tur}");
        let _ = app.emit("mac-olay", Olay { id: id.to_string(), tur, yol: String::new(), ad: String::new(), x: 0.0 });
    }

    /// Kabuğun penceresinde ana iş parçacığında bir iş yap.
    fn kabukta(app: &AppHandle, f: impl FnOnce(*mut AnyObject) + Send + 'static) {
        if let Some(w) = app.get_window("main")
            && let Ok(p) = w.ns_window()
        {
            let p = p as usize;
            let _ = w.run_on_main_thread(move || f(p as *mut AnyObject));
        }
    }

    fn sahne(app: &AppHandle, katil: bool) {
        kabukta(app, move |w| unsafe {
            let d: usize = msg_send![w, collectionBehavior];
            let y = if katil { d | HERKESE_KATIL } else { d & !HERKESE_KATIL };
            if y != d {
                let _: () = msg_send![w, setCollectionBehavior: y];
            }
        });
    }

    /// Kabuğu verilen pencerenin hemen altına (-1) ya da üstüne (1) al.
    fn sirala(app: &AppHandle, yon: isize, no: u32) {
        kabukta(app, move |w| unsafe {
            let _: () = msg_send![w, orderWindow: yon, relativeTo: no as isize];
        });
    }

    fn basla(app: &AppHandle) {
        BASLA.call_once(|| {
            let a = app.clone();
            std::thread::spawn(move || dongu(a));
        });
    }

    /// Dışarıdan pencere bırakılabilecek yer; None ise sürükleme izlenmez.
    pub fn alan(app: AppHandle, yer: Option<Yer>) {
        basla(&app);
        ISTEK.lock().unwrap().alan = yer;
        UYAN.notify_one();
    }

    // ---- dışarıdan sürüklenen pencere

    #[derive(Default)]
    struct Surukleme {
        basili: bool,
        /// farenin basıldığı yer
        bas: (f64, f64),
        /// basılınca farenin altındaki yabancı pencere ve o anki yeri
        aday: Option<Pencere>,
        /// basılınca ekranda olanlar (Sahne Yöneticisi'nin kenarından sürüklenen pencere sonradan belirir)
        onceki: Vec<u32>,
        /// basılınca sürükleme panosunun sayacı: değişirse bir dosya ya da resim sürükleniyordur, pencere değil
        pano: isize,
        /// Sahne Yöneticisi'nin kenarındaki küçük resme mi basıldı
        sahneden: bool,
        uzerinde: bool,
        /// kenardan sürükleme bırakıldı: beliren pencere bekleniyor
        beklenen: Option<(Instant, f64, f64)>,
    }

    /// Sürükleme panosunun sayacı: bir uygulamadan dosya, resim ya da metin sürüklenmeye başlayınca artar.
    unsafe fn surukleme_panosu() -> isize {
        let p: *mut AnyObject = msg_send![class!(NSPasteboard), pasteboardWithName: yazi(c"Apple CFPasteboard drag") as *mut AnyObject];
        if p.is_null() { 0 } else { msg_send![p, changeCount] }
    }

    /// Noktanın altındaki en öndeki pencere (her katmanda, küçükler dahil) Sahne Yöneticisi'nin mi.
    unsafe fn sahnede_mi(x: f64, y: f64) -> bool {
        let l = CGWindowListCopyWindowInfo(1 | 16, 0);
        if l.is_null() {
            return false;
        }
        let mut o = false;
        for i in 0..CFArrayGetCount(l) {
            let d = CFArrayGetValueAtIndex(l, i) as *mut AnyObject;
            let b: *mut AnyObject = msg_send![d, objectForKey: yazi(c"kCGWindowBounds") as *mut AnyObject];
            if b.is_null() || !(Kutu { x: sayi(b, c"X"), y: sayi(b, c"Y"), en: sayi(b, c"Width"), boy: sayi(b, c"Height") }).icinde(x, y, 0.0) {
                continue;
            }
            let ad: *mut AnyObject = msg_send![d, objectForKey: yazi(c"kCGWindowOwnerName") as *mut AnyObject];
            o = !ad.is_null() && msg_send![ad, isEqualToString: yazi(c"WindowManager") as *mut AnyObject];
            break;
        }
        CFRelease(l);
        o
    }

    unsafe fn uygulama(pid: i32) -> Option<(String, String)> {
        let a: *mut AnyObject = msg_send![class!(NSRunningApplication), runningApplicationWithProcessIdentifier: pid];
        if a.is_null() {
            return None;
        }
        let u: *mut AnyObject = msg_send![a, bundleURL];
        if u.is_null() {
            return None;
        }
        let oku = |s: *mut AnyObject| {
            let c: *const std::ffi::c_char = if s.is_null() { std::ptr::null() } else { msg_send![s, UTF8String] };
            (!c.is_null()).then(|| CStr::from_ptr(c).to_string_lossy().into_owned())
        };
        let yol = oku(msg_send![u, path])?;
        let ad = oku(msg_send![a, localizedName])?;
        yol.ends_with(".app").then_some((yol, ad))
    }

    /// Başka bir uygulamanın penceresi tutulup şeridin üstüne bırakıldı mı. Bırakıldıysa arayüze bildirir ve o pencereyi seçer.
    unsafe fn surukle(app: &AppHandle, yer: &Yer, su: &mut Surukleme, bagli: &HashMap<String, Bagli>, tercih: &mut HashMap<String, u32>) {
        let (basili, fx, fy) = fare();
        if !basili && !su.basili && su.beklenen.is_none() {
            return;
        }
        let liste = ekrandakiler();
        let ben = std::process::id() as i32;
        let Some(k) = liste.iter().filter(|p| p.pid == ben).max_by(|a, b| (a.kutu.en * a.kutu.boy).total_cmp(&(b.kutu.en * b.kutu.boy))).copied() else {
            *su = Surukleme::default();
            return;
        };
        let alan = Kutu { x: k.kutu.x + yer.x, y: k.kutu.y + yer.y, en: yer.en, boy: yer.boy };
        let bildir = |tur: &'static str, yol: String, ad: String, x: f64| {
            let _ = app.emit("mac-olay", Olay { id: String::new(), tur, yol, ad, x: x - k.kutu.x });
        };
        let icine = |p: &Pencere, x: f64, tercih: &mut HashMap<String, u32>| {
            if let Some((yol, ad)) = uygulama(p.pid) {
                log::info!("mac içeri bırakıldı: {ad}");
                tercih.insert(yol.clone(), p.no);
                bildir("icine", yol, ad, x);
            }
        };

        if let Some((t, x, y)) = su.beklenen {
            // kenardan (Sahne Yöneticisi) bırakılan pencere yeni belirdi mi
            if let Some(p) = liste.iter().find(|p| p.pid != ben && !su.onceki.contains(&p.no) && p.kutu.en > 200.0 && p.kutu.icinde(x, y, 60.0)) {
                icine(p, x, tercih);
                su.beklenen = None;
            } else if t.elapsed() > Duration::from_millis(1500) {
                su.beklenen = None;
            }
        }
        if basili && !su.basili {
            let alttaki = liste.iter().find(|p| p.kutu.icinde(fx, fy, 0.0)).copied();
            *su = Surukleme {
                basili: true,
                bas: (fx, fy),
                // kendi penceremiz ve zaten oturan pencereler aday değildir
                aday: alttaki.filter(|p| p.pid != ben && !bagli.values().any(|b| b.no == p.no)),
                onceki: liste.iter().map(|p| p.no).collect(),
                pano: surukleme_panosu(),
                sahneden: sahnede_mi(fx, fy),
                ..Default::default()
            };
            return;
        }
        let surukleniyor = su.aday.is_some_and(|a| liste.iter().find(|p| p.no == a.no).is_some_and(|p| suruklendi(&a.kutu, &p.kutu)));
        // dosya, ekran görüntüsü ya da metin sürükleniyorsa karışma: altındaki uygulamaya bırakılabilsin
        let icerik = surukleme_panosu() != su.pano;
        let ustunde = surukleniyor && !icerik && alan.icinde(fx, fy, 0.0);
        if basili {
            if ustunde {
                bildir("uzerinde", String::new(), String::new(), fx);
            } else if su.uzerinde {
                bildir("ayrildi", String::new(), String::new(), fx);
            }
            su.uzerinde = ustunde;
        } else if su.basili {
            // bırakıldı
            if su.uzerinde {
                bildir("ayrildi", String::new(), String::new(), fx);
            }
            if ustunde && let Some(a) = su.aday {
                icine(&a, fx, tercih);
            }
            let kenardan = su.sahneden && !icerik && !k.kutu.icinde(su.bas.0, su.bas.1, 0.0) && alan.icinde(fx, fy, 0.0);
            *su = Surukleme { beklenen: kenardan.then(|| (Instant::now(), fx, fy)), onceki: std::mem::take(&mut su.onceki), ..Default::default() };
        }
    }

    pub fn iste(app: AppHandle, yuvalar: Vec<Yuva>) {
        basla(&app);
        let mut i = ISTEK.lock().unwrap();
        if i.yuvalar.is_empty() != yuvalar.is_empty() {
            sahne(&app, !yuvalar.is_empty());
        }
        i.yuvalar = yuvalar;
        UYAN.notify_one();
    }

    pub fn uyandir() {
        UYAN.notify_one();
    }

    /// kapat: sekme kapandı, pencere de kapansın. Değilse pencere bırakılır ve dışarıda kalır.
    pub fn birak(id: String, kapat: bool) {
        let mut i = ISTEK.lock().unwrap();
        i.yuvalar.retain(|y| y.id != id);
        if kapat { i.kapat.push(id) } else { i.birak.push(id) }
        UYAN.notify_one();
    }

    pub fn komut(id: String, harf: char) {
        ISTEK.lock().unwrap().komut.push((id, harf));
        UYAN.notify_one();
    }

    /// Menüde yalnız ⌘ ile `harf` kısayolu olan satır (alt menüler dahil).
    unsafe fn menude_bul(el: Ref, harf: char, derin: u32) -> Option<Ref> {
        let l = oku(el, c"AXChildren")?;
        let mut o = None;
        for i in 0..CFArrayGetCount(l) {
            let c = CFArrayGetValueAtIndex(l, i);
            let uyar = oku(c, c"AXMenuItemCmdChar").is_some_and(|v| {
                let s: *const std::ffi::c_char = msg_send![v as *mut AnyObject, UTF8String];
                let e = !s.is_null() && CStr::from_ptr(s).to_string_lossy().to_lowercase() == harf.to_string();
                CFRelease(v);
                e
            });
            // 0: yalnız ⌘ (⇧, ⌥, ⌃ yok)
            let yalin = uyar && oku(c, c"AXMenuItemCmdModifiers").is_some_and(|v| {
                let n: i64 = msg_send![v as *mut AnyObject, longLongValue];
                CFRelease(v);
                n == 0
            });
            if yalin {
                o = Some(CFRetain(c));
            } else if derin > 0 {
                o = menude_bul(c, harf, derin - 1);
            }
            if o.is_some() {
                break;
            }
        }
        CFRelease(l);
        o
    }

    /// Uygulamayı öne alıp kendi menüsündeki komutu çalıştırır (menüden elle seçmekle aynı).
    unsafe fn komut_ver(b: &Bagli, harf: char) {
        let u = AXUIElementCreateApplication(b.pid);
        if u.is_null() {
            return;
        }
        AXUIElementSetMessagingTimeout(u, 0.4);
        AXUIElementPerformAction(b.el, yazi(c"AXRaise"));
        etkinlestir(&b.yol);
        // öne gelmeden komut kapalı olabilir (yapıştırılacak pencere yok)
        for _ in 0..20 {
            if mantik(u, c"AXFrontmost") {
                break;
            }
            std::thread::sleep(Duration::from_millis(15));
        }
        if let Some(m) = oku(u, c"AXMenuBar") {
            // çubuk → menü → satır → alt menü → satır
            match menude_bul(m, harf, 4) {
                Some(s) => {
                    let r = AXUIElementPerformAction(s, yazi(c"AXPress"));
                    log::info!("mac komut ⌘{harf}: {}", if r == 0 { "çalıştı" } else { "çalışmadı" });
                    CFRelease(s);
                }
                None => log::warn!("mac komut ⌘{harf}: menüde yok"),
            }
            CFRelease(m);
        }
        CFRelease(u);
    }

    fn dongu(app: AppHandle) {
        let mut bagli: HashMap<String, Bagli> = HashMap::new();
        let mut bekleyen: HashMap<String, Bekleyen> = HashMap::new();
        let mut su = Surukleme::default();
        // uygulama yolu → yuvaya geçecek pencere (sürüklenip bırakılan)
        let mut tercih: HashMap<String, u32> = HashMap::new();
        let mut once: Vec<Yuva> = Vec::new();
        let mut tam = Instant::now();
        let mut isikta = false;
        let mut bas: Option<(f64, f64)> = None;
        let mut degisti = Instant::now();
        loop {
            // bir uygulamanın öne gelmesi bekleniyorsa sık bakılır: örtü hemen açılsın
            let bekliyor = degisti.elapsed() < Duration::from_secs(2) && once.iter().any(|y| y.gorunur && bagli.get(&y.id).is_some_and(|b| !b.onde));
            let (yuvalar, kapat, birak, komut, alan) = {
                let mut i = ISTEK.lock().unwrap();
                if i.kapat.is_empty() && i.birak.is_empty() && i.komut.is_empty() {
                    i = UYAN.wait_timeout(i, Duration::from_millis(if bekliyor { 16 } else if su.basili { 40 } else { 100 })).unwrap().0;
                }
                (i.yuvalar.clone(), std::mem::take(&mut i.kapat), std::mem::take(&mut i.birak), std::mem::take(&mut i.komut), i.alan)
            };
            objc2::rc::autoreleasepool(|_| unsafe {
                // pencere düğmeleri: fare onların alanına gelince belirir, gidince kaybolur
                let k = *KABUK.lock().unwrap();
                let (basili, fx, fy) = fare();
                // farenin basıldığı yer: boyutlandırma ancak uygulamanın kenarından başlar
                bas = if basili { bas.or(Some((fx, fy))) } else { None };
                let (en, boy) = crate::isik_alani();
                let ustte = Kutu { x: k.x, y: k.y, en, boy }.icinde(fx, fy, 0.0);
                if ustte != isikta {
                    isikta = ustte;
                    kabukta(&app, move |w| crate::mac::isiklar_gorunsun(w, ustte));
                }
                ortule(&app, &k, &once, &yuvalar, &bagli);
                for (id, harf) in &komut {
                    if let Some(b) = bagli.get(id).filter(|_| izin(false)) {
                        komut_ver(b, *harf);
                    }
                }
                if kapat.is_empty() && birak.is_empty() && tam.elapsed() < Duration::from_millis(100) && izin(false) && kaydir(&once, &yuvalar, &mut bagli) {
                    once = yuvalar;
                    return;
                }
                tam = Instant::now();
                if once != yuvalar {
                    degisti = tam;
                }
                once.clone_from(&yuvalar);
                if let Some(yer) = &alan {
                    surukle(&app, yer, &mut su, &bagli, &mut tercih);
                }
                if !(yuvalar.is_empty() && bagli.is_empty() && kapat.is_empty() && birak.is_empty()) && izin(false) {
                    tur(&app, &yuvalar, bas, kapat, birak, &mut bagli, &mut bekleyen, &mut tercih);
                }
            });
        }
    }

    /// Pencereyi yuvaya koyar; boyutu tutmuyorsa ortalar. Sonunda olduğu yeri döner.
    unsafe fn oturt(el: Ref, h: &Kutu, onceki: Option<&Kutu>) -> Option<Kutu> {
        let boy_ayni = onceki.is_some_and(|o| o.en == h.en && o.boy == h.boy);
        if boy_ayni {
            // yalnız yer değişti (kaydırma): boyuta dokunma, hızlı olsun
            let g = cift(el, c"AXSize", BOYUT)?;
            let (x, y) = ortala(h, g);
            return cift_yaz(el, c"AXPosition", NOKTA, x, y).then_some(Kutu { x, y, en: g.0, boy: g.1 });
        }
        // Daralıyorsa önce boyut (sağdan çıkarken dışarı taşmasın); büyüyorsa önce yer: ekranın kenarındayken büyüyemez
        if onceki.is_some_and(|o| h.en < o.en) {
            cift_yaz(el, c"AXSize", BOYUT, h.en, h.boy);
        }
        if !cift_yaz(el, c"AXPosition", NOKTA, h.x, h.y) {
            return None;
        }
        cift_yaz(el, c"AXSize", BOYUT, h.en, h.boy);
        let g = cift(el, c"AXSize", BOYUT)?;
        let (x, y) = ortala(h, g);
        cift_yaz(el, c"AXPosition", NOKTA, x, y);
        let (x, y) = cift(el, c"AXPosition", NOKTA)?;
        Some(Kutu { x, y, en: g.0, boy: g.1 })
    }

    /// Örtüler: değişen ya da kalkanlar ana iş parçacığında yerine konur.
    fn ortule(app: &AppHandle, k: &Kutu, once: &[Yuva], yuvalar: &[Yuva], bagli: &HashMap<String, Bagli>) {
        for y in once.iter().filter(|o| !yuvalar.iter().any(|y| y.id == o.id)) {
            let id = y.id.clone();
            kabukta(app, move |_| crate::ortu::kaldir(&id));
        }
        for y in yuvalar {
            let eski = once.iter().find(|o| o.id == y.id);
            if eski.is_some_and(|e| (e.ortu, e.bx, e.ben, e.y, e.boy) == (y.ortu, y.bx, y.ben, y.y, y.boy)) || (eski.is_none_or(|e| e.ortu == 0.0) && y.ortu == 0.0) {
                continue;
            }
            if !bagli.contains_key(&y.id) {
                continue;
            }
            let (id, yer) = (y.id.clone(), (k.x + y.bx, k.y + y.y, y.ben, y.boy, y.ortu));
            kabukta(app, move |_| crate::ortu::koy(&id, yer.0, yer.1, yer.2, yer.3, yer.4));
        }
    }

    /// Kaydırma: yalnız yerler değiştiyse ekran listesine bakmadan pencereler aynı kadar kaydırılır (kareye yetişsin).
    unsafe fn kaydir(once: &[Yuva], yuvalar: &[Yuva], bagli: &mut HashMap<String, Bagli>) -> bool {
        let ayni = once.len() == yuvalar.len() && once.iter().zip(yuvalar).all(|(a, b)| a.id == b.id && a.gorunur == b.gorunur && a.en == b.en && a.boy == b.boy);
        if !ayni || once == yuvalar {
            return false;
        }
        for (a, y) in once.iter().zip(yuvalar) {
            let (dx, dy) = (y.x - a.x, y.y - a.y);
            let Some(b) = bagli.get_mut(&y.id).filter(|b| y.gorunur && b.istenen.en > 0.0 && !b.cekiliyor && !b.boyutlaniyor) else { continue };
            if dx != 0.0 || dy != 0.0 {
                (b.istenen.x, b.istenen.y) = (b.istenen.x + dx, b.istenen.y + dy);
                (b.beklenen.x, b.beklenen.y) = (b.beklenen.x + dx, b.beklenen.y + dy);
                cift_yaz(b.el, c"AXPosition", NOKTA, b.beklenen.x, b.beklenen.y);
                b.kondu = Instant::now();
            }
        }
        true
    }

    #[allow(clippy::too_many_arguments)]
    unsafe fn tur(app: &AppHandle, yuvalar: &[Yuva], bas: Option<(f64, f64)>, kapat: Vec<String>, birak: Vec<String>, bagli: &mut HashMap<String, Bagli>, bekleyen: &mut HashMap<String, Bekleyen>, tercih: &mut HashMap<String, u32>) {
        for id in birak {
            bekleyen.remove(&id);
            if let Some(b) = bagli.remove(&id) {
                crate::resim::unut(&id, b.no);
                // dışarı çıktığı belli olsun diye biraz kaydırılır ve öne alınır
                cift_yaz(b.el, c"AXPosition", NOKTA, b.beklenen.x + 48.0, b.beklenen.y + 48.0);
                AXUIElementPerformAction(b.el, yazi(c"AXRaise"));
                CFRelease(b.el);
            }
        }
        for id in kapat {
            bekleyen.remove(&id);
            if let Some(b) = bagli.remove(&id) {
                crate::resim::unut(&id, b.no);
                // kırmızı düğmeye basmakla aynı: kaydedilmemiş iş varsa uygulama kendisi sorar
                if let Some(d) = oku(b.el, c"AXCloseButton") {
                    AXUIElementPerformAction(d, yazi(c"AXPress"));
                    CFRelease(d);
                }
                CFRelease(b.el);
            }
        }
        // yuvası kalmayanlar (sayfa yenilendi) bırakılır, pencere olduğu yerde kalır
        bagli.retain(|id, b| {
            let var = yuvalar.iter().any(|y| &y.id == id);
            if !var {
                crate::resim::unut(id, b.no);
                CFRelease(b.el);
            }
            var
        });
        bekleyen.retain(|id, _| yuvalar.iter().any(|y| &y.id == id));
        if yuvalar.is_empty() {
            return;
        }

        let liste = ekrandakiler();
        let ben = std::process::id() as i32;
        // kabuk en büyük penceremizdir; simge durumundaysa hiçbir şeye dokunma
        let Some(kabuk) = liste.iter().filter(|p| p.pid == ben).max_by(|a, b| (a.kutu.en * a.kutu.boy).total_cmp(&(b.kutu.en * b.kutu.boy))).copied() else { return };
        let (basili, fx, fy) = fare();

        for y in yuvalar {
            let hedef = Kutu { x: (kabuk.kutu.x + y.x).round(), y: (kabuk.kutu.y + y.y).round(), en: y.en.round(), boy: y.boy.round() };

            // 1) bağla: uygulama çalışmıyorsa ya da penceresi yoksa (yalnız bir kez) aç
            if !bagli.contains_key(&y.id) {
                // sekmesine gelinmeden uygulama açılmaz (kaldığı yerden açılınca hepsi birden başlamasın)
                if !y.gorunur {
                    continue;
                }
                let bek = bekleyen.entry(y.id.clone()).or_default();
                let pid = calisan(&y.yol).map(|(_, p)| p);
                let el = pid.and_then(|p| pencere_bul(p, tercih.get(&y.yol).copied()));
                let (Some(pid), Some(el)) = (pid, el) else {
                    if !bek.acildi {
                        bek.acildi = true;
                        let yol = y.yol.clone();
                        std::thread::spawn(move || {
                            if let Err(e) = crate::uygulama::uyg_ac(yol) {
                                log::warn!("uygulama açılamadı: {e}");
                            }
                        });
                    }
                    if !bek.haber {
                        bek.haber = true;
                        uyar(app, &y.id, "bekliyor");
                    }
                    continue;
                };
                tercih.remove(&y.yol);
                AXUIElementSetMessagingTimeout(el, 0.4);
                if mantik(el, c"AXMinimized") {
                    mantik_yaz(el, c"AXMinimized", false);
                }
                let no = numara(el).unwrap_or(0);
                bagli.insert(
                    y.id.clone(),
                    Bagli { el, no, pid, yol: y.yol.clone(), istenen: Kutu::default(), beklenen: Kutu::default(), siradan: siradan(el), cekiliyor: false, bakildi: Instant::now(), kondu: Instant::now(), gorunuyordu: false, boyutlaniyor: false, dur: None, bildirilen: Kutu::default(), enaz: 0.0, cekildi: None, onde: false },
                );
                uyar(app, &y.id, "oturdu");
            }
            let b = bagli.get_mut(&y.id).unwrap();

            // 2) hâlâ orada mı: kapandıysa sekme de kapanır; simge durumuna alındıysa sekme gizlenir
            if b.bakildi.elapsed() > Duration::from_millis(500) {
                b.bakildi = Instant::now();
                if cift(b.el, c"AXSize", BOYUT).is_none() || !b.siradan {
                    let yeni = calisan(&b.yol).and_then(|(_, p)| pencere_bul(p, None));
                    match yeni {
                        // aynı uygulamanın başka penceresi (ör. dosya seçme kutusundan sonra açılan belge) yuvaya geçer
                        Some(w) if numara(w).unwrap_or(0) != b.no => {
                            CFRelease(b.el);
                            crate::resim::unut(&y.id, b.no);
                            AXUIElementSetMessagingTimeout(w, 0.4);
                            (b.el, b.no, b.siradan) = (w, numara(w).unwrap_or(0), siradan(w));
                            b.istenen = Kutu::default();
                        }
                        Some(w) => CFRelease(w),
                        None if cift(b.el, c"AXSize", BOYUT).is_none() => {
                            let b = bagli.remove(&y.id).unwrap();
                            crate::resim::unut(&y.id, b.no);
                            CFRelease(b.el);
                            uyar(app, &y.id, "kapandi");
                            // arayüz sekmeyi kapatana kadar yeniden açma
                            bekleyen.entry(y.id.clone()).or_default().acildi = true;
                            continue;
                        }
                        None => {}
                    }
                } else if y.gorunur && mantik(b.el, c"AXMinimized") {
                    mantik_yaz(b.el, c"AXMinimized", false);
                    uyar(app, &y.id, "gizlendi");
                    continue;
                }
            }

            let simdi = liste.iter().find(|p| p.no == b.no).map(|p| p.kutu);

            // 3) kullanıcı pencereyi boyutlandırıyor ya da başlığından tutup çekiyor mu
            // Yeni konan pencere boyunu hemen bildirmez (ör. Electron): o sırada bir yere basmak boyutlandırma sayılmaz
            let yerlesti = b.kondu.elapsed() > Duration::from_millis(500);
            if basili && yerlesti && y.gorunur && b.istenen == hedef && !b.cekiliyor && simdi.is_some_and(|s| b.beklenen.en > 0.0 && boyutlandi(&b.beklenen, &s) && (bas.is_some_and(|(x, y)| kenarda(&b.beklenen, x, y)) || kenarda(&s, fx, fy))) {
                b.boyutlaniyor = true;
            }
            if b.boyutlaniyor {
                if basili {
                    continue;
                }
                b.boyutlaniyor = false;
                // yalnız yüksekliği değiştiyse sekmenin boyu aynı kalır, pencere yerine döner
                if let Some(s) = simdi.filter(|s| (s.en - hedef.en).abs() > 6.0) {
                    b.dur = Some(Instant::now());
                    b.enaz = 0.0;
                    let _ = app.emit("mac-olay", Olay { id: y.id.clone(), tur: "boyut", yol: String::new(), ad: String::new(), x: s.en });
                } else {
                    b.istenen = Kutu::default();
                }
            }
            if let Some(t) = b.dur {
                // sekmenin yeni boyu gelince ya da biraz bekleyince devam
                if b.istenen == hedef && t.elapsed() < Duration::from_millis(450) {
                    continue;
                }
                b.dur = None;
                b.istenen = Kutu::default();
            }
            if basili {
                if let Some(s) = simdi
                    && b.beklenen.en > 0.0
                    && yerlesti
                    && y.gorunur
                    && b.istenen == hedef
                    && ((s.x - b.beklenen.x).abs() > 24.0 || (s.y - b.beklenen.y).abs() > 24.0)
                    && s.icinde(fx, fy, 4.0)
                {
                    b.cekiliyor = true;
                }
                if b.cekiliyor {
                    continue;
                }
            } else if b.cekiliyor {
                b.cekiliyor = false;
                if !hedef.icinde(fx, fy, 24.0) {
                    // yuvanın dışına bırakıldı: uygulama dışarı çıktı, bırakıldığı yerde kalır
                    let b = bagli.remove(&y.id).unwrap();
                            crate::resim::unut(&y.id, b.no);
                    CFRelease(b.el);
                    bekleyen.entry(y.id.clone()).or_default().acildi = true;
                    ISTEK.lock().unwrap().yuvalar.retain(|q| q.id != y.id);
                    uyar(app, &y.id, "cikti");
                    continue;
                }
                b.istenen = Kutu::default();
            }

            // 4) yerine koy
            if y.gorunur {
                let kaymis = !basili && b.kondu.elapsed() > Duration::from_millis(400) && simdi.is_some_and(|s| !s.yakin(&b.beklenen, 3.0));
                if b.istenen != hedef || kaymis {
                    let onceki = (!kaymis && b.istenen.en > 0.0).then_some(b.istenen);
                    if let Some(k) = oturt(b.el, &hedef, onceki.as_ref()) {
                        b.istenen = hedef;
                        b.beklenen = k;
                        b.kondu = Instant::now();
                    }
                } else if b.enaz != hedef.en && !basili && b.kondu.elapsed() > Duration::from_millis(700) {
                    // Uygulama yerleşti: hâlâ yuvadan genişse daha dar olamıyordur, sekmenin en az genişliği bu olur.
                    // Hemen ölçülmez: küçülmesi bitmeden okunan boy eski boydur ve sekmeyi yanlış büyütür
                    b.enaz = hedef.en;
                    if let Some(s) = simdi.filter(|s| s.en > hedef.en + 4.0) {
                        let _ = app.emit("mac-olay", Olay { id: y.id.clone(), tur: "enaz", yol: String::new(), ad: String::new(), x: s.en });
                    }
                }
            } else if let Some(s) = simdi.filter(|_| liste.iter().position(|p| p.no == kabuk.no) < liste.iter().position(|p| p.no == b.no)) {
                // örtüldü (kabuk önünde): kabuğun dışına taşmasın. Örtülmeden taşınırsa kaydığı görünürdü
                let (x, yy) = iceri_al(&s, &kabuk.kutu);
                if (x - s.x).abs() > 1.0 || (yy - s.y).abs() > 1.0 {
                    cift_yaz(b.el, c"AXPosition", NOKTA, x, yy);
                    b.istenen = Kutu::default();
                }
            }
        }

        for (id, b) in bagli.iter_mut() {
            let yer = Kutu { x: b.beklenen.x - b.istenen.x, y: b.beklenen.y - b.istenen.y, en: b.beklenen.en, boy: b.beklenen.boy };
            if b.istenen.en > 0.0 && yer != b.bildirilen {
                b.bildirilen = yer;
                let _ = app.emit("mac-yer", (id, crate::resim::Yer { x: yer.x, y: yer.y, en: yer.en, boy: yer.boy }));
            }
        }

        // görüntü: örtülürken hemen (son hâl), görünürken ara ara; kullanıcı başka uygulamadayken çekilmez
        let bizde = liste.first().is_some_and(|p| p.pid == ben || bagli.values().any(|b| b.pid == p.pid));
        if bizde && crate::resim::acik() {
            for y in yuvalar {
                let Some(b) = bagli.get_mut(&y.id) else { continue };
                let ortuldu = b.gorunuyordu && !y.gorunur;
                b.gorunuyordu = y.gorunur;
                let durdu = y.gorunur && b.kondu.elapsed() > Duration::from_millis(500);
                if b.istenen.en > 0.0 && (ortuldu || (durdu && b.cekildi.is_none_or(|t| t.elapsed() > Duration::from_secs(4)))) {
                    b.cekildi = Some(Instant::now());
                    let yer = crate::resim::Yer { x: b.beklenen.x - b.istenen.x, y: b.beklenen.y - b.istenen.y, en: b.beklenen.en, boy: b.beklenen.boy };
                    crate::resim::cek(app, &y.id, b.no, yer);
                }
            }
        }

        // zaten oturan uygulamanın ikinci penceresi bırakıldıysa istek düşer (uygulama başına tek yuva)
        tercih.retain(|yol, _| !bagli.values().any(|b| &b.yol == yol));
        siraya_koy(app, yuvalar, &liste, &kabuk, bagli, bekleyen);
    }

    /// Önden arkaya: görünen uygulamalar · kabuk · örtülen uygulamalar. Kullanıcı başka bir uygulamadaysa karışılmaz.
    unsafe fn siraya_koy(app: &AppHandle, yuvalar: &[Yuva], liste: &[Pencere], kabuk: &Pencere, bagli: &mut HashMap<String, Bagli>, bekleyen: &mut HashMap<String, Bekleyen>) {
        let sira = |no: u32| liste.iter().position(|p| p.no == no);
        let ks = sira(kabuk.no);
        let ortulen: Vec<usize> = yuvalar.iter().filter(|y| !y.gorunur).filter_map(|y| bagli.get(&y.id)).filter_map(|b| sira(b.no)).collect();
        // yuvasında ve gerçekten önde mi: arayüz örtüyü ancak o zaman açar
        for y in yuvalar {
            let Some(b) = bagli.get_mut(&y.id) else { continue };
            let onde = y.gorunur && b.istenen.en > 0.0 && sira(b.no).is_some_and(|i| ks.is_some_and(|k| i < k) && !ortulen.iter().any(|o| *o < i));
            if onde != b.onde {
                b.onde = onde;
                let _ = app.emit("mac-onde", (&y.id, onde));
            }
        }
        let (Some(on), Some(ks)) = (liste.first(), ks) else { return };
        if on.pid != kabuk.pid && !bagli.values().any(|b| b.pid == on.pid) {
            return;
        }
        let mut gorunen = Vec::new();
        for y in yuvalar.iter().filter(|y| y.gorunur) {
            let Some(b) = bagli.get(&y.id) else { continue };
            match sira(b.no) {
                Some(i) => gorunen.push(i),
                // başka bir sahnede ya da gizli: öne çağır (arka arkaya çağırma)
                None => {
                    let bek = bekleyen.entry(y.id.clone()).or_default();
                    if bek.etkin.is_none_or(|t| t.elapsed() > Duration::from_millis(1500)) {
                        bek.etkin = Some(Instant::now());
                        etkinlestir(&b.yol);
                    }
                }
            }
        }
        let (one, yer) = sira_karari(ks, &gorunen, &ortulen);
        if let Some((yon, i)) = yer {
            sirala(app, yon, liste[i].no);
        }
        for (id, b) in bagli.iter().filter(|(_, b)| one.iter().any(|i| liste[*i].no == b.no)) {
            let bek = bekleyen.entry(id.clone()).or_default();
            if bek.etkin.is_none_or(|t| t.elapsed() > Duration::from_millis(400)) {
                bek.etkin = Some(Instant::now());
                AXUIElementPerformAction(b.el, yazi(c"AXRaise"));
                etkinlestir(&b.yol);
            }
        }
    }

    #[cfg(test)]
    mod test {
        use super::*;
        use objc2::sel;

        /// İzin gerektirmeyen çağrılar gerçek sistemde: imza uyuşmazlığı uygulamayı çökertirdi.
        #[test]
        fn sistem_cagrilari() {
            objc2::rc::autoreleasepool(|_| unsafe {
                let w = class!(NSWindow);
                w.verify_sel::<(), usize>(sel!(collectionBehavior)).unwrap();
                w.verify_sel::<(usize,), ()>(sel!(setCollectionBehavior:)).unwrap();
                w.verify_sel::<(isize, isize), ()>(sel!(orderWindow:relativeTo:)).unwrap();
                class!(NSRunningApplication).verify_sel::<(usize,), objc2::runtime::Bool>(sel!(activateWithOptions:)).unwrap();
                class!(NSNumber).verify_sel::<(), objc2::runtime::Bool>(sel!(boolValue)).unwrap();
                let (_, pid) = calisan("/System/Library/CoreServices/Finder.app").expect("Finder çalışıyor olmalı");
                assert!(pid > 0);
                assert!(calisan("/Applications/YokBoyleBirSey.app").is_none());
                assert_eq!(uygulama(pid).unwrap().0, "/System/Library/CoreServices/Finder.app");
                let l = ekrandakiler();
                assert!(l.iter().all(|p| p.no > 0 && p.pid > 0 && p.kutu.en >= 100.0));
                let _ = (fare(), sahnede_mi(1.0, 1.0));
                class!(NSPasteboard).verify_sel::<(), isize>(sel!(changeCount)).unwrap();
                assert!(surukleme_panosu() >= 0);
                println!("{} pencere, izin {}", l.len(), izin(false));
            });
        }
    }
}

/// Erişilebilirlik izni var mı. `sor` doğruysa ve izin yoksa macOS kullanıcıya izin penceresini gösterir.
#[tauri::command]
pub fn ax_izin(sor: bool) -> bool {
    #[cfg(target_os = "macos")]
    {
        let v = objc2::rc::autoreleasepool(|_| unsafe { yerli::izin(sor) });
        // yalnız açılışta bir kez: yeni sürümde izin kaldı mı belli olsun
        static YAZ: std::sync::Once = std::sync::Once::new();
        YAZ.call_once(|| log::info!("erişilebilirlik izni: {v}"));
        v
    }
    #[cfg(not(target_os = "macos"))]
    {
        let _ = sor;
        false
    }
}

/// Şeritteki yuvaların istenen hâli; her değişiklikte tamamı yollanır.
#[tauri::command]
pub fn ax_yuvalar(app: tauri::AppHandle, yuvalar: Vec<Yuva>) -> Result<(), String> {
    if yuvalar.iter().any(|y| ![y.x, y.y, y.en, y.boy].iter().all(|v| v.is_finite()) || (y.gorunur && (y.en < 50.0 || y.boy < 50.0))) {
        return Err("geçersiz ölçü".into());
    }
    #[cfg(target_os = "macos")]
    yerli::iste(app, yuvalar);
    #[cfg(not(target_os = "macos"))]
    let _ = app;
    Ok(())
}

/// Dışarıdan sürüklenen pencerenin bırakılabileceği yer (şerit); boşsa sürükleme izlenmez.
#[tauri::command]
pub fn ax_alan(app: tauri::AppHandle, yer: Option<Yer>) {
    #[cfg(target_os = "macos")]
    yerli::alan(app, yer);
    #[cfg(not(target_os = "macos"))]
    let _ = (app, yer);
}

/// Örtünün rengi: şeridin zemini neyse o (tema ya da arka plan değişince yollanır).
#[tauri::command]
pub fn ortu_renk(r: u8, g: u8, b: u8) {
    #[cfg(target_os = "macos")]
    crate::ortu::renk(r, g, b);
    #[cfg(not(target_os = "macos"))]
    let _ = (r, g, b);
}

/// Sekme gitti: `kapat` doğruysa uygulamanın penceresi kapatılır, değilse pencere dışarıda kalır.
#[tauri::command]
pub fn ax_birak(id: String, kapat: bool) {
    #[cfg(target_os = "macos")]
    yerli::birak(id, kapat);
    #[cfg(not(target_os = "macos"))]
    let _ = (id, kapat);
}

/// Oturan uygulamanın menüsündeki ⌘ kısayollu komut. Yalnız bilinen, zararsız komutlar geçer.
#[tauri::command]
pub fn ax_komut(id: String, harf: char) -> Result<(), String> {
    if !komut_olur(harf) {
        return Err("bilinmeyen komut".into());
    }
    #[cfg(target_os = "macos")]
    yerli::komut(id, harf);
    #[cfg(not(target_os = "macos"))]
    let _ = id;
    Ok(())
}

/// v yapıştır · c kopyala · k temizle · f bul · z geri al
fn komut_olur(harf: char) -> bool {
    matches!(harf, 'v' | 'c' | 'k' | 'f' | 'z')
}

/// Kabuğun penceresi taşındı ya da öne geldi: yeri saklanır, yuvalar hemen yeniden yerleşir.
pub fn kabuk_oynadi(w: &tauri::Window) {
    use tauri::Manager;
    if let (Ok(o), Ok(b), Ok(k)) = (w.outer_position(), w.outer_size(), w.scale_factor()) {
        #[cfg(target_os = "macos")]
        yerli::kabuk_yeri(w.app_handle(), Kutu { x: o.x as f64 / k, y: o.y as f64 / k, en: b.width as f64 / k, boy: b.height as f64 / k });
        #[cfg(not(target_os = "macos"))]
        let _ = (o, b, k, w.app_handle());
    }
    #[cfg(target_os = "macos")]
    yerli::uyandir();
}

/// Sistem Ayarları'nda Erişilebilirlik sayfasını açar (izin orada, kullanıcı tarafından verilir).
#[tauri::command]
pub fn ax_ayar_ac() -> Result<(), String> {
    let s = std::process::Command::new("/usr/bin/open")
        .arg("x-apple.systempreferences:com.apple.preference.security?Privacy_Accessibility")
        .status()
        .map_err(|e| e.to_string())?;
    if s.success() { Ok(()) } else { Err("ayarlar açılamadı".into()) }
}

#[cfg(test)]
mod test {
    use super::*;

    const YUVA: Kutu = Kutu { x: 100.0, y: 50.0, en: 800.0, boy: 600.0 };

    #[test]
    fn boyutu_degismeyen_ortalanir() {
        assert_eq!(ortala(&YUVA, (800.0, 600.0)), (100.0, 50.0));
        assert_eq!(ortala(&YUVA, (400.0, 300.0)), (300.0, 200.0));
        // yuvadan büyük kalan pencere sol üstten başlar, dışarı kaymaz
        assert_eq!(ortala(&YUVA, (1000.0, 700.0)), (100.0, 50.0));
    }

    #[test]
    fn boyutlandirma_yalniz_kenardan() {
        assert!(kenarda(&YUVA, 100.0, 300.0));
        assert!(kenarda(&YUVA, 905.0, 655.0));
        // içerisi ve 20 nokta aşağıdaki çubuk kenar değildir
        assert!(!kenarda(&YUVA, 400.0, 300.0));
        assert!(!kenarda(&YUVA, 400.0, 672.0));
    }

    #[test]
    fn yalniz_bilinen_komutlar() {
        assert!("vckfz".chars().all(komut_olur));
        // ⌘Q çıkar, ⌘W kapatır: arayüzden istenemez
        assert!(!"qwn".chars().any(komut_olur));
    }

    #[test]
    fn yanlis_uygulama_onde_kalmaz() {
        // [Claude, kabuk, Terminal]: olması gereken, dokunma
        assert_eq!(sira_karari(1, &[0], &[2]), (vec![], None));
        // [kabuk, Claude, Terminal]: kabuk Claude'un altına
        assert_eq!(sira_karari(0, &[1], &[2]), (vec![], Some((-1, 1))));
        // [Terminal, Claude, kabuk]: Claude öne, o gelene kadar kabuk Terminal'i de örter
        assert_eq!(sira_karari(2, &[1], &[0]), (vec![1], Some((1, 0))));
        // [kabuk, Terminal, Claude]: kabuk zaten örtüyor, yalnız Claude öne alınır
        assert_eq!(sira_karari(0, &[2], &[1]), (vec![2], None));
        // ikisi de görünüyor, kabuk arada kalmış: en alttakinin altına
        assert_eq!(sira_karari(1, &[0, 2], &[]), (vec![], Some((-1, 2))));
        // hiçbiri görünmüyor: kabuk öndekinin üstüne
        assert_eq!(sira_karari(1, &[], &[0, 2]), (vec![], Some((1, 0))));
    }

    #[test]
    fn ortulen_pencere_kabugun_icinde_kalir() {
        let kabuk = Kutu { x: 0.0, y: 0.0, en: 1000.0, boy: 800.0 };
        assert_eq!(iceri_al(&Kutu { x: 900.0, y: 700.0, en: 400.0, boy: 300.0 }, &kabuk), (600.0, 500.0));
        assert_eq!(iceri_al(&Kutu { x: -50.0, y: 10.0, en: 400.0, boy: 300.0 }, &kabuk), (0.0, 10.0));
        // kabuktan büyükse sol üste dayanır
        assert_eq!(iceri_al(&Kutu { x: 30.0, y: 30.0, en: 1400.0, boy: 900.0 }, &kabuk), (0.0, 0.0));
    }

    #[test]
    fn surukleme_ile_boyutlandirma_ayrilir() {
        assert!(suruklendi(&YUVA, &Kutu { x: 160.0, ..YUVA }));
        assert!(!suruklendi(&YUVA, &Kutu { x: 105.0, ..YUVA }));
        assert!(!suruklendi(&YUVA, &Kutu { x: 160.0, en: 740.0, ..YUVA }));
        assert!(boyutlandi(&YUVA, &Kutu { x: 160.0, en: 740.0, ..YUVA }));
        assert!(!boyutlandi(&YUVA, &Kutu { x: 160.0, ..YUVA }));
    }

    #[test]
    fn yuvanin_disina_birakma() {
        assert!(YUVA.icinde(120.0, 40.0, 24.0));
        assert!(!YUVA.icinde(950.0, 100.0, 24.0));
        assert!(YUVA.yakin(&Kutu { x: 102.0, ..YUVA }, 3.0));
        assert!(!YUVA.yakin(&Kutu { x: 110.0, ..YUVA }, 3.0));
    }
}
