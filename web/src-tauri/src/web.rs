//! Web sekmeleri: her web panosu pencerenin içinde ayrı, gerçek bir web görünümüdür (macOS'ta WKWebView).
//! Arayüz panonun yerini ölçer ve görünümü oraya oturtur; menü açılınca ya da pano görünmüyorsa gizler.
//! Görünüm adres ve başlık değişince, yeni pencere istediğinde arayüze `web-olay` yollar.

use serde::Serialize;
use tauri::webview::{DownloadEvent, NewWindowResponse, PageLoadEvent};
use tauri::{AppHandle, Emitter, LogicalPosition, LogicalSize, Manager, Url, Webview, WebviewBuilder, WebviewUrl};

#[derive(Clone, Serialize)]
struct Olay {
    id: String,
    /// "adres", "baslik", "yeni" (yeni sekmede açılmak isteyen bağlantı), "yukleniyor",
    /// "resim" (görünümün ekran görüntüsü, data:image/jpeg adresi), "indi-basla" ve "indi-bitti" (JSON)
    tur: &'static str,
    deger: String,
}

fn etiket(id: &str) -> String {
    format!("web-{id}")
}

pub(crate) fn yolla(app: &AppHandle, id: &str, tur: &'static str, deger: String) {
    log::info!("web {id} {tur}: {deger}");
    let _ = app.emit("web-olay", Olay { id: id.to_string(), tur, deger });
}

pub(crate) fn gorunum(app: &AppHandle, id: &str) -> Result<Webview, String> {
    app.get_webview(&etiket(id)).ok_or_else(|| format!("{id} için web görünümü yok"))
}

fn adres(url: &str) -> Result<Url, String> {
    url.parse::<Url>().map_err(|e| format!("adres okunamadı: {e}"))
}

/// Görünümü açar ya da varsa yerine taşıyıp gösterir. Konum ve boyut pencerenin içinde, mantıksal piksel.
/// Not: `add_child` ana iş parçacığını beklediği için komut `async` olmalı (yoksa kilitlenir).
#[tauri::command]
#[allow(clippy::too_many_arguments)]
pub async fn web_ac(
    app: AppHandle,
    id: String,
    url: String,
    x: f64,
    y: f64,
    w: f64,
    h: f64,
    kx: f64,
    ky: f64,
    kw: f64,
    kh: f64,
    r: f64,
    gizli: bool,
    profil: Option<String>,
    durgun: bool,
) -> Result<(), String> {
    // tam: sayfanın tamamı; kirp: görünen parçası (şeridin kenarından taşan yer kesilir)
    let tam = (x, y, w.max(1.0), h.max(1.0));
    let kirp = (kx, ky, kw.max(1.0), kh.max(1.0));
    let konum = LogicalPosition::new(x, y);
    let boy = LogicalSize::new(w.max(1.0), h.max(1.0));
    if let Ok(v) = gorunum(&app, &id) {
        yerlestir(&v, tam, kirp, r);
        return v.show().map_err(|e| e.to_string());
    }
    log::info!("web {id} açılıyor: {url} ({w:.0}×{h:.0}, gizli: {gizli})");
    let pencere = app.get_window("main").ok_or("ana pencere yok")?;
    let (a1, a2, a3, a4) = (app.clone(), app.clone(), app.clone(), app.clone());
    let (i1, i2, i3, i4) = (id.clone(), id.clone(), id.clone(), id.clone());
    let mut kurucu = WebviewBuilder::new(etiket(&id), WebviewUrl::External(adres(&url)?));
    // her profilin çerezleri ve girişleri ayrı durur; profili olmayan pencere ortak depoyu kullanır
    if let Some(p) = profil.as_deref() {
        kurucu = kurucu.profile_identifier(crate::veri::profil_no(p)?);
    }
    if durgun {
        kurucu = kurucu.initialization_script(DURGUN_JS);
    }
    // Safari'nin kimliği: yoksa Google gibi siteler WKWebView'a eski sürümlerini gönderir. Windows'un motoru (Edge) kendi kimliğiyle gezer
    if cfg!(target_os = "macos") {
        kurucu = kurucu.user_agent(SAFARI);
    }
    let kurucu = kurucu
        .incognito(gizli)
        .initialization_script(MEDYA_ON_JS)
        .initialization_script(SAGTIK_JS)
        .on_page_load(move |_, yuk| match yuk.event() {
            PageLoadEvent::Started => yolla(&a1, &i1, "yukleniyor", yuk.url().to_string()),
            PageLoadEvent::Finished => yolla(&a1, &i1, "adres", yuk.url().to_string()),
        })
        .on_document_title_changed(move |_, baslik| yolla(&a2, &i2, "baslik", baslik))
        // target=_blank ve window.open: ayrı pencere yerine Zation'da yeni sekme
        .on_new_window(move |u, _| {
            yolla(&a3, &i3, "yeni", u.to_string());
            NewWindowResponse::Deny
        })
        // dosya İndirilenler klasörüne iner (aynı ad varsa sonuna sayı eklenir); arayüz listesini tutar
        .on_download(move |_, olay| {
            match olay {
                DownloadEvent::Requested { url, destination } => {
                    yolla(&a4, &i4, "indi-basla", serde_json::json!({ "url": url.as_str(), "yol": destination.to_string_lossy() }).to_string())
                }
                DownloadEvent::Finished { url, success, .. } => {
                    yolla(&a4, &i4, "indi-bitti", serde_json::json!({ "url": url.as_str(), "tamam": success }).to_string())
                }
                _ => {}
            }
            true
        });
    let v = pencere.add_child(kurucu, konum, boy).map_err(|e| e.to_string())?;
    yerlestir(&v, tam, kirp, r);
    Ok(())
}

