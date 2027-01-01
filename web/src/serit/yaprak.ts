// Dar ekranda alttan gelen menü (iOS yaprağı): tutamaçtan aşağı çekilince parmakla iner, yeterince inerse ya da hızlı çekilirse kapanır, değilse yerine döner.
import { cssOlcek } from './yerli.ts'
import { useRef, type MouseEvent, type PointerEvent } from 'react'

const YETER = 90
const HIZ = 0.6
export function useYaprak(kapat: () => void) {
  const bas = useRef<{ y: number; t: number } | null>(null)
  const tasi = (tut: HTMLElement, y: number, yumusak: boolean) => {
    const e = tut.parentElement
    if (!e) return
    e.style.transition = yumusak ? 'transform .22s ease-out' : 'none'
    e.style.transform = y ? `translateY(${y / cssOlcek()}px)` : ''
  }
  const birak = (e: PointerEvent<HTMLElement>) => {
    const b = bas.current
    bas.current = null
    if (!b) return
    const y = e.clientY - b.y
    if (e.type === 'pointerup' && (Math.abs(y) < 4 || y > YETER || (y > 24 && y / Math.max(1, e.timeStamp - b.t) > HIZ))) kapat()
    else tasi(e.currentTarget, 0, true)
  }
  return {
    // klavyeyle; parmakla ve fareyle bırakınca karar verilir, yoksa az çekip bırakmak da kapatırdı
    onClick: (e: MouseEvent) => void (e.detail === 0 && kapat()),
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      bas.current = { y: e.clientY, t: e.timeStamp }
      e.currentTarget.setPointerCapture(e.pointerId)
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => void (bas.current && (e.buttons ? tasi(e.currentTarget, Math.max(0, e.clientY - bas.current.y), false) : birak(e))),
    onPointerUp: birak,
    onPointerCancel: birak,
  }
}
