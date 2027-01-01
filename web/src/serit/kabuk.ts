// Kabuk görünümünün ayarları (tarayıcıda saklanır): açık mı, çubukta ne dursun, hangi uygulamanın kısayolları gizli.
import type { W } from './model.ts'
import { panelOlcuOku, type PanelOlcu } from './panelolcu.ts'
import { alternatifOku } from '../alternatifler/liste.ts'
import { eskiAd } from './eskiad.ts'
import { bolmeOku, ikonlarOku, type Bolme } from './duzenek.ts'
import { ARAC_ISLEV, YAP_ESKI, sagaMi } from './islevyer.ts'
import { muzikAl, sunumEkle, cubukBoyuOku, firmaOku, islevYeriOku, type CubukBoyu, type FirmaYer, type IslevKutu, type IslevYeri, type UstSekme } from './cubukboy.ts'
import { SABIT_EN, kisimlarOku, type KisaListe } from './kisim.ts'
import { VAZGECILMEZ, grupYenile, webAyir, hesapAlta, medyaKayda, kalipOf, kayitTopla, turOf, TURLER, type Tur } from './kalip.ts'
import { ILK_DIZILIM, dizilimOku, type Dizilim } from './dizilim.ts'
import { ILK_GORUNUM, SINIRLAR, boyBirlestir, doluTasi, ikonAyir, iosTasi, dengele, sikilastir, sutunaDon, hizaAc, izgaraYazili, logoBuyut, gorunumOku, type Gorunumler } from './gorunumler.ts'
import { ayarYaz, bolMu, eskiAyar, gorIkon, gorTakas, gorTasi, secinceMi, yeniSonda, yerAyarOku, type Secince, type YerAyarlar, basliksiz, adliIslev, listeIslev, genelYazisiz, oneriTasi, sayiTasi } from './yerayar.ts'
import { useSyncExternalStore } from 'react'
import type { AraYer } from './arayer.ts'
import type { ListeAyar } from './listeayar.ts'
import { CUBUK_RENK, type CubukRenk } from './tema.ts'

export type OkMod = 'sekme' | 'sayfa' | 'alan' | 'kisa'
export const OK_MOD: OkMod[] = ['sekme', 'sayfa', 'alan', 'kisa']


