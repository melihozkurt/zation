// KISAYOL VERME KİPİ: ⌘↩ ile ya da Düzenle'deyken satıra basınca başlar; tuşlarla, farenin yan düğmesiyle ya da
// bir ikona iki kez basınca biter. Nerede başlarsa başlasın menünün üstünde yazar.
import { createContext, useContext, useSyncExternalStore } from 'react'
import { ciftTus, dokuzMu, fareBasim, fareTus, tusSil, tusVer, tusYap, tuslariOf, type Tus } from './tus.ts'

/** Düzenle açık mı: açıkken satıra basmak onu çalıştırmaz, kısayol verir. */
export const DuzenKip = createContext(false)
/** Seçilen şey öndeki pencereyi mi değiştirir (Pencereler, Yap), yeni pencerede mi açılır (Aç) */
export const OndeKip = createContext(false)
/** Bir seçenek seçilince menünün yaptığı: kalır, geri döner ya da kapanır (bolumler.ts secinceOf). Menünün dışında hiçbir şey */
export const SecinceKip = createContext<() => void>(() => {})
export const useTusKip = (): boolean => useContext(DuzenKip)

export type Kayit = { id: string; not: string; /** kısayol verildi; bir an gösterilir */ bitti?: boolean; /** kısayol bu komuttan alındı */ eski?: string }
let kayit: Kayit | null = null
let kayitSil = 0
const kayitDinle = new Set<() => void>()
const kayitYaz = (x: Kayit | null) => {
  kayit = x
  kayitDinle.forEach((f) => f())
}
const dinle = (ac: boolean) => {
  const f = ac ? window.addEventListener : window.removeEventListener
  f('keydown', kayitTus as EventListener, true)
  f('mousedown', kayitFare as EventListener, true)
  f('click', kayitIkon as EventListener, true)
  f('dblclick', kayitIkon as EventListener, true)
}
export function kayitBirak(): void {
  clearTimeout(kayitSil)
  dinle(false)
  if (kayit) kayitYaz(null)
}
/** Kısayolu verir ve kipi bitirir. */
function bitir(t: Tus): void {
  if (!kayit) return
  const { id } = kayit
  if (dokuzMu(id) && !/^Digit[1-9]$/.test(t.c)) return kayitYaz({ ...kayit, not: 'Bir sayıyla birlikte: ⌘1 gibi' })
  const eski = tusVer(id, t)
  dinle(false)
  kayitYaz({ id, not: '', bitti: true, eski })
  kayitSil = window.setTimeout(() => kayitYaz(null), eski ? 3200 : 1600)
}
const dur = (e: Event) => {
  e.preventDefault()
  e.stopImmediatePropagation()
}
function kayitTus(e: KeyboardEvent): void {
  dur(e)
  if (!kayit) return
  if (e.key === 'Escape') return kayitBirak()
  if (e.key === 'Backspace' && !e.metaKey && !e.ctrlKey) {
    // sondan başlayarak siler
    const son = tuslariOf(kayit.id).at(-1)
    if (son) tusSil(son)
    return
  }
  const t = tusYap(e)
  if (t === 'bekle') return
  if (t === 'yetersiz') return kayitYaz({ ...kayit, not: '⌘ ya da ⌃ ile birlikte' })
  if (t === 'dolu') return kayitYaz({ ...kayit, not: 'Bu tuş dolu' })
  bitir(t)
}
function kayitFare(e: MouseEvent): void {
  if (!fareBasim(e)) return
  dur(e)
  bitir(fareTus(e))
}
/** Kip açıkken ikonlar çalışmaz: iki kez basılınca o ikonun çift basışı verilir. */
function kayitIkon(e: MouseEvent): void {
  const x = e.target instanceof Element ? e.target.closest<HTMLElement>('[data-cift]') : null
  if (!x) return
  dur(e)
  if (e.type === 'dblclick') bitir(ciftTus(x.dataset.cift!, x.dataset.ciftAd!))
}
export function kayitAc(id: string): void {
  kayitBirak()
  dinle(true)
  kayitYaz({ id, not: '' })
}
export function useKayit(): Kayit | null {
  return useSyncExternalStore(
    (f) => {
      kayitDinle.add(f)
      return () => void kayitDinle.delete(f)
    },
    () => kayit,
  )
}
