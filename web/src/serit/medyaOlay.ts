// MEDYA'nın tarayıcıya dokunan yanı: Mac'te her sitenin gerçek sayfasına iki saniyede bir sorulur (yerli.ts webIs),
// tarayıcı önizlemesinde yalnız gömülü YouTube videosu dinlenir (öteki siteler çerçeveden denetlenmez).
import { invoke } from '@tauri-apps/api/core'
import { useSyncExternalStore } from 'react'
import { MEDYA_SURE, SAR, YT_KOK, hazirIsle, sesSinir, medyaIsle, medyaOku, muzikOku, uygMu, ytOku, ytSaniye, ytGomme, type Medya, type MedyaHal, type MedyaIs, type MuzikUyg } from './medya.ts'
import { soyle as bildir } from './ses.ts'
import { acikSiteler, masaustu, webIs } from './yerli.ts'

let liste: Medya[] = []
const dinleyen = new Set<() => void>()
let bitis: ReturnType<typeof setTimeout> | undefined
function yaz(y: Medya[]): void {
  if (y === liste) return
  liste = y
  dinleyen.forEach((f) => f())
  // durdurulanın düğmeleri süresi dolunca kendiliğinden kalkar
  clearTimeout(bitis)
  if (liste.some((m) => !m.caliyor)) bitis = setTimeout(() => yaz(medyaIsle(liste, '', null, Date.now())), MEDYA_SURE + 1000)
}
// çubuktaki düğmeler yalnız çalmış olanı (liste), Müzik kısmı çalınabilecek her şeyi (hazir) gösterir
let hazir: Medya[] = []
/** çalmış olanların adı; pencere kapanınca da kalır ki geri açılabilsin. Diske yazılmaz */
export const calmisAdlar = new Map<string, string>()
// sürüklerken her adım gönderilmez: en son değer
const sesSaat = new Map<string, ReturnType<typeof setTimeout>>()
const isle = (id: string, y0: MedyaHal | null) => {
  const yolda = y0 && sesSaat.has(id) ? hazir.find((x) => x.id === id)?.ses : undefined
  const y = y0 && yolda !== undefined ? { ...y0, ses: yolda } : y0
  if (y?.caliyor) calmisAdlar.set(id, y.baslik)
  const h = hazirIsle(hazir, id, y, Date.now())
  if (h !== hazir) {
    hazir = h
    dinleyen.forEach((f) => f())
  }
  yaz(medyaIsle(liste, id, y, Date.now()))
}
const abone = (f: () => void) => (dinleyen.add(f), () => void dinleyen.delete(f))
export const useMedya = (): Medya[] => useSyncExternalStore(abone, () => liste)
export const useHazir = (): Medya[] => useSyncExternalStore(abone, () => hazir)

const cerceve = new Map<string, { f: HTMLIFrameElement; hal: MedyaHal | null; /** kaçıncı saniyede */ sn: number }>()
const soyle = (f: HTMLIFrameElement, x: object) => f.contentWindow?.postMessage(JSON.stringify(x), YT_KOK)
/** Gömülü video yüklenince dinlemeye başlar. Küçük pencereye çıkmışsa penceredeki değil o dinlenir */
export function gommeBagla(id: string, f: HTMLIFrameElement, kucukten = false): void {
  if (kucuk?.id === id && !kucukten) return
  cerceve.set(id, { f, hal: null, sn: 0 })
  soyle(f, { event: 'listening', id, channel: 'widget' })
}
export function medyaSil(id: string): void {
  if (kucuk?.id === id) return
  cerceve.delete(id)
  isle(id, null)
}

// ---- RESİM İÇİNDE RESİM. Mac'te ve Windows'ta sistemin kendi küçük penceresi (web.rs PIP_JS); tarayıcı önizlemesinde
// başka sitenin videosuna dokunulamadığı için YouTube videosu kaldığı yerden küçük bir kutuda açılır (KucukVideo.tsx)
export type Kucuk = { id: string; src: string; ad: string }
let kucuk: Kucuk | null = null
const kucukYaz = (k: Kucuk | null) => {
  kucuk = k
  dinleyen.forEach((f) => f())
}
export const useKucuk = (): Kucuk | null => useSyncExternalStore(abone, () => kucuk)
type Sayfali = { id: string; kind: string; ref?: string | null }
/** Penceredeki video küçük pencereye çıkabilir mi (düğmesi görünsün mü). Kimliği boşsa soran düzenleme ekranıdır */
export const videolu = (p: Sayfali): boolean => !p.id || (p.kind === 'web' && (masaustu ? !!hazir.find((m) => m.id === p.id)?.goruntu : !!p.ref && !!ytGomme(p.ref)))
/** Kutuyu kapatır; video penceresi duruyorsa orada kaldığı yerden sürer */
export function kucukKapat(): void {
  const k = kucuk
  if (!k) return
  const c = cerceve.get(k.id)
  const [sn, caliyor] = [c?.sn ?? 0, !!c?.hal?.caliyor]
  kucukYaz(null)
  cerceve.delete(k.id)
  const f = document.querySelector<HTMLIFrameElement>(`.pane[data-id="${k.id}"] iframe`)
  if (!f) return isle(k.id, null)
  gommeBagla(k.id, f)
  cerceve.get(k.id)!.sn = sn
  soyle(f, { event: 'command', func: 'seekTo', args: [sn, true] })
  soyle(f, { event: 'command', func: caliyor ? 'playVideo' : 'pauseVideo', args: [] })
}
export async function pipAc(p: Sayfali): Promise<void> {
  if (masaustu) {
    if (String(await webIs(p.id, 'pip')).includes('yok')) bildir('Bu sayfada video yok')
    return
  }
  if (kucuk?.id === p.id) return kucukKapat()
  const src = p.ref ? ytGomme(p.ref) : undefined
  if (!src) return bildir('Önizlemede yalnız YouTube videosu çıkar')
  kucukKapat()
  const c = cerceve.get(p.id)
  if (c) soyle(c.f, { event: 'command', func: 'pauseVideo', args: [] })
  kucukYaz({ id: p.id, src: `${src}&autoplay=1&playsinline=1&start=${Math.floor(c?.sn ?? 0)}`, ad: c?.hal?.baslik || 'Video' })
}

