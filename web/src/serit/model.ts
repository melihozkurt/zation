// Şerit'in durum modeli ve kuralları. Prototipteki (prototip/index.html) `strip`, `norm` ve `act` buradadır.
// Arayüzden ve tarayıcıdan bağımsızdır: `npm test` ile node üzerinde denenir.
//
// Açılan her şey (araç, uygulama, web sitesi, yardımcının kurduğu uygulama, not, görev listesi) TEK şeritte yan yana duran bir panodur.
// Alanlar (Stüdyo, Atölye) ayrı şerit tutmaz; pano hangi alandansa onun rengini taşır.
import { cihazMi, type Cihaz } from './cihaz.ts'
import { FIRMS, PT, T, TG, type Dev, type Firm, type Rows } from './data.ts'
import { ikonOlur } from './duzenek.ts'
import { temaOku, type Tema } from './tema.ts'

/** mac: şeritte yuvası olan Mac uygulaması (ref: uygulamanın yolu, title: adı); penceresi yuvanın üstüne oturtulur */
export type Kind = 'tool' | 'proj' | 'web' | 'ai' | 'note' | 'tasks' | 'term' | 'mac' | 'sohbet'
/** Hazır boylar: dar 1/3, yarım, geniş 2/3, tam; 'c' kenar sürüklenerek verilen serbest boy (px). */
/** m (En küçük) yalnız ayarı açıkken seçilir */
export type W = 'm' | 'n' | 'h' | 'v' | 'f' | 'c'
export type Task = { id: string; text: string; done: boolean }
export type Ai = { q: string; t: string; ps: [string, Rows][] }

export type Pane = {
  id: string
  kind: Kind
  /** tool: araç anahtarı, proj: uygulama kimliği, web: açık adres; ötekilerde null */
  ref: string | null
  /** panonun alanı */
  fm: string
  w: W
  px: number
  /** büyütülmeden önceki boyu; küçültünce ona döner */
  wo?: [W, number]
  pin: boolean
  /** Şeritte kayarken solda ya da sağda yapışık durur (bölmedeyse kutu) */
  yapis?: 'sol' | 'sag'
  min: boolean
  grp: string | null
  /** tool: açık menü satırı [grup, sıra] */
  sec: [number, number]
  /** proj: açık bölüm (PT sırası); ilk açılan Board'dur */
  pt: number
  /** proj: bölümün içinden tek bir ekran; yoksa bölümün tamamı */
  pa?: number
  /** en son ne zaman öndeydi (toplaStrip) */
  bak?: number
  /** ne zaman kapatıldı (kapatılanlarda) */
  kapandi?: number
  /** hangi alanda kapatıldı (kapatılanlarda) */
  alani?: string
  /** web: açıldığı adres, site kendiliğinden başka adrese geçirdiyse (gmail.com → mail.google.com) */
  kok?: string
  ai: Ai | null
  /** araç ve proje: soldaki kendi menüsü. Yoksa açık. Üst çubuğun soldaki düğmesi sırayla değiştirir. */
  menu?: 'dar' | 'gizli'
  /** okuma modu: menüler gizli, yazı ortada ve büyük */
  okuma?: boolean
  /** sayfa hangi cihazın genişliğinde (cihaz.ts); yoksa pencereyi doldurur */
  cihaz?: Cihaz
  /** web: açılınca içindeki video kendiliğinden başlamaz, sayfaya dokununca ya da Medya'dan başlatılınca çalar (açılışta gelen pencereler) */
  durgun?: true
  /** gizli sekme: geçmişe ve son kapatılanlara düşmez */
  gizli?: boolean
  /** web: hangi profilin çerezleri ve girişleriyle açık; yoksa Varsayılan */
  profil?: string
  /** kullanıcının verdiği ad; yoksa kendi adı */
  ad?: string
  /** web: sayfanın kendi başlığı (masaüstü uygulamasında gerçek web görünümünden gelir) */
  baslik?: string
  /** web: gezilen adresler ve aralarındaki yerimiz (geri / ileri) */
  hist: string[]
  hi: number
  /** note: başlık ve yazı */
  title: string
  text: string
  /** tasks */
  items: Task[]
  /** sayfa yakınlaştırması (≡ menüsü): 1 = %100 */
  zoom: number
}
export type Group = { id: string; n: string; open: boolean; /** bakılmayan pencerelerin kendiliğinden toplandığı klasör */ oto?: true }
/** Bölme: iki sekme tek kutuda, yan yana ya da alt alta. Boyut bölmenin: genişliği ilk sekmenin (a) boyutu,
 *  aradaki çizgi oranı (o: a'nın payı, 0.2–0.8) belirler. b şeritte hep a'nın hemen ardındadır. */
export type Bol = { a: string; b: string; yon: 'yan' | 'alt'; o: number; /** büyütülen yarı: kutuyu tek başına doldurur */ buyuk?: string; /** öteki yarı bölmeyle açılan yeni sekme */ yeni?: true }
export type Strip = { panes: Pane[]; act: string | null; groups: Group[]; gn: number; bol?: Bol[] }

/** Kullanıcıya ait, tarayıcıda saklanan ayarlar. */
export type Ayar = {
  /** genel bakışın görünümü: 's' sıralı (düz liste), 'g' ızgara, 't' tek tek */
  ovm: 's' | 'g' | 't'
  /** seçicinin görünümü: 'l' liste, 'i' ikon, 'd' düzenle */
  pkv: 'l' | 'i' | 'k' | 'd'
  mod: 'light' | 'dark' | 'sepia'
  /** yeni sekmede ne açılır: 'b' başlangıç sayfası (kısayollar), 'g' Google */
  yeni: 'b' | 'g'
  /** yeni sekme nereye açılır: öndekinin sağına, soluna ya da en sona */
  yer: 'sag' | 'sol' | 'son'
  /** yeni alan nereye eklenir: bulunulan alanın sonrasına, öncesine ya da en sona */
  alanYer: 'sag' | 'sol' | 'son'
  /** kapatılan pencere kaç gün listede kalır; 0 süresiz */
  kapaliGun: number
  /** bu kadar gün bakılmayan pencere Bekleyenler klasörüne toplanır; 0 toplanmaz */
  toplaGun: number
  /** yeni açılan sitelerin profili (profil.ts); yoksa Varsayılan */
  profil?: string
}

/** Çalışma alanı (Spaces): kendi sekmeleri olan ayrı bir şerit. Açık alanın şeridi State.st'dedir; buradaki st o sırada eskidir. */
export type Alan = { id: string; ad: string; st: Strip; /** gizli alan: içindeki siteler gizli sekmedir (ayrı oturum, geçmişe düşmez, saklanmaz). Not ve uygulamalar etkilenmez. */ gizli?: boolean;
  /** şifre iste: alana her girişte Mac'in parmak izi ya da şifresi sorulur; alandan çıkınca yeniden kilitlenir */ kilitli?: boolean;
  /** alanın ikonu (data.ts P) ya da emoji */ ikon?: string;
  /** alanın kendi teması; yalnız "Alana özel tema" ayarı açıkken kullanılır */ tema?: Tema }

export type State = {
  /** seçicide açık olan alan */
  firm: string
  st: Strip
  /** çalışma alanları ve açık olan */
  alanlar: Alan[]
  alan: string
  /** alanların değişebilen yanı: açık araçlar ve kısayollar */
  firms: Record<string, { tools: string[]; fav: string[] }>
  ay: Ayar
  pk: boolean
  ask: boolean
  cmd: boolean
  q: string
  ov: boolean
  /** şeridin kayacağı pano; n her istekte değişir */
  go: { id: string; n: number } | null
  /** genel bakışta açık panoya kaydırma isteği */
  ovgo: number
  uid: number
  /** son kapatılan sekmeler (en yenisi başta, en çok 10): Son kapatılanlar'dan geri açılır */
  kapali?: Pane[]
  tick: number
  /** kilidi açılmış alan (yalnız içindeyken; saklanmaz) */
  kilitAcik?: string
  /** kilitliyken istenen iş: kilit açılınca yapılır */
  kilitIs?: Action
  /** şifre sorma isteği; her istekte artar */
  kilitSor?: number
}