/// Görünümü kırpma kutusuna koyup yerleştirir ve köşelerini panonun köşesi kadar yuvarlar (yalnız macOS;
/// ötekilerde kırpmadan yerleştirir).
fn yerlestir(v: &Webview, tam: (f64, f64, f64, f64), kirp: (f64, f64, f64, f64), r: f64) {
    #[cfg(target_os = "macos")]
    {
        let _ = v.with_webview(move |w| unsafe {
            use crate::mac::{kirpip_yerlestir, Kutu};
            use objc2::msg_send;
            use objc2::runtime::AnyObject;
            let wk = w.inner() as *mut AnyObject;
            if wk.is_null() {
                return;
            }
            let k = |(x, y, w, h): (f64, f64, f64, f64)| Kutu { x, y, w, h };
            kirpip_yerlestir(wk, k(tam), k(kirp));
            // iki parmakla sola/sağa kaydırınca geri/ileri (Safari gibi)
            let _: () = msg_send![wk, setAllowsBackForwardNavigationGestures: true];
            let _: () = msg_send![wk, setWantsLayer: true];
            let katman: *mut AnyObject = msg_send![wk, layer];
            if !katman.is_null() {
                let _: () = msg_send![katman, setCornerRadius: r];
                let _: () = msg_send![katman, setMasksToBounds: true];
            }
        });
    }
    #[cfg(not(target_os = "macos"))]
    {
        let _ = r;
        let _ = v.set_position(LogicalPosition::new(tam.0, tam.1));
        let _ = v.set_size(LogicalSize::new(tam.2, tam.3));
        let _ = kirp;
    }
}

/// macOS: görünümün kırpma kutusuna bir iş yaptırır (gizle, kaldır).
fn kutuya(v: &Webview, gizle: Option<bool>) {
    #[cfg(target_os = "macos")]
    {
        let _ = v.with_webview(move |w| unsafe {
            let wk = w.inner() as *mut objc2::runtime::AnyObject;
            match gizle {
                Some(g) => crate::mac::kutuyu_gizle(wk, g),
                None => crate::mac::kutuyu_kaldir(wk),
            }
        });
    }
    #[cfg(not(target_os = "macos"))]
    let _ = (v, gizle);
}

/// Yol gerçekten verilen klasörün içinde mi (bağlantılar çözülerek).
fn icinde(klasor: &std::path::Path, yol: &str) -> Option<std::path::PathBuf> {
    let y = std::path::Path::new(yol).canonicalize().ok()?;
    y.starts_with(klasor.canonicalize().ok()?).then_some(y)
}

