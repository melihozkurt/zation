// SÜRÜKLEYİP SIRALAMA: satır soldaki tutamağından tutulur, sıra sürüklerken değişir; liste kenara gelince kendi kayar. Satırın kimliği data-bolum'dadır.
import { useEffect, useRef, useState } from 'react'
import { Ico } from './Ico.tsx'

// oxlint-disable-next-line react/only-export-components
export function useTutamak(tasi: (id: string, yere: string | undefined) => void, /** kenara gelince liste kaysın */ kayar = true) {
  const [tutulan, setTutulan] = useState<string | null>(null)
  const guncel = useRef(tasi)
  useEffect(() => {
    guncel.current = tasi
  })
  useEffect(() => {
    if (!tutulan) return
    let yer: { x: number; y: number } | null = null
    let kare = 0
    const bak = () => yer && guncel.current(tutulan, document.elementFromPoint(yer.x, yer.y)?.closest<HTMLElement>('[data-bolum]')?.dataset.bolum)
    const git = (e: PointerEvent) => {
      if (!e.buttons) return setTutulan(null)
      yer = { x: e.clientX, y: e.clientY }
      bak()
    }
    const kaydir = () => {
      kare = requestAnimationFrame(kaydir)
      const sc = yer && document.querySelector('.kb-sy:not([inert]) .kb-sy-ic')
      if (!yer || !sc) return
      const r = sc.getBoundingClientRect()
      const hiz = yer.y < r.top + 36 ? -7 : yer.y > r.bottom - 36 ? 7 : 0
      if (!hiz) return
      sc.scrollTop += hiz
      bak()
    }
    if (kayar) kare = requestAnimationFrame(kaydir)
    const birak = () => setTutulan(null)
    window.addEventListener('pointermove', git)
    window.addEventListener('pointerup', birak)
    window.addEventListener('pointercancel', birak)
    return () => {
      cancelAnimationFrame(kare)
      window.removeEventListener('pointermove', git)
      window.removeEventListener('pointerup', birak)
      window.removeEventListener('pointercancel', birak)
    }
  }, [tutulan, kayar])
  return [tutulan, setTutulan] as const
}

/** adim: ↑ ↓ tuşlarıyla bir yer oynatır */
export function Tutamak({ ad, tut, adim }: { ad: string; tut: () => void; adim?: (y: -1 | 1) => void }) {
  return (
    <button
      className="kb-d kb-tutamak"
      aria-label={`${ad}: sırasını değiştir`}
      onPointerDown={(e) => (e.preventDefault(), tut())}
      onKeyDown={(e) => {
        const y = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0
        if (!y || !adim) return
        e.preventDefault()
        e.stopPropagation()
        adim(y)
      }}
    >
      <Ico n="grip-vertical" s={20} />
    </button>
  )
}