export type Action =
  | { t: 'noop' }
  | { t: 'new' }
  | { t: 'pkv'; v: Ayar['pkv'] }
  | { t: 'firm'; k: string }
  | { t: 'pka'; k: string }
  | { t: 'focus'; id: string }
  | { t: 'close'; id: string; iz?: false }
  | { t: 'yeniAyar'; v: Ayar['yeni'] }
  | { t: 'yerAyar'; v: Ayar['yer'] }
  | { t: 'alanYerAyar'; v: Ayar['alanYer'] }
  | { t: 'kapaliAyar'; gun: number }
  | { t: 'toplaAyar'; gun: number }
  /** öndekinin bakıldığını yazar, uzun süredir bakılmayanları toplar */
  | { t: 'topla'; simdi: number }
  /** süresi dolanlar, hepsi verilirse tamamı silinir */
  | { t: 'kapaliTemizle'; hepsi?: boolean }
  /** Başlangıç düzenini yeniden kurar */
  | { t: 'baslangic' }
  | { t: 'pin'; id: string }
  /** basıldıkça: sola sabitle → sağa sabitle → kaldır */
  /** v yoksa sıradakine geçer */
  | { t: 'yapis'; id: string; px?: number; v?: 'sol' | 'sag' | 'yok' }
  | { t: 'okuma'; id: string }
  | { t: 'cihaz'; id: string; v?: Cihaz }
  /** birden çok pencere birlikte başka alana, sırasıyla; alan null: yenisi açılır. Bulunulan alanda kalınır */
  | { t: 'topluTasi'; ids: string[]; alan: string | null }
  | { t: 'min'; id: string }
  | { t: 'w'; id: string }
  | { t: 'zoom'; id: string; z: number }
  /** uygulamanın sol menüsü: açık → dar → gizli → açık */
  | { t: 'menu'; id: string; v?: 'acik' | 'dar' | 'gizli' }
  /** masaüstü: web görünümü yeni bir sayfaya geçti. yerine: bizim istediğimiz gezintinin son adresi (yönlendirme), geçmişe eklenmez */
  | { t: 'webAdres'; id: string; url: string; yerine?: boolean }
  | { t: 'webBaslik'; id: string; baslik: string }
  | { t: 'ws'; id: string; w: W }
  /** pencere ekranı doldurur ya da önceki boyuna döner */
  | { t: 'buyut'; id: string }
  | { t: 'px'; id: string; px: number }
  | { t: 'sec'; id: string; g: number; i: number }
  | { t: 'pt'; id: string; i: number; alt?: number }
  | { t: 'open'; kind: 'tool' | 'proj'; ref: string; fresh?: boolean }
  /** kısayol: bulunulan sekmenin yerine açar (Safari'de yer imi gibi); sekme yoksa yenisini açar */
  /** projeyi verilen sayfasında açar (gerekirse o takıma geçer) */
  | { t: 'projSayfa'; fm: string; ref: string; i: number; alt?: number; yeni?: boolean; /** proje açık olsa da bir pencere daha */ ayrica?: boolean }
  | { t: 'yerine'; kind: 'tool' | 'proj' | 'web'; ref: string; yeni?: boolean; /** açık olsa da bir pencere daha */ ayrica?: boolean }
  /** profil: null Varsayılan, verilmezse seçili profil */
  | { t: 'web'; url?: string; gizli?: boolean; profil?: string | null }
  | { t: 'ad'; id: string; ad: string }
  | { t: 'profil'; id?: string }
  /** silinen profilin pencereleri Varsayılan'a geçer */
  | { t: 'profilSil'; id: string }
  | { t: 'geriac'; id?: string }
  /** birlikte kapatılanlar geri gelir: herkes eski sırasında, öndeki yine önde */
  | { t: 'topluGeri'; ids: string[]; sira: string[]; act: string | null }
  | { t: 'note'; title?: string; text?: string }
  | { t: 'tasks' }
  | { t: 'term' }
  /** ref: sohbetin kimliği (sohbet.ts). Sohbet penceresi varsa o sohbete döner */
  | { t: 'sohbet'; ref: string; ad: string; ayrica?: boolean }
  /** silinen sohbetin penceresi yeni, boş bir sohbete döner; kapatılanlardaki izi gider */
  | { t: 'sohbetSil'; ref: string; yeni: string }
  | { t: 'sohbetAd'; ref: string; ad: string }
  /** Mac uygulamasına şeritte yuva aç; zaten varsa o sekmeye geç */
  | { t: 'mac'; yol: string; ad: string; /** bırakıldığı yer: bu sekmenin soluna ya da sağına */ yer?: { id: string; sonra: boolean } }
  /** çalışma alanları: geç, yeni aç, adlandır, sil (sekmeleri yandaki alana geçer), sekmeyi başka alana taşı */
  | { t: 'alan'; id: string }
  | { t: 'alanYeni'; gizli?: boolean; kilitli?: boolean }
  /** şifre iste: açar kapar. Kilitliyken kapatılamaz, önce kilit açılır */
  | { t: 'alanSifre'; id: string }
  | { t: 'alanIkon'; id: string; ikon?: string }
  /** iki şeyi açıp yan yana ya da alt alta getirir (ikili.ts) */
  | { t: 'ikili'; a: Action[]; b: Action[]; yon: 'yan' | 'alt' }
  | { t: 'alanTema'; id: string; tema?: Tema }
  /** kilit: şifreyi sor, açıldı, vazgeçildi, şimdi kilitle */
  | { t: 'kilitSor' }
  | { t: 'kilitAc'; id: string }
  | { t: 'kilitVazgec' }
  | { t: 'kilitle' }
  /** alanı gizli yapar ya da açar; içindeki siteler yeni oturumla yeniden yüklenir */
  | { t: 'alanGizli'; id: string }
  | { t: 'alanAd'; id: string; ad: string }
  | { t: 'alanSil'; id: string }
  | { t: 'alanTasi'; id: string; alan: string }
  /** sekmeyi böl: ile verilirse o sekmeyle, verilmezse yeni bir sekmeyle. Zaten bölmedeyse yönü değişir. */
  | { t: 'bol'; id: string; yon: 'yan' | 'alt'; ile?: string }
  /** bölmeyi kaldır: iki sekme yine ayrı ayrı durur */
  | { t: 'ayir'; id: string }
  /** bölmenin oranı (aradaki çizgi sürüklenince) */
  | { t: 'oran'; id: string; o: number }
  | { t: 'url'; id: string; url: string }
  | { t: 'hist'; id: string; d: number }
  | { t: 'doc'; id: string; title?: string; text?: string }
  | { t: 'tadd'; id: string; text: string }
  | { t: 'ttog'; id: string; k: string }
  | { t: 'tdel'; id: string; k: string }
  | { t: 'fav'; ref: string }
  | { t: 'favmv'; ref: string; to: string; after: boolean }
  | { t: 'tt'; ref: string }
  | { t: 'grp'; id: string; to: string }
  | { t: 'gt'; g: string }
  | { t: 'gx'; g: string }
  /** klasörün adı */
  | { t: 'gad'; g: string; ad: string }
  /** seçilenler yeni bir klasöre */
  | { t: 'grpTopla'; ids: string[] }
  | { t: 'mv'; id: string; ref: string; after: boolean }
  | { t: 'ask' }
  | { t: 'make'; q: string }
  | { t: 'cmd' }
  | { t: 'q'; q: string }
  | { t: 'ov' }
  | { t: 'ovm'; v: Ayar['ovm'] }
  | { t: 'mod'; v: Ayar['mod'] }
  | { t: 'seen'; id: string }
  | { t: 'esc' }
  | { t: 'dismiss' }

export const WN: Record<W, string> = { m: 'En küçük', n: 'Küçük', h: 'Orta', v: 'Geniş', f: 'En geniş', c: 'Özel' }
// sekme genişliği: iki kenar arasında ok (görünüm ikonlarıyla — kare, sütun, ızgara — karışmasın)
export const WI: Record<W, string> = { m: 'gen-m', n: 'gen-n', h: 'gen-h', v: 'gen-v', f: 'gen-f', c: 'move-horizontal' }
const WNEXT: Record<W, W> = { m: 'n', n: 'h', h: 'v', v: 'f', f: 'n', c: 'n' }
export const PXMIN = 280
export const PXMAX = 2400
/** yayınlanan türler: Yayın ve Canlı bölümleri yalnız bunlarda */
/** "Web sitesi" panosunun açılış adresi */
export const WEB = 'https://www.google.com/webhp?igu=1'
/** başlangıç sayfası: yeni sekmede kısayollar (bir web sekmesidir; adres yazınca aynı sekmede gidilir) */
export const BASLA = 'zation:yeni'
/** adres satırına adres olmayan bir şey yazılınca aranır */
export const SEARCH = 'https://www.google.com/search?igu=1&q='
export const MODS: [Ayar['mod'], string][] = [['light', 'Açık'], ['dark', 'Koyu'], ['sepia', 'Sepya']]

/** Yazılan adrese gerekirse http(s):// ekler. */
export const fullUrl = (u: string): string => {
  const t = u.trim()
  return /^https?:\/\//i.test(t) ? t : (/^(localhost|127\.0\.0\.1)(:|\/|$)/i.test(t) ? 'http://' : 'https://') + t
}
export const host = (u: string): string => {
  try {
    return new URL(u).hostname.replace(/^www\./, '')
  } catch {
    return u
  }
}
/** Alan: sabit bilgisi (ad, renk, uygulamalar) ile değişebilen yanı (araçlar, kısayollar) birlikte. */
export const firmOf = (s: State, k: string = s.firm): Firm => ({ ...FIRMS[k], ...s.firms[k] })
export const devOf = (k: string, id: string | null): Dev | undefined => FIRMS[k]?.devs.find((d) => d.id === id)
export const has = (f: Firm, id: string): boolean => f.tools.includes(id) || f.devs.some((d) => d.id === id)
export const kindOf = (f: Firm, id: string): 'proj' | 'tool' => (f.devs.some((d) => d.id === id) ? 'proj' : 'tool')
/** kısayollar: alanın kalıcı listesi */
export const favs = (f: Firm): string[] => f.fav.filter((id) => id !== 'home' && has(f, id))
export const grpOf = (st: Strip, id: string | null): Group | undefined => st.groups.find((g) => g.id === id)
/** şeritte görünen: küçültülmemiş ve kapalı bir klasörde olmayan */
export const shown = (st: Strip, p: Pane): boolean => {
  const g = p.grp ? grpOf(st, p.grp) : undefined
  return !p.min && !(g && !g.open)
}
export const vis = (st: Strip): Pane[] => st.panes.filter((p) => shown(st, p))
/** sıralama yalnız aynı bölümün içinde: sabitler, bir klasör, ya da serbest panolar */
export const seg = (p: Pane): string => (p.pin ? 'pin' : p.grp || '-')
/** şeritte birden çok alandan pano varsa alan adı ve rengi gösterilir */
export const multi = (st: Strip): boolean => new Set(st.panes.map((p) => p.fm)).size > 1
export const hasOpen = (s: State, kind: Kind, ref: string): boolean =>
  s.st.panes.some((p) => p.fm === s.firm && p.kind === kind && p.ref === ref)

export function info(p: Pane): { n: string; i: string; dev?: Dev } {
  const x = kendiAdi(p)
  return p.ad ? { ...x, n: p.ad } : x
}
function kendiAdi(p: Pane): { n: string; i: string; dev?: Dev } {
  if (p.kind === 'tool') {
    const t = T[p.ref ?? '']
    return { n: t?.n ?? '?', i: t?.i ?? 'circle' }
  }
  if (p.kind === 'proj') {
    const d = devOf(p.fm, p.ref)
    return { n: d?.n ?? '?', i: d?.i ?? 'circle', dev: d }
  }
  if (p.kind === 'ai') return { n: p.ai?.t ?? 'Yeni pencere', i: 'sparkles' }
  if (p.kind === 'note') return { n: p.title.trim() || 'Not', i: 'notebook-pen' }
  if (p.kind === 'tasks') return { n: 'Görev listesi', i: 'clipboard-list' }
  if (p.kind === 'term') return { n: 'Terminal', i: 'terminal' }
  if (p.kind === 'sohbet') return { n: p.title.trim() || 'Yeni sohbet', i: 'message-circle' }
  if (p.kind === 'mac') return { n: p.title || 'Uygulama', i: 'app-window' }
  if (p.ref === BASLA) return { n: 'Boş pencere', i: 'app-window' }
  return { n: p.baslik?.trim() || siteAdi(p.ref ?? ''), i: 'globe' }
}

/** Baş harfi büyütmek yetmeyen adlar */
const YAZIM: Record<string, string> = { youtube: 'YouTube', github: 'GitHub', gitlab: 'GitLab', linkedin: 'LinkedIn', chatgpt: 'ChatGPT', openai: 'OpenAI', duckduckgo: 'DuckDuckGo', whatsapp: 'WhatsApp', tiktok: 'TikTok', wikipedia: 'Vikipedi', paypal: 'PayPal', soundcloud: 'SoundCloud' }
/** Sitenin adı, adresinden: "www.google.com.tr" → "Google". IP ve localhost olduğu gibi kalır. */
export const siteAdi = (u: string): string => {
  const h = host(u)
  const l = h.split('.')
  if (l.length < 2 || /^[\d.:]+$/.test(h)) return h
  // com.tr, co.uk gibi iki parçalı uzantı
  const ek = l.length > 2 && l.at(-1)!.length === 2 && /^(com|co|org|net|gov|edu|ac|gen|bel|k12)$/.test(l.at(-2)!) ? 2 : 1
  const ad = l[l.length - ek - 1]
  return YAZIM[ad] ?? ad[0].toUpperCase() + ad.slice(1)
}

function newPane(n: number, kind: Kind, ref: string | null, fm: string): Pane {
  return {
    id: 'p' + n,
    kind,
    ref,
    fm,
    w: 'v', // varsayılan geniş: ekranda yaklaşık 1,5 pano görünür
    px: 0,
    pin: false,
    min: false,
    grp: null,
    sec: [0, 0],
    pt: 2,
    ai: null,
    hist: kind === 'web' && ref ? [ref] : [],
    hi: 0,
    title: kind === 'note' ? 'Not' : '',
    text: '',
    items: [],
    zoom: 1,
  }
}