const soran = new Set<string>()
async function sor(id: string, is: MedyaIs | '' | `ses:${number}` = ''): Promise<void> {
  // yanıt vermeyen sayfaya üst üste sorulmaz; basılan düğme beklemez
  if (!is && soran.has(id)) return
  soran.add(id)
  const y = await webIs(id, 'medya', is)
  soran.delete(id)
  isle(id, medyaOku(y))
}
// ---- Mac'in Müzik ve Spotify uygulamaları. macOS ilk seferde izin sorar; bu yüzden kullanıcı bir kez düğmeye basana kadar hiç sorulmaz
const BAGLI = 'zation-muzik'
const bagliOku = (): string[] => {
  try {
    const l: unknown = JSON.parse(localStorage.getItem(BAGLI) || '[]')
    return Array.isArray(l) ? l.filter((x): x is string => typeof x === 'string') : []
  } catch {
    return []
  }
}
const bagli = new Set(bagliOku())
const bagla = (u: MuzikUyg, v: boolean) => {
  if (bagli.has(u) === v) return
  if (v) bagli.add(u)
  else bagli.delete(u)
  try {
    localStorage.setItem(BAGLI, JSON.stringify([...bagli]))
  } catch {
    /* bu oturumda kalır */
  }
}
export async function muzikYap(u: MuzikUyg, is: MedyaIs | '' | `ses:${number}`): Promise<void> {
  const k = 'uyg:' + u
  if (!masaustu || (!is && soran.has(k))) return
  soran.add(k)
  try {
    isle(k, muzikOku(await invoke<string>('muzik', { uyg: u, is })))
    bagla(u, true)
  } catch {
    // izin verilmedi ya da geri alındı: bir daha basılana kadar sorulmaz
    bagla(u, false)
    isle(k, null)
    if (is) bildir('Mac bu uygulamayı denetlemeye izin vermedi')
  } finally {
    soran.delete(k)
  }
}
export function medyaYap(m: Medya, is: MedyaIs): void {
  const u = uygMu(m.id)
  if (u) return void muzikYap(u, is)
  if (masaustu) return void sor(m.id, is)
  const c = cerceve.get(m.id)
  if (!c) return
  if (is === 'geri' || is === 'ileri') c.sn = Math.max(0, c.sn + (is === 'geri' ? -SAR : SAR))
  const [func, args]: [string, unknown[]] = is === 'oynat' ? [m.caliyor ? 'pauseVideo' : 'playVideo', []] : is === 'geri' || is === 'ileri' ? ['seekTo', [c.sn, true]] : is === 'sonraki' ? ['nextVideo', []] : m.sonraki ? ['previousVideo', []] : ['seekTo', [0, true]]
  soyle(c.f, { event: 'command', func, args })
}

/** Medyanın sesi, 0–100. Ekranda hemen değişir, sayfaya ya da uygulamaya az sonra gider */
export function medyaSes(m: Medya, n: number): void {
  const ses = sesSinir(n)
  const e = hazir.find((x) => x.id === m.id)
  clearTimeout(sesSaat.get(m.id))
  sesSaat.delete(m.id)
  if (e) isle(m.id, { caliyor: e.caliyor, baslik: e.baslik, sonraki: e.sonraki, ses })
  sesSaat.set(m.id, setTimeout(() => {
    sesSaat.delete(m.id)
    const u = uygMu(m.id)
    if (u) return void muzikYap(u, `ses:${ses}`)
    if (masaustu) return void sor(m.id, `ses:${ses}`)
    const c = cerceve.get(m.id)
    if (!c) return
    if (c.hal) c.hal = { ...c.hal, ses }
    soyle(c.f, { event: 'command', func: ses ? 'unMute' : 'mute', args: [] })
    if (ses) soyle(c.f, { event: 'command', func: 'setVolume', args: [ses] })
  }, 90))
}

/** Dinlemeyi başlatır; dönen işlev bırakır. */
export function medyaDinle(): () => void {
  if (masaustu) {
    const t = setInterval(() => {
      const a = acikSiteler()
      hazir.forEach((m) => a.has(m.id) || uygMu(m.id) || isle(m.id, null))
      a.forEach((id) => void sor(id))
      bagli.forEach((u) => void muzikYap(u as MuzikUyg, ''))
    }, 2000)
    return () => clearInterval(t)
  }
  const al = (e: MessageEvent) => {
    if (e.origin !== YT_KOK) return
    for (const [id, c] of cerceve)
      if (c.f.contentWindow === e.source) {
        c.hal = ytOku(e.data, c.hal)
        c.sn = ytSaniye(e.data) ?? c.sn
        isle(id, c.hal)
      }
  }
  window.addEventListener('message', al)
  return () => window.removeEventListener('message', al)
}
