// YER AYARLARI: bir kısmın nasıl göründüğü ve davrandığı yukarıdan aşağı gelir: türünün hazır hâli → bölümünün ayarı → kısmın kendi ayarı. Her ayar yalnız burada durur.
// Bölümde değişen, içindeki her kısma geçer; bölüme sonradan giren de (yeni proje, yapay zekânın eklediği kısım) onu kendiliğinden alır. Kısımda değişen yalnız o kısmındır;
// bölümünkiyle aynıysa ayrıca yazılmaz. Saf modül: testte denenir.
import { HIZA, gorMu, type Gor, type Hiza, type Olcu } from './gorunumler.ts'
import type { ProjeIc } from './listeayar.ts'

/** Bir seçenek seçilince menü ne yapsın */
export type Secince = 'kal' | 'geri' | 'kapat'
export const SECINCE: [Secince, string][] = [['kal', 'Kal'], ['geri', 'Geri dön'], ['kapat', 'Kapat']]
export const secinceMi = (x: unknown): x is Secince => SECINCE.some(([v]) => v === x)
export type YerAyar = {
  /** beş görünümden hangisi; ölçüleri ortaktır (gorunumler.ts) */
  gor: Gor
  /** yazı alanının yanında görünüm düğmesi */
  dugme: boolean
  /** gruplara ayrılsın · grup adları · gruplar arasına çizgi. Ad yazıyorsa çizgi çizilmez: ikisi birden gerekmez (cizgiVar) */
  grup: boolean
  baslik: boolean
  cizgi: boolean | 'oto'
  /** kısmın kendi adı, menüye konduğunda üstünde yazsın (menünün kendi parçalarında bu `baslik`tır) */
  adi: boolean
  /** projede ne görünsün; satır ve ızgara ayrı hatırlar */
  ne: ProjeIc
  neI: ProjeIc
  /** sol üstteki ikon geri götürsün: uğranan kısım */
  geri: boolean
  /** Kısımlar'da görünsün */
  goster: boolean
  /** "Yeni …" satırı nerede dursun; gizliyken yalnız düzenlerken ve yerin üç noktasında görünür */
  yeni: YeniYer
  /** sırayı doldurmayan öğeler nerede dursun; otomatikse görünümün ortak hizası */
  hiza: Konum
  /** bir seçenek seçilince; genel: menünün ortak ayarı (kabuk.ts secince) */
  secince: Secince | 'genel'
  /** en çok kaç: öğe ya da satır olarak */
  sinir: Sinir
  kac: number
  /** başlık (kısmın adı) ve alt başlıklar (içindeki grupların adları): yeri ve yazı boyutu */
  basYer: Konum
  basBoy: number
  altYer: Konum
  altBoy: number
  /** yalnız grupta: içindeki kısımlar tek kısım olarak açılır (bolumler.ts tekMi) */
  tek: boolean
}
/** GÖRÜNÜMDEN GELEN: konum ve çizgi seçilmediyse (`oto`) o anki görünüme uyar, görünüm değişince onunla değişir. Kullanıcının seçtiği her görünümde kalır; Otomatik'e dönünce yine uyar */
export type Konum = Hiza | 'oto'
export const KONUM: [Konum, string][] = [['oto', 'Otomatik'], ...HIZA]
/** Başlık öğelerin yaslandığı yerdedir */
export const konumCoz = (y: Konum, o: Pick<Olcu, 'hiza'>): Hiza => (y === 'oto' ? o.hiza : y)
/** Satırların arasına çizgi girer, kutucukların arasında boşluk yeter */
export const cizgiAcik = (a: { cizgi: boolean | 'oto'; gor?: Gor }): boolean => (a.cizgi === 'oto' ? !a.gor || a.gor === 'l' || a.gor === 'k' : a.cizgi)
export type Sinir = 'oge' | 'satir'
export const SINIR: [Sinir, string][] = [['oge', 'Öğe'], ['satir', 'Satır']]
export const KAC_EN = 12
/** başlıkların yazı boyutu */
export const YAZI_SINIR = [11, 28] as const
export type YeniYer = 'bas' | 'son' | 'yok'
export const YENI_YER: [YeniYer, string][] = [['bas', 'Başta'], ['son', 'Sonda'], ['yok', 'Gizli']]
export type YerAyarlar = Record<string, Partial<YerAyar>>
export const ILK_AYAR: YerAyar = { gor: 'l', dugme: false, grup: true, baslik: false, cizgi: 'oto', adi: false, ne: 'bolum', neI: 'bolum', geri: false, goster: true, yeni: 'bas', hiza: 'oto', secince: 'genel', sinir: 'oge', kac: 4, basYer: 'oto', basBoy: 15, altYer: 'oto', altBoy: 13, tek: false }

