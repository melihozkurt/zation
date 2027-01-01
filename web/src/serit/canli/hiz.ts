// HAREKETLİ ARKA PLANLARIN HIZI: yapılış ve sökülüş ayrı. Değişince çizim kaldığı yerden yeni hızla sürer.
import { useSyncExternalStore } from 'react'

export type Hiz = 'cokyavas' | 'yavas' | 'orta' | 'hizli'
export const HIZLAR: [Hiz, string][] = [['cokyavas', 'Çok yavaş'], ['yavas', 'Yavaş'], ['orta', 'Orta'], ['hizli', 'Hızlı']]
/** sahnenin hızlı süresi kaçla çarpılır: örgü yavaşta ekranı 11 dakikada, çok yavaşta 27 dakikada doldurur */
export const KAT: Record<Hiz, number> = { cokyavas: 20, yavas: 8, orta: 3, hizli: 1 }

export type Yon = 'yap' | 'sok'
const KEY: Record<Yon, string> = { yap: 'zation-arka-hiz', sok: 'zation-arka-sokum' }
const dinleyen = new Set<() => void>()

export function hizOku(y: Yon): Hiz {
  const v = localStorage.getItem(KEY[y])
  return v && Object.hasOwn(KAT, v) ? (v as Hiz) : 'yavas'
}
export function hizYaz(y: Yon, v: Hiz): void {
  try {
    localStorage.setItem(KEY[y], v)
  } catch {
    return
  }
  dinleyen.forEach((f) => f())
}
export const useHiz = (y: Yon): Hiz =>
  useSyncExternalStore(
    (f) => {
      dinleyen.add(f)
      return () => dinleyen.delete(f)
    },
    () => hizOku(y),
  )
