// GERÇEK TERMİNAL (masaüstü uygulaması): ekranı xterm çizer, kabuk src-tauri/src/term.rs'tedir.
// Oturum pencereye bağlıdır: alan değişse, pencere gizlense de sürer; yalnız pencere kapanınca biter.
import { useEffect, useRef } from 'react'
import { Channel, invoke } from '@tauri-apps/api/core'
import { Terminal } from '@xterm/xterm'
import { FitAddon } from '@xterm/addon-fit'
import '@xterm/xterm/css/xterm.css'

type Oturum = { t: Terminal; sigdir: FitAddon; el: HTMLDivElement; bitti: boolean }
const oturumlar = new Map<string, Oturum>()
const hata = (e: unknown) => console.warn('terminal:', e)

function baslat(id: string, o: Oturum): void {
  o.bitti = false
  const cikti = new Channel<ArrayBuffer>()
  cikti.onmessage = (v) => {
    if (v.byteLength) return o.t.write(new Uint8Array(v))
    o.bitti = true
    o.t.write('\r\n[oturum bitti · yenisi için Enter]\r\n')
  }
  invoke('term_ac', { id, en: o.t.cols, sira: o.t.rows, cikti }).catch((e) => o.t.write(`\r\nTerminal açılamadı: ${e}\r\n`))
}

function bagla(id: string, yuva: HTMLElement): Oturum {
  let o = oturumlar.get(id)
  if (o) {
    yuva.append(o.el)
    return o
  }
  const el = document.createElement('div')
  el.className = 'term-ic'
  yuva.append(el)
  const t = new Terminal({
    fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, monospace',
    fontSize: 13,
    cursorBlink: true,
    scrollback: 5000,
    theme: { background: '#141416', foreground: '#e8e8ea', cursor: '#e8e8ea' },
  })
  const sigdir = new FitAddon()
  t.loadAddon(sigdir)
  // yana kaydırma terminalde kalmaz: şerit ve en soldaki boşluk her alanda aynı hareketle çalışsın
  el.addEventListener(
    'wheel',
    (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return
      e.stopPropagation()
      const kopya = new WheelEvent('wheel', e)
      if (!el.parentElement?.dispatchEvent(kopya)) e.preventDefault()
    },
    { capture: true, passive: false },
  )
  t.open(el)
  sigdir.fit()
  const yeni: Oturum = { t, sigdir, el, bitti: false }
  t.onData((veri) => {
    if (yeni.bitti) {
      if (veri === '\r') baslat(id, yeni)
    } else invoke('term_yaz', { id, veri }).catch(hata)
  })
  t.onResize(({ cols, rows }) => void invoke('term_boy', { id, en: cols, sira: rows }).catch(hata))
  oturumlar.set(id, yeni)
  baslat(id, yeni)
  return yeni
}

/** Penceresi kapananların kabuğu biter. kalan: bütün alanlardaki pencereler */
export function termTemizle(kalan: Set<string>): void {
  let degisti = false
  for (const [id, o] of oturumlar) {
    if (kalan.has(id)) continue
    o.t.dispose()
    o.el.remove()
    oturumlar.delete(id)
    degisti = true
  }
  if (degisti) invoke('term_temizle', { kalan: [...oturumlar.keys()] }).catch(hata)
}

export function GercekTerm({ id }: { id: string }) {
  const yuva = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const y = yuva.current
    if (!y) return
    const o = bagla(id, y)
    // öndeki pencereyse yazmaya hemen başlanır
    if (y.closest('.pane.act')) o.t.focus()
    const g = new ResizeObserver(() => y.clientWidth > 0 && y.clientHeight > 0 && o.sigdir.fit())
    g.observe(y)
    return () => {
      g.disconnect()
      o.el.remove()
    }
  }, [id])
  return <div className="term term-gercek" ref={yuva} aria-label="Terminal" />
}