export type KabukAyar = {
  /** yeni kabuk görünümü; kapalıysa eski üst çubuk */
  acik: boolean
  /** Kapat düğmesi çubukta da dursun */
  kapat: boolean
  /** öndeki uygulamanın kısayolları çubukta görünsün */
  kisa: boolean
  /** kısayolları çubukta gizlenen uygulamalar (uygulama başına) */
  gizli: string[]
  /** çubuğun iki yanındaki bölümler (duzenek.ts), içlerinde komut kimlikleri: solda her yerde aynı duranlar, sağda (`sag`) öndeki pencereye göre çalışanlar */
  cubukBol: Bolme[]
  /** çubukta yalnız fare bölümün üstüne gelince görünenler */
  cubukFare: string[]
  /** kısımların ve bölümlerin görünüşü ve davranışı, yalnız hazır hâlinden ayrılanlar (yerayar.ts) */
  yer: YerAyarlar
  /** menünün üst ve alt bölgesinde duranlar (dizilim.ts) */
  dizilim: Dizilim
  /** dört görünümün ölçüleri ve kayıtlı takımları (gorunumler.ts) */
  gorunum: Gorunumler
  /** menüde bir seçenek seçilince: olduğu yerde kalsın, geri dönsün ya da menü kapansın; kısım kendi seçimini de yapabilir */
  secince: Secince
  /** menüde kullanıcının kendi düzeni: hazır görünümlerden biri seçilince burada saklanır (hazirduzen.ts) */
  menuBenim?: YerAyarlar
  /** kullanıcının değiştirdiği ikonlar: komut kimliği → simge adı ya da emoji. Kısımlarda (`b:`) her yerde, ötekilerde çubukta geçerlidir */
  ikonlar: Record<string, string>
  /** Projeler hangi firmanınkini gösterir; boşsa hepsinin */
  projeFirma: string
  /** Bu pencere'nin parçaları (islevyer.ts PARCALAR); hiç düzenlenmediyse boştur · gizlenen işleri */
  pencereBol: Bolme[]
  pencereGizli: string[]
  /** menüdeki kısımların bölümleri ve sırası; hiç düzenlenmediyse boştur (bolumler.ts kisimler) */
  kisimBol: Bolme[]
  /** alan adının yanındaki işaret: arka planı, yalnız ikonu ya da hiç */
  alanIsaret: 'tema' | 'ikon' | 'yok'
  /** uygulama başına çubuğa seçilen kendi düğmeleri (Çubuğu düzenle); hazırda yoktur */
  secili: Record<string, string[]>
  /** adada gösterilmeyen kısa düğmeler (Çubuğu düzenle) */
  adaGizli: string[]
  /** adın iki yanındaki düğmeler: komut kimlikleri, çubuğun grupları gibi eklenir, sıralanır, çıkarılır */
  adaSol: string[]
  adaSag: string[]
  /** pencerelerin altında kaç son kapatılan dursun; oto: yalnız az önce kapatılanlar */
  /** liste düğmesinde açık sekme sayısı yazsın; varsayılan kapalı */
  sayi: boolean
  /** çubuktaki adın yanında ikon: hiç, yalnız projelerde (Stüdyo'nun araçları dahil), hep */
  ikon: 'yok' | 'proje' | 'hep'
  /** çubukta sayfanın yanında firmanın (projenin, Stüdyo'nun) adı yazsın */
  firmaYer: FirmaYer
  /** ad ve firma iki satırken çubuk, satırların payı menüdekiyle aynı kalacak kadar büyüsün */
  cubukBoyu: CubukBoyu
  /** öndeki pencerenin işlevleri nerede, düğmelerinin zemini ne (cubukboy.ts) */
  islevYeri: IslevYeri
  islevKutu: IslevKutu
  ustSekme: UstSekme
  /** ikinci satırın solunda pencere düğmeleri: yan menü, boyut, kenara sabitle, böl */
  penDugme: boolean
  /** bir şey çalarken önceki, başlat/durdur, sonraki */
  medyaDugme: boolean
  /** Pencereler arası oklar: sırayla (alttaki de sırada) ya da sütun sütun */
  okSira: 'sira' | 'sutun'
  /** boyların arasında En küçük de olsun: dört pencere yan yana */
  enKucuk: boolean
  /** menüde aşağı kaydırınca gelen kısım: öndeki pencereninki ya da en son açılan (ilgili.ts) */
  asagi: 'onde' | 'son'
  /** listede işlevlerin ve ayarların da ikonu olsun; kapalıyken ikon yalnız pencere, site, proje gibi şeylerindir */
  islevIkon: boolean
  /** sağdaki kısayolların adı, sığıyorsa */
  kisaYazi: boolean
  /** Yeni pencere satırının sağında yeni terminal düğmesi */
  yeniTerm: boolean
  /** her yeni sürüm Başlangıç düzeniyle açılır (model.ts BASLANGIC) */
  baslangic: boolean
  /** çubuğun ve menülerin rengi; 'sayfa': sayfanınkiyle aynı */
  cubukRenk: CubukRenk
  /** Mac uygulamaları şeritte bir yuvaya oturtulsun (Erişilebilirlik izni ister); kapalıysa kendi penceresinde açılır */
  yuvala: boolean
  /** fare oklarda bekleyince sıradakine geçilsin, liste düğmesinde bekleyince okların işi değişsin */
  bekle: boolean
  /** kaydırırken uygulamanın görüntüsü kullanılsın (Ekran Kaydı izni ister); kapalıyken izin hiç sorulmaz */
  goruntu: boolean
  /** çubuk pencerenin altında dursun; kapalıysa üstte */
  alt: boolean
  /** okların neyin arasında gezdiği; liste düğmesinin ikonu da budur */
  ok: OkMod
  /** liste düğmesinde bekleyince hangilerinin arasında dönülsün (Paneli düzenle); en az biri */
  oklar: OkMod[]
  /** panelin bölümlerinin sırası (bolumler.ts kimlikleri); yazılmayanlar kendi yerinde durur */
  sira: string[]
  /** her listenin içi: gizlenen öğeler ve sıra (listeayar.ts) */
  liste: Record<string, Partial<ListeAyar>>
  /** yerlerin sırası; yazılmayan doğal yerinde durur (bolumler.ts dokOf) */
  dok: string[]
  /** İndirilenler'e son bakıldığı an: sonra inenler noktayla belli olur */
  indirBakildi: number
  /** fare bir pencerenin satırında durunca yanında küçük önizlemesi */
  onizle: boolean
  /** önizleme menünün hangi yanında */
  onizleYan: 'sol' | 'sag'
  /** yazarken seçili arama yerinden öneri getir (oneri.ts) */
  oneri: boolean
  /** son açılan kısımlar, en yenisi başta: ilki menüde pencerelerin altında açık durur */
  yerSon: string[]
  /** Öneriler'in başında sabit duranlar, en çok üç */
  yerSabit: string[]
  /** kullanıcının kendi kısımları (kisim.ts): Hızlı erişim gibi her yerden kısayol taşır (kisaliste.ts). l: anahtarlar (durum.ts genel) */
  listeler: KisaListe[]
  /** Yap'ın şeridindeki grupların sırası */
  menuI: string[]
  /** sorunun gittiği yapay zekâ (arayer.ts YZ_YER) ya da Zation'ın kendi sohbeti (SOHBET_YER) */
  yzYer: string
  /** sohbetin modeli (saglayici.ts SOHBET_MODEL) */
  yzModel: string
  /** her alan kendi temasını taşıyabilsin; kapalıysa hepsinde genel tema */
  alanTema: boolean
  /** yeni gizli alan "Şifre iste" açık gelsin */
  gizliSifre: boolean
  /** arama yerleri (arayer.ts); değiştirilmediyse hazır liste */
  yerler?: AraYer[]
  /** yapay zekâlar (arayer.ts yzlerOf); değiştirilmediyse hazır liste */
  yzler?: AraYer[]
  /** aramada türlerin sırası (arayer.ts ARA_SIRA) */
  araSira: string[]
  /** Hepsi'nde çıkmayan türler; site listeleri `yer:<grup>` ve `genel` */
  araKapali: string[]
  /** projeler tek tek; yazılmayan `araYeni`ye uyar */
  araProje: Record<string, boolean>
  /** yeni eklenen proje aramada çıksın */
  araYeni: boolean
  /** projelerin ve site listelerinin aramadaki sırası; yazılmayan sonda */
  araIc: string[]
  /** web araması hazırda hangisinde yapılır */
  araYer: string
  /** menüde pencerelerin altında duran işlev ve kısayollar, `is:` ile (bolumler.ts seritOf) */
  serit?: string[]
  /** gezilen siteler Geçmiş'e yazılsın */
  gecmisTut: boolean
  /** denenen başka düzen (src/alternatifler/); '' asıl arayüz */
  alternatif: string
  /** menünün boyu: standart (telefon menüsünün eni), adayla aynı genişlikte, ya da alttan çıkan büyük sayfa. Üçü de A4 oranında */
  menuBoy: 'dar' | 'kucuk' | 'sayfa'
  /** kenarından çekilerek verilen ölçü; boy seçilince silinir (panelboy.ts) */
  menuOlcu?: PanelOlcu
  /** çubukta sitenin adı yerine tam adresi */
  tamAdres: boolean
  /** sayfaların ve sohbetin yeni pencerede açılacak bağlantıları: Zation'da ya da varsayılan tarayıcıda */
  bagYer: 'ic' | 'dis'
  /** localhost ve benzeri nerede açılsın */
  yerelYer: 'ic' | 'dis'
  /** bütün arayüzün yakınlığı (sayfalarınki ayrıdır) */
  yakin: number
  /** çubuktaki ikonların ve yazıların boyu; 0: menüdekiyle aynı */
  cubukIkon: number
  cubukYazi: number
  /** kaydın biçimi: eski hazır değerler bir kez yenilenir, sonra elle seçilene dokunulmaz */
  surum: number
}

