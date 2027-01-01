// MENÜNÜN KENDİ ÖLÇÜSÜ: yan kenarından tutup çekince iki yana birden, ortası yerinde kalarak genişler; üst kenarından uzar, köşesinden ikisi birden.
// Kenara iki kez basmak ya da Menü boyu'ndan bir boy seçmek hazır ölçüye döner. Dar ekranda yoktur: orada menü ekranın enindedir.
import type { PointerEvent } from 'react'
import { kabukYaz } from './kabuk.ts'
import { olcuSigdir, type PanelOlcu } from './panelolcu.ts'
import { cssOlcek } from './yerli.ts'

export const KENAR = ['sol', 'sag', 'ust', 'sol ust', 'sag ust'] as const
export const panelStil = (o: PanelOlcu): Record<string, string> => ({ '--p-en': o.en + 'px', '--p-boy': o.boy + 'px' })

export function kenarCek(e: PointerEvent<HTMLElement>, k: (typeof KENAR)[number]): void {
  const panel = e.currentTarget.closest<HTMLElement>('.kb-panel')
  if (e.button || !panel) return
  e.preventDefault()
  const tut = e.currentTarget
  tut.setPointerCapture(e.pointerId)
  const z = cssOlcek()
  const { width, height: tam } = panel.getBoundingClientRect()
  // çubuğun satırı ölçüye girmez (kabuk.css --mn-alt)
  const height = tam - (panel.closest('.app.alt') && !panel.dataset.cubuk ? (document.querySelector('.kbu .kb-orta')?.getBoundingClientRect().height ?? 0) : 0)
  const [x0, y0] = [e.clientX, e.clientY]
  let o: PanelOlcu | undefined
  const oynat = (v: globalThis.PointerEvent) => {
    if (!v.buttons) return bitir()
    const dx = k.startsWith('sol') ? x0 - v.clientX : k.startsWith('sag') ? v.clientX - x0 : 0
    const dy = k.endsWith('ust') ? y0 - v.clientY : 0
    // basmak çekmek değildir
    if (!o && Math.abs(dx) + Math.abs(dy) < 3) return
    o = olcuSigdir({ en: (width + 2 * dx) / z, boy: (height + dy) / z }, innerWidth / z, innerHeight / z)
    // çekerken yalnız ölçü değişir, kayıt bırakınca yazılır
    panel.classList.add('olculu', 'cekiliyor')
    for (const [ad, v] of Object.entries(panelStil(o))) panel.style.setProperty(ad, v)
  }
  const bitir = () => {
    tut.removeEventListener('pointermove', oynat)
    tut.removeEventListener('pointerup', bitir)
    tut.removeEventListener('pointercancel', bitir)
    panel.classList.remove('cekiliyor')
    if (o) kabukYaz({ menuOlcu: o })
  }
  tut.addEventListener('pointermove', oynat)
  tut.addEventListener('pointerup', bitir)
  tut.addEventListener('pointercancel', bitir)
}
