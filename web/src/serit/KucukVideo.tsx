// KÜÇÜK VİDEO: tarayıcı önizlemesinde resim içinde resim. Başlığından tutulup taşınır, bırakınca yakın kenara oturur;
// kenardan dışarı itilince yanda ince bir sekme olarak bekler, video sürer. Uygulamada sistemin kendi penceresi açılır (medyaOlay.ts pipAc).
import { useState, type PointerEvent } from 'react'
import { Ico } from './Ico.tsx'
import { gommeBagla, kucukKapat, useKucuk } from './medyaOlay.ts'

const BOSLUK = 12
export function KucukVideo() {
  const k = useKucuk()
  // sağ ve alt kenardan; kaydıkça sol/üst köşe
  const [yer, setYer] = useState<{ sag: boolean; y: number | null; sakli: boolean }>({ sag: true, y: null, sakli: false })
  const [tut, setTut] = useState<{ x: number; y: number } | null>(null)
  if (!k) return null
  const bas = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button || (e.target as Element).closest('button')) return
    const el = e.currentTarget
    const kutu = el.parentElement!.getBoundingClientRect()
    const fark = { x: e.clientX - kutu.left, y: e.clientY - kutu.top }
    el.setPointerCapture(e.pointerId)
    const ust = (y: number) => Math.max(BOSLUK, Math.min(innerHeight - kutu.height - BOSLUK, y))
    const git = (ev: globalThis.PointerEvent) => {
      // düğme pencere dışında bırakıldıysa taşıma biter
      if (!ev.buttons) return bitir(ev)
      setTut({ x: ev.clientX - fark.x, y: ust(ev.clientY - fark.y) })
    }
    const bitir = (ev: globalThis.PointerEvent) => {
      el.removeEventListener('pointermove', git)
      el.removeEventListener('pointerup', bitir)
      el.removeEventListener('pointercancel', bitir)
      const x = ev.clientX - fark.x
      setTut(null)
      setYer({ sag: x + kutu.width / 2 > innerWidth / 2, y: ust(ev.clientY - fark.y), sakli: x < -kutu.width / 4 || x > innerWidth - (kutu.width * 3) / 4 })
    }
    el.addEventListener('pointermove', git)
    el.addEventListener('pointerup', bitir)
    el.addEventListener('pointercancel', bitir)
  }
  return (
    <div
      className={'kv' + (yer.sag ? ' sag' : '') + (yer.sakli && !tut ? ' sakli' : '') + (tut ? ' tut' : '')}
      role="dialog"
      aria-label="Resim içinde resim"
      style={tut ? { left: tut.x, top: tut.y } : yer.y === null ? undefined : { top: yer.y, bottom: 'auto' }}
    >
      <div className="kv-b" onPointerDown={bas}>
        <span>{k.ad}</span>
        <button aria-label="Kenara al" onClick={() => setYer((y) => ({ ...y, sakli: true }))}><Ico n={yer.sag ? 'chevron-right' : 'chevron-left'} s={18} /></button>
        <button aria-label="Pencereye geri koy" onClick={kucukKapat}><Ico n="x" s={18} /></button>
      </div>
      <iframe key={k.src} src={k.src} title={k.ad} allow="autoplay; fullscreen; encrypted-media; picture-in-picture" referrerPolicy="origin" onLoad={(e) => gommeBagla(k.id, e.currentTarget, true)} />
      {yer.sakli && !tut && <button className="kv-sekme" aria-label="Videoyu geri getir" onClick={() => setYer((y) => ({ ...y, sakli: false }))}><Ico n={yer.sag ? 'chevron-left' : 'chevron-right'} s={18} /></button>}
    </div>
  )
}