/** çubuktaki yazının en küçüğü ve en büyüğü */
export const CUBUK_YAZI = [13, 22] as const
export { CUBUK_BOYU, FIRMA_YER, PEN_DUGME, adEn, adlarSigar, cubukBoy, type CubukBoyu, type FirmaYer } from './cubukboy.ts'

/** arayüz yakınlığının sınırları */
export const YAKIN = [0.8, 2] as const
const ANAHTAR = 'zation-kabuk'
/** adın bir yanında en çok bu kadar düğme: ada sığar */
export const ADA_SINIR = 2
/** Bir bölümde en çok bu kadar kısayol durur. */
export const KISA_SINIR = 6
const VARSAYILAN: KabukAyar = { acik: true, baslangic: true, dizilim: ILK_DIZILIM, gorunum: ILK_GORUNUM, secince: 'kal', cubukRenk: 'sayfa', alanTema: false, gizliSifre: false, gecmisTut: true, alternatif: '', islevYeri: 'satir', islevKutu: 'grup', ustSekme: 'yok', penDugme: true, medyaDugme: true, okSira: 'sira', enKucuk: false, asagi: 'onde', menuBoy: 'dar', tamAdres: false, bagYer: 'ic', yerelYer: 'ic', ikon: 'yok', firmaYer: 'alt', cubukBoyu: 'kucuk', islevIkon: false, kisaYazi: true, yeniTerm: false, araYer: 'google', araSira: [], araKapali: [], araProje: {}, araYeni: true, araIc: [], yakin: 1, cubukIkon: 0, cubukYazi: 0, kapat: false, kisa: true, gizli: [], secili: {}, cubukBol: [{ id: 'arac', ad: 'Araçlar', l: ['ekran-al', 'ses', 'emoji', 'b:sunum', 'yz-mod'] }, { id: 'kisa', ad: 'Kısayollar', l: [] }, { id: 'pencere', ad: 'Pencere', l: [], sag: true }], cubukFare: ['yenile', 'kapat'], adaSol: ['yenile'], adaSag: ['kapat'], yer: {}, ikonlar: {}, pencereBol: [], pencereGizli: [], kisimBol: [], alanIsaret: 'tema', adaGizli: [], sayi: false, yuvala: true, bekle: true, goruntu: false, alt: true, ok: 'sekme', oklar: ['sekme', 'sayfa', 'alan'], sira: [], liste: {}, menuI: [], dok: [], indirBakildi: 0, onizle: false, onizleYan: 'sol', oneri: true, yzYer: 'chatgpt', yzModel: 'claude-opus-5-6', listeler: [], yerSon: [], yerSabit: [], projeFirma: '', surum: 40 }