/// İndirilen dosyayı Finder'da gösterir (açmaz). Yalnız İndirilenler klasöründeki dosyalar.
#[tauri::command(async)]
pub fn dosya_goster(app: AppHandle, yol: String) -> Result<(), String> {
    let klasor = app.path().download_dir().map_err(|e| e.to_string())?;
    let y = icinde(&klasor, &yol).ok_or("dosya İndirilenler'de yok")?;
    #[cfg(target_os = "windows")]
    {
        // Gezgin başarıda da 0 dönmez: yalnız açılıp açılmadığına bakılır
        use std::os::windows::process::CommandExt;
        let y = y.to_string_lossy().trim_start_matches(r"\\?\").to_string();
        std::process::Command::new("explorer").raw_arg(format!("/select,\"{y}\"")).spawn().map(|_| ()).map_err(|e| e.to_string())
    }
    #[cfg(not(target_os = "windows"))]
    {
        let s = std::process::Command::new("/usr/bin/open").arg("-R").arg(y).status().map_err(|e| e.to_string())?;
        if s.success() { Ok(()) } else { Err("gösterilemedi".into()) }
    }
}

#[cfg(test)]
mod testler {
    use super::{icinde, is_js};
    #[test]
    fn aranan_yazi_koda_karismaz() {
        let j = is_js("bul", "a\");alert(1);//").unwrap();
        assert!(j.ends_with(r#"("a\");alert(1);//",false,true)"#));
        assert!(is_js("baska", "x").is_none());
        assert!(is_js("medya", "\");alert(1);//").unwrap().ends_with(r#"("\");alert(1);//")"#));
    }
    #[test]
    fn yalniz_klasorun_icindeki_dosya() {
        let k = std::env::temp_dir().join(format!("zation-indir-{}", std::process::id()));
        std::fs::create_dir_all(k.join("ic")).unwrap();
        std::fs::write(k.join("ic/a.txt"), "a").unwrap();
        std::fs::write(k.join("b.txt"), "b").unwrap();
        let ic = k.join("ic");
        assert!(icinde(&ic, ic.join("a.txt").to_str().unwrap()).is_some());
        assert!(icinde(&ic, ic.join("../b.txt").to_str().unwrap()).is_none());
        assert!(icinde(&ic, "/etc/hosts").is_none());
        assert!(icinde(&ic, ic.join("yok.txt").to_str().unwrap()).is_none());
        std::fs::remove_dir_all(&k).unwrap();
    }
}

#[tauri::command]
pub async fn web_gizle(app: AppHandle, id: String) -> Result<(), String> {
    match gorunum(&app, &id) {
        Ok(v) => {
            kutuya(&v, Some(true));
            v.hide().map_err(|e| e.to_string())
        }
        Err(_) => Ok(()),
    }
}

#[tauri::command]
pub async fn web_kapat(app: AppHandle, id: String) -> Result<(), String> {
    match gorunum(&app, &id) {
        Ok(v) => {
            kutuya(&v, None);
            v.close().map_err(|e| e.to_string())
        }
        Err(_) => Ok(()),
    }
}

#[tauri::command]
pub async fn web_git(app: AppHandle, id: String, url: String) -> Result<(), String> {
    log::info!("web {id} git: {url}");
    gorunum(&app, &id)?.navigate(adres(&url)?).map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn web_yenile(app: AppHandle, id: String) -> Result<(), String> {
    gorunum(&app, &id)?.reload().map_err(|e| e.to_string())
}

/// Sayfada arar ve bulunan sayısını döner. `window.find` sayfanın kendi seçimini gezdirir ve görünür yere kaydırır.
/// YENI: seçim başa alınır, böylece yazdıkça aynı yerdeki eşleşme büyür.
const BUL_JS: &str = r#"(function(q,geri,yeni){try{const s=getSelection();if(!q){s&&s.removeAllRanges();return 0}
if(yeni&&s&&s.rangeCount)s.collapseToStart();
const v=window.find(q,false,geri,true,false,true,false);
const n=(document.body.innerText||'').toLocaleLowerCase().split(q.toLocaleLowerCase()).length-1;
return Math.max(n,v?1:0)}catch(e){return 0}})"#;

/// Okuma modu: en çok paragraf taşıyan bölümün yazısını ve resimlerini sayfanın üstünde sade gösterir; yeniden çağrılınca kalkar.
/// Gölge kök ve hazır stil kullanır: sitenin stili karışmaz, sitenin güvenlik kuralı da engellemez. Yazı yoksa -1.
const OKUMA_JS: &str = r#"(function(){try{const K='zation-okuma',e=document.getElementById(K);
if(e){e.remove();document.documentElement.style.removeProperty('overflow');return 0}
const puan=new Map();for(const p of document.querySelectorAll('p')){const u=(p.innerText||'').trim().length;if(u<40)continue;
const a=p.parentElement;if(!a)continue;puan.set(a,(puan.get(a)||0)+u);const b=a.parentElement;if(b)puan.set(b,(puan.get(b)||0)+u/2)}
let en=null,ep=0;for(const [k,v] of puan)if(v>ep){en=k;ep=v}
if(!en)return -1;
const c=en.cloneNode(true);c.querySelectorAll('script,style,link,nav,form,iframe,button,input,select,textarea,aside,noscript,[hidden],[aria-hidden=true]').forEach(x=>x.remove());
for(const x of [c,...c.querySelectorAll('*')])for(const a of [...x.attributes])if(!['href','src','srcset','alt','colspan','rowspan','lang','dir'].includes(a.name))x.removeAttribute(a.name);
const h=document.createElement('div');h.id=K;h.style.cssText='position:fixed;inset:0;z-index:2147483647;overflow:auto;overscroll-behavior:contain';
const r=h.attachShadow({mode:'open'}),st=new CSSStyleSheet();
st.replaceSync(':host{color-scheme:light dark;background:Canvas;color:CanvasText}main{max-width:680px;margin:0 auto;padding:48px 24px 96px;font:19px/1.6 ui-serif,"New York",Georgia,serif;overflow-wrap:break-word}h1{font-size:34px;line-height:1.2}img,video,svg{max-width:100%;height:auto}a{color:LinkText}table{border-collapse:collapse;display:block;overflow:auto}td,th{padding:4px 8px;border:1px solid GrayText}pre{overflow:auto}');
r.adoptedStyleSheets=[st];const m=document.createElement('main'),b=document.createElement('h1');b.textContent=document.title;
m.append(b,c);r.append(m);document.body.append(h);document.documentElement.style.setProperty('overflow','hidden');return 1}catch(e){return -1}})()"#;

