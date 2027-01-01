// KOMUTLAR: kabuğun yapabildiği her şey tek listede. Tümü, Bu pencere, çubuğun sağındaki düğmeler, Çubuğu düzenle, arama ve
// kısayol tuşları hep buradan okur; yeni bir komut eklemek için burası yeter. Açılan şeyler (sekme, site, uygulama…) ogeler.ts'ten eklenir.
import { boslukYaz } from './bosluk.ts'
import { SES_ADIM, uygMu, type Medya } from './medya.ts'
import { medyaSes, medyaYap, pipAc, videolu } from './medyaOlay.ts'
import { adSor } from './klasor.ts'
import { ISLEV_KUTU, ISLEV_YERI, UST_SEKME, ayriSatirMi } from './cubukboy.ts'
import { ALTERNATIFLER } from '../alternatifler/liste.ts'
import { sohbetAc, yzModeller } from './sohbet.ts'
import { ALTLAR, AYAR } from './islevyer.ts'
import { CIHAZLAR, cihazOlur } from './cihaz.ts'
import { FIRMS } from './data.ts'
import { tumPanolar, BASLA, MODS, alanKapali, WI, WN, YAPIS_IC, KAPALI_GUN, TOPLA_GUN, bolOf, buyukMu, yandaki, calanaGit, info, kilitliMi, vis, type Action, type Pane, type State } from './model.ts'
import { CUBUK_RENK, CUBUK_TON, type CubukRenk, STILLER, gorunenStil, kendiTema, stilAdi, stilSira, type Tema } from './tema.ts'
import { kendiSimdi } from './kendiarka.ts'
import { HAZIR_BOY, SUNUM_OLCEK } from './sunum.ts'
import { boyuSec, cerceveYaz, cercevede, sunum, sunumSimdi, sunumYaz, tamEkran, tamOlur } from './sunumOlay.ts'
import { FIRMA_YER, YAKIN, CUBUK_BOYU, boylar, cubukBoy, kabukYaz, type KabukAyar, type OkMod } from './kabuk.ts'
import { gorDegis } from './bolumler.ts'
import { takimSec, takimlar, GORLER, gorunumOzet } from './gorunumler.ts'
import { MENU_TIP, menuTipOf, menuTipYaz, type MenuTip } from './hazirduzen.ts'
import { macCikar } from './macPencere.ts'
import { CEVIRI, bulunur, disariAc, linkOf, macBul, okumaAc, okunur, paylas, yazdir, yazdirilir, yenile, yenilenir } from './sayfa.ts'
import { geriGit, geriOlur, ileriGit, ileriOlur } from './gecmis.ts'
import { grubaAcKapa, gruptaMi, yerimiEkle } from './yerimi.ts'
import { masaustu, yerliGorunum, webIs, yapisEylem } from './yerli.ts'
import { genelAcKapa, genelSimdi } from './durum.ts'
import { SECINCE } from './yerayar.ts'
import { sayfalarOf } from './sayfalar.ts'
import { ikiliKey } from './ikili.ts'
import { emojiAc, sesVar } from './ses.ts'
import { profilAdi } from './profil.ts'
import { sayfaAdi } from './esles.ts'
import { cik, macUyg, sayfaKaydet, yerimiDosya, yedekGeri, yedekIndir } from './veri.ts'
import { oncekiVar } from './yedek.ts'

export type Komut = {
  /** kapatılan pencerede: götürdüğü yer (tekrar.ts) */
  hedef?: string
  id: string
  grup: string
  /** grubun içindeki bölümü; boşsa ALTLAR'dan gelir */
  alt?: string
  n: string
  /** kısa adı: ikili ızgarada bununla yazılır */
  kn?: string
  i: string
  /** aramada bulunsun diye başka adları ve İngilizcesi */
  ara?: string
  /** değeri: bastıkça değişir */
  val?: string
  /** anahtar: açık / kapalı */
  on?: boolean
  /** çubukta seçili görünsün */
  secili?: boolean
  dis?: boolean
  /** çalışınca liste açık kalır */
  kal?: boolean
  /** panelde başka bir ekran açar */
  ekran?: boolean
  /** bir komutun seçeneği (Boyut › Orta): o komutun kimliği. Aramada hep birlikte, Tümü'de yalnız Düzenle'deyken görünürler; o an seçili olan `secili`dir */
  secenek?: string
  /** siler: kırmızı durur */
  sil?: boolean
  /** geri alınamaz: basınca aynı satırda onay ister */
  onay?: boolean
  /** bir üstteki satırın içindedir: ikonsuz yazılır */
  ic?: boolean
  /** açılan bir şey (sekme, site, uygulama…), işlev değil (ogeler.ts) */
  oge?: boolean
  /** kendi ikonu (Mac uygulaması) */
  resim?: string
  /** açık bir pencereyse kimliği: sağ tık onun menüsünü açar */
  pane?: string
  /** yer iminin klasörü */
  kl?: string
  /** yeni sekme yerine bulunulan sekmede aç */
  burada?: () => void
  /** Hızlı erişim'de: penceresi açık, ikonunun altında nokta durur */
  acikta?: boolean
  /** zaten açıkken aynısından bir pencere daha */
  ayrica?: () => void
  go: () => void
}
/** Kısmın komutlarını bölümlerine dağıtır, sırasıyla. Adı geçmeyen komut kendi yazdığı bölüme, yoksa sonuncuya girer; boş bölüm yer almaz. */
export function bolumle(grup: string, l: Komut[]): { ad: string; i: string; l: Komut[] }[] {
  const a = ALTLAR[grup]
  const kok = (k: Komut) => k.secenek ?? k.id
  const yer = (k: Komut): number => {
    const i = a.findIndex(([ad, , ids]) => ids.includes(kok(k)) || ad === k.alt)
    return i < 0 ? a.length - 1 : i
  }
  return a.map(([ad, i, ids], n) => ({ ad, i, l: l.filter((k) => yer(k) === n).sort((x, y) => ids.indexOf(kok(x)) - ids.indexOf(kok(y))) })).filter((b) => b.l.length)
}
/** Sıra komutlarının adı: orada ne durursa dursun, boş olsa da aynıdır ("3. pencere"). */
export function siraAd(id: string): string | undefined {
  const m = /^(sekme|alan|site)\/(\d+|\*)$/.exec(id)
  if (m?.[2] === '*') return { sekme: 'Sırayla pencereye git', alan: 'Sırayla alana git', site: 'Sırayla siteye git' }[m[1]]
  return m ? `${m[2]}. ${{ sekme: 'pencere', alan: 'alan', site: 'site' }[m[1]]}` : undefined
}
export const IC_GRUP = 'Uygulama · '
export const anaGrup = (k: Komut): string => (k.grup.startsWith(IC_GRUP) ? 'ic' : k.grup)