/** Üçüncü sürümde bölümlerin adı değişti: Kısayollar → Yeni sekme, eski Yeni onun içinde, Sekme kontrolleri → Bu sekme. */
const YENI_AD: Record<string, string> = { kisa: 'yeni', yeni: 'tur', sekmek: 'sayfak' }
const bolumAd = (x: unknown, yoksa: string[], surum = 0): string[] => {
  const l = dizi(x, yoksa)
  if (l === yoksa || surum > 3) return l
  // dördüncü sürümde Yeni sekme, Sekmeler'in içine girdi
  return [...new Set(l.map((y) => (surum < 3 ? (YENI_AD[y] ?? y) : y)).map((y) => (y === 'yeni' ? 'sekme' : y)))]
}

/** Beşinci sürümde ana bölümlerin yeri değişti: önce Bu pencere, sonra Tümü (Kontroller sonradan onun içine girdi). Listelerin kendi sırası kalır. */
const anaSira = (l: string[], surum = 0): string[] => (surum > 4 || !l.length ? l : ['sayfak', 'sekme', ...l.filter((y) => !['sayfak', 'sekme', 'kontrol'].includes(y))])

/** On beşinci sürümden önce çubuk üç ayrı listeydi (araçlar, kısayollar, sağdaki düğmeler); hepsi bölümlere girer. */
function cubukOku(ham: unknown): Bolme[] {
  const x = ham as { surum?: number; cubukBol?: unknown; araclar?: unknown; cubuk?: unknown; sagda?: unknown }
  if (Array.isArray(x.cubukBol)) return bolmeOku(x.cubukBol)
  const [arac, kisa, pencere] = VARSAYILAN.cubukBol
  const cubuk = dizi(x.cubuk, [])
  const sagda = dizi(x.sagda, [])
  // hazır gelen düğmeler sonradan kaldırılmıştı
  const eski = (x.surum ?? 0) < 2 && sagda.join() === 'boyut,sabitle,bol,yanmenu'
  const solda = cubuk.filter((k) => !sagaMi(k))
  return [
    { ...arac, l: dizi(x.araclar, arac.l) },
    { ...kisa, l: (x.surum ?? 0) < 14 && !cubuk.length ? kisa.l : solda },
    { ...pencere, l: [...new Set([...cubuk.filter(sagaMi), ...(eski ? [] : sagda)])] },
  ]
}
/** Yirmi birinci sürümde yapay zekâ modu geldi: düğmesi bir kez araçların yanına konur, kaldırılırsa geri gelmez */
const yzEkle = (l: Bolme[], surum = 0): Bolme[] => {
  const hedef = l.find((g) => g.id === 'arac') ?? l.find((g) => !g.sag)
  return surum > 20 || l.some((g) => g.l.includes('yz-mod')) ? l : l.map((g) => (g === hedef && g.l.length < KISA_SINIR ? { ...g, l: [...g.l, 'yz-mod'] } : g))
}
/** Yirmi yedinci sürümde hazır gelen Claude düğmesi çubuktan kalktı: yanında zaten Yapay zekâ düğmesi var. Sonradan eklenirse durur */
const claudeAl = (l: Bolme[], surum = 0): Bolme[] => (surum > 26 ? l : l.map((g) => ({ ...g, l: g.l.filter((x) => x !== 'yz/claude') })))
/** Otuz birinci sürümde Yapay zekâ tek düğme oldu */
const yzTek = (l: Bolme[]): Bolme[] => l.map((g) => ({ ...g, l: [...new Set(g.l.map((x) => (x === 'b:yz' ? 'yz-mod' : x)))].filter((x) => x !== 'yz-mod' || l.find((y) => y.l.some((z) => z === x || z === 'b:yz')) === g) }))
const oklarOku = (x: unknown): OkMod[] => {
  const l = OK_MOD.filter((m) => Array.isArray(x) && x.includes(m))
  return l.length ? l : ['sekme', 'sayfa', 'alan']
}
const evetHayir = (x: unknown): Record<string, boolean> => (x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).filter((y): y is [string, boolean] => typeof y[1] === 'boolean')) : {})
const dizi = (x: unknown, yoksa: string[]): string[] => (Array.isArray(x) ? x.filter((y): y is string => typeof y === 'string') : yoksa)

