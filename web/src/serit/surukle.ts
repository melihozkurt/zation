// Sürükleme: (1) pano kenarı: serbest genişlik; (2) pano başlığı (tutamaç): şeridi kaydır, bırakınca en yakın panoya otur;
// (3) genel bakışta (Sıralı) kart: sırayı değiştir; (4) bölmenin ortasındaki çizgi: iki yarının oranı;
// (5) panonun adı (etiket): başka bir panonun üstüne bırakınca bölme olur (alt yarısına: alt alta, üstüne: yan yana). Prototipteki gibi belge düzeyinde dinlenir; sürerken durum değişmez.
import { useEffect, type Dispatch } from 'react'
import { PXMAX, PXMIN, type Action } from './model.ts'
import { cssOlcek } from './yerli.ts'

type Drag =
  | { t: 'rz'; id: string; n: HTMLElement; x: number; w: number; h: HTMLElement; /** son genişlik; hiç oynatılmadıysa yok */ px?: number }
  | { t: 'pan'; x: number; s: number; on: boolean }
  | { t: 'ov'; el: HTMLElement; id: string; sg: string; x: number; y: number; on: boolean; ref: [string, boolean] | null }
  | { t: 'ay'; id: string; kutu: HTMLElement; alt: boolean; o: number }
  | { t: 'bol'; id: string; el: HTMLElement; x: number; y: number; on: boolean; hedef: [string, 'yan' | 'alt'] | null }

/** Şeridin kaydırma dinleyicisiyle paylaşılan canlı değerler: `lock` zamanına kadar ve sürükleme sürerken "açık pano" değişmez. */
export const canli: { lock: number; dg: Drag | null } = { lock: 0, dg: null }

const strip = () => document.getElementById('strip')
export const kids = (el: Element) => [...el.children].filter((n): n is HTMLElement => n instanceof HTMLElement && !!n.dataset.id)
const clamp = (x: number) => Math.max(PXMIN, Math.min(PXMAX, x))
/** Şeridin panoların üstündeki boş yeri: oraya basılırsa altındaki pano tutulmuş sayılır (Şerit'te etiket gizli). */
const ustBosluk = (t: Element, e: PointerEvent): HTMLElement | null => {
  if (t.closest('.pane, button, input, textarea, .bar, .pop, .ctx, .yan-panel')) return null
  for (const n of document.querySelectorAll<HTMLElement>('.strip > .pane, .strip > .bolme > .pane')) {
    const r = n.getBoundingClientRect()
    if (e.clientX >= r.left && e.clientX <= r.right && e.clientY < r.top && e.clientY > r.top - 40) return n
  }
  return null
}
const bolTemizle = () => document.querySelectorAll('.bol-yan,.bol-alt').forEach((x) => x.classList.remove('bol-yan', 'bol-alt'))
const clr = () => document.querySelectorAll('.dl,.dr').forEach((x) => x.classList.remove('dl', 'dr'))

