// İKİ AYRI ŞEY: boyut (çerçevesiz, yatay, kare…) tarayıcı penceresinin içindedir; TAM EKRAN tarayıcıyı da aşar, videodaki gibi bütün ekranı kaplar. Biri ötekini değiştirmez.
// SUNUM'un bağlantısı: açıkken üstteki sayfa yalnız arka planı ve çerçeveyi çizer, uygulama çerçevenin içinde (iframe) yeniden açılır.
// Çerçeve gerçek bir penceredir: daraltınca telefon düzenine geçer, siteler de onunla küçülür. İkisi aynı kayıtları kullanır; aynı anda yalnız biri çalışır.
import { useSyncExternalStore } from 'react'
import { boySec, sunumOku, type Cerceve, type SunumKayit } from './sunum.ts'
import { pencereDugme } from './macPencere.ts'
import { masaustu } from './yerli.ts'

const KEY = 'zation-sunum'
const BITIR = 'zation-sunum-bitir'
/** bu sayfa çerçevenin içindeki mi */
export const cercevede = !masaustu && window.parent !== window && new URLSearchParams(location.search).has('sunum')

export type Zemin = { sinif: string; mod?: string }
/** tamYok: tarayıcı tam ekran isteğini cevapsız bıraktı (Claude'un içindeki tarayıcı gibi) */
type Hal = SunumKayit & { acik: boolean; tam: boolean; tamYok: boolean; zemin: Zemin }
const oku = (): SunumKayit => {
  try {
    return sunumOku(localStorage.getItem(KEY))
  } catch {
    return sunumOku(null)
  }
}
let hal: Hal = { ...oku(), acik: false, tam: false, tamYok: false, zemin: { sinif: '' } }
const dinleyen = new Set<() => void>()
const yaz = (x: Partial<Hal>): void => {
  hal = { ...hal, ...x }
  dinleyen.forEach((f) => f())
}
export const sunumSimdi = (): Hal => hal
export const useSunum = (): Hal => useSyncExternalStore((f) => (dinleyen.add(f), () => void dinleyen.delete(f)), sunumSimdi)

export function sunumYaz(x: Partial<SunumKayit>): void {
  yaz(x)
  try {
    localStorage.setItem(KEY, JSON.stringify({ c: hal.c, sec: hal.sec, kendi: hal.kendi, tamBasla: hal.tamBasla }))
  } catch {
    /* bu oturumda kalır */
  }
}
export const cerceveYaz = (x: Partial<Cerceve>): void => sunumYaz({ c: { ...hal.c, ...x } })
/** arka plan ve açık/koyu: görünen uygulamadan okunur (alanın kendi teması da olabilir) */
export const zeminOku = (b: Document): Zemin => ({ sinif: [...(b.querySelector('.app')?.classList ?? [])].filter((x) => x.startsWith('arka-')).join(' '), mod: b.documentElement.dataset.mod })
export const zeminYaz = (zemin: Zemin): void => {
  if (zemin.sinif && (zemin.sinif !== hal.zemin.sinif || zemin.mod !== hal.zemin.mod)) yaz({ zemin })
}

/** Tam ekrana en dıştaki sayfa geçer; çerçevenin içinden de o istenir */
const dis = (): Document => (cercevede ? window.parent.document : document)
const tamAc = (): void => {
  const b = dis()
  const bekle = setTimeout(() => !b.fullscreenElement && yaz({ tamYok: true }), 1500)
  void b.documentElement.requestFullscreen?.().then(
    // menüleri kapatan esc tam ekrandan çıkarmasın: destekleyen tarayıcıda çıkmak için basılı tutulur
    () => (b.defaultView?.navigator as (Navigator & { keyboard?: { lock?: (k: string[]) => Promise<void> } }) | undefined)?.keyboard?.lock?.(['Escape']).catch(() => {}),
    () => (clearTimeout(bekle), yaz({ tamYok: true })),
  )
}
export const tamOlur = masaustu || dis().fullscreenEnabled
export const tamEkran = (): void => {
  if (masaustu) return pencereDugme('buyut')
  if (dis().fullscreenElement) return void dis().exitFullscreen()
  tamAc()
}
/** Boyutu seçer; sunum açık değilse o boyutta başlatır */
export function boyuSec(id: string): void {
  sunumYaz(boySec(hal, id))
  if (!cercevede) sunum()
}

/** Başlatır; çerçevenin içinden ya da açıkken bitirir */
export function sunum(): void {
  if (cercevede) return window.parent.postMessage(BITIR, location.origin)
  if (hal.acik || masaustu) return
  // son değişiklik kaybolmasın: çerçevedeki uygulama kayıttan açılır
  window.dispatchEvent(new Event('pagehide'))
  if (hal.tamBasla && !document.fullscreenElement) tamAc()
  yaz({ acik: true, zemin: zeminOku(document) })
}
/** Çerçevedeki son hâl yazılır, sayfa ondan yeniden açılır: bu sayfanın bellekteki ayarları eskidir */
function bitir(): void {
  document.querySelector<HTMLIFrameElement>('.sunum iframe')?.contentWindow?.dispatchEvent(new Event('pagehide'))
  location.reload()
}

if (!masaustu) {
  // tam ekrandan çıkmak sunumu bitirmez: çerçeve pencerenin içinde sürer
  const tamDinle = () => yaz(dis().fullscreenElement ? { tam: true, tamYok: false } : { tam: false })
  dis().addEventListener('fullscreenchange', tamDinle)
  if (cercevede) tamDinle()
  window.addEventListener('message', (e) => {
    if (e.origin === location.origin && e.data === BITIR && hal.acik) bitir()
  })
  // çerçevenin içinden seçilen boyut ve büyüklük
  window.addEventListener('storage', (e) => e.key === KEY && yaz(oku()))
}