/** Altıncı sürümde Bu pencere'nin bölümleri dörtlü, on birincide genel liste ikon oldu: eski seçimleri düşer. On altıncıda hepsi tek yere, bölümden kısma geçen ayarlara toplandı. */
const yerOku = (x: Record<string, unknown>, surum = 0): YerAyarlar => (surum > 19 ? yerAyarOku(x.yer) : surum > 18 ? gorEski(x.yer) : sayiTasi(yerEski(x, surum), x))
/** Yirminci sürümden önce yazılmış ayarlar: görünümler dörde çevrilir */
const eskiTip = (id: string) => (bolMu(id) ? { islev: id === '@ayar' || id === '@pencere', parca: false } : { islev: kalipOf(id).gor === 'islev', parca: !!kalipOf(id).parca, gor: kalipOf(id).ilk.gor })
const gorEski = (x: unknown): YerAyarlar => gorTasi(yerAyarOku(x, true), eskiTip)
const yerEski = (x: Record<string, unknown>, surum: number): YerAyarlar => (surum > 17 || !Object.keys(x).length ? yerOnce(x, surum) : yeniSonda(yerOnce(x, surum)))
const yerOnce = (x: Record<string, unknown>, surum: number): YerAyarlar => {
  if (surum > 15) return gorEski(x.yer)
  const y = gorTasi(eskiAyar(x), eskiTip)
  if (surum < 11 && y.genel) delete y.genel.gor
  // hazır hâliyle aynı olan yazılmaz: bölümüne uyar
  return Object.keys(y).filter((id) => !bolMu(id)).reduce((m, id) => ayarYaz(m, kalipOf(id).ilk, undefined, id, {}), y)
}
/** On altıncı sürümde Listeler türlerine ayrıldı (listeler, uygulamalar, kayıtlar). Kullanıcının adını değiştirdiği bölüme dokunulmaz, sıra korunur. */
const kisimBolOku = (x: unknown, surum = 0): Bolme[] => {
  const l = bolmeOku(x)
  if (surum > 16 || !l.length) return l
  const ayir = (['liste', 'uyg', 'kayit'] as Tur[]).filter((t) => t === 'liste' || !l.some((g) => g.id === t))
  const y = surum > 15 ? l : l.flatMap((g): Bolme[] => {
    if (g.id === 'islev') return [{ ...g, id: 'ayar' }]
    if (g.id !== 'liste' || g.ad !== 'Listeler') return [g]
    return ayir.map((t) => ({ id: t, ad: t === 'liste' ? g.ad : TURLER[t].ad, l: g.l.filter((id) => (t === 'liste' ? !ayir.slice(1).includes(turOf(id)) : turOf(id) === t)) }))
  })
  return kayitTopla(y)
}
/** Yirmi ikinci sürümde Projeler grubunun adı Firmalar ve projeler oldu: Projeler artık içindeki bir kısımdır. Kullanıcının verdiği ad kalır */
const firmaAd = (l: Bolme[], surum = 0): Bolme[] => (surum > 21 ? l : l.map((g) => (g.id === 'proje' && g.ad === 'Projeler' ? { ...g, ad: TURLER.proje.ad } : g)))
/** On yedinci sürümden önce adın yanında yalnız Yenile ve Kapat vardı, ikisi de fareyle gelirdi; kapatılmış olan eklenmez. */
const adaOku = (x: Partial<KabukAyar>): Pick<KabukAyar, 'adaSol' | 'adaSag' | 'cubukFare'> => {
  const fare = dizi(x.cubukFare, [])
  if (Array.isArray(x.adaSol) && Array.isArray(x.adaSag)) return { adaSol: dizi(x.adaSol, []).slice(0, ADA_SINIR), adaSag: dizi(x.adaSag, []).slice(0, ADA_SINIR), cubukFare: fare }
  const eski = dizi(x.adaGizli, [])
  const dur = (k: string) => (eski.includes(k) || cubukOku(x).some((g) => g.l.includes(k)) ? [] : [k])
  return { adaSol: dur('yenile'), adaSag: dur('kapat'), cubukFare: [...new Set([...fare, ...dur('yenile'), ...dur('kapat')])] }
}

const grupYeni = (l: string[]): string[] => [...new Set(l.map((x) => YAP_ESKI[x] ?? x))]

/** Yeri sabit olan, yalnız kaldırılabilen düğmeler. Ötekiler gruplardadır: `cubukBol`, `adaSol`, `adaSag`. */
export const ADA_DUGME: [string, string, string][] = [
  ['uyg', 'Bu pencere düğmesi', 'cizgi-2'],
  ['gecis', 'Geri ve ileri', 'chevron-right'],
]

