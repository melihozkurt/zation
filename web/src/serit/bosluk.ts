// BOŞLUK: şeridin en solundan daha da sola. Pencereler parmağı izleyerek sağa kayar, yalnız arka plan kalır.
// Fare gezdikçe örgü sökülür (canli/Canli.tsx). Aşağıya gelince çubuk belirir; oraya basmak, bir tuş ya da geri kaydırmak döndürür.
import { useSyncExternalStore } from 'react'

/** 0: pencereler · 1: boşluk · arası: kayarken */
let p = 0
let acik = false
let kayiyor = false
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
  acik = v
  p = v ? 1 : 0
  dinle(v)
  if (!v) document.documentElement.classList.remove('bos-alt')
  ciz()
}
/** dx: parmağın yolu, artı boşluğa doğru. Bırakınca (kısa bir sessizlik) yakın uca oturur; az bir yol yeter */
export function boslukCek(dx: number): void {
  if (!kayiyor && !acik && dx <= 0) return
  if (!p && !kayiyor) dinle(true)
  kayiyor = true
  p = Math.max(0, Math.min(1, p + dx / (window.innerWidth * 0.6)))
  ciz()
  clearTimeout(bekle)
  bekle = setTimeout(() => boslukYaz(p > (acik ? 0.8 : 0.2)), 180)
}
const yut = (e: Event) => {
  e.preventDefault()
  e.stopPropagation()
}
function teker(e: WheelEvent): void {
  yut(e)
  if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) boslukCek(-e.deltaX)
}
// çıkaran hareket alttakine ulaşmaz: gizli bir şeye yanlışlıkla basılmasın
function bas(e: MouseEvent): void {
  // "Arka plan" kısayolu: boşluktan çıkar ve basış düğmeye ulaşır
  if (e.target instanceof Element && e.target.closest('.kb-arkakisa')) return boslukYaz(false)
  yut(e)
  if (altta(e.clientY)) boslukYaz(false)
  else window.dispatchEvent(new CustomEvent('zemin-yirt', { detail: [e.clientX, e.clientY] }))
}
function tus(e: Event): void {
  yut(e)
  boslukYaz(false)
}
function gez(e: PointerEvent): void {
  if (!acik) return
  document.documentElement.classList.toggle('bos-alt', altta(e.clientY))
  if (!altta(e.clientY)) window.dispatchEvent(new CustomEvent('zemin-yirt', { detail: [e.clientX, e.clientY] }))
}
let sonX = 0
function indi(e: TouchEvent): void {
  sonX = e.touches[0].clientX
}
function surdu(e: TouchEvent): void {
  const x = e.touches[0].clientX
  // yalnız geri dönüş: boşluğa giriş şeritten başlar (Strip.tsx)
  if (acik && x < sonX - 6) boslukCek(x - sonX)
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
