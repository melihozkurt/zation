// KALIP: menünün üstten tanımı. Her kısmın bir TÜRÜ vardır; tür hangi bölümde duracağını, nasıl görüneceğini, hangi ayarları taşıyacağını söyler. Hiçbir kısım için ayrıca menü ya da ayar ekranı yazılmaz.
// Yeni eklenen kısım (yeni proje, kullanıcının ya da bir yapay zekânın eklediği) kimliğinden türünü alır, gerisi kendiliğinden gelir. Değişen ayarlar yerayar.ts'tedir. Saf veri: testte denenir.
import type { Bolme } from './duzenek.ts'
import type { YerAyar } from './yerayar.ts'

/** Pencerelerin üstündeki alanlar ve bütün kısımların listesi de birer yerdir; türleri yoktur, bölümde durmazlar */
export const ALANLAR_YER = '~alanlar'
export const KISIMLAR_YER = '~hepsi'
/** Hızlı erişim: alanlarla pencerelerin arasında duran, her alanda aynı kısayollar (eski adı genel liste, kimliği o yüzden böyle) */
export const VAZGECILMEZ = 'genel'
/** Öneriler: pencerelerin altında, yeniden açılabilecekler (tekrar.ts) */
export const ONERI_YER = '~oneri'
/** Son açılanlar ve Kapatılanlar: Kayıtlar'da iki kısım, tam listeler */
export const ACILAN = 'acilan'
export const KAPALI = 'kapali'
/** Firma seçilir, altında onun projeleri durur; Firmalar ile Projeler'in bir arada hâli */
export const ISLERIM = 'islerim'
/** Menüde yeri sabit olanlar: grupta durmaz, son açılanlara girmez. Adları ve ikonları, menüdeki sırayla */
export const SABIT_AD: Record<string, [ad: string, i: string]> = { [ALANLAR_YER]: ['Alanlar', 'alanlar'], [VAZGECILMEZ]: ['Hızlı erişim', 'house'], sekme: ['Pencereler', 'pencereler'], [ONERI_YER]: ['Öneriler', 'lightbulb'] }
export const SABIT_YER = [...Object.keys(SABIT_AD), KISIMLAR_YER]

/** TÜRLER, aynı zamanda Kısımlar'ın bölümleri: ne olduğuna göre ayrılır, her kısım tam birindedir.
 *  liste: kullanıcının kendi açtığı listeler · uyg: içinde bir şey çalışan · proje · kayit: saklanan ve kendiliğinden biriken (sık kullanılanlar, okuma listesi, indirilenler, kapatılanlar, geçmiş) · pencere: öndeki pencerenin işleri, her parça ayrı bir kısım, Bu pencere hepsini içerir · ayar: kabuğun ayarları · arac: işin arasında kullanılıp bırakılan */
export type Tur = 'liste' | 'uyg' | 'proje' | 'kayit' | 'pencere' | 'web' | 'ayar' | 'arac'
/** Bu pencere'nin açık sayfaya ait parçaları: kendi gruplarında, Tarayıcı'da dururlar */
export const WEB_PARCA = ['sayfa', 'yakinlik', 'indir', 'paylas', 'site'].map((x) => 'pr:' + x)
const TUR_ID: Record<string, Tur> = { ...Object.fromEntries(WEB_PARCA.map((x) => [x, 'web' as const])), ara: 'ayar', emoji: 'arac', sunum: 'arac', muzik: 'kayit', mac: 'uyg', uyg: 'uyg', term: 'kayit', yz: 'arac', firmalar: 'proje', projeler: 'proje', [ISLERIM]: 'proje', 'kg:hesap': 'proje', 'kg:bu': 'pencere', [ACILAN]: 'kayit', [KAPALI]: 'kayit', gecmis: 'kayit', indir: 'kayit' }
const TUR_ON: Record<string, Tur> = { proje: 'proje', arac: 'proje', kg: 'ayar', pr: 'pencere', is: 'arac', yer: 'kayit', oz: 'liste' }
/** Birleşik grup (`gr:<grup>`): grubun kısımları tek kısımda. Türü grubun kendisidir */
export const GR = 'gr:'
export const turOf = (id: string): Tur => (id.startsWith(GR) ? (Object.hasOwn(TURLER, id.slice(GR.length)) ? (id.slice(GR.length) as Tur) : 'liste') : undefined) ?? TUR_ID[id] ?? TUR_ON[id.split(':')[0]] ?? 'liste'