/** Yirmi ikinci sürümden önce yazılmış görünümler: ölçüler, kısımların görünümü ve kullanıcının sakladığı düzen birlikte çevrilir */
const DOLU_YER = [VAZGECILMEZ, '~acik', '@pencere', '@ayar']
function gorselOku(x: Partial<KabukAyar>): Pick<KabukAyar, 'gorunum' | 'yer' | 'menuBenim'> {
  const surum = x.surum ?? 0
  const yer = yerOku(x as Record<string, unknown>, surum)
  const menuBenim = x.menuBenim ? (surum > 19 ? yerAyarOku(x.menuBenim) : gorEski(x.menuBenim)) : undefined
  if (surum > 22) return { gorunum: gorunumOku(x.gorunum), yer, menuBenim }
  /** yirmi üçüncü sürüm: yazısız ızgara kendi görünümüne ayrılır */
  const ayir = (y: Pick<KabukAyar, 'gorunum' | 'yer' | 'menuBenim'>): Pick<KabukAyar, 'gorunum' | 'yer' | 'menuBenim'> => {
    const { gorunum, takas } = ikonAyir(y.gorunum)
    return takas ? { gorunum, yer: gorIkon(y.yer), menuBenim: y.menuBenim && gorIkon(y.menuBenim) } : y
  }
  if (surum > 21) return ayir({ gorunum: gorunumOku(x.gorunum), yer, menuBenim })
  const { gorunum, takas } = doluTasi(x.gorunum, surum, x.yer, [yer, menuBenim ?? {}].some((m) => Object.values(m).some((y) => y.gor === 's')))
  // hiç kayıt yoksa çevrilecek bir şey de yoktur
  if (!Object.keys(x).length) return { gorunum: ILK_GORUNUM, yer, menuBenim }
  return ayir({ gorunum, yer: gorTakas(yer, takas, DOLU_YER), menuBenim: menuBenim && gorTakas(menuBenim, takas, []) })
}

const yenisiz = (y: YerAyarlar): YerAyarlar => (y.sekme ? { ...y, sekme: { ...y.sekme, yeni: undefined } } : y)
const gorselSon = (x: Partial<KabukAyar>): ReturnType<typeof gorselOku> => {
  const surum = x.surum ?? 0
  const y = gorselOku(x)
  const z = surum > 23 ? y : { ...y, gorunum: boyBirlestir(y.gorunum) }
  const w = surum > 24 ? z : { ...z, yer: oneriTasi(z.yer), menuBenim: z.menuBenim && oneriTasi(z.menuBenim) }
  const v = surum > 25 ? w : { ...w, yer: basliksiz(w.yer), menuBenim: w.menuBenim && basliksiz(w.menuBenim) }
  const u = surum > 26 ? v : { ...v, gorunum: iosTasi(v.gorunum) }
  const t = surum > 27 ? u : { ...u, gorunum: dengele(u.gorunum), yer: adliIslev(u.yer) }
  const r = surum > 29 ? t : { ...t, gorunum: sikilastir(t.gorunum), yer: listeIslev(t.yer) }
  const p = surum > 30 ? r : { ...r, gorunum: sutunaDon(r.gorunum), yer: genelYazisiz(r.yer) }
  const o = surum > 31 ? p : { ...p, gorunum: hizaAc(p.gorunum) }
  const n = surum > 32 ? o : { ...o, gorunum: izgaraYazili(o.gorunum) }
  const m = surum > 33 ? n : { ...n, gorunum: logoBuyut(n.gorunum) }
  // Yeni pencere menünün en altındaki geçiştedir; listede bir daha durmaz
  return surum > 35 ? m : { ...m, yer: yenisiz(m.yer), menuBenim: m.menuBenim && yenisiz(m.menuBenim) }
}

/** sayı değilse ya da sınırın dışındaysa 0: menüyle aynı */
const sinirla = (x: unknown, [en, cok]: readonly [number, number]): number => (typeof x === 'number' && x >= en && x <= cok ? x : 0)