/** Sınır kaç şey eder; `sutun`: o görünümde bir satırda duran (gorunumler.ts sutunSay). Gizliyse hiç */
export const kacTane = (a: YerAyar, sutun: number): number => (!a.goster ? 0 : a.sinir === 'oge' ? a.kac : a.kac * sutun)

/** Gruplar arasında çizgi: adları yazmıyorsa */
export const cizgiVar = (a: Pick<YerAyar, 'cizgi' | 'baslik'> & { gor?: Gor }): boolean => cizgiAcik(a) && !a.baslik
/** Yirmi altıncı sürümde başlıklar hazırda her yerde gizlendi; isteyen kısmın Görünüm'ünden açar */
export const basliksiz = (m: YerAyarlar): YerAyarlar => Object.fromEntries(Object.entries(m).flatMap(([id, { baslik: _b, ...y }]) => (Object.keys(y).length ? [[id, y]] : [])))

/** Yirmi sekizinci sürümde Dolu'nun yazısı kalktı: Dolu'da duran işlevler adlarını yitirmesin diye Izgara'ya geçer */
export const adliIslev = (m: YerAyarlar): YerAyarlar => Object.fromEntries(Object.entries(m).map(([id, y]) => [id, y.gor === 's' && /^(kg:|pr:|@(pencere|web|ayar)$|gr:(pencere|web|ayar)$)/.test(id) ? { ...y, gor: 'i' as const } : y]))

/** Otuzuncu sürümde işlevler yazılı liste oldu: hazır gelen Izgara kaydından düşer, sonradan yine seçilebilir */
export const listeIslev = (m: YerAyarlar): YerAyarlar => Object.fromEntries(Object.entries(m).map(([id, y]) => {
  if (y.gor !== 'i' || !/^(kg:|pr:|@(pencere|web|ayar)$|gr:(pencere|web|ayar)$)/.test(id)) return [id, y]
  const { gor: _, ...kalan } = y
  return [id, kalan]
}))

/** Otuz birinci sürümde Hızlı erişim yazısız oldu: Izgara kaydından düşer, hazır hâli Dolu'dur; sonradan yine seçilebilir */
export const genelYazisiz = (m: YerAyarlar): YerAyarlar => {
  const { genel, ...kalan } = m
  if (genel?.gor !== 'i') return m
  const { gor: _, ...y } = genel
  return Object.keys(y).length ? { ...kalan, genel: y } : kalan
}

/** Bölümün ayarı kısımlarınkiyle aynı yerde, `@` ile durur */
export const bolAnahtar = (bolum: string): string => '@' + bolum
export const bolMu = (id: string): boolean => id.startsWith('@')

const temiz = (x: Partial<YerAyar>): Partial<YerAyar> => Object.fromEntries(Object.entries(x).filter(([, v]) => v !== undefined))
/** Bölümünden gelen: kısım kendisi hiçbir şey söylemeseydi */
export const ustten = (m: YerAyarlar, ilk: Partial<YerAyar>, bolum?: string): YerAyar => ({ ...ILK_AYAR, ...ilk, ...(bolum ? m[bolAnahtar(bolum)] : undefined) })
export const ayarCoz = (m: YerAyarlar, ilk: Partial<YerAyar>, bolum: string | undefined, id: string): YerAyar => ({ ...ustten(m, ilk, bolum), ...m[id] })