/** Kendiliğinden önerilebilir mi: bir işi ya da yeri açan. İşlevler, ayarlar, kayıtlar ve birleşik gruplar önerilmez; elle sabitlenebilirler */
export const onerilir = (id: string): boolean => !id.startsWith(GR) && !id.startsWith('kg:') && !['gecmis', 'indir', 'term', ACILAN, KAPALI].includes(id) && !['pencere', 'web', 'ayar'].includes(turOf(id))

export type Kalip = {
  /** görünümü seçilir mi (gorunumler.ts); işlevlerde uzun ayarlar her görünümde satır kalır */
  gor: 'liste' | 'islev' | ''
  /** içindekiler pencerede açılır: nerede açılacağı seçilir */
  acar: boolean
  /** içindekiler elle düzenlenir (ekle, sırala, gizle) */
  duzen: boolean
  /** içi gruplara ayrılır */
  grup: boolean
  /** projedir: bölümleri mi, içleri mi görünsün */
  ne: boolean
  /** yalnız o yeri ilgilendiren işler ve ayarlar (komut.ts), arada çizgiyle. Seçenekli olanın seçenekleri tikli satırlardır */
  komut: string[][]
  /** o yerin içindekiler, birer satır: basınca her birinin kendi sayfası açılır */
  icindeki?: 'alanlar' | 'pencere' | 'bolum'
  /** başında ya da sonunda duran "Yeni …" satırının adı */
  yeni?: string
  /** menüde kendi başına duran parça: başlığı açılıp kapanır */
  parca?: boolean
  /** menüden kaldırılabilen parça */
  gizlenir?: boolean
  /** en çok kaç tane duracağı seçilir */
  sayili?: boolean
  /** değiştirilmemiş ayarları (yerayar.ts) */
  ilk: Partial<YerAyar>
}
const YALIN: Kalip = { gor: '', acar: false, duzen: false, grup: false, ne: false, komut: [], ilk: {} }
export const GRUP_IKO: Record<string, string> = { liste: 'list', uyg: 'laptop', proje: 'landmark', kayit: 'history', pencere: 'cizgi-2', web: 'globe', ayar: 'sliders-horizontal', arac: 'sparkles' }
export const TURLER: Record<Tur, Partial<Kalip> & { ad: string }> = {
  liste: { ad: 'Listelerim', gor: 'liste', acar: true, duzen: true },
  uyg: { ad: 'Uygulamalar' },
  kayit: { ad: 'Kayıtlar' },
  pencere: { ad: 'Pencere', gor: 'islev', ilk: { geri: true } },
  web: { ad: 'Tarayıcı', gor: 'islev', ilk: { geri: true } },
  ayar: { ad: 'Ayarlar', gor: 'islev', ilk: { geri: true } },
  arac: { ad: 'Araçlar', ilk: { geri: true } },
  // en altta: firmalar, projeler ve hemen altında Hesap
  proje: { ad: 'Firmalar ve hesap', gor: 'liste', acar: true, duzen: true, grup: true },
}
/** türünün kalıbından ayrılanlar. Menüde sabit duran parçaların arasında hazırda çizgi yoktur, yalnız boşluk */
export const AYRI: Record<string, Partial<Kalip>> = {
  [ALANLAR_YER]: { gor: 'liste', komut: [['alanyer', 'alan-isaret'], ['alan-tema', 'gizli-sifre'], ['baslangic-ac']], icindeki: 'alanlar', yeni: 'Yeni alan', parca: true, ilk: { cizgi: false, yeni: 'yok', hiza: 'orta', gor: 's' } },
  sekme: { gor: 'liste', komut: [['toplu-sec', 'klasor', 'geriac', 'sagdaki', 'digerleri'], ['yeniyer', 'en-kucuk', 'topla-sure'], ['yeni-term', 'onizle', 'onizle-yan'], ['serit-p']], icindeki: 'pencere', yeni: 'Yeni pencere', parca: true, ilk: { cizgi: false, dugme: true, yeni: 'yok' } },
  [KISIMLAR_YER]: { gor: 'liste', komut: [['menu-boy', 'secince', 'asagi'], ['serit', 'menu-duzen']], icindeki: 'bolum', ilk: { dugme: true } },
  // alanlarla pencerelerin arasında hep durur: açıksa penceresine geçilir, nerede açılacağı sorulmaz
  [VAZGECILMEZ]: { gor: 'liste', duzen: true, parca: true, gizlenir: true, ilk: { cizgi: false, gor: 's' } },
  [ONERI_YER]: { gor: 'liste', parca: true, gizlenir: true, sayili: true, ilk: { cizgi: false, dugme: true, kac: 5, goster: false } },
  // firmanın içine girilir: ayarları, araçları, projeleri. Projeler bütün firmaların projeleridir, son açılan başta
  firmalar: { acar: false, duzen: false, grup: false, yeni: 'Yeni firma', ilk: { kac: 12, yeni: 'son' } },
  projeler: { acar: false, duzen: false, grup: false, yeni: 'Yeni proje', ilk: { kac: 12, yeni: 'son' } },
  [ISLERIM]: { acar: false, duzen: false, grup: false, yeni: 'Yeni proje', ilk: { kac: 12, yeni: 'son' } },
  mac: { gor: 'liste', acar: true },
  // içinde yalnız sohbetler durur; model, yapay zekâlar ve anahtarlar üç noktasındadır
  yz: { sayili: true, komut: [['yz-model', 'yz-yerler', 'yz-anahtar']], ilk: { geri: false, kac: 5 } },
  term: { yeni: 'Yeni terminal' },
  sunum: { komut: [['sunum-olcek', 'sunum-tam']] },
  [ACILAN]: { gor: 'liste' },
  [KAPALI]: { gor: 'liste', acar: true, komut: [['kapali-sure'], ['kapali-sil']] },
  gecmis: { acar: true },
  ara: { gor: '' },
  // parçalarından kurulur: sırası, adları ve içindekiler düzenlenir
  'kg:bu': { duzen: true, grup: true, ilk: { geri: true } },
  // uzun adlı birkaç ayar: kutucuğa sığmaz, liste durur
  'kg:tarayici': { ilk: { gor: 'l', geri: true } },
  'kg:hesap': { gor: 'islev', acar: false, duzen: false, grup: false, ilk: { gor: 'l', geri: true } },
  'kg:cubuk': { gor: '' },
  'kg:arka': { gor: '' },
}
/** ön ekiyle ayrılanlar */
const AYRI_ON: Record<string, Partial<Kalip>> = { proje: { ne: true }, yer: { gor: 'liste', acar: true, duzen: true, yeni: 'Yeni klasör', ilk: { yeni: 'son' } }, oz: { ilk: { gor: 'i' } }, gr: { acar: true, duzen: false, grup: false, ne: false } }
const turu = (id: string): boolean => !id.startsWith('~') && !SABIT_YER.includes(id)
export const kalipOf = (id: string): Kalip => {
  const { ad: _ad, ...t } = turu(id) ? TURLER[turOf(id)] : { ad: '' }
  return { ...YALIN, ...t, ...AYRI_ON[id.split(':')[0]], ...AYRI[id] }
}
/** Bölümün kalıbı içindekilerden çıkar: birinde olan ayar bölümde de vardır */
export const bolumKalibi = (uyeler: string[]): Kalip => {
  const l = uyeler.map(kalipOf)
  return { ...YALIN, gor: l.some((k) => k.gor === 'liste') ? 'liste' : l.some((k) => k.gor === 'islev') ? 'islev' : '', grup: l.some((k) => k.grup), ne: l.some((k) => k.ne) }
}