function oku(): KabukAyar {
  let a = VARSAYILAN
  try {
    const x = eskiAd(JSON.parse(localStorage.getItem(ANAHTAR) || '{}') as Partial<KabukAyar>)
    a = { ...VARSAYILAN, ...x, yakin: typeof x.yakin === 'number' && x.yakin >= YAKIN[0] && x.yakin <= YAKIN[1] ? x.yakin : 1, gizli: Array.isArray(x.gizli) ? x.gizli : [], secili: x.secili && typeof x.secili === 'object' ? x.secili : {}, 
      cubukBol: sunumEkle(muzikAl(claudeAl(yzEkle(yzTek(cubukOku(x)), x.surum), x.surum), x.surum), x.surum), ...adaOku(x), ...islevYeriOku(x), penDugme: x.penDugme !== false, medyaDugme: x.medyaDugme !== false, okSira: x.okSira === 'sutun' ? 'sutun' : 'sira', enKucuk: x.enKucuk === true, asagi: x.asagi === 'son' ? 'son' : 'onde', ikonlar: ikonlarOku(x.ikonlar), pencereBol: bolmeOku(x.pencereBol), pencereGizli: dizi(x.pencereGizli, []), kisimBol: medyaKayda(((l) => ((x.surum ?? 0) > 27 ? l : hesapAlta((x.surum ?? 0) > 25 ? l : webAyir(l))))(firmaAd((x.surum ?? 0) > 17 ? bolmeOku(x.kisimBol) : grupYenile(kisimBolOku(x.kisimBol, x.surum)), x.surum)), x.surum), ...gorselSon(x), menuOlcu: panelOlcuOku(x.menuOlcu), dizilim: dizilimOku(x.dizilim), secince: secinceMi(x.secince) ? x.secince : 'kal', alanIsaret: x.alanIsaret === 'ikon' || x.alanIsaret === 'yok' ? x.alanIsaret : 'tema', adaGizli: dizi(x.adaGizli, []).filter((k) => ADA_DUGME.some(([y]) => y === k)), ok: x.ok && OK_MOD.includes(x.ok) ? x.ok : 'sekme', oklar: oklarOku(x.oklar), cubukRenk: CUBUK_RENK.includes(x.cubukRenk!) ? x.cubukRenk! : 'sayfa', surum: VARSAYILAN.surum, firmaYer: firmaOku(x), cubukBoyu: (x.surum ?? 0) < 30 && x.cubukBoyu === 'orta' ? 'kucuk' : cubukBoyuOku(x), kisaYazi: x.kisaYazi !== false, alternatif: alternatifOku(x.alternatif), menuBoy: x.menuBoy === 'sayfa' || (x.menuBoy === 'kucuk' && (x.surum ?? 0) > 27) ? x.menuBoy : 'dar', tamAdres: x.tamAdres === true, bagYer: x.bagYer === 'dis' ? 'dis' : 'ic', yerelYer: x.yerelYer === 'dis' ? 'dis' : 'ic', yerler: Array.isArray(x.yerler) ? x.yerler.filter((y) => typeof y?.id === 'string' && typeof y.ad === 'string' && typeof y.k === 'string' && typeof y.url === 'string' && /^https?:/.test(y.url)) : undefined, serit: Array.isArray(x.serit) ? dizi(x.serit, []) : undefined, sira: anaSira(bolumAd(x.sira, VARSAYILAN.sira, x.surum), x.surum), liste: x.liste && typeof x.liste === 'object' ? x.liste : {}, dok: dizi(x.dok, []), araSira: dizi(x.araSira, []), araKapali: dizi(x.araKapali, []), araProje: evetHayir(x.araProje), araYeni: x.araYeni !== false, araIc: dizi(x.araIc, []), menuI: (x.surum ?? 0) > 11 ? grupYeni(dizi(x.menuI, [])) : [], cubukIkon: sinirla(x.cubukIkon, SINIRLAR.boy), cubukYazi: sinirla(x.cubukYazi, CUBUK_YAZI), yzYer: typeof x.yzYer === 'string' ? x.yzYer : 'chatgpt', listeler: kisimlarOku(x.listeler), yerSon: grupYeni(dizi(x.yerSon, [])).filter((y) => y !== VAZGECILMEZ), yerSabit: grupYeni(dizi(x.yerSabit, [])).filter((y) => y !== VAZGECILMEZ).slice(0, SABIT_EN), onizle: (x.surum ?? 0) > 12 && x.onizle === true, onizleYan: x.onizleYan === 'sag' ? 'sag' : 'sol'}
    // adreste ?kabuk=0 ya da ?kabuk=1 ile de değişir
    const p = new URLSearchParams(location.search).get('kabuk')
    if (p !== null) a = { ...a, acik: p !== '0' }
  } catch {
    /* varsayılan */
  }
  return a
}

let ayar = oku()
const dinleyen = new Set<() => void>()

export function kabukYaz(x: Partial<KabukAyar>): void {
  ayar = { ...ayar, ...x }
  try {
    localStorage.setItem(ANAHTAR, JSON.stringify(ayar))
  } catch {
    /* bu oturumda kalır */
  }
  dinleyen.forEach((f) => f())
}

/** Ayarın o anki hâli (bileşen dışında okumak için). */
export const kabukSimdi = (): KabukAyar => ayar

export function useKabuk(): KabukAyar {
  return useSyncExternalStore(
    (f) => {
      dinleyen.add(f)
      return () => void dinleyen.delete(f)
    },
    () => ayar,
  )
}

export function kisaGizle(k: string): void {
  kabukYaz({ gizli: ayar.gizli.includes(k) ? ayar.gizli.filter((x) => x !== k) : [...ayar.gizli, k] })
}

const ARACLAR = [...ARAC_ISLEV, 'yz-mod', 'emoji', 'b:muzik', 'b:sunum']
/** YAPAY ZEKÂ TEKTİR: kısmı sohbetleri gösterir, düğmesi ve kısayolu penceresini açar. Çubukta ve kısayollarda ikisi de `yz-mod`dur */
export const asilKom = (id: string): string => (id === 'b:yz' ? 'yz-mod' : id)

