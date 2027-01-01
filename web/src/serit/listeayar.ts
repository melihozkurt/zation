// LİSTE AYARLARI: her liste (alan, proje, sık kullanılanlar, bilgisayar…) kendi ayarını taşır; kuralı Suite'ten gelir.
// Hangi öğe gizli, sıra ne. Gizlenen öğe listede durmaz, aramada çıkar. Görünüşü (gruplar, ızgara) bölümünden de gelebilir: yerayar.ts.
import { T, TG } from './data.ts'

/** komut.ts'teki Komut'un burada gereken kadarı */
type Oge = { id: string; alt?: string; ic?: boolean }
/** Projede ne görünsün: yalnız bölümler, bölümler ve içleri, yalnız alt bölümler. Arama bundan etkilenmez. */
export type ProjeIc = 'bolum' | 'hepsi' | 'alt'
export const PROJE_IC: [ProjeIc, string, string][] = [['bolum', 'Bölümler', 'Yalnız bölümler'], ['hepsi', 'Hepsi', 'Bölümler ve içleri'], ['alt', 'Alt bölümler', 'Yalnız alt bölümler']]
export type ListeAyar = { /** gizlenen öğeler (komut kimlikleri) */ gizli: string[]; /** öğelerin sırası; yazılmayan doğal yerinde */ sira: string[] }
const ILK: ListeAyar = { gizli: [], sira: [] }
export const PROJE_IKO: Record<ProjeIc, string> = { bolum: 'folder', hepsi: 'layers', alt: 'list' }
export const ayarOf = (h: Record<string, Partial<ListeAyar>>, id: string): ListeAyar => ({ ...ILK, ...h[id] })
/** Firmanın kendi işleri (kimlik, ekip, erişim, plan): ayarlarıdır */
export const FIRMA_AD = (g: string): string => (g === 'Firma' ? 'Firma ayarları' : g)
/** Araç firmanın kendi ayarlarından mı: firmanın sayfasında projelerden hemen sonra, kendi grubunda durur */
export const firmaAyari = (komut: string): boolean => TG[T[komut.split('/')[3]]?.g] === 'Firma'
/** Firmanın sayfasındaki Projeler satırı: Projeler'i o firmayla açar */
export const FIRMA_PROJE = '~projeler'
/** Öğenin listedeki grubu. kisayol: alanın kısayolları (en başta kendi grubunda durur). */
export function grupAdi(id: string, k: Oge, kisayol: string[] = []): string {
  if (k.id === FIRMA_PROJE) return ''
  if (id.startsWith('arac:')) return kisayol.includes(k.id) ? 'Kısayollar' : FIRMA_AD(TG[T[k.id.split('/')[3]]?.g] ?? '')
  // projenin ekranları kendi sayfasının altındadır
  if (id.startsWith('proje:')) return k.id.split('/').slice(0, 5).join('/')
  if (id === 'mac') return k.alt ?? ''
  return ''
}
/** Projenin satırları, seçime göre parçalanmış: önce kendisi, sonra bölümler. Alt bölümlerde parçanın adı bölümünkidir; içi olmayan bölüm kendisi durur. */
export function projeParca<K extends Oge & { n: string }>(l: K[], ne: ProjeIc, a: { grup: boolean }): { ad: string; l: K[] }[] {
  const parca = parcala(l, { grup: true }, (k) => grupAdi('proje:', k)).map((p) => ({ ad: p.l[0].n, l: p.l }))
  const kok = parca.filter((p) => p.l[0].id.split('/').length === 4)
  const bolum = parca.filter((p) => !kok.includes(p))
  const bas = kok.map((p) => ({ ad: '', l: p.l }))
  const tek = (x: K[]) => (x.length ? [{ ad: '', l: x }] : [])
  if (ne === 'bolum') return [...bas, ...tek(bolum.flatMap((p) => p.l.filter((k) => !k.ic)))]
  if (ne === 'hepsi') return a.grup ? [...bas, ...bolum.map((p) => ({ ad: '', l: p.l }))] : tek(l)
  // içi olmayanlar tek parçada toplanır, adları kendileridir
  const ici = bolum.flatMap((p) => (p.l.some((k) => k.ic) ? [{ ad: p.ad, l: p.l.filter((k) => k.ic) }] : []))
  const yalin = tek(bolum.filter((p) => !p.l.some((k) => k.ic)).flatMap((p) => p.l))
  return a.grup ? [...bas, ...ici, ...yalin] : tek([...bas, ...ici, ...yalin].flatMap((p) => p.l))
}
const ust = (a: string, b: string) => a === b || a.startsWith(b + '/')
/** Sıralar ve gizlenenleri çıkarır. Bir sayfa gizlenirse içindeki ekranlar da gizlenir; proje sayfasıyla birlikte taşınır. */
export function diz<K extends Oge>(l: K[], a: ListeAyar, gizliler = false): K[] {
  const yer = (k: K) => {
    const i = a.sira.findIndex((x) => ust(k.id, x))
    return i < 0 ? Infinity : i
  }
  const g = gizliler ? l : l.filter((k) => !a.gizli.some((x) => ust(k.id, x)))
  if (!a.sira.length) return g
  // sırada olmayanlardan en baştakiler (projenin kendisi) başta kalır, ötekiler sona gider
  const ilk = g.findIndex((k) => yer(k) !== Infinity)
  return g.map((k, i) => ({ k, i, y: i < ilk ? -1 : yer(k) })).sort((x, y) => (x.y === y.y ? x.i - y.i : x.y - y.y)).map((x) => x.k)
}
/** Gruplara böler; gruplar ilk göründükleri sırayla gelir. Gruplama kapalıysa tek parçadır. */
export function parcala<K extends Oge>(l: K[], a: { grup: boolean }, adi: (k: K) => string): { ad: string; l: K[] }[] {
  if (!a.grup) return l.length ? [{ ad: '', l }] : []
  const y = new Map<string, K[]>()
  for (const k of l) y.set(adi(k), [...(y.get(adi(k)) ?? []), k])
  return [...y].map(([ad, x]) => ({ ad, l: x }))
}
/** `id`yi `yere`nin yerine koyan yeni sıra. hepsi: o anki sıradaki bütün kimlikler */
export function yeniSira(hepsi: string[], id: string, yere: string | undefined): string[] {
  const yer = yere ? hepsi.indexOf(yere) : -1
  if (yer < 0 || yere === id || !hepsi.includes(id)) return hepsi
  const y = hepsi.filter((x) => x !== id)
  y.splice(yer, 0, id)
  return y
}