const ARA: Record<string, string> = {
  // seçeneklerin eş anlamlıları: yazılınca o seçenek işaretli gelir
  'renk/dark': 'dark mode koyu tema karanlık mod gece modu', 'renk/light': 'light mode açık tema aydınlık mod', 'bol/yok': 'ayır bölmeyi kaldır unsplit tek', 'bol/yan': 'side by side ikiye böl',
  bul: 'find in page search ara', 'web/okuma': 'reader mode reading okuyucu', 'web/pip': 'pip picture in picture küçük video pencere kenara al yüzen', yazdir: 'print save pdf kaydet', 'web/kopya': 'copy link url adres', 'web/paylas': 'share gönder',
  'web/buyut': 'yakınlık zoom in büyüt yazı', 'web/kucult': 'yakınlık zoom out küçült yazı', 'web/gercek': 'yakınlık actual size reset zoom', cevir: 'translate çeviri', 'web/yerimi': 'bookmark favorite yer imi favori sık kullanılanlar', oku: 'reading list read later sonra oku',
  disari: 'open in default browser safari chrome', geri: 'back page history sayfa', ileri: 'forward page history sayfa', qr: 'qr code kod telefon', sorun: 'report problem bug bildir', sayfa: 'site settings permissions izin gizlilik eklenti',
  kapat: 'sekmeyi close tab window', digerleri: 'close other tabs', sagdaki: 'close tabs to the right', cogalt: 'duplicate tab kopyala', geriac: 'reopen closed tab undo geri al', yenile: 'reload refresh', onceki: 'previous tab', sonraki: 'next tab',
  boyut: 'size width genişlik', buyut: 'maximize full screen tam ekran genişlet doldur büyüt', kucult: 'restore original size minimize küçült eski boy', 'en-kucuk': 'dört pencere yan yana küçük boyut smallest size 4', 'ok-sira': 'arrows order sıra sütun kolon', sabitle: 'dock stick pin side', bol: 'split view bölme ikiye', yanmenu: 'sidebar side menu', favori: 'pin tab favorite favori pencere kapanmasın sabit', cikar: 'undock pop out window pencere',
  ad: 'name window rename yeniden adlandır', ana: 'add to home shortcut kısayol favori', 'pencere-ara': 'search tabs sekme ara windows', 'ekran-al': 'screenshot capture screen', 'web/ham': 'hard reload without cache önbelleksiz', 'web/hepsi': 'bookmark all tabs hepsi',
  'web/kaydet': 'save page as webarchive', 'web/resim': 'page screenshot capture png ekran görüntüsü', 'web/md': 'copy url as markdown', gelistirici: 'developer tools inspect console geliştirici', 'web/aktar': 'import bookmarks içeri al', 'web/sil': 'clear delete browsing data history cookies cache temizle çerez',
  'hesap/profil': 'profiles accounts kişi', 'hesap/sifre': 'passwords autofill parola', cik: 'quit exit kapat',
  yeni: 'new tab search open yeni sekme aç adres', bos: 'yeni sekme new window tab blank start page başlangıç boş', 'alan-yeni': 'new space workspace', terminal: 'new terminal shell console', 'gizli-alan': 'new private space incognito', 'web/gizli': 'new private tab incognito window pencere',
  'alan-isaret': 'space icon marker alan ikonu gizle göster', 'alan-onceki': 'previous space', 'alan-sonraki': 'next space', 'alan-gizli': 'private space incognito', 'alan-sifre': 'lock space password touch id parmak izi kilit', 'alan-kilitle': 'lock now', 'gizli-sifre': 'private space password lock', 'alan-tema': 'space theme per workspace', 'arayuz/buyut': 'interface ui zoom in büyüt', 'arayuz/kucult': 'interface ui zoom out küçült', 'arayuz/gercek': 'interface ui reset zoom',
  'tam-ekran': 'fullscreen full screen ekranı kapla bütün ekran video demo', 'sunum-tam': 'presentation fullscreen on start sunum', sunum: 'presentation demo kayıt ekran çerçeve kiosk full screen tam ekran küçült ortala', 'sunum-olcek': 'presentation scale resolution çözünürlük demo büyüt zoom',
  'medya/oynat': 'play pause müzik video çal duraklat medya ses', 'medya/onceki': 'previous track müzik medya şarkı', 'medya/sonraki': 'next track müzik medya şarkı', 'medya/git': 'now playing müzik medya', 'medya/ses-artir': 'volume up louder ses yükselt müzik', 'medya/ses-azalt': 'volume down quieter ses kıs müzik', 'medya-dugme': 'media controls müzik', 'topla-sure': 'archive old tabs unused inactive biriken eski sekmeler arşiv otomatik bekleyenler', klasor: 'tab group folder sekme grubu grupla', 'web/sade': 'hide distracting items reklam gizle kaldır', 'web/koyu': 'force dark mode koyu site gece', 'web/sessiz': 'mute tab sessiz ses volume', asagi: 'scroll section related ilgili kaydırınca', 'pen-dugme': 'window controls boyut böl kenara sabitle yan menü ikinci satır',
  stil: 'theme style tema stil background wallpaper duvar kağıdı', malzeme: 'material glass', renk: 'renk dark light mode color koyu açık tema',
  alanyer: 'new space position nereye eklensin yeri', baslangic: 'start layout reset demo hazır pencereler sıfırla', 'baslangic-ac': 'start layout on update açılış hazır pencereler', yeniyer: 'new tab position left right end nereye', ok: 'arrows mode', alt: 'bar position bottom', sayi: 'tab count badge', 'ad-iko': 'favicon icon logo site ikonu göster gizle', firma: 'proje adı project company name gizle göster altta üstte yanda alt başlık title subtitle', 'cubuk-ferah': 'çubuk boyu yüksek bar height large ferah',  'yeni-term': 'new terminal button', bekle: 'hover dwell', kisa: 'shortcuts in bar', yuvala: 'dock mac apps in strip', panel: 'edit panel sections', duzenle: 'edit bar toolbar customize', alternatif: 'alternative layout deneme düzen başka arayüz chatgpt', 'toplu-sec': 'select multiple tabs çoklu toplu seçim sekmeler liste kapat taşı', 'menu-boy': 'menu size sheet a4 büyük geniş panel', 'web/cihaz': 'device toolbar responsive mobile phone tablet mobil telefon duyarlı', 'tam-adres': 'full url address link adres çubuğu', 'bag-yer': 'open links in default browser new tab link nerede açılsın', 'gecmis-tut': 'privacy history record gizlilik kaydet', yedek: 'backup export settings dışa aktar', 'yedek-yukle': 'restore import settings backup içe aktar', 'yedek-geri': 'undo restore', 'kapali-sure': 'recently closed keep duration ne kadar süre kapatılanlar', 'solda': 'left icons app shortcuts sol kısayollar', 'alan-arka': 'space background wallpaper arka plan tema', 'site-duzen': 'edit bookmarks yer imi düzenle', 'arac-duzen': 'edit tools projects', 'genel-duzen': 'edit home list shortcuts genel liste düzenle', 'boyut/n': 'small narrow dar', 'boyut/h': 'medium half yarım', 'boyut/v': 'wide', 'boyut/f': 'widest büyük', 'b:ac': 'open launcher yerler listeler projeler aç', 
  gorunumler: 'liste ikili ızgara ikon boşluk aralık sütun gap padding spacing kayıtlı kaydet', secince: 'seçenek seçim kal geri dön kapat menü davranış', 'secince/kal': 'menü açık kalsın', 'secince/kapat': 'menü kapansın',
  'yerel-yer': 'localhost 127.0.0.1 local development sunucu geliştirme', 'islev-yer': 'ikinci satır toolbar top row üst satır araç çubuğu yüzen floating', 'ust-sekme': 'üst satır tabs tab bar yazılı sekme switch segment geçiş', 'islev-kutu': 'üst satır toolbar group box zemin yüzen floating', 'kisa-yazi': 'label text yazı etiket ikon', izinler: 'permissions camera microphone location popup javascript kamera mikrofon konum açılır pencere', 'islev-ikon': 'icons simge menü sade', 'gor-degis': 'next view sıradaki görünüm', 'gor-sec': 'view layout list grid icons liste ikili ızgara dolu ikon', 'menu-stil': 'spacing card boşluk kutu kart sıkı ferah takım stil', 'menu-tip': 'layout düzen basit tasarım compact list grid icons menu view', 'menu-tip/sade': 'simple minimal basit', 'menu-tip/dengeli': 'default hazır', 'menu-tip/izgara': 'grid', 'menu-tip/dolu': 'fill doldur kutucuk', 'menu-tip/benim': 'my layout kendi düzenim',
  'cubuk-renk': 'bar menu color dark light koyu açık', ikili: 'save split pair group iki pencere birlikte hızlı erişim',
  ses: 'voice dictation microphone speech dikte mikrofon sesli arama konuş', emoji: 'emoji symbols character viewer gülen yüz sembol', 'yz-mod': 'ai mode ask chatgpt claude sor asistan', 'b:yz': 'ai chatgpt claude perplexity gemini asistan sor sohbetler chats', sohbet: 'new chat ai claude yapay zekâ sor', 'yz-model': 'ai model yapay zekâ opus sonnet haiku chatgpt perplexity gemini kime sorulsun', 'yz-anahtar': 'claude api key ai token anahtarı', 'yz-yerler': 'ai chatgpt claude perplexity gemini google kısaltma ekle kaldır düzenle',
  serit: 'top strip dock shortcuts kısayol ekle yerler sırala alt satır', oneri: 'search suggestions autocomplete tamamla', onizle: 'window preview hover önizleme', 'onizle-yan': 'preview side left right sol sağ', 'sec-ara': 'search selected text selection seçilen', 'b:ara': 'search engine google duckduckgo bang arama motoru yerleri sırası öncelik priority', 'b:kg:bu': 'window page işlevler', 'b:kg:gorunum': 'appearance theme tema ayarlar settings', 'b:kg:hesap': 'ayarlar settings preferences account behavior davranış', 'b:kg:tarayici': 'browser settings privacy gizlilik geçmiş yer imleri göz atma',
  'menu-duzen': 'edit menu order customize sırala kısayol düzen', 'b:sekme': 'pencereler listeler menü sekmeler tabs spaces workspaces alanlar', 'alan-tasi-onceki': 'move tab to previous space', 'alan-tasi-sonraki': 'move tab to next space', 'b:tur': 'new', 'b:gecmis': 'history', 'b:indir': 'downloads', 'b:kapali': 'recently closed', 'b:uyg': 'all apps applications', 'b:yer:sik': 'bookmarks favorites sık kullanılanlar favoriler', 'b:yer:oku': 'reading list', 'b:arac': 'tools projects', 'b:sayfak': 'tab page controls',
}
/** Alanın ikonu: seçtiği, yoksa gizli ya da olağan. */
export const alanIko = (x: { gizli?: boolean; ikon?: string }): string => x.ikon ?? (x.gizli ? 'gizli' : 'alanlar')
/** İkili ızgarada sığan adlar; yazılmayan kendi adıyla durur. */
const ASAGI_AD = { onde: 'Öndeki pencerenin', son: 'Son açılan' } as const
const KISA: Record<string, string> = {
  kapat: 'Kapat', cogalt: 'Çoğalt', ad: 'Ad ver', favori: 'Başta sabit', buyut: 'Büyüt', kucult: 'Küçült', sabitle: 'Kenara sabit', ikili: 'İkili', ana: 'Hızlı erişim', solda: 'Sol ikonlar', cikar: 'Dışarı çıkar', 'ekran-al': 'Ekran resmi', ses: 'Sesle yaz', emoji: 'Emoji',
  geri: 'Geri', ileri: 'İleri', yenile: 'Yenile', 'web/sade': 'Gizle', 'web/koyu': 'Koyulaştır', 'web/sessiz': 'Sessiz', yanmenu: 'Yan menü', 'web/ham': 'Tam yenile', bul: 'Bul', 'web/okuma': 'Okuma', 'web/pip': 'PiP', 'web/cihaz': 'Cihaz', cevir: 'Çevir', 'web/buyut': 'Yakınlaştır', 'web/kucult': 'Uzaklaştır', 'web/gercek': 'Gerçek',
  'web/yerimi': 'Yer imi', oku: 'Sonra oku', 'web/paylas': 'Gönder', 'web/kopya': 'Bağlantı', 'web/kaydet': 'Sayfa', 'web/resim': 'Resim', yazdir: 'PDF', qr: 'QR kodu', 'web/md': 'Markdown', disari: 'Dışarıda aç',
  terminal: 'Terminal', geriac: 'Geri aç', sagdaki: 'Sağı kapat', digerleri: 'Kalanı kapat',
  yeni: 'Yeni', 'web/gizli': 'Gizli', 'web/hepsi': 'Hepsini ekle', sayfa: 'Ayarlar', gelistirici: 'Geliştirici',
}
export const araYaz = (id: string): string | undefined => ARA[id]