/** Çubuğa kısayol olarak konabilir mi: sırayla değişen kimlikler (3. pencere) konmaz. */
export const cubugaOlur = (id: string): boolean => !/^(~|sekme\/|site\/|kapali\/|indir\/)/.test(id)
export const cubuktaMi = (ham: string): boolean => ((id) => ayar.cubukBol.some((g) => g.l.includes(id)) || ayar.adaSol.includes(id) || ayar.adaSag.includes(id))(asilKom(ham))
/** Adın iki yanı da birer gruptur; adları ve yerleri değişmez */
export const ADA_GRUP = { sol: 'ada-sol', sag: 'ada-sag' } as const
export const adaBol = (a: KabukAyar): Bolme[] => [{ id: ADA_GRUP.sol, ad: 'Adın solu', l: a.adaSol }, { id: ADA_GRUP.sag, ad: 'Adın sağı', l: a.adaSag }]
/** Kendi yanında gireceği bölüm */
export function cubukHedef(id: string): string | undefined {
  const sag = sagaMi(id)
  const yan = ayar.cubukBol.filter((g) => !!g.sag === sag)
  return (yan.find((g) => g.id === (sag ? 'pencere' : ARACLAR.includes(id) ? 'arac' : 'kisa')) ?? yan.at(-1))?.id
}
/** Çubuğa ekler: söylenen bölüme, yoksa kendi yanındaki uygun bölüme (araçlar Araçlar'a). Bölüm doluysa en eskisi çıkar. */
export function cubukEkle(ham: string, bol?: string): void {
  const id = asilKom(ham)
  if (cubuktaMi(id)) return
  if (bol === ADA_GRUP.sol) return kabukYaz({ adaSol: [...ayar.adaSol, id].slice(-ADA_SINIR) })
  if (bol === ADA_GRUP.sag) return kabukYaz({ adaSag: [...ayar.adaSag, id].slice(-ADA_SINIR) })
  const sag = sagaMi(id)
  const hedef = ayar.cubukBol.find((g) => g.id === (bol ?? cubukHedef(id)))
  if (!hedef) return kabukYaz({ cubukBol: [...ayar.cubukBol, { id: sag ? 'pencere' : 'kisa', ad: sag ? 'Pencere' : 'Kısayollar', l: [id], ...(sag && { sag }) }] })
  kabukYaz({ cubukBol: ayar.cubukBol.map((g) => (g === hedef ? { ...g, l: [...g.l, id].slice(-KISA_SINIR) } : g)) })
}
export const cubukCikar = (ham: string): void => ((id) => kabukYaz({ cubukBol: ayar.cubukBol.map((g) => ({ ...g, l: g.l.filter((x) => x !== id) })), adaSol: ayar.adaSol.filter((x) => x !== id), adaSag: ayar.adaSag.filter((x) => x !== id), cubukFare: ayar.cubukFare.filter((x) => x !== id) }))(asilKom(ham))
/** İkonu değiştirir; boş verilirse kendi ikonuna döner. */
export const ikonYaz = (id: string, i?: string): void => kabukYaz({ ikonlar: Object.fromEntries(Object.entries({ ...ayar.ikonlar, [id]: i }).filter((x): x is [string, string] => !!x[1])) })

/** Öndekinin çubukta hazır duran düğmeleri: sitede okuma, video varsa resim içinde resim, yer imi ve paylaş, ötekilerde ilk üçü */
const HAZIR_KISA: Record<string, string[]> = { web: ['okuma', 'pip', 'yerimi', 'paylas'], 'web-cihaz': ['cihaz', 'kucult', 'gercek', 'buyut', 'disari'] }
/** Öndekinin çubuktaki kendi düğmeleri: seçilenler, hiç seçilmediyse hazır olanlar. Hepsi çıkarılırsa boş kalır */
export const seciliKisa = (a: KabukAyar, k: string, hepsi: string[]): string[] => (a.secili[k] ?? HAZIR_KISA[k] ?? hepsi.slice(0, 3)).filter((id) => hepsi.includes(id))

/** Bir kısayolu çubuğa ekler ya da çıkarır. */
export function kisaSec(k: string, id: string, hepsi: string[]): void {
  const simdi = seciliKisa(ayar, k, hepsi)
  const yeni = simdi.includes(id) ? simdi.filter((x) => x !== id) : simdi.length < KISA_SINIR ? [...simdi, id] : simdi
  // menüdeki sıraya göre dizilir
  kabukYaz({ secili: { ...ayar.secili, [k]: hepsi.filter((x) => yeni.includes(x)) } })
}

export function adaAcKapa(k: string): void {
  kabukYaz({ adaGizli: ayar.adaGizli.includes(k) ? ayar.adaGizli.filter((x) => x !== k) : [...ayar.adaGizli, k] })
}

/** Seçilebilen pencere boyları, küçükten büyüğe */
export const boylar = (kb: KabukAyar = kabukSimdi()): W[] => (kb.enKucuk ? ['m', 'n', 'h', 'v', 'f'] : ['n', 'h', 'v', 'f'])
