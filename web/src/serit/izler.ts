// İzler: gezilen adresler (Geçmiş) ve indirilen dosyalar. Bu bilgisayarda saklanır; gizli sekmeler buraya hiç yazılmaz.
import { useSyncExternalStore } from 'react'
import { BASLA, type Pane } from './model.ts'

function depo<V>(anahtar: string): { oku: () => V[]; yaz: (v: V[]) => void; useListe: () => V[] } {
  let l: V[] = []
  try {
    const x: unknown = JSON.parse(localStorage.getItem(anahtar) || '[]')
    if (Array.isArray(x)) l = x as V[]
  } catch {
    /* boş başlar */
  }
  const dinle = new Set<() => void>()
  const oku = () => l
  return {
    oku,
    yaz: (v) => {
      l = v
      try {
        localStorage.setItem(anahtar, JSON.stringify(v))
      } catch {
        /* bu oturumda kalır */
      }
      dinle.forEach((f) => f())
    },
    useListe: () =>
      useSyncExternalStore((f) => {
        dinle.add(f)
        return () => void dinle.delete(f)
      }, oku),
  }
}

/** t: son gidiş zamanı; 0 = bu liste tutulmadan önce gezilmiş */
export type Ziyaret = { u: string; n?: string; t: number }
const gecmis = depo<Ziyaret>('zation-gecmis')
export const useZiyaret = gecmis.useListe
export const ziyaretSil = (u: string): void => gecmis.yaz(gecmis.oku().filter((x) => x.u !== u))
/** Bu andan sonra gezilenleri siler (0: hepsi). */
export const gecmisSil = (once: number): void => gecmis.yaz(once ? gecmis.oku().filter((x) => x.t < once) : [])

/** sekmenin en son yazılan adresi ve başlığı */
const son = new Map<string, string>()
let ilk = true
/** Sekmelerin adresi değiştikçe geçmişe yazar (en yenisi başta, her adres bir kez).
 *  tut: kapalıysa hiçbir şey yazılmaz, yalnız görüldüğü bilinir: yeniden açılınca o sırada açık olanlar geçmişe düşmez. */
export function ziyaretIsle(panes: Pane[], kapali: Pane[], tut = true): void {
  let l = gecmis.oku()
  const bas = l
  const ekle = (u: string, t: number, n?: string) => {
    const eski = l.find((x) => x.u === u)
    // açılışta zaten açık olan sayfalar yeni ziyaret sayılmaz
    if (eski && !t) return
    const y: Ziyaret = { u, t, ...((n || eski?.n) && { n: n || eski?.n }) }
    l = t ? [y, ...l.filter((x) => x !== eski)] : [...l, y]
  }
  if (ilk) for (const p of [...panes, ...kapali]) if (p.kind === 'web' && !p.gizli) for (const u of [...p.hist].reverse()) if (u && u !== BASLA) ekle(u, 0)
  for (const p of panes) {
    if (p.kind !== 'web' || p.gizli || !p.ref || p.ref === BASLA) continue
    const k = p.ref + '\n' + (p.baslik ?? '')
    const eski = son.get(p.id)
    if (eski === k) continue
    son.set(p.id, k)
    if (eski?.startsWith(p.ref + '\n')) l = l.map((x) => (x.u === p.ref && p.baslik ? { ...x, n: p.baslik } : x))
    else ekle(p.ref, ilk ? 0 : Date.now())
  }
  ilk = false
  if (tut && l !== bas) gecmis.yaz(l.slice(0, 400))
}

export type Indirilen = { url: string; yol: string; t: number; hal: 'iniyor' | 'tamam' | 'olmadi' }
const indirilen = depo<Indirilen>('zation-indirilen')
// yarıda kalan indirme uygulama kapanınca biter
if (indirilen.oku().some((x) => x.hal === 'iniyor')) indirilen.yaz(indirilen.oku().map((x) => (x.hal === 'iniyor' ? { ...x, hal: 'olmadi' } : x)))
export const useIndirilen = indirilen.useListe
export const indirBasla = (url: string, yol: string): void => indirilen.yaz([{ url, yol, t: Date.now(), hal: 'iniyor' } as Indirilen, ...indirilen.oku()].slice(0, 100))
export function indirBitti(url: string, tamam: boolean): void {
  // aynı adres iki kez iniyorsa önce başlayan önce biter
  const l = indirilen.oku()
  const i = l.findLastIndex((x) => x.url === url && x.hal === 'iniyor')
  if (i >= 0) indirilen.yaz(l.map((x, j) => (j === i ? { ...x, hal: tamam ? 'tamam' : 'olmadi' } : x)))
}
/** Yalnız listeden çıkarır, dosyaya dokunmaz. */
export const indirSil = (t: number): void => indirilen.yaz(indirilen.oku().filter((x) => x.t !== t))
export const dosyaAdi = (yol: string): string => yol.split('/').pop() || yol
