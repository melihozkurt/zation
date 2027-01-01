// Kısayol bölümlerinin görünüm ayarları (alan başına): Picker ve Tarayıcı birlikte kullanır.
import { useSyncExternalStore } from 'react'

/** Bölüm görünümü (her alan için ayrı saklanır): başlık yazısı, yanındaki çizgi ve gruplama.
 *  Yazı ve çizgi ikisi de kapalıysa bölüm başlığı hiç çizilmez. Gruplama kapalıysa bölümler arasında boşluk kalmaz,
 *  her şey tek bir liste ya da ızgara olur. gor: bölümlerin kendi görünümü (Düzenle'den seçilir); yoksa üstteki seçim geçer. */
export type BolumAyar = { grup: boolean; baslik: boolean; yazi: boolean; cizgi: boolean; gor?: Record<string, 'l' | 'i'>; v?: 'k' | 'l' | 'i'; /** gizlenen bölümler (Düzenle'den) */ gizli?: string[] }
const BOLUM_ILK: BolumAyar = { grup: true, baslik: true, yazi: true, cizgi: true }
const BOLUM_KEY = 'zation-bolum'
const bolumOku = (): Record<string, BolumAyar> => {
  try {
    return JSON.parse(localStorage.getItem(BOLUM_KEY) || '{}')
  } catch {
    return {}
  }
}
let bolumHepsi = bolumOku()
const bolumDinle = new Set<() => void>()
function bolumYaz(k: string, x: Partial<BolumAyar>) {
  bolumHepsi = { ...bolumHepsi, [k]: { ...BOLUM_ILK, ...bolumHepsi[k], ...x } }
  try {
    localStorage.setItem(BOLUM_KEY, JSON.stringify(bolumHepsi))
  } catch {
    /* bu oturumda kalır */
  }
  bolumDinle.forEach((f) => f())
}
export function useBolum(k: string): [BolumAyar, (x: Partial<BolumAyar>) => void] {
  const h = useSyncExternalStore(
    (f) => {
      bolumDinle.add(f)
      return () => bolumDinle.delete(f)
    },
    () => bolumHepsi,
  )
  return [{ ...BOLUM_ILK, ...h[k] }, (x) => bolumYaz(k, x)]
}
/** Üstteki Liste / İkon seçilince bölümlerin kendi görünümleri silinir: hepsi o görünüme geçer. */
export const bolumGorSifirla = (k: string): void => bolumYaz(k, { gor: {} })

/** Son seçilen Liste / İkon: Düzenle açıkken bölümlerin görünümü buna göre gösterilir. */
let sonGor: 'l' | 'i' = 'l'
export const sonGorunum = (v: 'l' | 'i' | 'k' | 'd'): 'l' | 'i' => (v === 'd' || v === 'k' ? sonGor : (sonGor = v))