/** Kısımda değişti. Bölümünden gelenle aynıya dönen kendi kaydından düşer: yine bölümüne uyar */
export function ayarYaz(m: YerAyarlar, ilk: Partial<YerAyar>, bolum: string | undefined, id: string, x: Partial<YerAyar>): YerAyarlar {
  const u = ustten(m, ilk, bolum)
  const y = Object.fromEntries(Object.entries(temiz({ ...m[id], ...x })).filter(([k, v]) => u[k as keyof YerAyar] !== v))
  const { [id]: _eski, ...kalan } = m
  return Object.keys(y).length ? { ...kalan, [id]: y } : kalan
}
/** Bölümde değişti: içindekilerin o ayardaki farkları kalkar, hepsi bölüme uyar */
export function bolumeYaz(m: YerAyarlar, bolum: string, uyeler: string[], x: Partial<YerAyar>): YerAyarlar {
  const y = { ...m, [bolAnahtar(bolum)]: { ...m[bolAnahtar(bolum)], ...temiz(x) } }
  for (const id of uyeler) {
    if (!y[id]) continue
    const kalan = Object.fromEntries(Object.entries(y[id]).filter(([k]) => !(k in x)))
    if (Object.keys(kalan).length) y[id] = kalan
    else delete y[id]
  }
  return y
}
/** Kısmın bölümünden ayrılan ayarları. Gizlenmek ayrılık sayılmaz: bölümün bir üyesini kapatmak ötekilere geçmez */
export const ayrilan = (m: YerAyarlar, id: string): Partial<YerAyar> => {
  const { goster: _g, ...x } = m[id] ?? {}
  return x
}
export const ayriMi = (m: YerAyarlar, id: string): boolean => Object.keys(ayrilan(m, id)).length > 0
/** Kısım yine bölümüne uysun */
export function ayriSil(m: YerAyarlar, id: string): YerAyarlar {
  const { [id]: x, ...kalan } = m
  return x?.goster === undefined ? kalan : { ...kalan, [id]: { goster: x.goster } }
}
/** Bölümde görünen değer: içindekilerin hepsi aynıysa o, değilse yok */
export const ortak = <T,>(l: T[]): T | undefined => (l.length && l.every((x) => x === l[0]) ? l[0] : undefined)

const EVET = ['dugme', 'grup', 'baslik', 'cizgi', 'adi', 'geri', 'goster', 'tek'] as const
const nesne = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x)
const neMi = (x: unknown): x is ProjeIc => x === 'bolum' || x === 'hepsi' || x === 'alt'
/** eski: yirminci sürümden önceki kayıt; dörtlü (d) ve ad ayarları olduğu gibi geçer, `gorTasi` çevirir */
export function yerAyarOku(x: unknown, eski = false): YerAyarlar {
  if (!nesne(x)) return {}
  return Object.fromEntries(
    Object.entries(x).flatMap(([id, y]) => {
      if (!nesne(y)) return []
      const z: Partial<YerAyar> = { ...((gorMu(y.gor) || (eski && y.gor === 'd')) && { gor: y.gor as Gor }), ...((y.secince === 'genel' || secinceMi(y.secince)) && { secince: y.secince }), ...(neMi(y.ne) && { ne: y.ne }), ...(neMi(y.neI) && { neI: y.neI }), ...(YENI_YER.some(([v]) => v === y.yeni) && { yeni: y.yeni as YeniYer }), ...(SINIR.some(([v]) => v === y.sinir) && { sinir: y.sinir as Sinir }), ...(Number.isInteger(y.kac) && (y.kac as number) >= 1 && (y.kac as number) <= KAC_EN && { kac: y.kac as number }) }
      for (const k of ['basYer', 'altYer', 'hiza'] as const) if (KONUM.some(([v]) => v === y[k])) z[k] = y[k] as Konum
      for (const k of ['basBoy', 'altBoy'] as const) if (Number.isInteger(y[k]) && (y[k] as number) >= YAZI_SINIR[0] && (y[k] as number) <= YAZI_SINIR[1]) z[k] = y[k] as number
      if (y.cizgi === 'oto') z.cizgi = 'oto'
      for (const k of EVET) if (typeof y[k] === 'boolean') z[k] = y[k]
      // önceden iki görünümün tek ayarı vardı
      if (eski) for (const k of ['adlarI', 'adlarL']) if (typeof (y[k] ?? y.adlar) === 'boolean') Object.assign(z, { [k]: y[k] ?? y.adlar })
      return Object.keys(z).length ? [[id, z]] : []
    }),
  )
}
/** On altıncı sürümden önce her ayar ayrı bir listedeydi */
export function eskiAyar(x: Record<string, unknown>): YerAyarlar {
  const ham: Record<string, Record<string, unknown>> = {}
  const koy = (id: string, k: string, v: unknown) => void (ham[id] = { ...ham[id], [k]: v })
  const her = (y: unknown, f: (id: string, v: unknown) => void) => nesne(y) && Object.entries(y).forEach(([id, v]) => f(id === 'uyg' ? 'mac' : id === 'bp' ? '@ayar' : id, v))
  her(x.gor, (id, v) => !id.includes(':') || /^(yer|oz|proje|arac|kg):/.test(id) ? koy(id, 'gor', v) : undefined)
  her(x.gorDugme, (id, v) => koy(id, 'dugme', v))
  her(x.geriDon, (id, v) => koy(id, 'geri', v))
  her(x.liste, (id, v) => nesne(v) && (['grup', 'baslik', 'cizgi'] as const).forEach((k) => koy(id, k, v[k])))
  if (nesne(x.projeIc)) {
    if (x.projeIc.l !== 'bolum') koy('@proje', 'ne', x.projeIc.l)
    if (x.projeIc.i !== 'bolum') koy('@proje', 'neI', x.projeIc.i)
  }
  if (Array.isArray(x.yenisiz)) x.yenisiz.forEach((id) => typeof id === 'string' && koy(id, 'goster', false))
  return yerAyarOku(ham, true)
}
/** On sekizinci sürümde "Yeni …" satırları hazırda başa geçti; daha önce kullanmış olanınki sonda kalır */
export const yeniSonda = (m: YerAyarlar): YerAyarlar => ({ ...m, ...Object.fromEntries(['sekme', '~alanlar', 'term'].map((id) => [id, { yeni: 'son' as const, ...m[id] }])) })
/** On dokuzuncu sürümden önce Son kapatılanlar ve Son açılanlar'ın sayısı ayrı ayarlardı; Yok gizlemek demekti */
export const sayiTasi = (m: YerAyarlar, x: { kapaliSon?: unknown; acikSon?: unknown }): YerAyarlar => {
  const y = { ...m }
  if (typeof x.kapaliSon === 'number') y['~son'] = { ...y['~son'], ...(x.kapaliSon ? { kac: x.kapaliSon } : { goster: false }) }
  if (x.acikSon === 0 || x.acikSon === 8) y['~acik'] = { ...y['~acik'], ...(x.acikSon ? { kac: 8 } : { goster: false }) }
  return y
}
/** Yirmi beşinci sürümde Son kapatılanlar ve Son açılanlar menüden Kayıtlar'a geçti, yerlerine Öneriler geldi. İkisini de gizlemiş olanda o da gizlidir; Son açılanlar görünümünü yanında götürür */
export const oneriTasi = (m: YerAyarlar): YerAyarlar => {
  const { '~son': son, '~acik': acik, ...kalan } = m
  return { ...kalan, ...(son?.goster === false && acik?.goster === false && { '~oneri': { goster: false } }), ...(acik?.gor && { acilan: { gor: acik.gor } }) }
}
/** Yirminci sürümde görünümler dörde çıktı ve ortak oldu. Önceden işlevlerde ızgara ikiliydi, dörtlü ayrıydı; ad gizlemek ayrı bir ayardı, şimdi İkon görünümüdür.
 *  tip: kısmın kalıbı (işlev mi, adı gizlenen bir parça mı, hazır görünümü) */
