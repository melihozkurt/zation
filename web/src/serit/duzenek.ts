// DÜZENEK: bölümlere ayrılmış liste. Menünün kısımları da çubuğun iki yanı da bununla düzenlenir: bölüm ekle, adını ver, sırala, bir şeyi başka bölüme taşı, ikonunu değiştir.
// Yeni bir şey eklenince (yeni sürüm, kullanıcı ya da bir yapay zekâ) `yerlestir` onu kendi bölümüne koyar; kullanıcının düzeni bozulmaz. Saf modül: testte denenir.
import { P } from './data.ts'
import { menuTasi } from './menu.ts'

export type Bolme = { id: string; ad: string; l: string[]; /** çubukta: sağ yanda */ sag?: boolean }

export const emojiMi = (x: unknown): x is string => typeof x === 'string' && x.length <= 16 && /\p{Extended_Pictographic}|\p{Regional_Indicator}/u.test(x) && !/[\w<>&\s]/.test(x)
/** İkon olarak yazılabilen: tablodaki bir simge ya da emoji */
export const ikonOlur = (x: unknown): x is string => typeof x === 'string' && (Object.hasOwn(P, x) || emojiMi(x))

const nesne = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x)
/** Kayıttan okur: kalıba uymayan alınmaz. */
export const bolmeOku = (x: unknown): Bolme[] =>
  Array.isArray(x)
    ? x.flatMap((g) => (nesne(g) && typeof g.id === 'string' && g.id && Array.isArray(g.l) ? [{ id: g.id, ad: typeof g.ad === 'string' ? g.ad : '', l: g.l.filter((y): y is string => typeof y === 'string'), ...(g.sag === true && { sag: true }) }] : []))
    : []
export const ikonlarOku = (x: unknown): Record<string, string> => (nesne(x) ? Object.fromEntries(Object.entries(x).filter((y): y is [string, string] => ikonOlur(y[1]))) : {})

/** Var olan her şey tam bir bölümde durur. Kayıtta olmayan (yeni gelen) kendi evine, orada da doğal komşusunun ardına girer; evi silinmişse komşusunun yanına. */
export function yerlestir(b: Bolme[], hepsi: string[], evi: (id: string) => string): Bolme[] {
  const gorulen = new Set<string>()
  const y = b.map((g) => ({ ...g, l: g.l.filter((x) => hepsi.includes(x) && !gorulen.has(x) && gorulen.add(x)) }))
  hepsi.forEach((id, i) => {
    if (gorulen.has(id) || !y.length) return
    gorulen.add(id)
    const komsu = hepsi.slice(0, i).reverse().find((x) => evi(x) === evi(id))
    const g = y.find((x) => x.id === evi(id)) ?? y.find((x) => !!komsu && x.l.includes(komsu)) ?? y[0]
    const yer = komsu ? g.l.indexOf(komsu) : -1
    g.l.splice(yer < 0 ? g.l.length : yer + 1, 0, id)
  })
  return y
}

/** Listede bölüm başlığının kimliği */
export const basId = (g: string): string => '#' + g
/** Sürüklenen satır `yere`nin yerine geçer. Başlığın üstünden geçen öteki bölüme girer; başlık tutulduysa bölüm bütünüyle taşınır. */
export function bolmeTasi(b: Bolme[], id: string, yere: string | undefined): Bolme[] {
  if (!yere || yere === id) return b
  if (id.startsWith('#')) {
    const hedef = yere.startsWith('#') ? yere.slice(1) : b.find((g) => g.l.includes(yere))?.id
    return menuTasi(b.map((g) => g.id), id.slice(1), hedef).map((x) => b.find((g) => g.id === x)!)
  }
  const y = b.map((g): Bolme => ({ ...g, l: [] }))
  let i = 0
  for (const x of menuTasi(b.flatMap((g) => [basId(g.id), ...g.l]), id, yere)) {
    if (x.startsWith('#')) i = y.findIndex((g) => basId(g.id) === x)
    else y[i].l.push(x)
  }
  return y
}
/** Bölüm kalkar, içindekiler bir üstteki (yoksa alttaki) bölüme geçer. Son bölüm kalkmaz. */
export function bolmeSil(b: Bolme[], id: string): Bolme[] {
  const i = b.findIndex((g) => g.id === id)
  if (i < 0 || b.length < 2) return b
  const y = b.filter((g) => g.id !== id)
  const j = Math.max(0, i - 1)
  return y.map((g, n) => (n === j ? { ...g, l: i ? [...g.l, ...b[i].l] : [...b[i].l, ...g.l] } : g))
}
/** Verilenler sona: düzenleme ekranında Gizlenenler */
export const sonaAl = <T,>(l: T[], gizli: Set<string>, id: (x: T) => string = String): T[] => [...l.filter((x) => !gizli.has(id(x))), ...l.filter((x) => gizli.has(id(x)))]
export const bolmeYeni = (b: Bolme[], sag = false): Bolme[] => [...b, { id: 'b' + Date.now().toString(36), ad: 'Yeni grup', l: [], ...(sag && { sag }) }]

/** Yan yana duran grupların kaçı sığar: adaya yakın olandan başlar, sığmayan ve ötesi çizilmez. en: grupların genişliği, yakından uzağa */
export function siganlar(en: number[], yer: number, ara = 8): number {
  let t = 0
  for (const [i, x] of en.entries()) {
    t += x + (i ? ara : 0)
    if (t > yer) return i
  }
  return en.length
}

/** FAREYLE GELENLER: çubuğun bir grubunda her zaman görünenlerin altında bir ayraç, onun altında yalnız fare gelince görünenler durur. Ayraç da listede bir satırdır: üstünden geçirmek yeter. */
export const ayracId = (g: string): string => '~f:' + g
export const ayracMi = (id: string): boolean => id.startsWith('~f:')
export const fareAyir = (b: Bolme[], fare: string[]): Bolme[] => b.map((g) => ({ ...g, l: [...g.l.filter((x) => !fare.includes(x)), ayracId(g.id), ...g.l.filter((x) => fare.includes(x))] }))
/** Ayraçlı listeden geri: gruplar ve yalnız fareyle görünenler. Ayracını yitirmiş grupta (birleşince) sonuncusu geçerlidir */
export function fareBirles(b: Bolme[]): { b: Bolme[]; fare: string[] } {
  const fare: string[] = []
  const y = b.map((g) => {
    const i = g.l.findLastIndex(ayracMi)
    if (i >= 0) fare.push(...g.l.slice(i + 1))
    return { ...g, l: g.l.filter((x) => !ayracMi(x)) }
  })
  return { b: y, fare }
}