/// Öğe gizle: üzerine gelinen parça çerçevelenir, basılan gizlenir ve seçim biter; Esc vazgeçer. Sayfa yenilenince geri gelir.
const SADE_JS: &str = r#"(function(){try{const K='zation-sade';if(window[K]){window[K]();return 0}
let e=null,o='';const birak=()=>{if(e){e.style.outline=o;e=null}};
const ust=x=>{if(x.target===e||!(x.target instanceof HTMLElement)||x.target===document.body||x.target===document.documentElement)return;birak();e=x.target;o=e.style.outline;e.style.outline='2px solid #0a84ff'};
const bas=x=>{x.preventDefault();x.stopImmediatePropagation();const y=e;son();if(y)y.style.setProperty('display','none','important')};
const tus=x=>{if(x.key==='Escape'){x.preventDefault();x.stopImmediatePropagation();son()}};
function son(){birak();removeEventListener('mouseover',ust,true);removeEventListener('click',bas,true);removeEventListener('keydown',tus,true);delete window[K]}
addEventListener('mouseover',ust,true);addEventListener('click',bas,true);addEventListener('keydown',tus,true);window[K]=son;return 1}catch(e){return -1}})()"#;

/// Koyulaştır: açık renkli sayfanın ışığı çevrilir, resim ve videolar olduğu gibi kalır; yeniden çağrılınca kalkar. Zaten koyu sayfaya dokunmaz (-1).
const KOYU_JS: &str = r#"(function(){try{const w=window,K='zationKoyu',A=document;
if(w[K]){A.adoptedStyleSheets=A.adoptedStyleSheets.filter(x=>x!==w[K]);delete w[K];return 0}
const r=[A.body,A.documentElement].map(x=>getComputedStyle(x).backgroundColor.match(/[\d.]+/g).map(Number)).find(c=>c.length<4||c[3]>0);
if(r&&(r[0]*299+r[1]*587+r[2]*114)/1000<110)return -1;
const s=new CSSStyleSheet();s.replaceSync('html{filter:invert(.92) hue-rotate(180deg)!important;background:#fff!important}img,video,picture,canvas,iframe,embed,object,[style*="background-image"]{filter:invert(1) hue-rotate(180deg)!important}picture img{filter:none!important}');
A.adoptedStyleSheets=[...A.adoptedStyleSheets,s];w[K]=s;return 1}catch(e){return -1}})()"#;