export const gorTasi = (m: YerAyarlar, tip: (id: string) => { islev: boolean; parca: boolean; gor?: Gor }): YerAyarlar =>
  Object.fromEntries(Object.entries(m).flatMap(([id, y]) => {
    const { gor: g, adlarI, adlarL, ...z } = y as Partial<Omit<YerAyar, 'gor'>> & { gor?: string; adlarI?: boolean; adlarL?: boolean }
    const t = tip(id)
    const simdi = g ?? t.gor ?? 'l'
    const adsiz = !t.islev && (simdi === 'l' ? t.parca && adlarL === false : adlarI === false)
    const gor = adsiz ? 's' : g === 'd' ? 'i' : g === 'i' && t.islev ? 'k' : (g as Gor | undefined)
    const x = { ...z, ...(gor && { gor }) }
    return Object.keys(x).length ? [[id, x]] : []
  }))
/** Yirmi ikinci sürümde dolduran görünüm Dolu (s), sütunları sabit olan Izgara (i) oldu (gorunumler.ts doluTasi): kısım ekranda nasılsa öyle kalsın diye ikisi yer değiştirir.
 *  Yer değişmediyse hazır hâli Dolu olan kısımlar (`dolu`) açıkça ızgarada bırakılır. */
export const gorTakas = (m: YerAyarlar, takas: boolean, dolu: string[]): YerAyarlar =>
  takas
    ? Object.fromEntries(Object.entries(m).map(([id, y]) => [id, y.gor === 'i' ? { ...y, gor: 's' as const } : y.gor === 's' ? { ...y, gor: 'i' as const } : y]))
    : { ...m, ...Object.fromEntries(dolu.filter((id) => !m[id]?.gor).map((id) => [id, { ...m[id], gor: 'i' as const }])) }
/** Yirmi üçüncü sürüm (gorunumler.ts ikonAyir): yazısız ızgarayı kullanan kısımlar İkon görünümüne geçer */
export const gorIkon = (m: YerAyarlar): YerAyarlar => Object.fromEntries(Object.entries(m).map(([id, y]) => [id, y.gor === 'i' ? { ...y, gor: 'n' as const } : y]))
