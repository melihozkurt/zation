// Komut listesi, çubuğun dışındaki yerler için (boş pencere). Çubuk (Kabuk.tsx) yazar.
import { useSyncExternalStore } from 'react'
import type { Komut } from './komut.ts'

let son: Komut[] = []
const dinle = new Set<() => void>()
export function komlarYaz(l: Komut[]): void {
  son = l
  dinle.forEach((f) => f())
}
export const useKomlar = (): Komut[] =>
  useSyncExternalStore(
    (f) => {
      dinle.add(f)
      return () => dinle.delete(f)
    },
    () => son,
  )
