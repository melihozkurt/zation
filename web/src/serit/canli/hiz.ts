// HAREKETLİ ARKA PLANLARIN HIZI: yapılış ve sökülüş ayrı. Değişince çizim kaldığı yerden yeni hızla sürer.
import { useSyncExternalStore } from 'react'

export type Hiz = 'cokyavas' | 'yavas' | 'orta' | 'hizli'
export const HIZLAR: [Hiz, string][] = [['cokyavas', 'Çok yavaş'], ['yavas', 'Yavaş'], ['orta', 'Orta'], ['hizli', 'Hızlı']]
/** sahnenin yavaş hızı (saniyedeki adım) kaçla çarpılır. Hız adım sayısıdır, ekran büyüyünce değişmez */
export const KAT: Record<Hiz, number> = { cokyavas: 0.4, yavas: 1, orta: 3, hizli: 10 }
/** sürekli akan dalganın, şişin ve mekiğin saati */
export const AKIS: Record<Hiz, number> = { cokyavas: 0.1, yavas: 0.2, orta: 0.5, hizli: 1 }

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

/** boşlukta fare arka plana ne yapar */
export type Etki = 'sokor' | 'hizlan' | 'kapali'
export const ETKILER: [Etki, string][] = [['sokor', 'Sök ve ör'], ['hizlan', 'Hızlandır'], ['kapali', 'Kapalı']]
export const IZ_ETKILERI: [Etki, string][] = [['sokor', 'Işık izi'], ['kapali', 'Kapalı']]
const ETKI_KEY = 'zation-arka-fare'
export function etkiOku(): Etki {
  const v = localStorage.getItem(ETKI_KEY)
  return v === 'hizlan' || v === 'kapali' ? v : 'sokor'
}
export function etkiYaz(v: Etki): void {
  try {
    localStorage.setItem(ETKI_KEY, v)
  } catch {
    return
  }
  dinleyen.forEach((f) => f())
}
export const useEtki = (): Etki =>
  useSyncExternalStore(
    (f) => {
      dinleyen.add(f)
      return () => dinleyen.delete(f)
    },
    etkiOku,
  )
