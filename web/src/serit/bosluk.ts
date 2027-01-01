// BOŞLUK: şeridin en solundan daha da sola. Pencereler parmağı izleyerek sağa kayar, yalnız arka plan kalır.
// Fare gezdikçe örgü sökülür (canli/Canli.tsx). Aşağıya gelince çubuk belirir; çubuk ve menü boşlukta kalarak çalışır.
// Aşağıdaki boş yere basmak, bir tuş, geri kaydırmak ya da pencere değiştirmek (Serit.tsx) döndürür.
import { useSyncExternalStore } from 'react'

/** 0: pencereler · 1: boşluk · arası: kayarken */
let p = 0
let acik = false
let kayiyor = false
/** boşluktayken alan değişti: boş yere ilk basış o alanın pencerelerine geçirir */
let gecis = false
let bekle: ReturnType<typeof setTimeout> | undefined
const dinleyen = new Set<() => void>()
/** aşağıdaki çubuğun alanı */
const altta = (y: number) => y > window.innerHeight - 110

function ciz(): void {
  const kok = document.documentElement
  kok.style.setProperty('--bos', String(p))
  kok.classList.toggle('bos-yolda', kayiyor)
  dinleyen.forEach((f) => f())
}
function dinle(v: boolean): void {
  const yap = v ? window.addEventListener : window.removeEventListener
  const sec = { capture: true, passive: false }
  yap('wheel', teker as EventListener, sec)
  yap('click', bas as EventListener, sec)
  yap('keydown', tus, sec)
  yap('pointermove', gez as EventListener, sec)
  yap('touchstart', indi as EventListener, sec)
  yap('touchmove', surdu as EventListener, sec)
}
export function boslukYaz(v: boolean): void {
  clearTimeout(bekle)
  kayiyor = false
  gecis = false
  acik = v
  p = v ? 1 : 0
  dinle(v)
  if (!v) document.documentElement.classList.remove('bos-alt')
  ciz()
}
/** dx: parmağın yolu, artı boşluğa doğru. Bırakınca (kısa bir sessizlik) yakın uca oturur; az bir yol yeter */
export function boslukGecis(): void {
  if (acik) gecis = true
}
export function boslukCek(dx: number): void {
  if (!kayiyor && !acik && dx <= 0) return
  if (!p && !kayiyor) dinle(true)
  kayiyor = true
  p = Math.max(0, Math.min(1, p + dx / (window.innerWidth * 1.1)))
  ciz()
  clearTimeout(bekle)
  bekle = setTimeout(() => boslukYaz(p > (acik ? 0.8 : 0.2)), 180)
}
const yut = (e: Event) => {
  e.preventDefault()
  e.stopPropagation()
}
/** çubuk, menü, sağ tık menüsü: boşluktayken de kendi işini görür */
const arayuzde = (e: Event) => e.target instanceof Element && !!e.target.closest('.kbu button, .kbu .cam, .kb-panel, .ctx')
const menuAcik = () => !!document.querySelector('.kb-panel, .ctx')
function teker(e: WheelEvent): void {
  if (arayuzde(e)) return
  yut(e)
  if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) boslukCek(-e.deltaX)
}
// çıkaran hareket alttakine ulaşmaz: gizli bir şeye yanlışlıkla basılmasın
function bas(e: MouseEvent): void {
  if (arayuzde(e)) {
    // ileri oku pencerelere döndürür
    if ((e.target as Element).closest('[aria-label="İleri"]')) {
      yut(e)
      boslukYaz(false)
    }
    return
  }
  yut(e)
  // alan yeni değiştiyse sekme seçtirmeden geçilir: menü kapanır, alanda kalınan pencere gelir
  if (gecis) {
    if (menuAcik()) document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    boslukYaz(false)
    return
  }
  // açık menünün dışına basmak yalnız menüyü kapatır
  if (menuAcik()) document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
  else if (altta(e.clientY)) boslukYaz(false)
  else window.dispatchEvent(new CustomEvent('zemin-yirt', { detail: [e.clientX, e.clientY] }))
}
function tus(e: Event): void {
  // menüde yazılır; bizim yolladığımız Esc de menüye gider
  if (menuAcik() || arayuzde(e)) return
  yut(e)
  boslukYaz(false)
}
function gez(e: PointerEvent): void {
  if (!acik) return
  const ust = arayuzde(e) || menuAcik()
  document.documentElement.classList.toggle('bos-alt', ust || altta(e.clientY))
  if (!ust && !altta(e.clientY)) window.dispatchEvent(new CustomEvent('zemin-yirt', { detail: [e.clientX, e.clientY] }))
}
let sonX = 0
function indi(e: TouchEvent): void {
  sonX = e.touches[0].clientX
}
function surdu(e: TouchEvent): void {
  const x = e.touches[0].clientX
  // yalnız geri dönüş: boşluğa giriş şeritten başlar (Strip.tsx)
  if (acik && !arayuzde(e) && x < sonX - 6) boslukCek(x - sonX)
  sonX = x
}
export const useBosluk = (): boolean =>
  useSyncExternalStore(
    (f) => {
      dinleyen.add(f)
      return () => dinleyen.delete(f)
    },
    () => acik,
  )
