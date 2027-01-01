// MENÜNÜN DİZİLİŞİ: üç bölge. Üstte: menü açılınca görünen parçalar · Altta: aşağı kaydırınca gelenler · kalanlar: yalnız Kısımlar'da duran, grupları içinde.
// Alanlar, Hızlı erişim, Pencereler ve Öneriler hep ilk iki bölgededir; öteki kısımlar kullanıcı koyunca oraya girer ve bir parça gibi içi açık durur. Saf modül: testte denenir.
import type { Bolme } from './duzenek.ts'
import { ALANLAR_YER, KISIMLAR_YER, ONERI_YER, SABIT_AD, VAZGECILMEZ } from './kalip.ts'

export type Dizilim = { ust: string[]; alt: string[] }
export type Bolge = keyof Dizilim | 'yok'
export const BOLGE: [Bolge, string][] = [['ust', 'Üstte'], ['alt', 'Altta'], ['yok', 'Yok']]
export const ILK_DIZILIM: Dizilim = { ust: [ALANLAR_YER, VAZGECILMEZ, 'sekme'], alt: [ONERI_YER] }
/** Menünün kendi parçası: bölgelerden çıkmaz, yalnız yeri değişir ya da gizlenir */
export const parcaMi = (id: string): boolean => Object.hasOwn(SABIT_AD, id)
/** Bölgeye konabilir: basınca çalışan işlevin içi yoktur, konmaz */
export const konur = (id: string): boolean => !id.startsWith('is:') && !id.startsWith('@') && id !== KISIMLAR_YER

/** Her parça tam bir kez durur; eksik kalan kendi bölgesinin sonuna girer */
function tamamla(ust: string[], alt: string[]): Dizilim {
  const gorulen = new Set<string>()
  const al = (l: string[]) => l.filter((id) => konur(id) && !gorulen.has(id) && gorulen.add(id))
  const y = { ust: al(ust), alt: al(alt) }
  for (const b of ['ust', 'alt'] as const) y[b].push(...ILK_DIZILIM[b].filter((id) => !gorulen.has(id)))
  return y
}
/** Yirmi beşinci sürümden önce menüde Son kapatılanlar ve Son açılanlar dururdu: yerlerine Öneriler geçti */
const ESKI_YER = ['~son', '~acik']
export function dizilimOku(x: unknown): Dizilim {
  const dizi = (y: unknown) => (Array.isArray(y) ? y.filter((z): z is string => typeof z === 'string').map((z) => (ESKI_YER.includes(z) ? ONERI_YER : z)) : [])
  const y = (x ?? {}) as Partial<Dizilim>
  return x && typeof x === 'object' ? tamamla(dizi(y.ust), dizi(y.alt)) : ILK_DIZILIM
}
export const bolgesi = (d: Dizilim, id: string): Bolge => (d.ust.includes(id) ? 'ust' : d.alt.includes(id) ? 'alt' : 'yok')
export const konanlar = (d: Dizilim): string[] => [...d.ust, ...d.alt]
export function bolgeyeKoy(d: Dizilim, id: string, b: Bolge): Dizilim {
  if (bolgesi(d, id) === b) return d
  const y = { ust: d.ust.filter((x) => x !== id), alt: d.alt.filter((x) => x !== id) }
  return b === 'yok' ? tamamla(y.ust, y.alt) : tamamla(b === 'ust' ? [...y.ust, id] : y.ust, b === 'alt' ? [id, ...y.alt] : y.alt)
}

/** Düzenleme ekranında bölgeler de birer gruptur: kısımların kendi gruplarından sonra, yerleri sabit */
const ON = '~bolge:'
export const bolgeMi = (grup: string): boolean => grup.startsWith(ON)
export function dizilimBolme(d: Dizilim, gruplar: Bolme[]): Bolme[] {
  const konan = new Set(konanlar(d))
  return [...gruplar.map((g) => ({ ...g, l: g.l.filter((id) => !konan.has(id)) })), { id: ON + 'ust', ad: 'Menüde üstte', l: d.ust }, { id: ON + 'alt', ad: 'Menüde altta', l: d.alt }]
}
/** Sürüklemenin sonucu. Gruba bırakılan parça ve bölgeye bırakılan işlev geri döner: ilki bölgesine, ikincisi grubuna.
 *  Bölgeye giren kısmın grubu değişmez; ayarlarını oradan almayı sürdürür */
export function dizilimAyir(b: Bolme[], gruplar: Bolme[]): { dizilim: Dizilim; kisimBol: Bolme[] } {
  const al = (k: string) => b.find((g) => g.id === ON + k)?.l ?? []
  const dizilim = tamamla(al('ust'), al('alt'))
  const konan = new Set(konanlar(dizilim))
  const eskiEv = (id: string) => gruplar.find((g) => g.l.includes(id))?.id
  const donen = [...al('ust'), ...al('alt'), ...konan].filter((id, i, l) => !parcaMi(id) && l.indexOf(id) === i)
  return { dizilim, kisimBol: b.filter((g) => !bolgeMi(g.id)).map((g) => ({ ...g, l: [...g.l.filter((id) => !parcaMi(id) && !konan.has(id)), ...donen.filter((id) => eskiEv(id) === g.id)] })) }
}
