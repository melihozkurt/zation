// KULLANICININ FİRMALARI VE PROJELERİ: hazır tabloya (data.ts FIRMS) eklenir, arayüzün geri kalanı aradaki farkı bilmez. Tarayıcıda saklanır.
// Silinen firma tabloda gizli durur (sayılmaz ama adıyla bulunur): ona ait açık bir pencere varken hiçbir yer boşa düşmez; sonraki açılışta hiç yoktur.
import { useSyncExternalStore } from 'react'
import type { Dev, Firm } from './data.ts'

export type EkFirma = { id: string; n: string; c: string }
export type EkProje = EkFirma & { fm: string }
export type Ek = { firmalar: EkFirma[]; projeler: EkProje[] }
type Tablo = Record<string, Firm>
export const EK_ANAHTAR = 'zation-firma'
const RENKLER = ['#7C5CFA', '#0F8A6A', '#C2620C', '#D6336C', '#1971C2', '#5F3DC4', '#2B8A3E', '#A61E4D']
/** yeni firma işe bunlarla başlar; gerisi kendi sayfasından açılır */
const ARACLAR = ['gorev', 'takvim', 'sohbet', 'dosya', 'firmam', 'hr', 'erisim', 'plan']
const EN = 40

const parcaMi = (x: unknown): x is EkFirma => {
  const y = x as Partial<EkFirma> | null
  return !!y && typeof y.id === 'string' && /^[a-z0-9]+$/.test(y.id) && typeof y.n === 'string' && !!y.n.trim() && typeof y.c === 'string' && /^#[0-9a-f]{6}$/i.test(y.c)
}
export function ekOku(ham: string | null): Ek {
  try {
    const x = JSON.parse(ham || '{}') as { firmalar?: unknown; projeler?: unknown }
    const l = (y: unknown) => (Array.isArray(y) ? y.filter(parcaMi) : [])
    return { firmalar: l(x.firmalar), projeler: (l(x.projeler) as EkProje[]).filter((y) => typeof y.fm === 'string') }
  } catch {
    return { firmalar: [], projeler: [] }
  }
}
const firmaYap = (x: EkFirma): Firm => ({ n: x.n, c: x.c, on: '#fff', role: 'intendant', tools: [...ARACLAR], fav: ['home'], devs: [], ek: true })
const projeYap = (x: EkProje): Dev => ({ id: x.id, c: x.c, on: '#fff', n: x.n, i: 'folder', d: 'Yeni proje', k: 'Proje', ui: true, ek: true })
/** Tabloyu eklerle aynı hâle getirir: eklenen girer, adı değişen değişir, silinen çıkar */
export function ekKat(t: Tablo, ek: Ek): void {
  for (const [id, f] of Object.entries(t)) if (f.ek && !ek.firmalar.some((x) => x.id === id)) Object.defineProperty(t, id, { value: f, enumerable: false, configurable: true, writable: true })
  for (const x of ek.firmalar) if (!Object.keys(t).includes(x.id)) Object.defineProperty(t, x.id, { value: firmaYap(x), enumerable: true, configurable: true, writable: true })
  else if (t[x.id].ek) t[x.id].n = x.n
  for (const [id, f] of Object.entries(t)) f.devs = [...f.devs.filter((d) => !d.ek), ...ek.projeler.filter((x) => x.fm === id).map(projeYap)]
}

let tablo: Tablo = {}
let ek: Ek = { firmalar: [], projeler: [] }
let surum = 0
const dinleyen = new Set<() => void>()
/** data.ts tabloyu kurunca bir kez çağırır */
export function ekKur(t: Tablo): void {
  tablo = t
  try {
    ek = ekOku(typeof localStorage === 'undefined' ? null : localStorage.getItem(EK_ANAHTAR))
  } catch {
    /* saklanamıyorsa yalnız hazır olanlar */
  }
  ekKat(tablo, ek)
}
function yaz(y: Ek): void {
  ek = y
  ekKat(tablo, ek)
  surum++
  try {
    localStorage.setItem(EK_ANAHTAR, JSON.stringify(ek))
  } catch {
    /* bu oturumda yine çalışır */
  }
  dinleyen.forEach((f) => f())
}
/** firma ya da proje eklendi, adı değişti ya da silindi: sayıya bağlı olan yeniden kurulur */
export const useEk = (): number => useSyncExternalStore((f) => (dinleyen.add(f), () => void dinleyen.delete(f)), () => surum)

const yeniId = (on: string): string => on + Math.random().toString(36).slice(2, 9)
const adTemiz = (n: string): string => n.trim().replace(/\s+/g, ' ').slice(0, EN)
const renk = (): string => RENKLER[(ek.firmalar.length + ek.projeler.length) % RENKLER.length]
/** Yeni firmanın kimliği; ad boşsa eklenmez */
export function firmaEkle(ad: string): string | null {
  const n = adTemiz(ad)
  if (!n) return null
  const id = yeniId('f')
  yaz({ ...ek, firmalar: [...ek.firmalar, { id, n, c: renk() }] })
  return id
}
export function projeEkle(fm: string, ad: string): string | null {
  const n = adTemiz(ad)
  if (!n || !tablo[fm]) return null
  const id = yeniId('p')
  yaz({ ...ek, projeler: [...ek.projeler, { fm, id, n, c: renk() }] })
  return id
}
/** Kısmın kimliğinden (`arac:<firma>`, `proje:<firma>:<proje>`): kullanıcının eklediği mi */
export const ekBul = (kisim: string): { tur: 'firma' | 'proje'; n: string; fm: string; id: string } | undefined => {
  const [t, fm, id] = kisim.split(':')
  const x = t === 'arac' ? ek.firmalar.find((y) => y.id === fm) : t === 'proje' ? ek.projeler.find((y) => y.fm === fm && y.id === id) : undefined
  return x && { tur: t === 'arac' ? 'firma' : 'proje', n: x.n, fm, id: x.id }
}
export function ekAdla(kisim: string, ad: string): void {
  const x = ekBul(kisim)
  const n = adTemiz(ad)
  if (!x || !n) return
  const l = <X extends EkFirma>(y: X[]) => y.map((z) => (z.id === x.id ? { ...z, n } : z))
  yaz(x.tur === 'firma' ? { ...ek, firmalar: l(ek.firmalar) } : { ...ek, projeler: l(ek.projeler) })
}
/** Firma silinince projeleri de gider */
export function ekSil(kisim: string): void {
  const x = ekBul(kisim)
  if (x) yaz(x.tur === 'firma' ? { firmalar: ek.firmalar.filter((y) => y.id !== x.id), projeler: ek.projeler.filter((y) => y.fm !== x.id) } : { ...ek, projeler: ek.projeler.filter((y) => y.id !== x.id) })
}