export type Ekran = 'gor:l' | 'yz-mod' | 'ses' | 'emoji' | 'muzik' | 'sol' | 'ad' | 'toplu' | 'sil' | 'yedek' | 'profil' | 'indir' | 'qr' | 'bul' | 'ara' | 'yeni' | 'pencere' | 'pencereler' | 'sec-ara' | 'cubuk' | 'panel' | 'serit' | 'serit-p' | 'sayfa' | 'izin' | 'd-site' | `d-liste:${string}` | `kis:${string}`

const OK_SIRA = { sira: 'Sırayla', sutun: 'Sütun sütun' } as const
export const OK_AD: Record<OkMod, string> = { sekme: 'Pencereler arası', sayfa: 'Uygulama içinde', alan: 'Alanlar arası', kisa: 'Yer imleri arası' }
/** okların işinin ikonu */
export const OK_IKO: Record<OkMod, string> = { sekme: 'ok-sekme', sayfa: 'ok-ic', alan: 'ok-alan', kisa: 'star' }
const sonraki = <V,>(l: readonly V[], v: V): V => l[(l.indexOf(v) + 1) % l.length]

const MENU_BOY = { dar: 'Standart', kucuk: 'Geniş', sayfa: 'Sayfa' } as const
const BAG_YER = { ic: 'Zation’da', dis: 'Varsayılan tarayıcıda' } as const
const AD_IKO = { proje: 'Projelerde', hep: 'Her zaman', yok: 'Kapalı' } as const
const ALAN_YER_AD = { sag: 'Bundan sonra', sol: 'Bundan önce', son: 'Sonda' } as const
const YER_AD = { sag: 'Sağda', sol: 'Solda', son: 'Sonda' } as const

const renkAd = (v: CubukRenk): string => (v === 'sayfa' ? 'Sayfayla aynı' : v in CUBUK_TON ? CUBUK_TON[v as keyof typeof CUBUK_TON][0] : (MODS.find(([m]) => m === v)?.[1] ?? ''))
const ISARET_AD = { tema: 'Arka plan', ikon: 'İkon', yok: 'İşaret yok' } as const