/// Ses: sayfadaki bütün ses ve videolar susar, sonradan başlayanlar da; yeniden çağrılınca açılır.
const SESSIZ_JS: &str = r#"(function(){try{const w=window,K='zationSessiz';
if(w[K]){removeEventListener('play',w[K].f,true);w[K].l.forEach(x=>{x.muted=false});delete w[K];return 0}
const l=new Set(),sus=x=>{if(x instanceof HTMLMediaElement&&!x.muted){x.muted=true;l.add(x)}},f=e=>sus(e.target);
document.querySelectorAll('audio,video').forEach(sus);addEventListener('play',f,true);w[K]={f,l};return 1}catch(e){return -1}})()"#;

/// Medya, sayfa açılmadan önce: en son çalan ses ya da video (sayfada görünmese de) ve sitenin kendi önceki/sonraki işleri akılda tutulur.
/// Siteler bunları tarayıcının medya düğmeleri için zaten bildirir (mediaSession); burada yalnız dinlenir.
const MEDYA_ON_JS: &str = r#"(function(){try{const w=window,K='zationMedya';if(w[K])return;const m={s:null,c:null,h:{}};
Object.defineProperty(w,K,{value:m});
const P=HTMLMediaElement.prototype,o=P.play;P.play=function(){m.s=this;if(m.v!=null)this.volume=m.v;return o.apply(this,arguments)};
addEventListener('play',e=>{if(e.target instanceof HTMLMediaElement){m.s=e.target;if(m.v!=null)m.s.volume=m.v}},true);
const M=navigator.mediaSession;if(M&&M.setActionHandler){const f=M.setActionHandler.bind(M);M.setActionHandler=(a,g)=>{const r=f(a,g);m.h[a]=g;return r}}}catch(e){}})()"#;

/// Videoya sağ tıklayınca önce sistemin menüsü açılır: "Resim içinde resim" oradadır. YouTube gibi siteler kendi menüsünü araya koyar;
/// hemen ardından yapılan ikinci sağ tık onu açar.
const SAGTIK_JS: &str = r#"(function(){try{let t=-1e9;addEventListener('contextmenu',e=>{if(!(e.target instanceof HTMLVideoElement))return;
if(e.timeStamp-t<4000){t=-1e9;return}t=e.timeStamp;e.stopImmediatePropagation()},true)}catch(e){}})()"#;

/// Resim içinde resim: çalan, yoksa görünen en büyük videoyu sistemin küçük penceresine çıkarır; çıkmışsa geri alır. Duran video başlar.
/// Tarayıcı basış isterse (Windows) sayfaya yapılan ilk tıkta çıkar.
pub const PIP_JS: &str = r#"(function(){try{const w=window,m=w.zationMedya||{},P='picture-in-picture',l=[...document.querySelectorAll('video')],
o=document.pictureInPictureElement||l.find(x=>x.webkitPresentationMode===P);
if(o){if(o.webkitSetPresentationMode)o.webkitSetPresentationMode('inline');else document.exitPictureInPicture().catch(()=>{});return 'kapandi'}
const a=x=>{const r=x.getBoundingClientRect();return r.width*r.height},g=l.filter(x=>x.readyState&&x.videoWidth),
c=(g.includes(m.s)&&!m.s.paused&&m.s)||g.sort((x,y)=>(!y.paused-!x.paused)||a(y)-a(x))[0];
if(!c)return 'yok';
c.disablePictureInPicture=false;c.removeAttribute('disablepictureinpicture');w.zationDurgun=false;
if(c.paused){const p=c.play();if(p)p.catch(()=>{})}
if(c.webkitSetPresentationMode)c.webkitSetPresentationMode(P);
else c.requestPictureInPicture().catch(()=>addEventListener('click',()=>c.requestPictureInPicture().catch(()=>{}),{capture:true,once:true}));
return 'acildi'}catch(e){return 'yok'}})()"#;

