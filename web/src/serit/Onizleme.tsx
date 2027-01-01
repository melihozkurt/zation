// PENCERE ÖNİZLEMESİ: menüde fare (ya da klavye) bir pencerenin satırında durunca menünün yanında pencerenin küçüğü. Dar ekranda ve dokunmatikte çıkmaz.
import { useEffect, useState, useSyncExternalStore } from 'react'
import { Body } from './Body.tsx'
import { vis, type State } from './model.ts'
import { cssOlcek, resimAbone, resimOku } from './yerli.ts'

const EN = 264
const BOY = 169
const ARA = 10
const BEKLE = 450

export function Onizleme({ s, kutu, yan }: { s: State; /** menü */ kutu: HTMLElement | null; yan: 'sol' | 'sag' }) {
  const [yer, setYer] = useState<{ no: number; x: number; y: number } | null>(null)
  useEffect(() => {
    if (!kutu || !matchMedia('(hover:hover)').matches) return
    let t = 0
    let acik = false
    let son: Element | null = null
    const birak = () => {
      clearTimeout(t)
      son = null
      acik = false
      setYer(null)
    }
    const bak = (e: Event) => {
      const satir = e.target instanceof Element ? e.target.closest<HTMLElement>('[data-kom^="sekme/"]') : null
      if (satir === son) return
      if (!satir) return birak()
      son = satir
      clearTimeout(t)
      const goster = () => {
        const z = cssOlcek()
        const [a, b] = [satir.getBoundingClientRect(), kutu.getBoundingClientRect()]
        // o yanda yer yoksa çıkmaz
        if (!satir.isConnected || (yan === 'sol' ? b.left : innerWidth - b.right) / z < EN + ARA + 8) return
        const y = Math.max(0, Math.min(kutu.offsetHeight - BOY, (a.top + a.height / 2 - b.top) / z - BOY / 2))
        acik = true
        setYer({ no: Number(satir.dataset.kom!.slice(6)), x: yan === 'sol' ? kutu.offsetLeft - EN - ARA : kutu.offsetLeft + kutu.offsetWidth + ARA, y: kutu.offsetTop + y })
      }
      // biri açıkken ötekine geçince beklenmez
      if (acik) goster()
      else t = window.setTimeout(goster, BEKLE)
    }
    kutu.addEventListener('pointerover', bak)
    kutu.addEventListener('focusin', bak)
    kutu.addEventListener('pointerleave', birak)
    kutu.addEventListener('dragstart', birak)
    kutu.addEventListener('pointerdown', birak)
    return () => {
      clearTimeout(t)
      kutu.removeEventListener('pointerover', bak)
      kutu.removeEventListener('focusin', bak)
      kutu.removeEventListener('pointerleave', birak)
      kutu.removeEventListener('dragstart', birak)
      kutu.removeEventListener('pointerdown', birak)
    }
  }, [kutu, yan])
  const p = yer ? vis(s.st)[yer.no - 1] : undefined
  const foto = useSyncExternalStore(resimAbone, () => (p ? resimOku(p.id) : undefined))
  if (!yer || !p) return null
  return (
    <div className="kb-oniz kb-pop" style={{ left: yer.x, top: yer.y, width: EN, height: BOY }} aria-hidden inert>
      {foto ? <img src={foto} alt="" draggable={false} /> : <div className="thi" key={p.id}><Body p={p} mini /></div>}
    </div>
  )
}