/** Üç noktanın katları, her yerde bu sırayla: sık değişenler (görünüm, menüde göster) · içindekiler (alanlar, grubun kısımları) · yerin kendi işleri · nerede açılsın · içini düzenlemek ve Kısım ayarları klasörü · en altta silmek.
 *  Ayrıntılar iki klasördedir: Görünüm (nasıl göründüğünün hepsi) ve Kısım ayarları (yeri, davranışı, grubu) */
export const KATLAR = ['gorunum', 'icindeki', 'isler', 'acilis', 'kisim', 'sil'] as const
export type Kat = (typeof KATLAR)[number]

/** On yedinci sürümde site listeleri (sık kullanılanlar, okuma listesi) Kayıtlar'a geçti, Hızlı erişim gruptan çıktı, hazır adlar sadeleşti. Kullanıcının başka gruba taşıdığı yerinde kalır. */
const ESKI_AD: Record<string, string> = { liste: 'Listeler', ayar: 'İşlevler ve ayarlar' }
export const kayitTopla = (l: Bolme[]): Bolme[] => {
  const site = l.some((g) => g.id === 'kayit') ? (l.find((g) => g.id === 'liste')?.l ?? []).filter((id) => id.startsWith('yer:')) : []
  return l.map((g) => ({
    ...g,
    ad: ESKI_AD[g.id] === g.ad ? TURLER[g.id as Tur].ad : g.ad,
    l: [...(g.id === 'kayit' ? site : []), ...g.l.filter((id) => id !== VAZGECILMEZ && !(g.id === 'liste' && site.includes(id)))],
  }))
}
/** On sekizinci sürümde yapay zekâ Araçlar'a, terminal Kayıtlar'a, Bu pencere kendi grubuna geçti. Yalnız hazır grubunda duran taşınır; kullanıcının başka yere koyduğu kalır. Yeni yerine `yerlestir` koyar. */
const TASINAN: Record<string, [eski: Tur, yeni: Tur]> = { yz: ['uyg', 'arac'], term: ['uyg', 'kayit'], 'kg:bu': ['ayar', 'pencere'] }
export const grupYenile = (l: Bolme[]): Bolme[] => {
  if (!l.length) return l
  const y = l.some((g) => g.id === 'pencere') ? [...l] : l.toSpliced(l.findIndex((g) => g.id === 'ayar') < 0 ? l.length : l.findIndex((g) => g.id === 'ayar'), 0, { id: 'pencere', ad: TURLER.pencere.ad, l: [] })
  return y.map((g) => ({ ...g, l: g.l.filter((id) => TASINAN[id]?.[0] !== g.id || !y.some((x) => x.id === TASINAN[id][1])) }))
}
/** Otuz sekizinci sürümde Medya, Terminal'in yanına (Kayıtlar) geçti. Yalnız hazır yerinde (Araçlar) duran taşınır; yeni yerine `yerlestir` koyar */
export const medyaKayda = (l: Bolme[], surum = 0): Bolme[] => (surum > 37 || !l.some((g) => g.id === 'kayit') ? l : l.map((g) => (g.id === 'arac' ? { ...g, l: g.l.filter((id) => id !== 'muzik') } : g)))
/** Yirmi altıncı sürümde açık sayfaya ait parçalar (Sayfa, Paylaş, Site…) Pencere grubundan Tarayıcı'ya ayrıldı. Kullanıcının başka gruba taşıdığı yerinde kalır */
export const webAyir = (l: Bolme[]): Bolme[] => {
  const i = l.findIndex((g) => g.id === 'pencere')
  if (i < 0 || l.some((g) => g.id === 'web')) return l
  const al = (id: string) => WEB_PARCA.includes(id)
  return l.flatMap((g, n) => (n === i ? [{ ...g, ad: g.ad === 'Pencere işlevleri' ? TURLER.pencere.ad : g.ad, l: g.l.filter((id) => !al(id)) }, { id: 'web', ad: TURLER.web.ad, l: g.l.filter(al) }] : [g]))
}

/** Yirmi sekizinci sürümde firmalar ile projeler tek kısım oldu ve en alta indi, Hesap onların altına geçti. Kullanıcının başka gruba koyduğu Hesap yerinde kalır */
export const hesapAlta = (l: Bolme[]): Bolme[] => {
  const g = l.find((x) => x.id === 'proje')
  if (!g) return l
  const H = 'kg:hesap'
  const tasi = !!l.find((x) => x.id === 'ayar')?.l.includes(H)
  return [...l.filter((x) => x !== g).map((x) => (tasi && x.id === 'ayar' ? { ...x, l: x.l.filter((id) => id !== H) } : x)), { ...g, ad: g.ad === 'Firmalar ve projeler' ? TURLER.proje.ad : g.ad, l: tasi ? [...g.l, H] : g.l }]
}