/// Açılışta gelen pencere: video ve ses, sayfaya dokunulana ya da Medya'dan başlatılana kadar başlamaz. Sessiz dönen süs videoları sürer.
pub const DURGUN_JS: &str = r#"(function(){try{const w=window,K='zationDurgun',S='zation-dokundu';if(w[K]!==undefined)return;
try{if(sessionStorage.getItem(S)){w[K]=false;return}}catch(e){}
w[K]=true;const ac=()=>{w[K]=false;try{sessionStorage.setItem(S,'1')}catch(e){}};
['pointerdown','keydown'].forEach(t=>addEventListener(t,ac,{capture:true,once:true}));
const sus=x=>w[K]&&!(x.muted&&x.loop),P=HTMLMediaElement.prototype,o=P.play;
P.play=function(){return sus(this)?Promise.reject(new DOMException('durgun','NotAllowedError')):o.apply(this,arguments)};
addEventListener('play',e=>{if(e.target instanceof HTMLMediaElement&&sus(e.target))e.target.pause()},true)}catch(e){}})()"#;

/// Medya: çalanı bulur, istenirse başlatır/durdurur ya da önceki/sonrakine geçer; hâlini yazı olarak döner. Çalan yoksa boş.
/// Hiç başlatılmamışsa sayfadaki en uzun (en az yarım dakikalık) sesli video ya da ses döner ki buradan başlatılabilsin.
/// `ses:40` sesi ayarlar (0–100); sayfada sonra başlayan parçalar da o sesle çalar.
/// Sessiz oynayan süs videoları ve beş saniyeden kısa sesler sayılmaz.
const MEDYA_JS: &str = r#"(function(is){try{const w=window,m=w.zationMedya||{h:{}},z=w.zationSessiz,
sesli=x=>(!x.muted||(z&&z.l.has(x)))&&(x.volume>0||m.v===0)&&!(x.duration<5),
c=[m.s,...document.querySelectorAll('video,audio')].find(x=>x&&!x.paused&&!x.ended&&sesli(x))||m.c||[...document.querySelectorAll('video,audio')].filter(x=>x.readyState&&sesli(x)&&!(x.duration<30)).sort((a,b)=>b.duration-a.duration)[0];
if(!c||!c.readyState)return '';if(!c.paused)m.c=c;const h=m.h;
try{if(is==='oynat'){w.zationDurgun=false;if(c.paused){const p=c.play();if(p)p.catch(()=>{})}else c.pause()}
else if(is==='onceki'){if(h.previoustrack)h.previoustrack({action:'previoustrack'});else c.currentTime=0}
else if(is==='geri'||is==='ileri')c.currentTime=Math.max(0,c.currentTime+(is==='geri'?-10:10))
else if(is==='sonraki'&&h.nexttrack)h.nexttrack({action:'nexttrack'})
else if(is.startsWith('ses:')){m.v=Math.max(0,Math.min(1,+is.slice(4)/100||0));c.volume=m.v}}catch(e){}
const d=navigator.mediaSession&&navigator.mediaSession.metadata;
return JSON.stringify({c:!c.paused&&!c.ended,ad:(d&&d.title)||document.title,s:!!h.nexttrack,v:Math.round(c.volume*100),g:c instanceof HTMLVideoElement&&c.videoWidth>0})}catch(e){return ''}})"#;

fn is_js(is: &str, deger: &str) -> Option<String> {
    let q = serde_json::to_string(deger).ok()?;
    match is {
        "bul" => Some(format!("{BUL_JS}({q},false,true)")),
        "bul-ileri" => Some(format!("{BUL_JS}({q},false,false)")),
        "bul-geri" => Some(format!("{BUL_JS}({q},true,false)")),
        "okuma" => Some(OKUMA_JS.to_string()),
        "pip" => Some(PIP_JS.to_string()),
        "sade" => Some(SADE_JS.to_string()),
        "koyu" => Some(KOYU_JS.to_string()),
        "sessiz" => Some(SESSIZ_JS.to_string()),
        "medya" => Some(format!("{MEDYA_JS}({q})")),
        _ => None,
    }
}

