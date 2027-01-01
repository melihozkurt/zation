// FARE İZİ: sökülecek ilmeği olmayan arka planlarda (renk geçişi, fotoğraf, Kızıl dalga) boşlukta farenin ardında
// renkli ışıklar uçuşur ve söner. Aynı olayı dinler (bosluk.ts 'zemin-yirt').
import { useEffect, useRef } from 'react'
import { etkiOku } from './hiz.ts'

type Isik = { x: number; y: number; vx: number; vy: number; t: number; ton: number; r: number }
/** bir ışığın ömrü, ms */
const OMUR = 1400

export function Iz() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const el = ref.current
    const c = el?.getContext('2d')
    if (!el || !c || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let l: Isik[] = []
    let no = 0
    let ton = 200
    const ciz = (an: number) => {
      c.clearRect(0, 0, el.width, el.height)
      l = l.filter((p) => an - p.t < OMUR)
      for (const p of l) {
        const o = Math.max(0, (an - p.t) / OMUR)
        p.x += p.vx
        p.y += p.vy
        const r = p.r * (1 - o * 0.5)
        const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, r)
        g.addColorStop(0, `hsla(${p.ton},95%,72%,${0.75 * (1 - o)})`)
        g.addColorStop(1, `hsla(${p.ton},95%,60%,0)`)
        c.fillStyle = g
        c.fillRect(p.x - r, p.y - r, 2 * r, 2 * r)
      }
      no = l.length ? requestAnimationFrame(ciz) : 0
    }
    const gez = (e: Event) => {
      if (etkiOku() === 'kapali') return
      const [cx, cy] = (e as CustomEvent<[number, number]>).detail
      const k = el.getBoundingClientRect()
      if (el.width !== el.clientWidth || el.height !== el.clientHeight) {
        el.width = el.clientWidth
        el.height = el.clientHeight
      }
      const x = ((cx - k.left) * el.width) / k.width
      const y = ((cy - k.top) * el.height) / k.height
      const t = performance.now()
      ton = (ton + 3) % 360
      for (let i = 0; i < 2; i++) l.push({ x, y, vx: (Math.random() - 0.5) * 1.6, vy: (Math.random() - 0.5) * 1.6, t, ton: ton + i * 40, r: 14 + Math.random() * 26 })
      if (l.length > 400) l = l.slice(-400)
      e.preventDefault()
      no ||= requestAnimationFrame(ciz)
    }
    window.addEventListener('zemin-yirt', gez)
    return () => {
      window.removeEventListener('zemin-yirt', gez)
      cancelAnimationFrame(no)
    }
  }, [])
  return <canvas ref={ref} className="iz" aria-hidden />
}
