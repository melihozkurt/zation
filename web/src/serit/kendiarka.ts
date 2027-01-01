// KENDİ ARKA PLANLARI: kullanıcının yaptığı ya da fotoğraftan eklediği arka planlar. Kayıt ve css burada; biçimi ve denetimi tema.ts'te.
import { useSyncExternalStore } from 'react'
import { kendiCss, kendiOku, type KendiArka } from './tema.ts'

const KEY = 'zation-arkalar'
/** tarayıcının kaydı küçüktür: fotoğraflar açık pencerelerin kaydına yer bıraksın */
const SINIR = 1_600_000
const dinleyen = new Set<() => void>()
const bicim = typeof document === 'undefined' ? null : document.head.appendChild(document.createElement('style'))
let liste: KendiArka[] = []
try {
  liste = kendiOku(JSON.parse(localStorage.getItem(KEY) || '[]'))
} catch {
  /* bozuk kayıt: boş başlar */
}
const ciz = () => bicim && (bicim.textContent = kendiCss(liste))
ciz()
export const kendiSimdi = (): KendiArka[] => liste
/** Yer yoksa değiştirmez, false döner */
export function kendiYaz(l: KendiArka[]): boolean {
  const y = JSON.stringify(l)
  if (y.length > SINIR && l.length >= liste.length) return false
  try {
    localStorage.setItem(KEY, y)
  } catch {
    return false
  }
  liste = l
  ciz()
  dinleyen.forEach((f) => f())
  return true
}
export const useKendiArka = (): KendiArka[] =>
  useSyncExternalStore(
    (f) => {
      dinleyen.add(f)
      return () => dinleyen.delete(f)
    },
    () => liste,
  )
export const kendiId = (): KendiArka['id'] => `kendi-${Date.now().toString(36)}`

/** Fotoğrafı ekrana yetecek boya küçültür; koyu mu açık mı olduğuna ve renklerine bakar */
export async function fotodan(f: File): Promise<KendiArka | null> {
  const r = await createImageBitmap(f).catch(() => null)
  if (!r) return null
  const o = Math.min(1, 1920 / Math.max(r.width, r.height))
  const t = document.createElement('canvas')
  t.width = Math.round(r.width * o)
  t.height = Math.round(r.height * o)
  const c = t.getContext('2d')
  if (!c) return null
  c.drawImage(r, 0, 0, t.width, t.height)
  let resim = ''
  for (const k of [0.82, 0.7, 0.55, 0.4]) {
    resim = t.toDataURL('image/jpeg', k)
    if (resim.length < 520_000) break
  }
  c.drawImage(r, 0, 0, 3, 1)
  const p = c.getImageData(0, 0, 3, 1).data
  const renk = [0, 4, 8].map((i) => '#' + [p[i], p[i + 1], p[i + 2]].map((v) => v.toString(16).padStart(2, '0')).join('')) as KendiArka['renk']
  const isik = [0, 4, 8].reduce((n, i) => n + 0.3 * p[i] + 0.59 * p[i + 1] + 0.11 * p[i + 2], 0) / 3
  r.close()
  return { id: kendiId(), ad: f.name.replace(/\.[^.]+$/, '').slice(0, 40) || 'Fotoğraf', renk, mod: isik > 140 ? 'light' : 'dark', resim }
}