/// Sayfada bir iş yapar ve sonucunu döner. İşler buradaki hazır listeden; arayüz serbest kod yollayamaz.
#[tauri::command(async)]
pub fn web_is(app: AppHandle, id: String, is: String, deger: String) -> Result<String, String> {
    let v = gorunum(&app, &id)?;
    match is.as_str() {
        "yazdir" => return v.print().map(|_| String::new()).map_err(|e| e.to_string()),
        "gelistirici" => {
            v.open_devtools();
            return Ok(String::new());
        }
        // önbelleğe bakmadan yeniler
        "ham-yenile" => {
            #[cfg(target_os = "macos")]
            return v
                .with_webview(|w| unsafe {
                    let wk = w.inner() as *mut objc2::runtime::AnyObject;
                    if !wk.is_null() {
                        let _: *mut objc2::runtime::AnyObject = objc2::msg_send![wk, reloadFromOrigin];
                    }
                })
                .map(|_| String::new())
                .map_err(|e| e.to_string());
            #[cfg(not(target_os = "macos"))]
            return v.reload().map(|_| String::new()).map_err(|e| e.to_string());
        }
        _ => {}
    }
    let js = is_js(&is, &deger).ok_or("bilinmeyen iş")?;
    let (yolla, al) = std::sync::mpsc::channel();
    // Windows'un motoru küçük pencereyi yalnız kullanıcının basışıyla açar: basış bizim düğmemizdedir, sayfaya öyle bildirilir
    #[cfg(target_os = "windows")]
    let basisli = is == "pip";
    #[cfg(not(target_os = "windows"))]
    let basisli = false;
    if basisli {
        #[cfg(target_os = "windows")]
        v.with_webview(move |w| basisli_calistir(&w, &js, yolla)).map_err(|e| e.to_string())?;
    } else {
        v.eval_with_callback(js, move |s| {
            let _ = yolla.send(s);
        })
        .map_err(|e| e.to_string())?;
    }
    let s = al.recv_timeout(std::time::Duration::from_secs(3)).map_err(|_| "sayfa yanıt vermedi".to_string())?;
    // medya iki saniyede bir sorulur: günlüğe yazılmaz
    if is != "medya" {
        log::info!("web {id} {is}: {s}");
    }
    Ok(s)
}

/// Kodu, kullanıcı sayfaya basmış gibi çalıştırır ve döndürdüğü yazıyı yollar.
#[cfg(target_os = "windows")]
fn basisli_calistir(w: &tauri::webview::PlatformWebview, js: &str, yolla: std::sync::mpsc::Sender<String>) {
    use webview2_com::CallDevToolsProtocolMethodCompletedHandler;
    use windows::core::HSTRING;
    let istek = serde_json::json!({ "expression": js, "userGesture": true, "returnByValue": true }).to_string();
    let bitti = CallDevToolsProtocolMethodCompletedHandler::create(Box::new(move |_, y: String| {
        let d = serde_json::from_str::<serde_json::Value>(&y).ok().and_then(|x| x["result"]["value"].as_str().map(str::to_string));
        let _ = yolla.send(d.unwrap_or_default());
        Ok(())
    }));
    unsafe {
        if let Ok(c) = w.controller().CoreWebView2() {
            let _ = c.CallDevToolsProtocolMethod(&HSTRING::from("Runtime.evaluate"), &HSTRING::from(istek), &bitti);
        }
    }
}

/// Adresi Mac'in varsayılan tarayıcısında açar. Yalnız http ve https.
#[tauri::command(async)]
pub fn dis_ac(url: String) -> Result<(), String> {
    let u = adres(&url)?;
    if !matches!(u.scheme(), "http" | "https") {
        return Err("yalnız site adresi açılır".into());
    }
    #[cfg(target_os = "windows")]
    let mut komut = {
        let mut k = std::process::Command::new("rundll32");
        k.arg("url.dll,FileProtocolHandler");
        k
    };
    #[cfg(not(target_os = "windows"))]
    let mut komut = std::process::Command::new("/usr/bin/open");
    let s = komut.arg(u.as_str()).status().map_err(|e| e.to_string())?;
    if s.success() { Ok(()) } else { Err("açılamadı".into()) }
}

#[tauri::command]
pub async fn web_zoom(app: AppHandle, id: String, z: f64) -> Result<(), String> {
    gorunum(&app, &id)?.set_zoom(z).map_err(|e| e.to_string())
}

/// Görünümün ekran görüntüsünü alır ve `web-olay` ile "resim" olarak yollar. Arayüz bunu görünüm gizliyken
/// (kaydırırken, menü açıkken) yer tutucuda gösterir; böylece sayfa yanıp sönmez. Yalnız macOS.
/// Safari 18 (macOS) kimliği.
const SAFARI: &str = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Safari/605.1.15";