/** Kapatılanlar'da kalma süreleri: [gün, adı] */
export const KAPALI_GUN: [number, string][] = [[1, '1 gün'], [7, '1 hafta'], [30, '1 ay'], [0, 'Süresiz']]
/** Bulunulan alanda kapatılanlar. Alanı yazılmamış eski kayıtlar ve silinmiş alandakiler kaybolmasın: her alanda görünür */
export const alanKapali = (s: Pick<State, 'kapali' | 'alan' | 'alanlar'>): Pane[] => (s.kapali ?? []).filter((p) => !p.alani || p.alani === s.alan || !s.alanlar.some((x) => x.id === p.alani))
/** en çok bu kadar kapatılan tutulur */
export const KAPALI_SINIR = 50
/** Süresi dolanlar düşer; hepsi yerindeyse aynı liste döner. */
export function tazeKapali(l: Pane[], gun: number, simdi: number): Pane[] {
  const y = l.filter((p) => !gun || simdi - (p.kapandi ?? simdi) < gun * 864e5).slice(0, KAPALI_SINIR)
  return y.length === l.length ? l : y
}
/** Bakılmayan pencerelerin toplanma süresi: [gün, adı] */
export const TOPLA_GUN: [number, string][] = [[0, 'Kapalı'], [3, '3 gün'], [7, '1 hafta'], [30, '1 ay']]
export const BEKLEYEN = 'Bekleyenler'
/** Başta sabit, klasörde, kenarda ya da bölmede duranlar, terminal ve Mac uygulamaları yerinde kalır */
const toplanir = (st: Strip, p: Pane): boolean => !p.pin && !p.grp && !p.yapis && p.ref !== BASLA && p.kind !== 'term' && p.kind !== 'mac' && p.id !== st.act && !st.bol?.some((b) => b.a === p.id || b.b === p.id)
/** BİRİKEN PENCERELER: uzun süredir bakılmayanlar toplanmış bir klasöre girer. Hiçbiri kapanmaz. Değişen yoksa aynı şerit döner. */
export function toplaStrip(st: Strip, gun: number, simdi: number): Strip {
  // öndeki az önce bakılmış sayılır; hiç bakılmamış olanın süresi şimdi başlar. Dakikada bir yazmak yeter
  const panes = st.panes.map((p) => (typeof p.bak !== 'number' || (p.id === st.act && simdi - p.bak > 6e4) ? { ...p, bak: simdi } : p))
  const eski = new Set(gun ? panes.filter((p) => simdi - p.bak! >= gun * 864e5 && toplanir(st, p)).map((p) => p.id) : [])
  if (!eski.size) return panes.some((p, i) => p !== st.panes[i]) ? { ...st, panes } : st
  const var_ = st.groups.find((g) => g.oto)
  const id = var_?.id ?? 'g' + (st.gn + 1)
  const y: Strip = { ...st, gn: var_ ? st.gn : st.gn + 1, groups: var_ ? st.groups : [...st.groups, { id, n: BEKLEYEN, open: false, oto: true }], panes: [...panes.filter((p) => !eski.has(p.id)), ...panes.filter((p) => eski.has(p.id)).map((p) => ({ ...p, grp: id }))] }
  norm(y)
  return y
}
export function ayarOf(o: unknown): Ayar {
  const x = (o && typeof o === 'object' ? o : {}) as Record<string, unknown>
  return {
    ovm: x.ovm === 't' || x.ovm === 'g' ? x.ovm : 's',
    pkv: x.pkv === 'i' || x.pkv === 'k' || x.pkv === 'd' ? x.pkv : 'l',
    mod: x.mod === 'dark' || x.mod === 'sepia' ? x.mod : 'light',
    yeni: x.yeni === 'g' ? 'g' : 'b',
    yer: x.yer === 'sol' || x.yer === 'son' ? x.yer : 'sag',
    alanYer: x.alanYer === 'sag' || x.alanYer === 'sol' ? x.alanYer : 'son',
    kapaliGun: KAPALI_GUN.some(([g]) => g === x.kapaliGun) ? (x.kapaliGun as number) : 7,
    toplaGun: TOPLA_GUN.some(([g]) => g === x.toplaGun) ? (x.toplaGun as number) : 7,
    ...(typeof x.profil === 'string' && /^[0-9a-f]{32}$/.test(x.profil) && { profil: x.profil }),
  }
}

/** Tek şerit. İlk açılışta ilk alanın ilk iki kısayolu açıktır. */
/** Alan şu an kilitli mi (şifre istiyor ve kilidi açılmamış). */
export const kilitliMi = (s: State, id = s.alan): boolean => !!s.alanlar.find((x) => x.id === id)?.kilitli && !(id === s.alan && s.kilitAcik === id)
/** Kilitliyken de olan işler: alan değiştirmek, ayarlar, arkadan gelen haberler. Ötekiler şifre sorar, kilit açılınca yapılır. */
const KILITTE = new Set<Action['t']>(['baslangic', 'pkv', 'firm', 'pka', 'yeniAyar', 'yerAyar', 'alanYerAyar', 'kapaliAyar', 'toplaAyar', 'topla', 'kapaliTemizle', 'ovm', 'mod', 'cmd', 'q', 'profil', 'profilSil', 'fav', 'favmv', 'tt', 'webAdres', 'webBaslik', 'close', 'min', 'px', 'alan', 'alanYeni', 'alanAd', 'alanIkon', 'alanTema', 'alanSifre', 'alanGizli', 'alanSil'])
/** Arayüzün gördüğü durum: kilitli alanların içindekiler yoktur. */
export function gorunenDurum(s: State): State {
  if (!s.alanlar.some((x) => x.kilitli && kilitliMi(s, x.id))) return s
  return { ...s, alanlar: s.alanlar.map((x) => (kilitliMi(s, x.id) ? { ...x, st: BOS } : x)), ...(kilitliMi(s) && { st: BOS, go: null }) }
}
const bosSerit = (): Strip => ({ panes: [], act: null, groups: [], gn: 0 })
/** Bütün alanlardaki sekmeler (açık alan güncel şeridiyle). */
export const tumPanolar = (s: State): Pane[] => s.alanlar.flatMap((a) => (a.id === s.alan ? s.st.panes : a.st.panes))
/** Pencereye geçer; başka alandaysa önce o alana */
export const calanaGit = (s: State, id: string, d: (a: Action) => void): void => {
  const a = s.alanlar.find((x) => x.id !== s.alan && x.st.panes.some((p) => p.id === id))
  if (a) d({ t: 'alan', id: a.id })
  d({ t: 'focus', id })
}
export const alanSekme = (s: State, id: string): number => (id === s.alan ? s.st : (s.alanlar.find((a) => a.id === id)?.st ?? s.st)).panes.length

const BOS: Strip = bosSerit()

export function init(ay?: unknown): State {
  const firm = Object.keys(FIRMS)[0]
  const s: State = {
    firm,
    st: bosSerit(),
    alanlar: [{ id: 'a1', ad: 'Alan 1', st: bosSerit() }],
    alan: 'a1',
    firms: Object.fromEntries(Object.entries(FIRMS).map(([k, f]) => [k, { tools: [...f.tools], fav: [...f.fav] }])),
    ay: ayarOf(ay),
    pk: false,
    ask: false,
    cmd: false,
    q: '',
    ov: false,
    go: null,
    ovgo: 0,
    uid: 0,
    tick: 0,
  }
  const f = firmOf(s)
  // açılışta örnek sekmeler: alanın ilk kısayolu, iki web sayfası, terminal, bir not ve bir web sayfası daha
  const ilk = favs(f)
    .slice(0, 1)
    .map((id) => newPane(++s.uid, kindOf(f, id), id, firm))
  const web = newPane(++s.uid, 'web', WEB, firm)
  // birkaç örnek site daha: tarayıcı sekmelerinin görünümü öteki pencerelerle karşılaştırılabilsin
  const wiki = newPane(++s.uid, 'web', 'https://tr.wikipedia.org/wiki/Web_tarayıcısı', firm)
  const term = newPane(++s.uid, 'term', null, firm)
  const not = newPane(++s.uid, 'note', null, firm)
  not.title = 'Fikirler'
  not.text = 'Pencereler yan yana ya da alt alta bölünebilsin.\nTerminal Mac uygulamasında gerçek olacak.'
  const ornek = newPane(++s.uid, 'web', 'https://example.com/', firm)
  s.st.panes = [...ilk, web, wiki, term, not, ornek]
  s.st.act = s.st.panes[0]?.id ?? null
  norm(s.st)
  return s
}