export function useSurukle(d: Dispatch<Action>): void {
  useEffect(() => {
    let skip = false
    const skipClick = () => {
      skip = true
      setTimeout(() => {
        skip = false
      }, 0)
    }
    const down = (e: PointerEvent) => {
      const t = e.target
      if (e.button !== 0 || !(t instanceof Element)) return
      const rz = t.closest<HTMLElement>('[data-rz]')
      const hd = t.closest('.ph')
      const oc = t.closest<HTMLElement>('.oc')
      const ay = t.closest<HTMLElement>('[data-bolme-ay]')
      // sekmeyi tutma yeri: adı, ya da ad gizliyse panonun üstündeki ince şerit (etiketin boş yeri)
      const ad = t.closest<HTMLElement>('.etk-ad,.etkz') ?? (t.closest('.etk') && !t.closest('button') ? t.closest<HTMLElement>('.etk') : null) ?? ustBosluk(t, e)
      const el = strip()
      if (ay?.parentElement) {
        canli.dg = { t: 'ay', id: ay.dataset.bolmeAy ?? '', kutu: ay.parentElement, alt: ay.parentElement.classList.contains('alt'), o: parseFloat(ay.parentElement.style.getPropertyValue('--o1')) || 0.5 }
        ay.classList.add('on')
        document.body.classList.add('rzing')
        e.preventDefault()
      } else if (ad && e.pointerType === 'mouse' && ad.closest('.app.serit,.app.izgara')) {
        const pane = ad.classList.contains('pane') ? ad : ad.closest<HTMLElement>('.pane')
        if (pane?.dataset.id) canli.dg = { t: 'bol', id: pane.dataset.id, el: pane, x: e.clientX, y: e.clientY, on: false, hedef: null }
      } else if (rz && el && rz.parentElement) {
        const n = rz.parentElement
        canli.dg = { t: 'rz', id: rz.dataset.rz ?? '', n, x: e.clientX, w: n.offsetWidth, h: rz }
        rz.classList.add('on')
        document.body.classList.add('rzing')
        el.style.scrollSnapType = 'none'
        e.preventDefault()
      } else if (hd && el && !t.closest('button,input') && e.pointerType !== 'touch') canli.dg = { t: 'pan', x: e.clientX, s: el.scrollLeft, on: false }
      else if (oc && !oc.closest('.tek') && !t.closest('button')) canli.dg = { t: 'ov', el: oc, id: oc.dataset.ov ?? '', sg: oc.dataset.seg ?? '', x: e.clientX, y: e.clientY, on: false, ref: null }
    }
    const move = (e: PointerEvent) => {
      const dg = canli.dg
      if (!dg) return
      // bırakma anı kaçmış (pencerenin dışında, sağ tık menüsünde): düğme basılı değilken hiçbir şey fareyi izlemez
      if (!e.buttons) return drop(e)
      const dx = 'x' in dg ? (e.clientX - dg.x) / cssOlcek() : 0
      const el = strip()
      if (dg.t === 'rz') dg.n.style.width = (dg.px = clamp(dg.w + dx)) + 'px'
      else if (dg.t === 'ay') {
        // oran canlı değişir; bırakınca duruma yazılır
        const r = dg.kutu.getBoundingClientRect()
        dg.o = Math.max(0.2, Math.min(0.8, dg.alt ? (e.clientY - r.top) / r.height : (e.clientX - r.left) / r.width))
        dg.kutu.style.setProperty('--o1', String(dg.o))
        dg.kutu.style.setProperty('--o2', String(1 - dg.o))
      } else if (dg.t === 'bol') {
        if (!dg.on) {
          if (Math.hypot(dx, e.clientY - dg.y) < 6) return
          dg.on = true
          dg.el.classList.add('tasiniyor')
          document.body.classList.add('rzing', 'bol-suruk')
        }
        bolTemizle()
        dg.hedef = null
        const o = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('.pane')
        if (!o?.dataset.id || o === dg.el) return
        const r = o.getBoundingClientRect()
        const yon = e.clientY > r.top + r.height * 0.55 ? 'alt' : 'yan'
        dg.hedef = [o.dataset.id, yon]
        o.classList.add('bol-' + yon)
      } else if (dg.t === 'pan') {
        if (!el) return
        if (!dg.on) {
          if (Math.abs(dx) < 5) return
          dg.on = true
          document.body.classList.add('rzing', 'pan')
          el.style.scrollSnapType = 'none'
        }
        el.scrollLeft = dg.s - dx
      } else {
        const dy = (e.clientY - dg.y) / cssOlcek()
        if (!dg.on) {
          if (Math.hypot(dx, dy) < 6) return
          dg.on = true
          dg.el.classList.add('drag')
        }
        dg.el.style.transform = `translate(${dx}px,${dy}px)`
        clr()
        dg.ref = null
        const o = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('.oc')
        if (!o || o === dg.el || o.dataset.seg !== dg.sg) return
        const r = o.getBoundingClientRect()
        const af = e.clientX > r.left + r.width / 2
        dg.ref = [o.dataset.ov ?? '', af]
        o.classList.add(af ? 'dr' : 'dl')
      }
    }
    const drop = (e: PointerEvent) => {
      const dg = canli.dg
      if (!dg) return
      canli.dg = null
      document.body.classList.remove('rzing', 'pan')
      const el = strip()
      if (dg.t === 'ay') {
        dg.kutu.querySelector('.bolme-ay')?.classList.remove('on')
        d({ t: 'oran', id: dg.id, o: dg.o })
      } else if (dg.t === 'bol') {
        document.body.classList.remove('bol-suruk')
        dg.el.classList.remove('tasiniyor')
        bolTemizle()
        if (!dg.on) return
        skipClick()
        if (dg.hedef && e.type === 'pointerup') d({ t: 'bol', id: dg.hedef[0], yon: dg.hedef[1], ile: dg.id })
      } else if (dg.t === 'rz') {
        dg.h.classList.remove('on')
        if (el) el.style.scrollSnapType = ''
        // kenara yalnız basmak boyutu değiştirmez
        if (dg.px !== undefined) d({ t: 'px', id: dg.id, px: dg.px })
      } else if (dg.t === 'pan') {
        if (!dg.on || !el) return
        skipClick()
        // bırakınca en yakın panonun başına oturur; o pano açık pano olur
        let best: HTMLElement | null = null
        let bd = 1e9
        for (const n of kids(el)) {
          const dd = Math.abs(n.offsetLeft - el.offsetLeft - el.scrollLeft)
          if (dd < bd) {
            bd = dd
            best = n
          }
        }
        canli.lock = Date.now() + 500
        if (best) {
          el.scrollTo({ left: best.offsetLeft - el.offsetLeft, behavior: 'smooth' })
          d({ t: 'seen', id: best.dataset.id ?? '' })
        }
        setTimeout(() => {
          el.style.scrollSnapType = ''
        }, 400)
      } else if (dg.on) {
        clr()
        dg.el.classList.remove('drag')
        dg.el.style.transform = ''
        skipClick()
        if (dg.ref && e.type === 'pointerup') d({ t: 'mv', id: dg.id, ref: dg.ref[0], after: dg.ref[1] })
      }
    }
    // sürüklemenin sonundaki tıklama bir düğmeye basmış sayılmasın
    const click = (e: MouseEvent) => {
      if (!skip) return
      skip = false
      e.stopPropagation()
      e.preventDefault()
    }
    document.addEventListener('pointerdown', down)
    document.addEventListener('pointermove', move)
    document.addEventListener('pointerup', drop)
    document.addEventListener('pointercancel', drop)
    document.addEventListener('click', click, true)
    return () => {
      document.removeEventListener('pointerdown', down)
      document.removeEventListener('pointermove', move)
      document.removeEventListener('pointerup', drop)
      document.removeEventListener('pointercancel', drop)
      document.removeEventListener('click', click, true)
    }
  }, [d])
}