export function komutlarOf({ s, d, ayar, tema, temaYaz, sayfalar, calan, ekran }: {
  s: State
  d: (a: Action) => void
  ayar: KabukAyar
  /** o an görünen tema; değişince alanın kendi teması varsa o, yoksa genel tema değişir */
  tema: Tema
  temaYaz: (x: Partial<Tema>) => void
  /** öndeki uygulamanın kendi komutları */
  sayfalar: Komut[]
  /** şu an çalan ya da az önce durdurulan (medya.ts) */
  calan?: Medya
  ekran: (e: Ekran) => void
}): Komut[] {
  const cur: Pane | undefined = s.st.panes.find((p) => p.id === s.st.act)
  const b = cur ? bolOf(s.st, cur.id) : undefined
  const l = vis(s.st)
  const yer = l.findIndex((p) => p.id === s.st.act)
  const [sol, sag] = ([-1, 1] as const).map((n) => yandaki(s.st, n, ayar.okSira === 'sutun'))
  const buyuk = !!cur && buyukMu(s.st, cur)
  const ay = s.alanlar.findIndex((x) => x.id === s.alan)
  const alan = (n: number) => () => s.alanlar[ay + n] && d({ t: 'alan', id: s.alanlar[ay + n].id })
  const menulu = cur?.kind === 'tool' || cur?.kind === 'proj'
  const yok = !cur
  const solOlur = sayfalarOf(cur, d).length > 0
  const id = cur?.id ?? ''
  const { malzeme, mod } = tema
  const kilitte = kilitliMi(s)
  const yaklas = (n: number) => kabukYaz({ yakin: Math.round(Math.min(YAKIN[1], Math.max(YAKIN[0], n)) * 10) / 10 })
  const site = cur?.kind === 'web' && !!cur.ref && cur.ref !== BASLA ? cur.ref : ''
  // Mac uygulamasındaki işler yalnız orada, sayfası açık bir sitede
  const yerliSite = !!site && yerliGorunum
  const pipli = cur && site && (videolu(cur) || (yerliSite && !calan)) ? cur : tumPanolar(s).find((p) => p.id === calan?.id && videolu(p))
  const siteler = l.filter((p) => p.kind === 'web' && p.ref && p.ref !== BASLA && !p.gizli)
  /** Hızlı erişim'deki anahtarı */
  const keyOf = (p?: Pane) => (!p ? '' : p.kind === 'web' ? (p.ref && p.ref !== BASLA ? 'web:' + p.ref : '') : p.kind === 'mac' ? 'mac:' + p.ref : p.kind === 'tool' || p.kind === 'proj' ? `kisa:${p.kind}:${p.ref}:${p.fm}` : '')
  const anaKey = keyOf(cur)
  // yan yana duran ikisi tek kısayol olur; Mac uygulamasının penceresi sonradan geldiği için bölmeye konamaz
  const ikiKey = b ? [b.a, b.b].map((x) => keyOf(l.find((p) => p.id === x))) : []
  const ikili = ikiKey.length === 2 && ikiKey.every((x) => x && !x.startsWith('mac:')) ? ikiliKey(ikiKey, b!.yon) : ''
  const oncu = l[yer + 1]
  const kapa = (x: Pane[]) => () => x.forEach((p) => !p.pin && d({ t: 'close', id: p.id }))
  const digerleri = l.filter((p) => p !== cur && !p.pin)
  const sagdaki = l.slice(yer + 1).filter((p) => !p.pin)
  const buAlan = s.alanlar[ay]
  const zoom = cur?.zoom || 1
  const cihazli = !!cur && cihazOlur(cur, BASLA, !!FIRMS[cur.fm]?.devs.find((x) => x.id === cur.ref)?.board)
  const yakin = (z: number) => () => d({ t: 'zoom', id, z: Math.min(2, Math.max(0.5, z)) })
  const cogalt = (): (() => void) | undefined => {
    if (!cur) return undefined
    const { kind, ref } = cur
    if (kind === 'web' && ref) return () => d({ t: 'web', url: ref, gizli: cur.gizli })
    if ((kind === 'tool' || kind === 'proj') && ref) return () => d({ t: 'open', kind, ref, fresh: true })
    if (kind === 'note') return () => d({ t: 'note', title: cur.title, text: cur.text })
    return undefined
  }
  const cift = cogalt()
  // Benim: yalnız kullanıcının kendi düzeni varsa
  const tipler = MENU_TIP.map(([v]) => v).filter((v) => v !== 'benim' || !!ayar.menuBenim || menuTipOf(ayar.yer) === 'benim')
  const menuTip = (v: MenuTip) => kabukYaz(menuTipYaz(ayar.yer, ayar.menuBenim, v))
  const yzl = yzModeller(ayar)
  const hepsi: Komut[] = [
    ...sayfalar,
    { id: 'kapat', grup: 'Pencere', n: 'Pencereyi kapat', i: 'x', dis: yok || cur.pin, go: () => d({ t: 'close', id }) },
    { id: 'yenile', grup: 'Pencere', n: 'Yenile', i: 'rotate-cw', dis: yok || !yenilenir(cur), go: () => cur && yenile(cur) },
    { id: 'onceki', grup: 'Pencere', n: 'Önceki pencere', i: 'arrow-left', dis: !cur, kal: true, go: () => (sol ? d({ t: 'focus', id: sol.id }) : boslukYaz(true)) },
    { id: 'sonraki', grup: 'Pencere', n: 'Sonraki pencere', i: 'arrow-right', dis: !sag, kal: true, go: () => sag && d({ t: 'focus', id: sag.id }) },
    { id: 'boyut', grup: 'Pencere', n: 'Boyut', i: WI[cur?.w ?? 'h'], val: cur && WN[cur.w], dis: yok, kal: true, go: () => cur && d({ t: 'ws', id, w: sonraki(boylar(ayar), cur.w) }) },
    { id: 'buyut', grup: 'Pencere', n: 'Pencereyi büyüt', i: 'buyut', dis: yok || buyuk, kal: true, go: () => !buyuk && d({ t: 'buyut', id }) },
    { id: 'kucult', grup: 'Pencere', n: 'Pencereyi eski boyuna getir', i: 'kucult', dis: yok || !buyuk, kal: true, go: () => buyuk && d({ t: 'buyut', id }) },
    { id: 'sabitle', grup: 'Pencere', n: 'Kenara sabitle', i: YAPIS_IC[cur?.yapis ?? ''], val: cur?.yapis === 'sol' ? 'Solda' : cur?.yapis === 'sag' ? 'Sağda' : 'Yok', secili: !!cur?.yapis, dis: yok, kal: true, go: () => d(yapisEylem(id)) },
    { id: 'bol', grup: 'Pencere', n: 'Ekranı böl', i: !b ? 'bol-alt' : b.yon === 'alt' ? 'bol-yan' : 'bol-yok', val: b?.yon === 'yan' ? 'Yan yana' : b?.yon === 'alt' ? 'Alt alta' : 'Yok', secili: !!b, dis: yok, kal: true, go: () => d(b?.yon === 'yan' ? { t: 'ayir', id } : { t: 'bol', id, yon: b ? 'yan' : 'alt' }) },
    { id: 'yanmenu', grup: 'Pencere', n: 'Yan menü', i: cur?.menu ? 'panel-left-dar' : 'panel-left', val: !menulu ? undefined : cur?.menu === 'dar' ? 'Dar' : cur?.menu === 'gizli' ? 'Gizli' : 'Açık', dis: !menulu, kal: true, go: () => d({ t: 'menu', id }) },
    { id: 'solda', grup: AYAR, n: 'Çubuktaki ikonlar', i: 'star', dis: !solOlur, ekran: true, go: () => ekran('sol') },
    { id: 'favori', grup: 'Pencere', n: 'Pencereyi başta sabitle', i: 'pin', on: !!cur?.pin, secili: !!cur?.pin, dis: yok, kal: true, go: () => d({ t: 'pin', id }) },
    { id: 'ad', grup: 'Pencere', n: 'Pencereye ad ver', i: 'pencil', val: cur?.ad, dis: yok, ekran: true, go: () => ekran('ad') },
    { id: 'ana', grup: 'Pencere', n: 'Hızlı erişime ekle', i: 'house', on: !!anaKey && genelSimdi().includes(anaKey), dis: !anaKey, kal: true, go: () => genelAcKapa(anaKey) },
    { id: 'ikili', grup: 'Pencere', n: 'İkiliyi hızlı erişime ekle', i: 'bol-yan', on: !!ikili && genelSimdi().includes(ikili), dis: !ikili, kal: true, go: () => genelAcKapa(ikili) },
    { id: 'pencere-ara', grup: 'Pencere', n: 'Pencere ara', i: 'search', ekran: true, go: () => ekran('pencere') },
    { id: 'sec-ara', grup: 'Pencere', n: 'Seçili yazıyı ara', i: 'search', ekran: true, go: () => ekran('sec-ara') },
    { id: 'ekran-al', grup: 'Pencere', n: 'Ekran görüntüsü al', i: 'camera', dis: !masaustu, go: () => macUyg('ekran') },
    { id: 'ses', grup: 'Pencere', n: 'Sesle yaz', i: 'mic', dis: !sesVar, ekran: true, go: () => ekran('ses') },
    { id: 'yz-mod', grup: 'Pencere', n: 'Yapay zekâ', i: 'sparkles', ekran: true, go: () => ekran('yz-mod') },
    { id: 'tam-ekran', grup: 'Pencere', n: 'Tam ekran', i: 'tam-ekran', ...(!masaustu && { on: sunumSimdi().tam }), dis: !tamOlur, go: tamEkran },
    { id: 'sunum', grup: 'Pencere', n: cercevede ? 'Sunumu bitir' : 'Sunumu başlat', i: 'sunum', secili: cercevede, dis: masaustu, go: sunum },
    // her boyutun kendi kısayolu olabilir: basınca o boyutta başlar
    ...(masaustu ? [] : [...HAZIR_BOY, ...sunumSimdi().kendi].map((b): Komut => ({ id: 'sunum/' + b.id, grup: 'Pencere', alt: 'Araçlar', n: `Sunumda ${b.ad}`, i: 'i' in b ? (b.i as string) : 'sunum', secili: cercevede && sunumSimdi().sec === b.id, go: () => boyuSec(b.id) }))),
    { id: 'emoji', grup: 'Pencere', n: 'Emoji ve simgeler', i: 'smile', ...(masaustu ? { kal: true, go: emojiAc } : { ekran: true, go: () => ekran('emoji') }) },
    { id: 'web/ham', grup: 'Tarayıcı', n: 'Önbelleksiz yenile', i: 'refresh-cw', dis: !yerliSite, go: () => void webIs(id, 'ham-yenile') },
    { id: 'web/hepsi', grup: 'Tarayıcı', n: 'Açık siteleri yer imi yap', i: 'star', dis: !siteler.length, go: () => void yerimiEkle(siteler.map((p) => ({ url: p.ref!, n: info(p).n }))) },
    { id: 'web/aktar', grup: AYAR, n: 'Yer işaretlerini içe aktar', i: 'folder-plus', val: 'HTML dosyası', go: yerimiDosya },
    { id: 'web/kaydet', grup: 'Tarayıcı', n: 'Sayfayı kaydet', i: 'arrow-down', dis: !yerliSite, ekran: true, go: () => cur && (sayfaKaydet(cur, 'sayfa'), ekran('indir')) },
    { id: 'web/resim', grup: 'Tarayıcı', n: 'Sayfanın resmini kaydet', i: 'image', dis: !yerliSite, ekran: true, go: () => cur && (sayfaKaydet(cur, 'resim'), ekran('indir')) },
    { id: 'web/md', grup: 'Tarayıcı', n: 'Markdown olarak kopyala', i: 'copy', dis: !site, go: () => void navigator.clipboard?.writeText(`[${sayfaAdi(cur?.baslik, site).replace(/[[\]]/g, '')}](${site})`).catch(() => {}) },
    { id: 'gelistirici', grup: 'Tarayıcı', n: 'Geliştirici araçları', i: 'code-xml', dis: !yerliSite, go: () => void webIs(id, 'gelistirici') },
    { id: 'web/sil', grup: AYAR, n: 'Göz atma verilerini sil', i: 'trash-2', ekran: true, go: () => ekran('sil') },
    { id: 'cikar', grup: 'Pencere', n: 'Uygulamayı dışarı çıkar', i: 'external-link', dis: cur?.kind !== 'mac', go: () => macCikar(id, d) },
    { id: 'toplu-sec', grup: 'Pencere', n: 'Pencereleri seç', i: 'square-check', dis: !vis(s.st).length || kilitliMi(s, s.alan), ekran: true, go: () => ekran('toplu') },
    // adı listede yazılır: menü pencerelerde açılır
    { id: 'klasor', grup: 'Pencere', n: 'Yeni klasör', i: 'folder-plus', dis: yok, ekran: true, go: () => (adSor(), d({ t: 'grp', id, to: 'new' }), ekran('pencereler')) },
    { id: 'geriac', grup: 'Pencere', n: 'Kapatılanı geri aç', i: 'undo-2', dis: !alanKapali(s).length, go: () => d({ t: 'geriac' }) },
    { id: 'cogalt', grup: 'Pencere', n: 'Pencereyi çoğalt', i: 'copy', dis: !cift, go: () => cift?.() },
    { id: 'sagdaki', grup: 'Pencere', n: 'Sağdakileri kapat', i: 'arrow-right', dis: !oncu || !sagdaki.length, go: kapa(sagdaki) },
    { id: 'digerleri', grup: 'Pencere', n: 'Diğer pencereleri kapat', i: 'pencereler', dis: yok || !digerleri.length, go: kapa(digerleri) },
    { id: 'geri', grup: 'Pencere', n: 'Geri', i: 'chevron-left', dis: !cur || !geriOlur(cur), kal: true, go: () => cur && geriGit(cur, d) },
    { id: 'ileri', grup: 'Pencere', n: 'İleri', i: 'chevron-right', dis: !cur || !ileriOlur(cur), kal: true, go: () => cur && ileriGit(cur, d) },
    { id: 'bul', grup: 'Pencere', n: 'Sayfada bul', i: 'search', dis: !cur || !bulunur(cur), ekran: cur?.kind !== 'mac', go: () => cur && (cur.kind === 'mac' ? macBul(cur) : ekran('bul')) },
    { id: 'web/okuma', grup: 'Tarayıcı', n: 'Okuma modu', i: 'okuma', dis: !cur || !okunur(cur), go: () => cur && okumaAc(cur, d) },
    // öndekinin videosu, yoksa o an çalan
    { id: 'web/pip', grup: 'Tarayıcı', n: 'Resim içinde resim', i: 'pip', dis: !pipli, kal: true, go: () => pipli && void pipAc(pipli) },
    // sayfanın içinde çalışırlar (src-tauri/src/web.rs); yenilenince sayfa eski hâline döner
    { id: 'web/sade', grup: 'Tarayıcı', n: 'Öğe gizle', i: 'eye-off', dis: !yerliSite, go: () => void webIs(id, 'sade') },
    { id: 'web/koyu', grup: 'Tarayıcı', n: 'Sayfayı koyulaştır', i: 'moon', dis: !yerliSite, kal: true, go: () => void webIs(id, 'koyu') },
    { id: 'web/sessiz', grup: 'Tarayıcı', n: 'Sesi kapat ya da aç', i: 'volume-x', dis: !yerliSite, kal: true, go: () => void webIs(id, 'sessiz') },
    // çalan pencere önde olmasa da, başka alanda olsa da çalışırlar
    { id: 'medya/oynat', grup: 'Pencere', n: calan?.caliyor ? 'Durdur' : 'Başlat', i: calan?.caliyor ? 'pause' : 'play', dis: !calan, kal: true, go: () => calan && medyaYap(calan, 'oynat') },
    { id: 'medya/onceki', grup: 'Pencere', n: 'Önceki parça', i: 'skip-back', dis: !calan, kal: true, go: () => calan && medyaYap(calan, 'onceki') },
    { id: 'medya/sonraki', grup: 'Pencere', n: 'Sonraki parça', i: 'skip-forward', dis: !calan?.sonraki, kal: true, go: () => calan && medyaYap(calan, 'sonraki') },
    { id: 'medya/ses-artir', grup: 'Pencere', n: 'Medyanın sesini artır', i: 'volume-2', val: calan?.ses === undefined ? undefined : String(calan.ses), dis: !calan || calan.ses === 100, kal: true, go: () => calan && medyaSes(calan, (calan.ses ?? 100) + SES_ADIM) },
    { id: 'medya/ses-azalt', grup: 'Pencere', n: 'Medyanın sesini azalt', i: 'volume-1', val: calan?.ses === undefined ? undefined : String(calan.ses), dis: !calan || calan.ses === 0, kal: true, go: () => calan && medyaSes(calan, (calan.ses ?? 100) - SES_ADIM) },
    // Mac'in müzik uygulaması pencere değildir: Medya kısmı açılır
    { id: 'medya/git', grup: 'Pencere', n: 'Çalan pencereye git', i: 'music', val: calan?.baslik || undefined, dis: !calan, ekran: !!calan && !!uygMu(calan.id), go: () => calan && (uygMu(calan.id) ? ekran('muzik') : calanaGit(s, calan.id, d)) },
    { id: 'web/cihaz', grup: 'Tarayıcı', n: 'Cihaz görünümü', i: CIHAZLAR.find(([v]) => v === (cur?.cihaz ?? ''))![2], val: CIHAZLAR.find(([v]) => v === (cur?.cihaz ?? ''))![1], secili: !!cur?.cihaz, dis: !cihazli, kal: true, go: () => d({ t: 'cihaz', id, v: sonraki(CIHAZLAR.map(([v]) => v), cur?.cihaz ?? '') || undefined }) },
    { id: 'yazdir', grup: 'Tarayıcı', n: 'Yazdır ya da PDF kaydet', i: 'file-text', dis: !cur || !yazdirilir(cur), go: () => cur && yazdir(cur) },
    { id: 'web/buyut', grup: 'Pencere', n: 'Sayfayı yakınlaştır', i: 'zoom-in', dis: yok || cur.kind === 'mac' || zoom >= 2, kal: true, go: yakin(zoom + 0.1) },
    { id: 'web/kucult', grup: 'Pencere', n: 'Sayfayı uzaklaştır', i: 'minus', dis: yok || cur.kind === 'mac' || zoom <= 0.5, kal: true, go: yakin(zoom - 0.1) },
    { id: 'web/gercek', grup: 'Pencere', n: 'Sayfanın gerçek boyutu', i: 'square', val: `%${Math.round(zoom * 100)}`, dis: yok || cur.kind === 'mac' || zoom === 1, kal: true, go: yakin(1) },
    { id: 'web/kopya', grup: 'Tarayıcı', n: 'Bağlantıyı kopyala', i: 'copy', dis: yok || cur.kind === 'mac', go: () => cur && void navigator.clipboard?.writeText(linkOf(cur)).catch(() => {}) },
    { id: 'web/paylas', grup: 'Tarayıcı', n: 'Paylaş', i: 'share', dis: yok || cur.kind === 'mac', go: () => cur && paylas(cur) },
    { id: 'qr', grup: 'Tarayıcı', n: 'QR kodu', i: 'qr', dis: yok || cur.kind === 'mac', ekran: true, go: () => ekran('qr') },
    { id: 'web/yerimi', grup: 'Pencere', n: 'Yer imlerine ekle', i: 'star', on: !!site && gruptaMi(site, 'sik'), dis: !site, kal: true, go: () => cur && grubaAcKapa(site, info(cur).n, 'sik') },
    { id: 'oku', grup: 'Pencere', n: 'Okuma listesine ekle', i: 'bookmark', on: !!site && gruptaMi(site, 'oku'), dis: !site, kal: true, go: () => cur && grubaAcKapa(site, info(cur).n, 'oku') },
    { id: 'cevir', grup: 'Tarayıcı', n: 'Türkçeye çevir', i: 'languages', dis: !site, go: () => d({ t: 'web', url: CEVIRI + encodeURIComponent(site), gizli: cur?.gizli }) },
    { id: 'disari', grup: 'Tarayıcı', n: 'Varsayılan tarayıcıda aç', i: 'external-link', dis: !site, go: () => cur && disariAc(cur) },
    // Mac'te izinleri sayfaya uygulayacak kod henüz yok (src-tauri/src/web.rs)
    { id: 'sayfa', grup: 'Tarayıcı', n: 'Site ayarları', i: 'shield', dis: !site || masaustu, ekran: true, go: () => ekran('sayfa') },
    { id: 'sorun', grup: AYAR, n: 'Sorun bildir', i: 'message-square-text', val: 'Not açar', dis: yok, go: () => cur && d({ t: 'note', title: 'Sorun: ' + info(cur).n, text: `Sayfa: ${linkOf(cur)}\nNe oldu:\n\nNe bekliyordum:\n` }) },
    { id: 'yeni', grup: 'Tarayıcı', n: 'Yeni sekme', i: 'yeni', ekran: true, go: () => ekran('ara') },
    { id: 'bos', grup: 'Pencere', n: 'Yeni pencere', i: 'yeni', ekran: true, go: () => ekran('yeni') },
    { id: 'alan-yeni', grup: 'Alanlar', n: 'Yeni alan', i: 'alanlar', go: () => d({ t: 'alanYeni' }) },
    { id: 'terminal', grup: 'Pencere', n: 'Yeni terminal', i: 'terminal', go: () => d({ t: 'term' }) },
    { id: 'sohbet', grup: 'Pencere', n: 'Yeni sohbet', i: 'message-circle', go: () => sohbetAc(d) },
    { id: 'gizli-alan', grup: 'Alanlar', n: 'Yeni gizli alan', i: 'gizli', go: () => d({ t: 'alanYeni', gizli: true, kilitli: ayar.gizliSifre }) },
    { id: 'web/gizli', grup: 'Tarayıcı', n: 'Yeni gizli sekme', i: 'gizli', go: () => d({ t: 'web', gizli: true }) },
    { id: 'alan-onceki', grup: 'Alanlar', n: 'Önceki alan', i: 'arrow-up', dis: ay < 1, kal: true, go: alan(-1) },
    { id: 'alan-sonraki', grup: 'Alanlar', n: 'Sonraki alan', i: 'arrow-down', dis: ay >= s.alanlar.length - 1, kal: true, go: alan(1) },
    // öndeki sekmeyi komşu alana gönderir; alan değişmez
    ...([[-1, 'onceki', 'Pencereyi önceki alana taşı', 'arrow-up'], [1, 'sonraki', 'Pencereyi sonraki alana taşı', 'arrow-down']] as const).map(([y, k, n, i]): Komut => ({ id: 'alan-tasi-' + k, grup: 'Alanlar', n, i, dis: yok || !s.alanlar[ay + y], go: () => d({ t: 'alanTasi', id, alan: s.alanlar[ay + y].id }) })),
    { id: 'alan-arka', grup: 'Alanlar', n: 'Bu alanın arka planı', i: 'image', val: ayar.alanTema && buAlan?.tema ? stilAdi(buAlan.tema) : 'Genel tema', dis: kilitte, kal: true, go: () => { if (!buAlan) return; const l = gorunenStil(); const { ad: _, ...t } = STILLER[l[(l.indexOf(stilSira(tema)) + 1) % l.length]]; kabukYaz({ alanTema: true }); d({ t: 'alanTema', id: buAlan.id, tema: t }) } },
    { id: 'alan-gizli', grup: 'Alanlar', n: 'Bu alan gizli', i: 'gizli', on: !!buAlan?.gizli, dis: kilitte, kal: true, go: () => buAlan && d({ t: 'alanGizli', id: buAlan.id }) },
    { id: 'alan-sifre', grup: 'Alanlar', n: 'Bu alanda şifre iste', i: 'lock', on: !!buAlan?.kilitli, dis: kilitte, kal: true, go: () => buAlan && d({ t: 'alanSifre', id: buAlan.id }) },
    { id: 'alan-kilitle', grup: 'Alanlar', n: 'Şimdi kilitle', i: 'lock', dis: !buAlan?.kilitli || kilitte, go: () => d({ t: 'kilitle' }) },
    { id: 'gizli-sifre', grup: AYAR, n: 'Gizli alanlarda şifre iste', i: 'lock', on: ayar.gizliSifre, kal: true, go: () => kabukYaz({ gizliSifre: !ayar.gizliSifre }) },
    // sıra numarasıyla: "2. alana git" tuşu alanlar değişse de çalışır
    ...s.alanlar.map((x, i): Komut => ({ id: `alan/${i + 1}`, grup: 'Alanlar', alt: 'Sıradaki alan', n: x.ad, i: alanIko(x), val: x.id === s.alan ? 'Burada' : undefined, dis: x.id === s.alan, go: () => d({ t: 'alan', id: x.id }) })),
    { id: 'stil', grup: AYAR, n: 'Arka planlar', i: 'image', val: kendiSimdi().find((x) => x.id === tema.arka)?.ad ?? stilAdi(tema), kal: true, go: () => { const l = gorunenStil(); const { ad: _, ...t } = STILLER[l[(l.indexOf(stilSira(tema)) + 1) % l.length]]; temaYaz(t) } },
    { id: 'malzeme', grup: AYAR, n: 'Malzeme', i: 'rectangle-horizontal', val: malzeme === 'cam' ? 'Cam' : 'Düz', kal: true, go: () => temaYaz({ malzeme: malzeme === 'cam' ? 'duz' : 'cam' }) },
    { id: 'renk', grup: AYAR, n: 'Sayfa rengi', i: 'eye', val: MODS.find(([m]) => m === mod)?.[1] ?? '', kal: true, go: () => temaYaz({ mod: sonraki(MODS.map(([m]) => m), mod) }) },
    { id: 'cubuk-renk', grup: AYAR, n: 'Çubuk rengi', i: 'panel-bottom', val: renkAd(ayar.cubukRenk), kal: true, go: () => kabukYaz({ cubukRenk: sonraki(CUBUK_RENK, ayar.cubukRenk) }) },
    { id: 'menu-stil', grup: AYAR, n: 'Menü stili', i: 'layers', val: takimlar(ayar.gorunum).find((t) => t.id === ayar.gorunum.sec)?.ad, kal: true, go: () => kabukYaz({ gorunum: takimSec(ayar.gorunum, sonraki(takimlar(ayar.gorunum).map((t) => t.id), ayar.gorunum.sec)) }) },
    { id: 'menu-tip', grup: AYAR, n: 'Menü görünümü', i: 'list', val: MENU_TIP.find(([v]) => v === menuTipOf(ayar.yer))?.[1], kal: true, go: () => menuTip(sonraki(tipler, menuTipOf(ayar.yer))) },
    // menüde bakılan kısma uygulanır
    { id: 'islev-ikon', grup: AYAR, n: 'İşlev ikonları', i: 'eye', on: ayar.islevIkon, kal: true, go: () => kabukYaz({ islevIkon: !ayar.islevIkon }) },
    { id: 'gor-degis', grup: AYAR, n: 'Görünümü değiştir', i: 'repeat', kal: true, go: () => gorDegis() },
    { id: 'gor-sec', grup: AYAR, n: 'Görünümler', i: 'layout-grid', kal: true, go: () => {} },
    { id: 'gorunumler', grup: AYAR, n: 'Görünüm ayarları', i: 'sliders-horizontal', val: gorunumOzet(ayar.gorunum), ekran: true, go: () => ekran('gor:l') },
    { id: 'alternatif', grup: AYAR, n: 'Alternatifler', i: 'layers', val: ALTERNATIFLER.find(([id]) => id === ayar.alternatif)?.[1] ?? 'Zation', kal: true, go: () => kabukYaz({ alternatif: sonraki(['', ...ALTERNATIFLER.map(([id]) => id)], ayar.alternatif) }) },
    { id: 'menu-boy', grup: AYAR, n: 'Menü boyu', i: 'file-text', val: ayar.menuOlcu ? `${ayar.menuOlcu.en} × ${ayar.menuOlcu.boy}` : MENU_BOY[ayar.menuBoy], kal: true, go: () => kabukYaz({ menuOlcu: undefined, menuBoy: sonraki(['dar', 'kucuk', 'sayfa'] as const, ayar.menuBoy) }) },
    { id: 'secince', grup: AYAR, n: 'Seçince', i: 'check', val: SECINCE.find(([v]) => v === ayar.secince)?.[1], kal: true, go: () => kabukYaz({ secince: sonraki(SECINCE.map(([v]) => v), ayar.secince) }) },
    { id: 'alan-isaret', grup: AYAR, n: 'Alan işareti', i: 'alanlar', val: ISARET_AD[ayar.alanIsaret], kal: true, go: () => kabukYaz({ alanIsaret: sonraki(['tema', 'ikon', 'yok'] as const, ayar.alanIsaret) }) },
    { id: 'alan-tema', grup: AYAR, n: 'Alanlara özel tema', i: 'palette', on: ayar.alanTema, kal: true, go: () => kabukYaz({ alanTema: !ayar.alanTema }) },
    { id: 'arayuz/buyut', grup: AYAR, n: 'Arayüzü yakınlaştır', i: 'zoom-in', val: `%${Math.round(ayar.yakin * 100)}`, dis: ayar.yakin >= YAKIN[1], kal: true, go: () => yaklas(ayar.yakin + 0.1) },
    { id: 'arayuz/kucult', grup: AYAR, n: 'Arayüzü uzaklaştır', i: 'minus', dis: ayar.yakin <= YAKIN[0], kal: true, go: () => yaklas(ayar.yakin - 0.1) },
    { id: 'arayuz/gercek', grup: AYAR, n: 'Arayüzün gerçek boyutu', i: 'square', dis: ayar.yakin === 1, kal: true, go: () => yaklas(1) },
    { id: 'sunum-olcek', grup: AYAR, n: 'Sunum büyüklüğü', i: 'zoom-in', val: `%${sunumSimdi().c.olcek * 100}`, dis: masaustu, kal: true, go: () => cerceveYaz({ olcek: sonraki(SUNUM_OLCEK, sunumSimdi().c.olcek) }) },
    { id: 'sunum-tam', grup: AYAR, n: 'Başlarken tam ekran', i: 'tam-ekran', on: sunumSimdi().tamBasla, dis: masaustu, kal: true, go: () => sunumYaz({ tamBasla: !sunumSimdi().tamBasla }) },
    { id: 'ok', grup: AYAR, n: 'Ok düğmelerinin işlevi', i: 'chevron-right', val: OK_AD[ayar.ok], kal: true, go: () => kabukYaz({ ok: sonraki(ayar.oklar, ayar.ok) }) },
    { id: 'alt', grup: AYAR, n: 'Çubuk altta', i: 'panel-bottom', on: ayar.alt, kal: true, go: () => kabukYaz({ alt: !ayar.alt }) },
    { id: 'sayi', grup: AYAR, n: 'Pencere sayısı', i: 'pencereler', on: ayar.sayi, kal: true, go: () => kabukYaz({ sayi: !ayar.sayi }) },
    { id: 'cubuk-ikon', grup: AYAR, n: 'İkonlar çubuğa göre', i: 'image', on: !ayar.cubukIkon, kal: true, go: () => kabukYaz({ cubukIkon: ayar.cubukIkon ? 0 : cubukBoy(ayar).ikon }) },
    { id: 'cubuk-yazi', grup: AYAR, n: 'Yazı menüyle aynı', i: 'list', on: !ayar.cubukYazi, kal: true, go: () => kabukYaz({ cubukYazi: ayar.cubukYazi ? 0 : cubukBoy(ayar).yazi }) },
    { id: 'ad-iko', grup: AYAR, n: 'Pencere ikonu', i: 'image', val: AD_IKO[ayar.ikon], kal: true, go: () => kabukYaz({ ikon: sonraki(['yok', 'proje', 'hep'] as const, ayar.ikon) }) },
    { id: 'firma', grup: AYAR, n: 'Firma adı', i: 'landmark', val: FIRMA_YER.find(([v]) => v === ayar.firmaYer)?.[1], kal: true, go: () => kabukYaz({ firmaYer: sonraki(FIRMA_YER.map(([v]) => v), ayar.firmaYer) }) },
    { id: 'cubuk-ferah', grup: AYAR, n: 'Çubuk boyu', i: 'rectangle-horizontal', val: CUBUK_BOYU.find(([v]) => v === ayar.cubukBoyu)?.[1], kal: true, go: () => kabukYaz({ cubukBoyu: sonraki(CUBUK_BOYU.map(([v]) => v), ayar.cubukBoyu), cubukIkon: 0 }) },
    { id: 'islev-yer', grup: AYAR, n: 'İşlevlerin yeri', i: 'panel-top', val: ISLEV_YERI.find(([v]) => v === ayar.islevYeri)?.[1], dis: !ayar.alt, kal: true, go: () => kabukYaz({ islevYeri: sonraki(ISLEV_YERI.map(([v]) => v), ayar.islevYeri) }) },
    { id: 'ust-sekme', grup: AYAR, n: 'İkinci satırda sekmeler', i: 'panel-top', val: UST_SEKME.find(([v]) => v === ayar.ustSekme)?.[1], dis: !ayriSatirMi(ayar), kal: true, go: () => kabukYaz({ ustSekme: sonraki(UST_SEKME.map(([v]) => v), ayar.ustSekme) }) },
    { id: 'medya-dugme', grup: AYAR, n: 'Medya düğmeleri', i: 'music', on: ayar.medyaDugme, kal: true, go: () => kabukYaz({ medyaDugme: !ayar.medyaDugme }) },
    { id: 'pen-dugme', grup: AYAR, n: 'Pencere düğmeleri', i: 'app-window', on: ayar.penDugme, dis: !ayriSatirMi(ayar), kal: true, go: () => kabukYaz({ penDugme: !ayar.penDugme }) },
    { id: 'islev-kutu', grup: AYAR, n: 'İkinci satırın kutusu', i: 'square', val: ISLEV_KUTU.find(([v]) => v === ayar.islevKutu)?.[1], dis: !ayriSatirMi(ayar), kal: true, go: () => kabukYaz({ islevKutu: sonraki(ISLEV_KUTU.map(([v]) => v), ayar.islevKutu) }) },
    { id: 'kisa-yazi', grup: AYAR, n: 'Kısayolların adını yaz', i: 'list', on: ayar.kisaYazi, dis: !ayar.kisa, kal: true, go: () => kabukYaz({ kisaYazi: !ayar.kisaYazi }) },
    { id: 'baslangic', grup: 'Alanlar', n: 'Başlangıç düzenini aç', i: 'alanlar', go: () => (kabukYaz({ alanTema: true }), d({ t: 'baslangic' })) },
    { id: 'baslangic-ac', grup: AYAR, n: 'Yeni sürümde başlangıç düzeni', i: 'alanlar', on: ayar.baslangic, kal: true, go: () => kabukYaz({ baslangic: !ayar.baslangic }) },
    { id: 'yeni-term', grup: AYAR, n: 'Yeni terminal düğmesi', i: 'terminal', on: ayar.yeniTerm, kal: true, go: () => kabukYaz({ yeniTerm: !ayar.yeniTerm }) },
    { id: 'ok-sira', grup: AYAR, n: 'Oklar pencereleri nasıl gezsin', i: 'arrow-right', val: OK_SIRA[ayar.okSira], kal: true, go: () => kabukYaz({ okSira: ayar.okSira === 'sira' ? 'sutun' : 'sira' }) },
    { id: 'en-kucuk', grup: AYAR, n: 'En küçük boy', i: 'gen-m', on: ayar.enKucuk, kal: true, go: () => kabukYaz({ enKucuk: !ayar.enKucuk }) },
    { id: 'bekle', grup: AYAR, n: 'Üzerinde bekleyince geçiş yap', i: 'clock', on: ayar.bekle, kal: true, go: () => kabukYaz({ bekle: !ayar.bekle }) },
    { id: 'kisa', grup: AYAR, n: 'Uygulama düğmelerini göster', i: 'star', on: ayar.kisa, kal: true, go: () => kabukYaz({ kisa: !ayar.kisa }) },
    { id: 'alanyer', grup: AYAR, n: 'Yeni alan konumu', i: 'alanlar', val: ALAN_YER_AD[s.ay.alanYer], kal: true, go: () => d({ t: 'alanYerAyar', v: sonraki(['sag', 'sol', 'son'] as const, s.ay.alanYer) }) },
    { id: 'yeniyer', grup: AYAR, n: 'Yeni pencere yeri', i: 'sekme-sonraki', val: YER_AD[s.ay.yer], kal: true, go: () => d({ t: 'yerAyar', v: sonraki(['sag', 'sol', 'son'] as const, s.ay.yer) }) },
    { id: 'topla-sure', grup: AYAR, n: 'Bakılmayanları topla', i: 'folder', val: TOPLA_GUN.find(([g]) => g === s.ay.toplaGun)?.[1], kal: true, go: () => d({ t: 'toplaAyar', gun: sonraki(TOPLA_GUN.map(([g]) => g), s.ay.toplaGun) }) },
    { id: 'yuvala', grup: AYAR, n: 'Mac uygulamaları şeritte', i: 'app-window', dis: !masaustu, on: ayar.yuvala, kal: true, go: () => kabukYaz({ yuvala: !ayar.yuvala }) },
    { id: 'asagi', grup: AYAR, n: 'Aşağıda gelen kısım', i: 'arrow-down', val: ASAGI_AD[ayar.asagi], kal: true, go: () => kabukYaz({ asagi: ayar.asagi === 'onde' ? 'son' : 'onde' }) },
    { id: 'acik-son', grup: AYAR, n: 'Öneriler', i: 'lightbulb', ekran: true, go: () => ekran('kis:~oneri') },
    { id: 'yz-model', grup: AYAR, n: 'Model', i: 'sparkles', val: yzl.find((x) => x.secili)?.ad, kal: true, go: () => yzl[(yzl.findIndex((x) => x.secili) + 1) % yzl.length].sec() },
    { id: 'yz-yerler', grup: AYAR, n: 'Yapay zekâlar', i: 'sparkles', ekran: true, go: () => ekran('kis:yz') },
    { id: 'yz-anahtar', grup: AYAR, n: 'Yapay zekâ anahtarları', i: 'key-round', ekran: true, go: () => ekran('kis:yz') },
    { id: 'kapali-sure', grup: AYAR, n: 'Kapatılanları saklama süresi', i: 'undo-2', val: KAPALI_GUN.find(([g]) => g === s.ay.kapaliGun)?.[1], kal: true, go: () => d({ t: 'kapaliAyar', gun: sonraki(KAPALI_GUN.map(([g]) => g), s.ay.kapaliGun) }) },
    { id: 'kapali-sil', grup: AYAR, n: 'Tüm kapatılanları sil', i: 'trash-2', sil: true, onay: true, dis: !s.kapali?.length, kal: true, go: () => d({ t: 'kapaliTemizle', hepsi: true }) },
    { id: 'onizle', grup: AYAR, n: 'Pencere önizlemesi', i: 'eye', on: ayar.onizle, kal: true, go: () => kabukYaz({ onizle: !ayar.onizle }) },
    { id: 'onizle-yan', grup: AYAR, n: 'Önizleme konumu', i: 'panel-left', val: ayar.onizleYan === 'sol' ? 'Solda' : 'Sağda', dis: !ayar.onizle, kal: true, go: () => kabukYaz({ onizleYan: ayar.onizleYan === 'sol' ? 'sag' : 'sol' }) },
    { id: 'oneri', grup: AYAR, n: 'Arama önerileri', i: 'sparkles', on: ayar.oneri, kal: true, go: () => kabukYaz({ oneri: !ayar.oneri }) },
    { id: 'serit', grup: AYAR, n: 'Kısımları düzenle', i: 'panel-top', ekran: true, go: () => ekran('serit') },
    { id: 'serit-p', grup: AYAR, n: 'Kısayolları düzenle', i: 'panel-top', ekran: true, go: () => ekran('serit-p') },
    { id: 'panel', grup: AYAR, n: 'Geçiş düğmesini düzenle', i: 'sliders-horizontal', ekran: true, go: () => ekran('panel') },
    { id: 'duzenle', grup: AYAR, n: 'Çubuğu düzenle', i: 'sliders-horizontal', ekran: true, go: () => ekran('cubuk') },
    { id: 'genel-duzen', grup: AYAR, n: 'Hızlı erişimi düzenle', i: 'sliders-horizontal', ekran: true, go: () => ekran('d-liste:genel') },
    { id: 'site-duzen', grup: AYAR, n: 'Site listelerini düzenle', i: 'sliders-horizontal', ekran: true, go: () => (d({ t: 'pkv', v: 'd' }), ekran('d-site')) },
    { id: 'arac-duzen', grup: AYAR, n: `${FIRMS[s.firm]?.n ?? 'Alan'} araçlarını düzenle`, i: 'sliders-horizontal', ekran: true, go: () => ekran(`d-liste:arac:${s.firm}`) },
    { id: 'hesap/profil', grup: AYAR, n: 'Profiller', i: 'users', val: profilAdi(s.ay.profil), ekran: true, go: () => ekran('profil') },
    { id: 'hesap/sifre', grup: AYAR, n: 'Şifreler', i: 'key-round', val: "Mac'in uygulaması", dis: !masaustu, go: () => macUyg('sifre') },
    { id: 'cik', grup: AYAR, n: "Zation'dan çık", i: 'door-open', dis: !masaustu, go: cik },
    { id: 'tam-adres', grup: AYAR, n: 'Tam adresi göster', i: 'globe', on: ayar.tamAdres, kal: true, go: () => kabukYaz({ tamAdres: !ayar.tamAdres }) },
    { id: 'bag-yer', grup: AYAR, n: 'Yeni bağlantılar', i: 'external-link', val: BAG_YER[ayar.bagYer], kal: true, go: () => kabukYaz({ bagYer: ayar.bagYer === 'ic' ? 'dis' : 'ic' }) },
    { id: 'yerel-yer', grup: AYAR, n: 'Yerel adresler', i: 'laptop', val: BAG_YER[ayar.yerelYer], kal: true, go: () => kabukYaz({ yerelYer: ayar.yerelYer === 'ic' ? 'dis' : 'ic' }) },
    { id: 'izinler', grup: AYAR, n: 'Site izinleri', i: 'shield-check', dis: masaustu, ekran: true, go: () => ekran('izin') },
    { id: 'gecmis-tut', grup: AYAR, n: 'Geçmişi kaydet', i: 'history', on: ayar.gecmisTut, kal: true, go: () => kabukYaz({ gecmisTut: !ayar.gecmisTut }) },
    // Mac'te dosyayı yazacak komut henüz yok (yedek_kaydet)
    { id: 'yedek', grup: AYAR, n: 'Ayarları yedekle', i: 'upload', val: masaustu ? undefined : 'Dosyaya', dis: masaustu, go: yedekIndir },
    { id: 'yedek-yukle', grup: AYAR, n: 'Yedekten geri yükle', i: 'download', ekran: true, go: () => ekran('yedek') },
    { id: 'yedek-geri', grup: AYAR, n: 'Önceki ayarlara dön', i: 'undo-2', dis: !oncekiVar(localStorage), go: yedekGeri },
  ]
  // seçenekler: bastıkça sıradakine geçen komutların her değeri ayrı bir komuttur, kendi kısayolunu alır
  type Sec = [k: string | number, n: string, on: boolean, go: () => void, i?: string]
  const stilTema = (x: (typeof STILLER)[number]): Tema => ({ arka: x.arka, malzeme: x.malzeme, mod: x.mod })
  const secenekler: Record<string, Sec[]> = {
    boyut: boylar(ayar).map((w) => [w, WN[w], cur?.w === w, () => d({ t: 'ws', id, w }), WI[w]]),
    sabitle: ([['sol', 'Solda'], ['sag', 'Sağda'], ['yok', 'Yok']] as const).map(([v, n]) => [v, n, !!cur && (cur.yapis ?? 'yok') === v, () => d(yapisEylem(id, v)), YAPIS_IC[v === 'yok' ? '' : v]]),
    bol: [
      ['alt', 'Alt alta', b?.yon === 'alt', () => d({ t: 'bol', id, yon: 'alt' }), 'bol-alt'],
      ['yan', 'Yan yana', b?.yon === 'yan', () => d({ t: 'bol', id, yon: 'yan' }), 'bol-yan'],
      ['yok', 'Yok', !!cur && !b, () => d({ t: 'ayir', id }), 'bol-yok'],
    ],
    yanmenu: ([['acik', 'Açık'], ['dar', 'Dar'], ['gizli', 'Gizli']] as const).map(([v, n]) => [v, n, menulu && (cur.menu ?? 'acik') === v, () => d({ t: 'menu', id, v })]),
    'alan-arka': [
      ['genel', 'Genel tema', !(ayar.alanTema && buAlan?.tema), () => buAlan && d({ t: 'alanTema', id: buAlan.id })],
      ...[...gorunenStil(ayar.alanTema ? buAlan?.tema : undefined).map((i) => [i, STILLER[i].ad, stilTema(STILLER[i])] as const), ...kendiSimdi().map((x) => [x.id, x.ad, kendiTema(x)] as const)].map(([k, n, t]): Sec => [k, n, !!ayar.alanTema && buAlan?.tema?.arka === t.arka && buAlan.tema.mod === t.mod && buAlan.tema.malzeme === t.malzeme, () => buAlan && (kabukYaz({ alanTema: true }), d({ t: 'alanTema', id: buAlan.id, tema: t }))]),
    ],
    stil: [...gorunenStil(tema).map((i): Sec => [i, STILLER[i].ad, stilSira(tema) === i, () => temaYaz(stilTema(STILLER[i]))]), ...kendiSimdi().map((x): Sec => [x.id, x.ad, tema.arka === x.id, () => temaYaz(kendiTema(x))])],
    malzeme: ([['cam', 'Cam'], ['duz', 'Düz']] as const).map(([v, n]) => [v, n, malzeme === v, () => temaYaz({ malzeme: v })]),
    'cubuk-renk': CUBUK_RENK.map((v) => [v, renkAd(v), ayar.cubukRenk === v, () => kabukYaz({ cubukRenk: v })]),
    renk: MODS.map(([v, n]) => [v, n, mod === v, () => temaYaz({ mod: v })]),
    'web/cihaz': CIHAZLAR.map(([v, n, i]) => [v || 'yok', n, !!cur && (cur.cihaz ?? '') === v, () => d({ t: 'cihaz', id, v: v || undefined }), i]),
    alternatif: [['asil', 'Zation', !ayar.alternatif, () => kabukYaz({ alternatif: '' })], ...ALTERNATIFLER.map(([id, ad, yapan, i]): Sec => [id, `${ad} (${yapan})`, ayar.alternatif === id, () => kabukYaz({ alternatif: id }), i])],
    'menu-boy': (['dar', 'kucuk', 'sayfa'] as const).map((v) => [v, MENU_BOY[v], !ayar.menuOlcu && ayar.menuBoy === v, () => kabukYaz({ menuBoy: v, menuOlcu: undefined })]),
    asagi: (['onde', 'son'] as const).map((v) => [v, ASAGI_AD[v], ayar.asagi === v, () => kabukYaz({ asagi: v })]),
    'bag-yer': (['ic', 'dis'] as const).map((v) => [v, BAG_YER[v], ayar.bagYer === v, () => kabukYaz({ bagYer: v })]),
    'yerel-yer': (['ic', 'dis'] as const).map((v) => [v, BAG_YER[v], ayar.yerelYer === v, () => kabukYaz({ yerelYer: v })]),
    'cubuk-ferah': CUBUK_BOYU.map(([v, n]) => [v, n, ayar.cubukBoyu === v, () => kabukYaz({ cubukBoyu: v, cubukIkon: 0 })]),
    'islev-yer': ISLEV_YERI.map(([v, n]) => [v, n, ayar.islevYeri === v, () => kabukYaz({ islevYeri: v }), v === 'ust' ? 'panel-top' : 'panel-bottom']),
    'ust-sekme': UST_SEKME.map(([v, n]) => [v, n, ayar.ustSekme === v, () => kabukYaz({ ustSekme: v })]),
    'islev-kutu': ISLEV_KUTU.map(([v, n]) => [v, n, ayar.islevKutu === v, () => kabukYaz({ islevKutu: v })]),
    firma: FIRMA_YER.map(([v, n]) => [v, n, ayar.firmaYer === v, () => kabukYaz({ firmaYer: v })]),
    'ad-iko': (['yok', 'proje', 'hep'] as const).map((v) => [v, AD_IKO[v], ayar.ikon === v, () => kabukYaz({ ikon: v })]),
    'ok-sira': (['sira', 'sutun'] as const).map((v) => [v, OK_SIRA[v], ayar.okSira === v, () => kabukYaz({ okSira: v })]),
    ok: ayar.oklar.map((v) => [v, OK_AD[v], ayar.ok === v, () => kabukYaz({ ok: v }), OK_IKO[v]]),
    alanyer: (['sag', 'sol', 'son'] as const).map((v) => [v, ALAN_YER_AD[v], s.ay.alanYer === v, () => d({ t: 'alanYerAyar', v })]),
    yeniyer: (['sag', 'sol', 'son'] as const).map((v) => [v, YER_AD[v], s.ay.yer === v, () => d({ t: 'yerAyar', v })]),
    'menu-stil': takimlar(ayar.gorunum).map((t) => [t.id, t.ad, t.id === ayar.gorunum.sec, () => kabukYaz({ gorunum: takimSec(ayar.gorunum, t.id) })]),
    'menu-tip': MENU_TIP.filter(([v]) => tipler.includes(v)).map(([v, n]) => [v, n, menuTipOf(ayar.yer) === v, () => menuTip(v)]),
    'gor-sec': GORLER.map(([v, n, i]) => [v, n, false, () => gorDegis(v), i]),
    secince: SECINCE.map(([v, n]) => [v, n, ayar.secince === v, () => kabukYaz({ secince: v })]),
    'alan-isaret': ([['tema', 'palette'], ['ikon', 'alanlar'], ['yok', 'minus']] as const).map(([v, i]) => [v, ISARET_AD[v], ayar.alanIsaret === v, () => kabukYaz({ alanIsaret: v }), i]),
    'onizle-yan': ([['sol', 'Solda'], ['sag', 'Sağda']] as const).map(([v, n]) => [v, n, ayar.onizleYan === v, () => kabukYaz({ onizleYan: v })]),
    'yz-model': yzl.map((x) => [x.id, x.ad, x.secili, x.sec, x.site ? 'globe' : 'message-circle']),
    'sunum-olcek': SUNUM_OLCEK.map((o) => [o * 100, `%${o * 100}`, sunumSimdi().c.olcek === o, () => cerceveYaz({ olcek: o })]),
    'topla-sure': TOPLA_GUN.map(([g, n]) => [g, n, s.ay.toplaGun === g, () => d({ t: 'toplaAyar', gun: g })]),
    'kapali-sure': KAPALI_GUN.map(([g, n]) => [g, n, s.ay.kapaliGun === g, () => d({ t: 'kapaliAyar', gun: g })]),
  }
  return hepsi.flatMap((k) => [
    { ...k, ara: ARA[k.id], kn: k.kn ?? KISA[k.id] },
    ...(secenekler[k.id] ?? []).map(([v, n, on, go, i]): Komut => ({ id: `${k.id}/${v}`, secenek: k.id, grup: k.grup, n, i: i ?? k.i, secili: on, dis: k.dis, kal: true, go, ara: ARA[`${k.id}/${v}`] })),
  ])
}