/** BAŞLANGIÇ DÜZENİ: her yeni sürüm bu pencerelerle açılır, deneme hep aynı yerden başlar. alt: bir öncekinin altına bölünür */
export const BASLANGIC: { kind: Kind; ref: string | null; w: W; alt?: true }[] = [
  { kind: 'web', ref: 'https://www.youtube.com', w: 'v' },
  { kind: 'web', ref: 'https://translate.google.com', w: 'n' },
  { kind: 'web', ref: 'https://duck.ai', w: 'n', alt: true },
  { kind: 'web', ref: 'https://orendanet.com', w: 'v' },
  { kind: 'term', ref: null, w: 'h' },
  // terminalin altında sözlük, "terminal" aranmış
  { kind: 'web', ref: 'https://sozluk.gov.tr/kelime/terminal', w: 'h', alt: true },
  // Medya'da denemek için: durur, başlatılınca çalar
  { kind: 'web', ref: 'https://www.youtube.com/watch?v=K-lrHzqUSFg', w: 'h' }, // Levent Pekcan söyleşisi
]
/** yazışmalar: hepsi dar, yan yana */
const dar = (ref: string) => ({ kind: 'web' as const, ref, w: 'n' as const })
/** üç alanın arka planı: kırmızı mavili kilim, açık renk, koyu çizgiler. Başlangıç düzeni her yerde bunlarla kurulur */
const alanArka = (arka: 'kilim' | 'akis' | 'akinti', mod: 'dark' | 'light'): Tema => ({ arka, malzeme: 'cam', mod })
export const BASLANGIC_ALANLAR: { id: string; ad: string; l: typeof BASLANGIC; tema: Tema }[] = [
  { id: 'a1', ad: 'Alan 1', l: BASLANGIC, tema: alanArka('kilim', 'dark') },
  { id: 'b2', ad: 'Alan 2', tema: alanArka('akis', 'light'), l: ['https://web.whatsapp.com', 'https://web.telegram.org', 'https://messages.google.com', 'https://discord.com/app'].map(dar) },
  { id: 'b3', ad: 'Alan 3', tema: alanArka('akinti', 'dark'), l: [false, true, false].map((alt) => ({ kind: 'term' as const, ref: null, w: 'h' as const, ...(alt && { alt }) })) },
]
export const BASLANGIC_ALAN = BASLANGIC_ALANLAR[0].id
/** eski sürümlerin ayrı "Başlangıç" alanı: artık yok, Alan 1 onun yerindedir */
const ESKI_ALAN = 'a0'
const yalinAdres = (u: string | null | undefined): string => (u ?? '').replace(/^https?:\/\/(www\.)?/, '').replace(/[?#].*$/, '').replace(/\/$/, '')
/** Alan 1, 2 ve 3'ü hazır hâline getirir, Alan 1'e geçer. Kullanıcının kendi açtığı alanlara, gizli ve kilitli olanlara dokunmaz; bu üçünde açılmış başka pencereler Kapatılanlar'a gider, oradan geri gelir. Verilen taslağı değiştirir */
export function baslangicKur(s: State, simdi = Date.now()): State {
  const korunur = (a?: Alan) => !!a && (!!a.gizli || !!a.kilitli)
  const giden: Pane[] = []
  const ayikla = (a: Alan | undefined, l: typeof BASLANGIC, alani: string) => {
    const hazir = (p: Pane) => l.some((x) => x.kind === p.kind && (x.ref === p.ref || (p.kind === 'web' && (x.ref?.includes('?') ? x.ref === p.ref : [p.ref, p.kok].some((u) => yalinAdres(u) === yalinAdres(x.ref))))))
    for (const p of a?.st.panes ?? []) if (!p.gizli && p.ref !== BASLA && !hazir(p)) giden.push({ ...p, pin: false, kapandi: simdi, alani })
  }
  const ayri = s.alanlar.find((x) => x.id === ESKI_ALAN && !korunur(x))
  ayikla(ayri, BASLANGIC, BASLANGIC_ALAN)
  const kalan = s.alanlar.filter((x) => x !== ayri)
  const uc = BASLANGIC_ALANLAR.map((t, i) => {
    const eski = kalan.find((x) => x.id === t.id) ?? (i ? kalan.find((x) => x.ad === t.ad && !korunur(x)) : undefined)
    if (korunur(eski)) return eski!
    ayikla(eski, t.l, eski?.id ?? t.id)
    const st = bosSerit()
    for (const x of t.l) {
      const p: Pane = { ...newPane(++s.uid, x.kind, x.ref, s.firm), w: x.w, ...(x.kind === 'web' && { durgun: true as const }) }
      const on = st.panes.at(-1)
      if (x.alt && on) st.bol = [...(st.bol ?? []), { a: on.id, b: p.id, yon: 'alt', o: 0.5 }]
      st.panes.push(p)
    }
    st.act = st.panes[0].id
    norm(st)
    return { ...(eski ?? { id: t.id, ad: t.ad }), tema: t.tema, st } as Alan
  })
  if (giden.length) s.kapali = tazeKapali([...giden, ...(s.kapali ?? [])], s.ay.kapaliGun, simdi)
  const yerine = new Set(uc.map((x) => x.id))
  s.alanlar = [...uc, ...kalan.filter((x) => !yerine.has(x.id))]
  s.alan = uc[0].id
  s.st = uc[0].st
  s.go = s.st.act ? { id: s.st.act, n: s.tick } : null
  return s
}

/** Düzenin disiplini: sabitler solda, klasör üyeleri yan yana, boş klasör yok, açık pano görünür bir panodur
 *  (görünen pano yoksa açık pano da yoktur). Verilen taslağı yerinde düzeltir; pano nesnelerini değiştirmez, gerekirse kopyalar. */
/** Saklanacak hâl: alanlar ve sekmeleri. Gizli sekmeler ve gizli kapatılanlar yazılmaz. */
export type Kayit = { v: 1; firm: string; alan: string; alanlar: Alan[]; kapali: Pane[] }
export function sakla(s: State): Kayit {
  const temiz = (st: Strip): Strip => {
    const panes = st.panes.filter((p) => !p.gizli)
    const var_ = (id: string) => panes.some((p) => p.id === id)
    return { ...st, panes, act: st.act && var_(st.act) ? st.act : (panes[0]?.id ?? null), bol: st.bol?.filter((b) => var_(b.a) && var_(b.b)) }
  }
  return { v: 1, firm: s.firm, alan: s.alan, alanlar: s.alanlar.map((a) => ({ ...a, st: temiz(a.id === s.alan ? s.st : a.st) })), kapali: (s.kapali ?? []).filter((p) => !p.gizli) }
}

const TURLER: Kind[] = ['tool', 'proj', 'web', 'ai', 'note', 'tasks', 'term', 'mac', 'sohbet']
const nesne = (o: unknown): o is Record<string, unknown> => !!o && typeof o === 'object' && !Array.isArray(o)

/** Kayıttan açar. Kayıt yoksa ya da bozuksa null döner (o zaman örnek sekmelerle başlanır); tek bozuk sekme yalnız kendisi atlanır. */
export function geriYukle(ham: unknown, ay?: unknown): State | null {
  if (!nesne(ham) || ham.v !== 1 || !Array.isArray(ham.alanlar)) return null
  const gorulen = new Set<string>()
  const pane = (o: unknown): Pane | null => {
    if (!nesne(o) || typeof o.id !== 'string' || !/^p\d+$/.test(o.id) || gorulen.has(o.id) || !TURLER.includes(o.kind as Kind)) return null
    const fm = typeof o.fm === 'string' && FIRMS[o.fm] ? o.fm : Object.keys(FIRMS)[0]
    const ref = typeof o.ref === 'string' ? o.ref : null
    // artık olmayan araç ya da proje, adresi olmayan site ve uygulama
    if (o.kind === 'tool' && !T[ref ?? '']) return null
    if (o.kind === 'proj' && !devOf(fm, ref)) return null
    if ((o.kind === 'web' || o.kind === 'mac' || o.kind === 'sohbet') && !ref) return null
    gorulen.add(o.id)
    const p = { ...newPane(0, o.kind as Kind, ref, fm), ...o, fm, ref } as Pane
    if (!Array.isArray(p.hist)) p.hist = p.kind === 'web' && ref ? [ref] : []
    if (!Array.isArray(p.items)) p.items = []
    if (!cihazMi(p.cihaz)) delete p.cihaz
    return p
  }
  const serit = (o: unknown): Strip => {
    const x = nesne(o) ? o : {}
    const st: Strip = {
      ...bosSerit(),
      panes: (Array.isArray(x.panes) ? x.panes : []).map(pane).filter((p): p is Pane => !!p),
      groups: Array.isArray(x.groups) ? (x.groups as Group[]) : [],
      gn: Number(x.gn) || 0,
      act: typeof x.act === 'string' ? x.act : null,
    }
    const var_ = (id: unknown) => st.panes.some((p) => p.id === id)
    if (Array.isArray(x.bol)) st.bol = (x.bol as Bol[]).filter((b) => nesne(b) && var_(b.a) && var_(b.b))
    if (!var_(st.act)) st.act = st.panes[0]?.id ?? null
    norm(st)
    return st
  }
  const alanlar = ham.alanlar.filter((a) => nesne(a) && typeof a.id === 'string').map((a): Alan => ({ id: a.id, ad: typeof a.ad === 'string' ? a.ad : 'Alan', st: serit(a.st), ...(a.gizli === true && { gizli: true }), ...(a.kilitli === true && { kilitli: true }), ...(ikonOlur(a.ikon) && { ikon: a.ikon }), ...(temaOku(a.tema) && { tema: temaOku(a.tema) }) }))
  if (!alanlar.length) return null
  const s = init(ay)
  s.alanlar = alanlar
  const acik = alanlar.find((a) => a.id === ham.alan) ?? alanlar[0]
  s.alan = acik.id
  s.st = acik.st
  if (typeof ham.firm === 'string' && FIRMS[ham.firm]) s.firm = ham.firm
  // eski kayıtta zaman yok: süre şimdi başlar
  const simdi = Date.now()
  s.kapali = tazeKapali((Array.isArray(ham.kapali) ? ham.kapali : []).map(pane).flatMap((p) => (p ? [{ ...p, kapandi: typeof p.kapandi === 'number' ? p.kapandi : simdi }] : [])), s.ay.kapaliGun, simdi)
  // yeni kimlikler eskilerle çakışmasın
  const sayi = (id: string) => Number(id.slice(1)) || 0
  s.uid = Math.max(0, ...[...gorulen].map(sayi), ...alanlar.map((a) => sayi(a.id)))
  s.go = s.st.act ? { id: s.st.act, n: 0 } : null
  return s
}

/** Yeni alanı sırasına ekler, ona geçmez */
function yeniAlan(s: State, gizli: boolean, kilitli: boolean): Alan {
  const no = ++s.uid
  // boşta kalan en küçük sayı: Alan 1, Alan 2…
  const kok = gizli ? 'Gizli alan' : 'Alan'
  let n = 1
  while (s.alanlar.some((x) => x.ad === `${kok} ${n}`)) n++
  const y: Alan = { id: 'a' + no, ad: `${kok} ${n}`, st: bosSerit(), ...(gizli && { gizli }), ...(kilitli && { kilitli }) }
  const bu = s.alanlar.findIndex((x) => x.id === s.alan)
  s.alanlar = s.alanlar.toSpliced(s.ay.alanYer === 'son' || bu < 0 ? s.alanlar.length : s.ay.alanYer === 'sag' ? bu + 1 : bu, 0, y)
  return y
}

export function norm(st: Strip): void {
  st.panes = st.panes.map((p) => (p.grp && (p.pin || !grpOf(st, p.grp)) ? { ...p, grp: null } : p))
  st.groups = st.groups.filter((g) => st.panes.some((p) => p.grp === g.id))
  const out = st.panes.filter((p) => p.pin)
  const done = new Set<string>()
  for (const p of st.panes) {
    if (p.pin || done.has(p.id)) continue
    for (const q of p.grp ? st.panes.filter((x) => x.grp === p.grp) : [p]) {
      out.push(q)
      done.add(q.id)
    }
  }
  st.panes = out
  bolDuzelt(st)
  const a = st.panes.find((p) => p.id === st.act)
  const v = vis(st)
  if (!v.length) st.act = null
  else if (!a || !shown(st, a)) st.act = (st.panes.slice(a ? st.panes.indexOf(a) : 0).find((p) => shown(st, p)) || v[v.length - 1]).id
}

/** Bölmeleri düzeltir: iki sekmesi de duran, birbirinden farklı, başka bölmede olmayan bölmeler kalır;
 *  b sabitlenmede ve klasörde a'ya uyar ve şeritte a'nın hemen ardına geçer. */
function bolDuzelt(st: Strip): void {
  if (!st.bol?.length) return
  const var_ = new Set(st.panes.map((p) => p.id))
  const kullanilan = new Set<string>()
  st.bol = st.bol.filter((x) => {
    if (x.a === x.b || !var_.has(x.a) || !var_.has(x.b) || kullanilan.has(x.a) || kullanilan.has(x.b)) return false
    kullanilan.add(x.a)
    kullanilan.add(x.b)
    return true
  })
  for (const x of st.bol) {
    const a = st.panes.find((p) => p.id === x.a)
    const bi = st.panes.findIndex((p) => p.id === x.b)
    if (!a || bi < 0) continue
    let b = st.panes[bi]
    if (b.pin !== a.pin || b.grp !== a.grp || b.min !== a.min) b = { ...b, pin: a.pin, grp: a.grp, min: a.min }
    st.panes.splice(bi, 1)
    st.panes.splice(st.panes.findIndex((p) => p.id === x.a) + 1, 0, b)
  }
}

/** Sekmenin içinde olduğu bölme. */
/** Sabitle düğmesi: basılınca ne olacağı ve şu anki durumun ikonu */
export const YAPIS_AD = { '': 'Sola sabitle', sol: 'Sağa sabitle', sag: 'Sabitlemeyi kaldır' } as const
export const YAPIS_IC = { '': 'pin', sol: 'yapis-sol', sag: 'yapis-sag' } as const
/** Şeritteki sütunlar, soldan sağa: bölme tek sütundur, içinde önce üstteki (soldaki) gelir */
export function sutunlar(st: Strip): Pane[][] {
  const l = vis(st)
  const bitti = new Set<string>()
  return l.flatMap((p) => {
    if (bitti.has(p.id)) return []
    const b = bolOf(st, p.id)
    const x = b ? [b.a, b.b].flatMap((id) => l.find((y) => y.id === id) ?? []) : [p]
    for (const y of x) bitti.add(y.id)
    return [x]
  })
}
/** Okla gidilen pencere. Sırayla: sütunun altındaki de sıradadır; sütun sütun: yandaki sütunun ilkine geçilir */
export function yandaki(st: Strip, yon: -1 | 1, sutun: boolean): Pane | undefined {
  const l = sutunlar(st)
  const i = l.findIndex((x) => x.some((p) => p.id === st.act))
  if (i < 0) return undefined
  if (sutun) return l[i + yon]?.[0]
  const sira = l.flat()
  return sira[sira.findIndex((p) => p.id === st.act) + yon]
}
/** Pencere büyütülmüş mü (Küçült ile önceki boyuna döner) */
export const buyukMu = (st: Strip, p: Pane): boolean => (bolOf(st, p.id) ? !!bolOf(st, p.id)?.buyuk : p.w === 'f')
export const bolOf = (st: Strip, id: string): Bol | undefined => st.bol?.find((x) => x.a === id || x.b === id)

/** Yardımcı: istekten örnek bir uygulama kurar (sahte içerik). */
export function aiOf(t: string): Ai {
  const s = t.toLocaleLowerCase('tr')
  const K: [RegExp, string, [string, Rows][]][] = [
    [/sosyal|paylaş|instagram/, 'Sosyal medya yöneticisi', [['Planlanan paylaşımlar', [['Pazartesi 10:00', 'Yeni özellik duyurusu'], ['Çarşamba 18:00', 'Müşteri hikâyesi']]], ['Taslaklar', [['Önce ve sonra', 'Görsel bekliyor']]], ['Bağlı hesaplar', [['Instagram', 'Bağlı değil'], ['LinkedIn', 'Bağlı değil']]]]],
    [/gider|masraf|fatura|bütçe/, 'Gider takipçisi', [['Bu ay', [['Toplam', 'Henüz kayıt yok'], ['En büyük kalem', '—']]], ['Son giderler', []], ['Kategoriler', [['Yazılım', '0'], ['Ofis', '0']]]]],
    [/randevu|rezervasyon|seans/, 'Randevu defteri', [['Bugün', [['10:00', 'Boş'], ['11:30', 'Boş']]], ['Bekleyen istekler', []], ['Hatırlatmalar', [['Bir gün önce', 'Mesaj']]]]],
  ]
  const k = K.find((x) => x[0].test(s))
  return {
    q: t,
    t: k ? k[1] : t.split(/\s+/).slice(0, 4).join(' ').replace(/^./, (c) => c.toLocaleUpperCase('tr')),
    ps: k ? k[2] : [['Özet', [['Durum', 'Taslak kuruldu'], ['Sıradaki adım', 'Veriyi bağla']]], ['Kayıtlar', []], ['Ayarlar', [['Kim görür', 'Yalnız sen']]]],
  }
}

const KEEP_PK = ['new', 'pkv', 'fav', 'tt', 'firm', 'q']
// adres alanının listesi (komut kutusu) içinde yapılan işler onu kapatmaz
// sekme listesindeki kontroller (sırala, sabitle, gizle, kapat, boyut) listeyi açık bırakır
const KEEP_CMD = ['alanAd', 'alanGizli', 'cmd', 'q', 'pkv', 'fav', 'favmv', 'tt', 'firm', 'mv', 'pin', 'min', 'close', 'ws']
const KEEP_OV = ['ov', 'ovm', 'close', 'pin', 'mv']

/** Eylemler. Prototipteki `act` ile aynı kurallar; durum değiştirilmez, yenisi döner. */
export function reduce(state: State, a: Action): State {
  if (a.t === 'noop') return state
  if (a.t === 'ikili') {
    const x = a.a.reduce((s, y) => reduce(s, y), state)
    const y = a.b.reduce((s, z) => reduce(s, z), x)
    const [i, j] = [x.st.act, y.st.act]
    return i && j && i !== j ? reduce(y, { t: 'bol', id: i, ile: j, yon: a.yon }) : y
  }
  if (a.t === 'kilitAc') {
    if (a.id !== state.alan || !kilitliMi(state)) return state
    const y: State = { ...state, kilitAcik: a.id, kilitIs: undefined, kilitSor: undefined, go: state.st.act ? { id: state.st.act, n: state.tick } : null }
    return state.kilitIs ? reduce(y, state.kilitIs) : y
  }
  if (a.t === 'kapaliTemizle') {
    const l = state.kapali ?? []
    const y = a.hepsi ? [] : tazeKapali(l, state.ay.kapaliGun, Date.now())
    return y.length === l.length ? state : { ...state, kapali: y }
  }
  if (a.t === 'topla') {
    if (kilitliMi(state)) return state
    const st = toplaStrip(state.st, state.ay.toplaGun, a.simdi)
    return st === state.st ? state : { ...state, st }
  }
  if (a.t === 'kilitVazgec') return { ...state, kilitIs: undefined, kilitSor: undefined }
  if (a.t === 'kilitle') return { ...state, kilitAcik: undefined }
  if (a.t === 'kilitSor' && !kilitliMi(state)) return state
  // şerit kaydırılınca başa oturan pano "açık pano" sayılır; açık kutulara dokunmaz
  if (a.t === 'seen') {
    const p = state.st.panes.find((x) => x.id === a.id)
    return !p || state.st.act === a.id || !shown(state.st, p) ? state : { ...state, st: { ...state.st, act: a.id } }
  }
  if (a.t === 'dismiss') return state.pk || state.ask || state.cmd ? { ...state, pk: false, ask: false, cmd: false } : state
  if (a.t === 'esc') return state.pk || state.ask || state.cmd || state.ov ? { ...state, pk: false, ask: false, cmd: false, ov: false } : state

  if (kilitliMi(state) && !KILITTE.has(a.t)) return { ...state, kilitIs: a.t === 'kilitSor' ? undefined : a, kilitSor: (state.kilitSor ?? 0) + 1 }
  if (a.t === 'projSayfa') {
    const f = state.firm === a.fm ? state : reduce(state, { t: 'firm', k: a.fm })
    const y = reduce(f, { t: 'yerine', kind: 'proj', ref: a.ref, yeni: a.yeni, ayrica: a.ayrica })
    const p = y.st.panes.find((x) => x.id === y.st.act)
    return p?.kind === 'proj' && p.ref === a.ref ? reduce(y, { t: 'pt', id: p.id, i: a.i, alt: a.alt }) : y
  }

  const s: State = { ...state, tick: state.tick + 1, st: { ...state.st, panes: [...state.st.panes], groups: [...state.st.groups] } }
  const st = s.st
  const f = firmOf(s)
  const at = (id: string | null) => st.panes.findIndex((p) => p.id === id)
  // değişecek pano ya da klasör kopyalanır; ötekiler aynı nesne olarak kalır
  const edit = (id: string): Pane | null => {
    const i = at(id)
    return i < 0 ? null : (st.panes[i] = { ...st.panes[i] })
  }
  const editG = (id: string): Group | null => {
    const i = st.groups.findIndex((g) => g.id === id)
    return i < 0 ? null : (st.groups[i] = { ...st.groups[i] })
  }
  const go = (id: string) => {
    s.go = { id, n: s.tick }
  }
  // yeni açılan her sekme orta boyda (Yarım) gelir
  const gizliAlan = !!s.alanlar.find((x) => x.id === s.alan)?.gizli
  const mk = (kind: Kind, ref: string | null): Pane => ({ ...newPane(++s.uid, kind, ref, s.firm), w: 'h', ...(gizliAlan && (kind === 'web' || kind === 'sohbet') && { gizli: true }), ...(s.ay.profil && kind === 'web' && { profil: s.ay.profil }) })
  // yeni pano kendi bölümünün yanına: web sayfaları web sayfalarının, alan sekmeleri o alanın sekmelerinin
  // ardına. Etkin pano aynı bölümdeyse onun sağına; bölümde hiç pano yoksa etkin olanın sağına.
  const ayniBolum = (a: Pane, b: Pane) => (a.kind === 'web') === (b.kind === 'web') && (a.kind === 'web' || a.fm === b.fm)
  const add = (p: Pane) => {
    const act = st.panes[at(st.act)]
    let i = at(st.act)
    // yardımcının yaptığı uygulama üzerinde çalışılan panonun hemen sağında açılır
    if (p.kind !== 'ai' && (!act || s.ay.yer === 'son' || !ayniBolum(act, p))) {
      const son = st.panes.map((x, j) => (ayniBolum(x, p) ? j : -1)).filter((j) => j >= 0).pop()
      if (son !== undefined) i = son
    } else if (p.kind !== 'ai' && s.ay.yer === 'sol') i--
    st.panes.splice(i + 1, 0, p)
    st.act = p.id
    go(p.id)
  }
  // küçültülmüşse geri gelir, klasörü kapalıysa açılır
  const show = (id: string) => {
    const p = edit(id)
    if (!p) return
    p.min = false
    const g = p.grp ? editG(p.grp) : null
    // Bekleyenler'den açılan pencere oradan çıkar, ötekiler toplu kalır
    if (g?.oto && !g.open) p.grp = null
    else if (g) g.open = true
    st.act = p.id
    go(p.id)
  }
  const setFirm = (x: Partial<{ tools: string[]; fav: string[] }>) => {
    s.firms = { ...s.firms, [s.firm]: { ...s.firms[s.firm], ...x } }
  }

  if (!KEEP_PK.includes(a.t)) s.pk = false // seçici, içinde yapılan işler dışında her eylemde kapanır
  if (a.t !== 'ask' && a.t !== 'make') s.ask = false
  if (!KEEP_CMD.includes(a.t)) s.cmd = false
  if (!KEEP_OV.includes(a.t)) s.ov = false // genel bakış da öyle

  switch (a.t) {
    case 'new': {
      // "+" boş sayfa ya da ana sayfa açmaz: yüzen seçiciyi açar (açık panonun alanıyla)
      s.pk = !s.pk
      const c = st.panes[at(st.act)]
      if (s.pk && c) s.firm = c.fm
      break
    }
    case 'pkv':
      if (a.v === 'l' || a.v === 'i' || a.v === 'k' || a.v === 'd') s.ay = { ...s.ay, pkv: a.v }
      break
    case 'firm': // seçicide alan değişir; şerit değişmez
      if (FIRMS[a.k]) s.firm = a.k
      break
    case 'pka':
      if (FIRMS[a.k]) {
        s.firm = a.k
        s.pk = true
      }
      break
    case 'focus':
      show(a.id)
      break
    case 'close': {
      // sabit pano kapanmaz
      const j = at(a.id)
      // sekme açık olmayan bir alandaysa (ör. oradaki Mac uygulaması kapandı) oradan düşer
      if (j < 0)
        s.alanlar = s.alanlar.map((x) => {
          if (x.id === s.alan || !x.st.panes.some((p) => p.id === a.id)) return x
          const y: Strip = { ...x.st, panes: x.st.panes.filter((p) => p.id !== a.id), bol: x.st.bol?.filter((q) => q.a !== a.id && q.b !== a.id) }
          if (y.act === a.id) y.act = y.panes[0]?.id ?? null
          // oradan kapatılan da geri açılabilir (gizli ve kilitli alandaki listeye düşmez)
          const giden = x.st.panes.find((p) => p.id === a.id)
          if (giden && a.iz !== false && giden.ref !== BASLA && !giden.gizli && !x.gizli && !x.kilitli) s.kapali = tazeKapali([{ ...giden, pin: false, kapandi: Date.now(), alani: x.id }, ...(s.kapali ?? []).filter((p) => p.id !== giden.id)], s.ay.kapaliGun, Date.now())
          return { ...x, st: y }
        })
      if (j >= 0 && !st.panes[j].pin) {
        const [giden] = st.panes.splice(j, 1)
        // başlangıç sayfası ve iz bırakmadan kapatılanlar (kısayola dönüşen başlangıç sayfası) listeye düşmez
        if (a.iz !== false && giden.ref !== BASLA && !giden.gizli && !s.alanlar.find((x) => x.id === s.alan)?.kilitli) s.kapali = tazeKapali([{ ...giden, kapandi: Date.now(), alani: s.alan }, ...(s.kapali ?? []).filter((x) => x.id !== giden.id)], s.ay.kapaliGun, Date.now())
        if (st.act === a.id) {
          const n = st.panes.slice(j).find((x) => shown(st, x)) || st.panes.slice(0, j).reverse().find((x) => shown(st, x))
          st.act = n ? n.id : null
        }
      }
      break
    }
    case 'topluGeri': {
      const gelen = (s.kapali ?? []).filter((p) => a.ids.includes(p.id) && at(p.id) < 0)
      if (!gelen.length) break
      s.kapali = s.kapali?.filter((p) => !gelen.includes(p))
      const yer = (p: Pane) => ((i) => (i < 0 ? a.sira.length : i))(a.sira.indexOf(p.id))
      st.panes = [...st.panes, ...gelen.map((p) => ({ ...p, kapandi: undefined, alani: undefined, min: false, ...(gizliAlan && p.kind === 'web' && { gizli: true }) }))].sort((x, y) => yer(x) - yer(y))
      if (a.act && at(a.act) >= 0) show(a.act)
      break
    }
    case 'geriac': {
      // son kapatılanlardan geri aç (id verilmezse en yenisi); kaldığı adresle döner
      const liste = s.kapali ?? []
      const x = a.id ? liste.find((k) => k.id === a.id) : alanKapali(s)[0]
      if (x) {
        s.kapali = liste.filter((k) => k !== x)
        if (at(x.id) < 0) add({ ...x, kapandi: undefined, alani: undefined, min: false, ...(gizliAlan && x.kind === 'web' && { gizli: true }) })
        else show(x.id)
      }
      break
    }
    case 'ad': {
      const p = edit(a.id)
      if (p) p.ad = a.ad.trim() || undefined
      break
    }
    case 'profil':
      s.ay = { ...s.ay, profil: a.id }
      break
    case 'profilSil': {
      const cik = (l: Pane[]) => l.map((p) => (p.profil === a.id ? { ...p, profil: undefined } : p))
      st.panes = cik(st.panes)
      s.alanlar = s.alanlar.map((x) => ({ ...x, st: { ...x.st, panes: cik(x.st.panes) } }))
      s.kapali = s.kapali && cik(s.kapali)
      if (s.ay.profil === a.id) s.ay = { ...s.ay, profil: undefined }
      break
    }
    case 'cihaz': {
      const p = edit(a.id)
      if (p) p.cihaz = a.v
      break
    }
    case 'okuma': {
      const p = edit(a.id)
      if (p) p.okuma = !p.okuma
      break
    }
    case 'yapis': {
      const b = bolOf(st, a.id)
      const ilk = st.panes.find((p) => p.id === (b ? b.a : a.id))
      const yeni = a.v ? (a.v === 'yok' ? undefined : a.v) : !ilk?.yapis ? 'sol' : ilk.yapis === 'sol' ? 'sag' : undefined
      // sabitlenince o anki genişliğinde kalır: pencere büyüyünce artan yer öbür sekmelere gider (boyu pencereyle uzar)
      const px = yeni && !ilk?.yapis && a.px && Number.isFinite(a.px) ? Math.max(PXMIN, Math.min(PXMAX, Math.round(a.px))) : 0
      for (const id of b ? [b.a, b.b] : [a.id]) {
        const p = edit(id)
        if (!p) continue
        p.yapis = yeni
        if (px) {
          p.w = 'c'
          p.px = px
        }
      }
      break
    }
    case 'pin': {
      // sabitler şeridin solunda durur
      const p = edit(a.id)
      if (p) {
        p.pin = !p.pin
        if (!s.ov && shown(st, p)) go(p.id)
      }
      break
    }
    case 'min': {
      // kapanmaz; üst çubuğun sağında küçük resim olarak bekler
      const p = edit(a.id)
      if (p) p.min = true
      break
    }
    case 'w': {
      const p = edit(a.id)
      if (p) p.w = WNEXT[p.w]
      break
    }
    case 'zoom': {
      // %50 ile %200 arası, onda bir adımla
      const p = edit(a.id)
      if (p && Number.isFinite(a.z)) p.zoom = Math.max(0.5, Math.min(2, Math.round(a.z * 10) / 10))
      break
    }
    case 'ws': {
      // bölmedeyse kutunun boyu: iki yarı birlikte değişir
      const b = bolOf(st, a.id)
      for (const id of b ? [b.a, b.b] : [a.id]) {
        const p = edit(id)
        if (p && WN[a.w] && a.w !== 'c') {
          p.w = a.w
          delete p.wo
        }
      }
      if (b?.buyuk) st.bol = st.bol?.map((x) => (x === b ? { ...x, buyuk: undefined } : x))
      break
    }
    case 'buyut': {
      const k = st.panes.find((p) => p.id === a.id)
      if (!k) break
      const b = bolOf(st, a.id)
      const kucul = buyukMu(st, k)
      for (const id of b ? [b.a, b.b] : [a.id]) {
        const p = edit(id)
        if (!p) continue
        if (kucul) {
          ;[p.w, p.px] = p.wo ?? ['h', 0]
          delete p.wo
        } else {
          p.wo = [p.w, p.px]
          p.w = 'f'
        }
      }
      if (b) st.bol = st.bol?.map((x) => (x === b ? { ...x, buyuk: kucul ? undefined : a.id } : x))
      show(a.id)
      break
    }
    case 'px': {
      // kenar sürüklenince serbest genişlik
      const b = bolOf(st, a.id)
      for (const id of b ? [b.a, b.b] : [a.id]) {
        const p = edit(id)
        if (p && Number.isFinite(a.px) && a.px > 0) {
          p.w = 'c'
          p.px = Math.max(PXMIN, Math.min(PXMAX, Math.round(a.px)))
          delete p.wo
        }
      }
      if (b?.buyuk) st.bol = st.bol?.map((x) => (x === b ? { ...x, buyuk: undefined } : x))
      break
    }
    case 'sec': {
      const p = edit(a.id)
      if (p && p.kind === 'tool' && T[p.ref ?? '']?.m[a.g]?.[1][a.i]) {
        p.sec = [a.g, a.i]
        st.act = p.id
      }
      break
    }
    case 'pt': {
      const p = edit(a.id)
      if (p && p.kind === 'proj' && PT[a.i]) {
        p.pt = a.i
        p.pa = a.alt !== undefined && PT[a.i][2][a.alt] ? a.alt : undefined
        st.act = p.id
      }
      break
    }
    case 'open': {
      // açıksa oraya git (kaldığı yer korunur), değilse yeni pano; `fresh` her zaman yeni pano
      const e = st.panes.find((p) => p.fm === s.firm && p.kind === a.kind && p.ref === a.ref)
      const ok = a.kind === 'tool' ? f.tools.includes(a.ref) : a.kind === 'proj' && !!devOf(s.firm, a.ref)
      if (e && !a.fresh) show(e.id)
      else if (ok) add(mk(a.kind, a.ref))
      break
    }
    case 'yerine': {
      const c = st.panes[at(st.act)]
      const ok = a.kind === 'web' || (a.kind === 'tool' ? f.tools.includes(a.ref) : !!devOf(s.firm, a.ref))
      if (!ok) break
      const yeni = a.kind === 'web' ? fullUrl(a.ref) : a.ref
      // "+" ile gelindi: bulunulan sekmeye dokunulmaz. Zaten açıksa o sekmeye geçilir (aynı şey iki kez açılmaz);
      // bulunulan sekme boş başlangıç sayfasıysa o kullanılır.
      if (a.ayrica) {
        add(mk(a.kind, yeni))
        break
      }
      if (a.yeni && !(c?.kind === 'web' && c.ref === BASLA)) {
        const acik = st.panes.find((p) => p.kind === a.kind && p.ref === yeni && (a.kind === 'web' || p.fm === s.firm))
        if (acik) show(acik.id)
        else add(mk(a.kind, yeni))
        break
      }
      if (!c) {
        add(mk(a.kind, yeni))
        break
      }
      if (c.kind === a.kind && c.ref === yeni && c.fm === s.firm) break
      // web sekmesinde web adresi: aynı sekme oraya gider, geçmişi korunur
      if (a.kind === 'web' && c.kind === 'web') {
        const p = edit(c.id)
        if (p) {
          p.hist = [...p.hist.slice(0, p.hi + 1), yeni]
          p.hi = p.hist.length - 1
          p.ref = yeni
        }
        break
      }
      // başka türden: sekme yerinde yenisiyle değişir (genişliği, klasörü, sabitliği ve bölmesi kalır). Yerinden giden Kapatılanlar'a düşer: geri gelebilir
      if (c.ref !== BASLA && !c.gizli && !s.alanlar.find((x) => x.id === s.alan)?.kilitli) s.kapali = tazeKapali([{ ...c, pin: false, kapandi: Date.now(), alani: s.alan }, ...(s.kapali ?? []).filter((x) => x.id !== c.id)], s.ay.kapaliGun, Date.now())
      const np = mk(a.kind, yeni)
      np.w = c.w
      if (c.px) np.px = c.px
      if (c.grp) np.grp = c.grp
      if (c.pin) np.pin = c.pin
      st.panes = st.panes.map((x) => (x.id === c.id ? np : x))
      if (st.bol) st.bol = st.bol.map((b) => (b.a === c.id ? { ...b, a: np.id } : b.b === c.id ? { ...b, b: np.id } : b))
      show(np.id)
      break
    }
    case 'web':
      {
        const p = mk('web', a.url?.trim() ? fullUrl(a.url) : s.ay.yeni === 'g' ? WEB : BASLA)
        if (a.gizli) p.gizli = true
        if (a.profil !== undefined) p.profil = a.profil ?? undefined
        add(p)
      }
      break
    case 'note': {
      const p = mk('note', null)
      if (a.title) p.title = a.title
      if (a.text) p.text = a.text
      add(p)
      break
    }
    case 'tasks':
      add(mk('tasks', null))
      break
    case 'term':
      add(mk('term', null))
      break
    case 'sohbet': {
      // sohbetler tek pencerede durur: o sohbet açıksa oraya, değilse öndeki (yoksa ilk) sohbet penceresi ona döner
      const l = st.panes.filter((x) => x.kind === 'sohbet')
      const p = a.ayrica ? undefined : (l.find((x) => x.ref === a.ref) ?? l.find((x) => x.id === st.act) ?? l[0])
      if (p) {
        Object.assign(edit(p.id)!, { ref: a.ref, title: a.ad })
        show(p.id)
        break
      }
      add({ ...mk('sohbet', a.ref), title: a.ad })
      break
    }
    case 'sohbetAd': {
      const adla = (l: Pane[]) => l.map((p) => (p.kind === 'sohbet' && p.ref === a.ref ? { ...p, title: a.ad } : p))
      s.alanlar = s.alanlar.map((x) => (x.id !== s.alan ? { ...x, st: { ...x.st, panes: adla(x.st.panes) } } : x))
      st.panes = adla(st.panes)
      break
    }
    case 'sohbetSil': {
      const bu = (p: Pane) => p.kind === 'sohbet' && p.ref === a.ref
      const bosalt = (l: Pane[]) => l.map((p) => (bu(p) ? { ...p, ref: a.yeni, title: '' } : p))
      s.kapali = s.kapali?.filter((p) => !bu(p))
      s.alanlar = s.alanlar.map((x) => (x.id !== s.alan && x.st.panes.some(bu) ? { ...x, st: { ...x.st, panes: bosalt(x.st.panes) } } : x))
      st.panes = bosalt(st.panes)
      break
    }
    case 'mac': {
      const var_ = st.panes.find((p) => p.kind === 'mac' && p.ref === a.yol)
      if (var_) {
        show(var_.id)
        break
      }
      // başka bir alanda oturuyorsa oraya geçilir (bir uygulamanın tek yuvası olur)
      const uz = s.alanlar.find((x) => x.id !== s.alan && x.st.panes.some((p) => p.kind === 'mac' && p.ref === a.yol))
      if (uz) {
        const id = uz.st.panes.find((p) => p.kind === 'mac' && p.ref === a.yol)!.id
        return reduce(reduce(state, { t: 'alan', id: uz.id }), { t: 'focus', id })
      }
      const p = mk('mac', a.yol)
      p.title = a.ad
      add(p)
      const r = a.yer ? at(a.yer.id) : -1
      if (a.yer && r >= 0 && seg(st.panes[r]) === seg(p)) {
        st.panes.splice(at(p.id), 1)
        st.panes.splice(at(a.yer.id) + (a.yer.sonra ? 1 : 0), 0, p)
      }
      break
    }
    case 'bol': {
      const pa = st.panes.find((p) => p.id === a.id)
      if (!pa) break
      const var_ = bolOf(st, pa.id)
      if (var_ && !a.ile) {
        st.bol = st.bol?.map((x) => (x === var_ ? { ...x, yon: a.yon, buyuk: undefined } : x))
        break
      }
      // öteki yarı: verilen sekme (kendi bölmesinden çıkar), yoksa yandaki sekme (önce sağdaki, sonra soldaki;
      // başka bir bölmede olmayan), o da yoksa yeni sekme
      let b = a.ile ? st.panes.find((p) => p.id === a.ile) : undefined
      if (!b) {
        const g = vis(st)
        const i = g.findIndex((p) => p.id === pa.id)
        b = [g[i + 1], g[i - 1]].find((p) => p && p.id !== pa.id && !bolOf(st, p.id))
      }
      const yeni = !b
      if (!b) {
        b = mk('web', s.ay.yeni === 'g' ? WEB : BASLA)
        st.panes.splice(at(pa.id) + 1, 0, b)
      }
      if (b.id === pa.id) break
      const bId = b.id
      // iki yarı aynı boyda: kutunun boyu
      const bp = edit(bId)
      if (bp) {
        bp.w = pa.w
        if (pa.px) bp.px = pa.px
      }
      // yandakiyle bölününce kimse yer değiştirmez: şeritte solda olan solda (üstte) kalır, içinde olunan pencere önde kalır
      const ters = !a.ile && at(bId) < at(pa.id)
      st.bol = [...(st.bol ?? []).filter((x) => x.a !== pa.id && x.b !== pa.id && x.a !== bId && x.b !== bId), { a: ters ? bId : pa.id, b: ters ? pa.id : bId, yon: a.yon, o: 0.5, ...(yeni ? { yeni: true as const } : {}) }]
      st.act = yeni || a.ile ? bId : pa.id
      go(st.act)
      break
    }
    case 'ayir': {
      // bölme kalkar; bölmenin açtığı boş yeni sekme de kapanır, sekme eski hâline döner
      const b = st.bol?.find((x) => x.a === a.id || x.b === a.id)
      st.bol = st.bol?.filter((x) => x !== b)
      // bölmeyle açılan yeni sekmede hiçbir yere gidilmediyse o da kapanır
      const ek = b?.yeni ? st.panes.find((p) => p.id === b.b) : undefined
      if (b && ek && ek.kind === 'web' && ek.hist.length <= 1 && (ek.ref === BASLA || ek.ref === WEB)) {
        st.panes = st.panes.filter((p) => p.id !== ek.id)
        st.act = b.a
        go(b.a)
      } else if (b) go(a.id)
      break
    }
    case 'oran':
      st.bol = st.bol?.map((x) => (x.a === a.id || x.b === a.id ? { ...x, o: Math.max(0.2, Math.min(0.8, Math.round(a.o * 100) / 100)) } : x))
      break
    case 'webAdres': {
      const p = edit(a.id)
      if (!p || p.kind !== 'web' || !a.url || a.url === p.ref) break
      // sayfanın kendi geri/ileri gidişi (iki parmakla kaydırma): geçmişte bir adım
      if (!a.yerine && p.hist[p.hi - 1] === a.url) {
        p.hi--
        p.ref = a.url
        p.baslik = undefined
        break
      }
      if (!a.yerine && p.hist[p.hi + 1] === a.url) {
        p.hi++
        p.ref = a.url
        p.baslik = undefined
        break
      }
      if (a.yerine && p.hi === 0 && p.ref && p.ref !== BASLA) p.kok ??= p.ref
      if (a.yerine || !p.hist.length) p.hist = [...p.hist.slice(0, p.hi), a.url]
      else p.hist = [...p.hist.slice(0, p.hi + 1), a.url]
      p.hi = p.hist.length - 1
      p.ref = a.url
      // yeni sayfa: eski başlık düşer, görünüm yenisini yollar
      p.baslik = undefined
      break
    }
    case 'menu': {
      const p = edit(a.id)
      if (p && (p.kind === 'tool' || p.kind === 'proj')) p.menu = a.v ? (a.v === 'acik' ? undefined : a.v) : !p.menu ? 'dar' : p.menu === 'dar' ? 'gizli' : undefined
      break
    }
    case 'webBaslik': {
      const p = edit(a.id)
      if (p && p.kind === 'web') p.baslik = a.baslik
      break
    }
    case 'url': {
      // adres değişir; önceki adres geçmişte kalır, ilerideki adresler düşer
      const p = edit(a.id)
      const u = a.url.trim()
      if (p && p.kind === 'web' && u) {
        const full = fullUrl(u)
        if (full !== p.ref) {
          p.hist = [...p.hist.slice(0, p.hi + 1), full]
          p.hi = p.hist.length - 1
          p.ref = full
        }
      }
      break
    }
    case 'hist': {
      const p = edit(a.id)
      if (p && p.kind === 'web' && p.hist[p.hi + a.d]) {
        p.hi += a.d
        p.ref = p.hist[p.hi]
      }
      break
    }
    case 'doc': {
      const p = edit(a.id)
      if (p && p.kind === 'note') {
        if (a.title !== undefined) p.title = a.title
        if (a.text !== undefined) p.text = a.text
      }
      break
    }
    case 'tadd': {
      const p = edit(a.id)
      const text = a.text.trim()
      if (p && p.kind === 'tasks' && text) p.items = [...p.items, { id: 't' + ++s.uid, text, done: false }]
      break
    }
    case 'ttog': {
      const p = edit(a.id)
      if (p && p.kind === 'tasks') p.items = p.items.map((x) => (x.id === a.k ? { ...x, done: !x.done } : x))
      break
    }
    case 'tdel': {
      const p = edit(a.id)
      if (p && p.kind === 'tasks') p.items = p.items.filter((x) => x.id !== a.k)
      break
    }
    case 'fav': // kısayol yap ya da çıkar; kapalı bir araç kısayola eklenince bu alanda açılır
      if (!has(f, a.ref) && T[a.ref]) setFirm({ tools: [...f.tools, a.ref], fav: [...f.fav.filter((x) => x !== a.ref), a.ref] })
      else if (has(f, a.ref)) setFirm({ fav: f.fav.includes(a.ref) ? f.fav.filter((x) => x !== a.ref) : [...f.fav, a.ref] })
      break
    case 'favmv': {
      // kısayolların sırası: sürüklenen öğe hedefin önüne ya da arkasına
      if (a.ref === a.to || !f.fav.includes(a.ref) || !f.fav.includes(a.to)) break
      const l = f.fav.filter((x) => x !== a.ref)
      l.splice(l.indexOf(a.to) + (a.after ? 1 : 0), 0, a.ref)
      setFirm({ fav: l })
      break
    }
    case 'tt': // aracı bu alanda aç ya da kapat; kapatılınca panoları da kapanır
      if (T[a.ref]) {
        if (f.tools.includes(a.ref)) {
          setFirm({ tools: f.tools.filter((x) => x !== a.ref) })
          st.panes = st.panes.filter((p) => !(p.fm === s.firm && p.kind === 'tool' && p.ref === a.ref))
        } else setFirm({ tools: [...f.tools, a.ref] })
      }
      break
    case 'grp': {
      // sekme klasörü
      const p = edit(a.id)
      if (p) {
        if (a.to === 'new') {
          st.gn++
          st.groups.push({ id: 'g' + st.gn, n: 'Klasör ' + st.gn, open: true })
          p.pin = false
          p.grp = 'g' + st.gn
        } else if (a.to === 'none') p.grp = null
        else if (grpOf(st, a.to)) {
          p.pin = false
          p.grp = a.to
        }
      }
      break
    }
    case 'gt': {
      const g = editG(a.g)
      if (g) g.open = !g.open
      break
    }
    case 'gad': {
      const g = editG(a.g)
      if (g && a.ad.trim()) g.n = a.ad.trim()
      break
    }
    case 'grpTopla': {
      const l = st.panes.filter((p) => a.ids.includes(p.id))
      if (!l.length) break
      st.gn++
      const id = 'g' + st.gn
      st.groups.push({ id, n: 'Klasör ' + st.gn, open: true })
      st.panes = st.panes.map((p) => (a.ids.includes(p.id) ? { ...p, pin: false, grp: id } : p))
      break
    }
    case 'gx':
      st.panes = st.panes.map((p) => (p.grp === a.g ? { ...p, grp: null } : p))
      break
    case 'mv': {
      // sıra yalnız aynı bölümün içinde değişir
      const i = at(a.id)
      const r = at(a.ref)
      if (i >= 0 && r >= 0 && i !== r && seg(st.panes[i]) === seg(st.panes[r])) {
        const [p] = st.panes.splice(i, 1)
        st.panes.splice(at(a.ref) + (a.after ? 1 : 0), 0, p)
      }
      break
    }
    case 'ask':
      s.ask = !s.ask
      break
    case 'make': {
      const t = a.q.trim()
      if (t) {
        const p = mk('ai', null)
        p.ai = aiOf(t)
        add(p)
        s.ask = false
      } else s.ask = true
      break
    }
    case 'cmd':
      s.cmd = !s.cmd
      s.q = ''
      break
    case 'q':
      s.q = a.q
      break
    case 'ov':
      s.ov = !s.ov
      s.ovgo = s.tick
      break
    case 'ovm':
      if (a.v === 's' || a.v === 't' || a.v === 'g') {
        s.ay = { ...s.ay, ovm: a.v }
        s.ovgo = s.tick
      }
      break
    case 'mod':
      if (MODS.some((m) => m[0] === a.v)) s.ay = { ...s.ay, mod: a.v }
      break
    case 'yerAyar':
      s.ay = { ...s.ay, yer: a.v }
      break
    case 'alanYerAyar':
      s.ay = { ...s.ay, alanYer: a.v }
      break
    case 'kapaliAyar':
      s.ay = { ...s.ay, kapaliGun: a.gun }
      s.kapali = tazeKapali(s.kapali ?? [], a.gun, Date.now())
      break
    case 'toplaAyar':
      s.ay = { ...s.ay, toplaGun: a.gun }
      break
    case 'yeniAyar':
      s.ay = { ...s.ay, yeni: a.v }
      break
    case 'alan':
    case 'alanYeni': {
      let hedef = a.t === 'alan' ? s.alanlar.find((x) => x.id === a.id) : undefined
      if (a.t === 'alan' && (!hedef || hedef.id === s.alan)) break
      norm(st)
      s.alanlar = s.alanlar.map((x) => (x.id === s.alan ? { ...x, st } : x))
      hedef ??= yeniAlan(s, a.t === 'alanYeni' && !!a.gizli, a.t === 'alanYeni' && !!a.kilitli)
      // alandan çıkınca kilidi kapanır; yeni açılan alan açık gelir
      s.kilitAcik = a.t === 'alanYeni' ? hedef.id : undefined
      s.kilitIs = undefined
      s.kilitSor = undefined
      s.alan = hedef.id
      s.st = hedef.st
      s.go = hedef.st.act ? { id: hedef.st.act, n: s.tick } : null
      return s
    }
    case 'baslangic':
      norm(st)
      s.alanlar = s.alanlar.map((x) => (x.id === s.alan ? { ...x, st } : x))
      s.kilitIs = undefined
      s.kilitSor = undefined
      s.kilitAcik = BASLANGIC_ALAN
      return baslangicKur(s)
    case 'alanAd':
      s.alanlar = s.alanlar.map((x) => (x.id === a.id ? { ...x, ad: a.ad.slice(0, 40) } : x))
      break
    case 'alanIkon':
      s.alanlar = s.alanlar.map((x) => (x.id === a.id ? { ...x, ikon: a.ikon } : x))
      break
    case 'alanTema':
      s.alanlar = s.alanlar.map((x) => (x.id === a.id ? { ...x, tema: a.tema } : x))
      break
    case 'alanSifre': {
      if (kilitliMi(s, a.id)) break
      s.alanlar = s.alanlar.map((x) => (x.id === a.id ? { ...x, kilitli: x.kilitli ? undefined : true } : x))
      // içindeyken açılırsa kilit alandan çıkınca kapanır
      if (a.id === s.alan) s.kilitAcik = a.id
      break
    }
    case 'alanGizli': {
      const x = s.alanlar.find((y) => y.id === a.id)
      if (!x || kilitliMi(s, x.id)) break
      const gizli = !x.gizli
      const cevir = (l: Pane[]) => l.map((p) => (p.kind === 'web' ? { ...p, gizli: gizli || undefined } : p))
      s.alanlar = s.alanlar.map((y) => (y === x ? { ...y, gizli: gizli || undefined, st: { ...y.st, panes: cevir(y.st.panes) } } : y))
      if (x.id === s.alan) st.panes = cevir(st.panes)
      break
    }
    case 'alanSil': {
      // son alan silinmez; silinen alanın sekmeleri kaybolmaz, yandaki alanın sonuna geçer
      const i = s.alanlar.findIndex((x) => x.id === a.id)
      if (i < 0 || s.alanlar.length < 2 || kilitliMi(s, a.id)) break
      const giden = a.id === s.alan ? st : s.alanlar[i].st
      const kalan = s.alanlar.filter((x) => x.id !== a.id)
      const hedef = a.id === s.alan ? kalan[Math.max(0, i - 1)] : (kalan.find((x) => x.id === s.alan) as Alan)
      const taban = a.id === s.alan ? hedef.st : st
      const y: Strip = { ...taban, panes: [...taban.panes, ...giden.panes.map((p) => ({ ...p, grp: null }))], bol: [...(taban.bol ?? []), ...(giden.bol ?? [])], act: taban.act ?? giden.act }
      norm(y)
      s.alanlar = kalan
      if (s.alan !== hedef.id) s.kilitAcik = undefined
      s.alan = hedef.id
      s.st = y
      s.go = y.act ? { id: y.act, n: s.tick } : null
      return s
    }
    case 'topluTasi': {
      const giden = st.panes.filter((p) => a.ids.includes(p.id))
      const bu = s.alanlar.find((x) => x.id === s.alan)
      const var_ = a.alan ? s.alanlar.find((x) => x.id === a.alan) : undefined
      if (!giden.length || a.alan === s.alan || (a.alan && !var_)) break
      // gizli alandan çıkan yeni alan da gizlidir
      const hedef = var_ ?? yeniAlan(s, !!bu?.gizli, false)
      const git = new Set(giden.map((p) => p.id))
      // ikisi de giden bölme birlikte gider
      const bol = st.bol?.filter((x) => git.has(x.a) && git.has(x.b)) ?? []
      const yer = st.panes.findIndex((p) => p.id === st.act)
      const kalan = st.panes.filter((p) => !git.has(p.id))
      if (st.act && git.has(st.act)) st.act = (st.panes.slice(yer).find((p) => !git.has(p.id)) ?? kalan.at(-1))?.id ?? null
      st.panes = kalan
      st.bol = st.bol?.filter((x) => !git.has(x.a) && !git.has(x.b))
      s.alanlar = s.alanlar.map((x) => (x.id === hedef.id ? { ...x, st: { ...x.st, bol: [...(x.st.bol ?? []), ...bol], panes: [...x.st.panes, ...giden.map((p) => ({ ...p, grp: null, ...(x.gizli && p.kind === 'web' && { gizli: true }) }))], act: giden[0].id } } : x))
      break
    }
    case 'alanTasi': {
      const j = at(a.id)
      const hedef = s.alanlar.find((x) => x.id === a.alan)
      if (j < 0 || !hedef || hedef.id === s.alan) break
      const [p] = st.panes.splice(j, 1)
      st.bol = st.bol?.filter((x) => x.a !== p.id && x.b !== p.id)
      if (st.act === p.id) st.act = (st.panes[j] ?? st.panes[j - 1])?.id ?? null
      s.alanlar = s.alanlar.map((x) => (x === hedef ? { ...x, st: { ...x.st, panes: [...x.st.panes, { ...p, grp: null, ...(x.gizli && p.kind === 'web' && { gizli: true }) }], act: p.id } } : x))
      break
    }
  }
  norm(st)
  return s
}

// ---- arayüzün okuduğu türetilmiş listeler

/** Üst çubuktaki sekmeler: küçültülmüşler yok; klasör tek düğme ve (açıksa) üyeleri. */
export type TabItem = { t: 'pane'; p: Pane } | { t: 'grp'; g: Group; ms: Pane[] }
export function tabItems(st: Strip): TabItem[] {
  const out: TabItem[] = []
  const seen = new Set<string>()
  for (const p of st.panes) {
    if (p.min) continue
    const g = p.grp ? grpOf(st, p.grp) : undefined
    if (!g) out.push({ t: 'pane', p })
    else if (!seen.has(g.id)) {
      seen.add(g.id)
      out.push({ t: 'grp', g, ms: st.panes.filter((q) => q.grp === g.id && !q.min) })
    }
  }
  return out
}

/** Yüzen seçicinin (Liste ve İkon görünümü) bölümleri: Kısayollar, Yeni, Uygulamalar, araç grupları. */
export type PickItem = { kind: 'tool' | 'proj' | 'web' | 'note' | 'tasks'; id: string; n: string; i: string; dev?: Dev; open: boolean; sub?: string }
/** Seçicideki bir öğeyi açan eylem. */
/** kısayol bulunulan sekmenin yerine açılır (Safari'de yer imi gibi); yeni terminal, not vb. yeni sekmede */
export const openOf = (x: PickItem): Action => (x.kind === 'tool' || x.kind === 'proj' ? { t: 'yerine', kind: x.kind, ref: x.id } : { t: x.kind })
export function pickSections(s: State): { lab: string; items: PickItem[] }[] {
  const f = firmOf(s)
  const ti = (k: string): PickItem => ({ kind: 'tool', id: k, n: T[k].n, i: T[k].i, open: hasOpen(s, 'tool', k) })
  const di = (d: Dev): PickItem => ({ kind: 'proj', id: d.id, n: d.n, i: d.i, dev: d, open: hasOpen(s, 'proj', d.id) })
  const out = [
    { lab: 'Kısayollar', items: favs(f).map((id) => { const d = devOf(s.firm, id); return d ? di(d) : ti(id) }) },
    {
      lab: 'Yeni',
      items: [
        { kind: 'web', id: 'web', n: 'Web sitesi', i: 'globe', open: false, sub: host(WEB) },
        { kind: 'note', id: 'note', n: 'Not', i: 'notebook-pen', open: false },
        { kind: 'tasks', id: 'tasks', n: 'Görev listesi', i: 'clipboard-list', open: false },
      ] as PickItem[],
    },
    { lab: 'Uygulamalar', items: f.devs.map(di) },
    ...TG.map((g, gi) => ({ lab: g, items: f.tools.filter((k) => T[k].g === gi).map(ti) })),
  ]
  return out.filter((x) => x.items.length)
}

/** Komut kutusu (⌘K): açık panolar, seçili alanın uygulamaları ve araçları, eylemler, öteki alanlar. */
export type CmdItem = { a: Action; i: string; n: string; s: string }
export function cmdItems(s: State): CmdItem[] {
  const f = firmOf(s)
  const q = s.q.trim().toLocaleLowerCase('tr')
  const hit = (n: string) => !q || n.toLocaleLowerCase('tr').includes(q)
  const o: CmdItem[] = []
  for (const p of s.st.panes) {
    const x = info(p)
    // açık sekmeler adıyla ya da adresiyle bulunur
    if (hit(x.n) || (p.kind === 'web' && !!p.ref && q && p.ref.toLowerCase().includes(q)))
      o.push({ a: { t: 'focus', id: p.id }, i: x.i, n: x.n, s: 'Açık · ona geç' })
  }
  for (const d of f.devs) if (hit(d.n) && !hasOpen(s, 'proj', d.id)) o.push({ a: { t: 'open', kind: 'proj', ref: d.id }, i: d.i, n: d.n, s: 'Uygulama · ' + f.n })
  for (const k of f.tools) if (hit(T[k].n) && !hasOpen(s, 'tool', k)) o.push({ a: { t: 'open', kind: 'tool', ref: k }, i: T[k].i, n: T[k].n, s: TG[T[k].g] + ' · ' + f.n })
  const acts: [Action, string, string][] = [
    [{ t: 'new' }, 'plus', 'Yeni pano'],
    [{ t: 'web' }, 'globe', 'Web sitesi'],
    [{ t: 'note' }, 'notebook-pen', 'Not'],
    [{ t: 'tasks' }, 'clipboard-list', 'Görev listesi'],
    [{ t: 'ask' }, 'sparkles', 'Yardımcı ile yeni uygulama'],
    [{ t: 'ov' }, 'layout-grid', 'Genel bakış'],
  ]
  for (const x of acts) if (hit(x[2])) o.push({ a: x[0], i: x[1], n: x[2], s: 'Eylem' })
  for (const [v, n] of MODS) if (v !== s.ay.mod && hit('Renk modu: ' + n)) o.push({ a: { t: 'mod', v }, i: 'eye', n: 'Renk modu: ' + n, s: 'Ayar' })
  for (const k of Object.keys(FIRMS)) if (k !== s.firm && hit(FIRMS[k].n)) o.push({ a: { t: 'pka', k }, i: 'building', n: FIRMS[k].n, s: 'Bu alandan aç' })
  return o
}