/// Görünümün şu anki adresini bildirir ("konum" olayı). Sayfa yüklenmeden değişen adresler (sayfa içi gezinme,
/// iki parmakla geri) böyle yakalanır; arayüz ara ara sorar.
#[tauri::command]
pub async fn web_durum(app: AppHandle, id: String) -> Result<(), String> {
    let v = gorunum(&app, &id)?;
    #[cfg(target_os = "macos")]
    {
        let (a, i) = (app.clone(), id.clone());
        v.with_webview(move |w| unsafe {
            use objc2::msg_send;
            use objc2::runtime::AnyObject;
            let wk = w.inner() as *mut AnyObject;
            if wk.is_null() {
                return;
            }
            let url: *mut AnyObject = msg_send![wk, URL];
            if url.is_null() {
                return;
            }
            let yazi: *mut AnyObject = msg_send![url, absoluteString];
            if yazi.is_null() {
                return;
            }
            let c: *const std::ffi::c_char = msg_send![yazi, UTF8String];
            if c.is_null() {
                return;
            }
            let u = std::ffi::CStr::from_ptr(c).to_string_lossy().into_owned();
            // her saniye sorulur: günlüğe yazılmaz
            let _ = a.emit("web-olay", Olay { id: i.clone(), tur: "konum", deger: u });
        })
        .map_err(|e| e.to_string())?;
    }
    #[cfg(not(target_os = "macos"))]
    let _ = (v, app);
    Ok(())
}

#[tauri::command]
pub async fn web_resim(app: AppHandle, id: String) -> Result<(), String> {
    let v = gorunum(&app, &id)?;
    #[cfg(target_os = "macos")]
    {
        let (a, i) = (app.clone(), id.clone());
        v.with_webview(move |w| unsafe { resim_al(w.inner() as *mut objc2::runtime::AnyObject, a, i) })
            .map_err(|e| e.to_string())?;
    }
    #[cfg(not(target_os = "macos"))]
    let _ = (v, app);
    Ok(())
}

#[cfg(target_os = "macos")]
unsafe fn resim_al(wk: *mut objc2::runtime::AnyObject, app: AppHandle, id: String) {
    use base64::Engine;
    use objc2::runtime::AnyObject;
    use objc2::{class, msg_send};
    if wk.is_null() {
        return;
    }
    // görüntü kaydırırken gerçek sayfanın yerinde durur: görünümün kendi boyu ve ekran çözünürlüğünde, keskin
    let ayar: *mut AnyObject = msg_send![class!(WKSnapshotConfiguration), new];
    let blok = block2::RcBlock::new(move |img: *mut AnyObject, _hata: *mut AnyObject| {
        if img.is_null() {
            return;
        }
        let tiff: *mut AnyObject = msg_send![img, TIFFRepresentation];
        if tiff.is_null() {
            return;
        }
        let rep: *mut AnyObject = msg_send![class!(NSBitmapImageRep), imageRepWithData: tiff];
        if rep.is_null() {
            return;
        }
        let anahtar: *mut AnyObject = msg_send![class!(NSString), stringWithUTF8String: c"NSImageCompressionFactor".as_ptr()];
        let oran: *mut AnyObject = msg_send![class!(NSNumber), numberWithDouble: 0.85f64];
        let ozellik: *mut AnyObject = msg_send![class!(NSDictionary), dictionaryWithObject: oran, forKey: anahtar];
        // NSBitmapImageFileTypeJPEG = 3
        let veri: *mut AnyObject = msg_send![rep, representationUsingType: 3usize, properties: ozellik];
        if veri.is_null() {
            return;
        }
        let uz: usize = msg_send![veri, length];
        let bas: *const u8 = msg_send![veri, bytes];
        if bas.is_null() || uz == 0 {
            return;
        }
        let baytlar = unsafe { std::slice::from_raw_parts(bas, uz) };
        let url = format!("data:image/jpeg;base64,{}", base64::engine::general_purpose::STANDARD.encode(baytlar));
        log::debug!("web {id} resim: {} kB", uz / 1024);
        let _ = app.emit("web-olay", Olay { id: id.clone(), tur: "resim", deger: url });
    });
    let _: () = msg_send![wk, takeSnapshotWithConfiguration: ayar, completionHandler: &*blok];
    let _: () = msg_send![ayar, release];
}
