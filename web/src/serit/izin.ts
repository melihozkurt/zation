// SİTE İZİNLERİ: herkes için bir varsayılan, bir siteye özel istisnalar. Site verilen değeri söylemezse varsayılanı kullanır.
// Kapalı izin sayfaya hiç verilmez (çerçevenin allow ve sandbox'ı); açıkken kamera, mikrofon ve konumu tarayıcı yine kendi sorar.
import { useSyncExternalStore } from 'react'

export type Izin = 'kamera' | 'mikrofon' | 'konum' | 'acilir' | 'js'
export type Izinler = Record<Izin, boolean>
export type Kayit = { varsayilan: Partial<Izinler>; siteler: Record<string, Partial<Izinler>> }
/** [kimlik, ad, açıkken yazılan, hazır değeri] */
export const IZINLER: [Izin, string, string, boolean][] = [
  ['kamera', 'Kamera', 'Sorsun', true],
  ['mikrofon', 'Mikrofon', 'Sorsun', true],
  ['konum', 'Konum', 'Sorsun', true],
  ['acilir', 'Açılır pencere', 'Açık', true],
  ['js', 'JavaScript', 'Açık', true],
]
export const IZIN_ANAHTAR = 'zation-izin'

const nesne = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x)
const suz = (x: unknown): Partial<Izinler> => (nesne(x) ? Object.fromEntries(IZINLER.flatMap(([k]) => (typeof x[k] === 'boolean' ? [[k, x[k]]] : []))) : {})
const siteMi = (h: string): boolean => /^[a-z0-9.-]+$/i.test(h)
export function izinOku(ham: string | null): Kayit {
  try {
    const x = JSON.parse(ham || '{}') as unknown
    if (!nesne(x)) return { varsayilan: {}, siteler: {} }
    const siteler = nesne(x.siteler) ? Object.entries(x.siteler).filter(([h]) => siteMi(h)).map(([h, y]) => [h, suz(y)] as const).filter(([, y]) => Object.keys(y).length) : []
    return { varsayilan: suz(x.varsayilan), siteler: Object.fromEntries(siteler) }
  } catch {
    return { varsayilan: {}, siteler: {} }
  }
}
/** O sitede geçerli olanlar */
export const izinCoz = (k: Kayit, site: string): Izinler =>
  Object.fromEntries(IZINLER.map(([i, , , ilk]) => [i, (Object.hasOwn(k.siteler, site) ? k.siteler[site][i] : undefined) ?? k.varsayilan[i] ?? ilk])) as Izinler
/** undefined: varsayılana döner. İstisnası kalmayan site listeden düşer */
export function siteYaz(k: Kayit, site: string, i: Izin, v: boolean | undefined): Kayit {
  if (!siteMi(site)) return k
  const y = suz({ ...(Object.hasOwn(k.siteler, site) ? k.siteler[site] : {}), [i]: v })
  const { [site]: _, ...kalan } = k.siteler
  return { ...k, siteler: Object.keys(y).length ? { ...kalan, [site]: y } : kalan }
}
/** Çerçevenin izinleri */
export const cerceveIzin = (x: Izinler): { allow: string; sandbox: string } => ({
  allow: [x.kamera && 'camera', x.mikrofon && 'microphone', x.konum && 'geolocation', 'fullscreen', 'clipboard-write'].filter(Boolean).join('; '),
  sandbox: ['allow-same-origin', 'allow-forms', x.js && 'allow-scripts', x.acilir && 'allow-popups'].filter(Boolean).join(' '),
})

const depo = typeof localStorage === 'undefined' ? null : localStorage
let kayit = izinOku(depo?.getItem(IZIN_ANAHTAR) ?? null)
/** gizli pencerelerde verilenler: diske yazılmaz, uygulama kapanınca unutulur */
let gizliKayit: Kayit['siteler'] = {}
let ikisi: { acik: Kayit; gizli: Kayit } = { acik: kayit, gizli: kayit }
const dinleyen = new Set<() => void>()
function yay() {
  ikisi = { acik: kayit, gizli: { ...kayit, siteler: gizliKayit } }
  dinleyen.forEach((f) => f())
}
yay()
const yaz = (k: Kayit) => {
  kayit = k
  try {
    depo?.setItem(IZIN_ANAHTAR, JSON.stringify(k))
  } catch {
    /* bu oturumda kalır */
  }
  yay()
}
export const varsayilanVer = (i: Izin, v: boolean): void => yaz({ ...kayit, varsayilan: { ...kayit.varsayilan, [i]: v } })
export function siteVer(site: string, i: Izin, v: boolean | undefined, gizli = false): void {
  if (!gizli) return yaz(siteYaz(kayit, site, i, v))
  gizliKayit = siteYaz({ varsayilan: {}, siteler: gizliKayit }, site, i, v).siteler
  yay()
}
export const siteSil = (site: string): void => yaz({ ...kayit, siteler: Object.fromEntries(Object.entries(kayit.siteler).filter(([h]) => h !== site)) })
const abone = (f: () => void) => {
  dinleyen.add(f)
  return () => void dinleyen.delete(f)
}
export const useIzin = (gizli = false): Kayit => useSyncExternalStore(abone, () => (gizli ? ikisi.gizli : ikisi.acik))
