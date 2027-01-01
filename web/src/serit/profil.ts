// PROFİLLER: her profilin siteleri ayrı çerez ve girişlerle açılır (web.rs: profile_identifier). Pencere açıldığı profilde kalır (Pane.profil).
// Varsayılan'ın kimliği yoktur. Geçmiş, sık kullanılanlar ve okuma listesi ortaktır.
import { useSyncExternalStore } from 'react'

export type Profil = { id: string; ad: string }
const KEY = 'zation-profil'
let liste: Profil[] = (() => {
  try {
    const x: unknown = JSON.parse(localStorage.getItem(KEY) || '[]')
    return Array.isArray(x) ? (x as Profil[]).filter((p) => /^[0-9a-f]{32}$/.test(p?.id) && typeof p.ad === 'string') : []
  } catch {
    return []
  }
})()
const dinle = new Set<() => void>()
const yaz = (l: Profil[]) => {
  liste = l
  try {
    localStorage.setItem(KEY, JSON.stringify(l))
  } catch {
    /* bu oturumda kalır */
  }
  dinle.forEach((f) => f())
}
export const useProfiller = (): Profil[] =>
  useSyncExternalStore(
    (f) => {
      dinle.add(f)
      return () => void dinle.delete(f)
    },
    () => liste,
  )
export const profilAdi = (id?: string): string => liste.find((p) => p.id === id)?.ad ?? 'Varsayılan'
export function profilEkle(): string {
  const id = crypto.randomUUID().replaceAll('-', '')
  yaz([...liste, { id, ad: `Profil ${liste.length + 2}` }])
  return id
}
export const profilAd = (id: string, ad: string): void => yaz(liste.map((p) => (p.id === id ? { ...p, ad } : p)))
export const profilCikar = (id: string): void => yaz(liste.filter((p) => p.id !== id))
