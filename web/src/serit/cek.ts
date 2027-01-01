// ÇUBUĞA SÜRÜKLEMEK: menüdeki (ya da boş ekrandaki) bir satır çubuğa bırakılınca orada kısayol olur. Yalnız fareyle: dokunmatikte satırdan
// kaydırmak listeyi kaydırır. Bırakılan yer çubuğun hizasıdır. Sürüklemeden sonraki tıklama sayılmaz.
import { useEffect, useState } from 'react'
import { cubugaOlur } from './kabuk.ts'

export type Ceken = { id: string; x: number; y: number; ustunde: boolean }

export function useCubugaCek(birak: (id: string) => void): Ceken | null {
  const [c, setC] = useState<Ceken | null>(null)
  useEffect(() => {
    let bas: { id: string; x: number; y: number } | null = null
    let son: Ceken | null = null
    const yaz = (x: Ceken | null) => setC((son = x))
    const hizada = (y: number) => {
      // çubuğun ya da üst satırın hizası
      return [...document.querySelectorAll('.kbu .kb-orta,.kb-ust')].some((e) => ((r) => y > r.top - 16 && y < r.bottom + 16)(e.getBoundingClientRect()))
    }
    const indi = (e: PointerEvent) => {
      const el = e.button === 0 && e.pointerType === 'mouse' && e.target instanceof Element ? e.target.closest<HTMLElement>('.kb-sabit [data-kom]') : null
      const id = el?.dataset.kom
      // Düzenle'de sürüklemek sıralamaktır
      bas = id && cubugaOlur(id) && !el.closest('.duzen') ? { id, x: e.clientX, y: e.clientY } : null
    }
    const oynadi = (e: PointerEvent) => {
      if (bas && !e.buttons) return vazgec()
      if (!bas || (!son && Math.hypot(e.clientX - bas.x, e.clientY - bas.y) < 12)) return
      yaz({ id: bas.id, x: e.clientX, y: e.clientY, ustunde: hizada(e.clientY) })
    }
    const kalkti = () => {
      if (son) {
        const yut = (e: MouseEvent) => (e.stopPropagation(), e.preventDefault())
        window.addEventListener('click', yut, { capture: true, once: true })
        setTimeout(() => window.removeEventListener('click', yut, true), 0)
        if (son.ustunde) birak(son.id)
      }
      bas = null
      if (son) yaz(null)
    }
    const vazgec = () => ((bas = null), son && yaz(null))
    document.addEventListener('pointerdown', indi)
    document.addEventListener('pointermove', oynadi)
    document.addEventListener('pointerup', kalkti)
    document.addEventListener('pointercancel', vazgec)
    return () => {
      document.removeEventListener('pointerdown', indi)
      document.removeEventListener('pointermove', oynadi)
      document.removeEventListener('pointerup', kalkti)
      document.removeEventListener('pointercancel', vazgec)
    }
  }, [birak])
  return c
}
