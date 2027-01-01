// Eski: panonun üstünde beliren başlık çubuğu (tutamak, ad, araca göre düğmeler, web adres kutusu).
// Kaldırıldı: boyut, gizle, kapat, geri/ileri ve adres artık üst çubukta ve sekme listesinde.
import { memo, useState, type CSSProperties } from 'react'
import { FIRMS, T } from './data.ts'
import { Body } from './Body.tsx'
import { Ico } from './Ico.tsx'
import { SEARCH, info, type Pane } from './model.ts'
import { useSerit } from './ortam.ts'

function Head({ p }: { p: Pane }) {
  const { menu } = useSerit()
  const x = info(p)
  return (
    <header className="ph" onContextMenu={(e) => menu(e, { t: 'pane', id: p.id })}>
      <span className="gp" title="Tutup sürükleyince şerit kayar">
        <Ico n="grip-vertical" s={15} />
      </span>
      <span className="t">
        <Ico n={x.i} s={15} />
        {x.n}
        {p.pin && <Ico n="pin" s={12} />}
      </span>
      <span className="md">
        <Mid p={p} />
      </span>
      {/* genişlik adres alanındaki düğmede; gizle ve kapat sekme listesinde */}
    </header>
  )
}

const SUZ = ['crm', 'destek', 'gorev', 'gelen', 'satis']

/** Başlığın ortası: araca göre değişir. Web panosunda geri, ileri ve adres çalışır; ötekiler örnektir, bir şey yapmaz. */
function Mid({ p }: { p: Pane }) {
  const { d } = useSerit()
  const b = (ic: string, t: string) => (
    <button className="hb" title={`${t} (örnek)`} aria-label={t}>
      <Ico n={ic} s={15} />
    </button>
  )
  if (p.kind === 'web')
    return (
      <>
        <button className="hb" disabled={p.hi <= 0} onClick={() => d({ t: 'hist', id: p.id, d: -1 })} title="Geri" aria-label="Geri">
          <Ico n="chevron-left" s={15} />
        </button>
        <button className="hb" disabled={p.hi >= p.hist.length - 1} onClick={() => d({ t: 'hist', id: p.id, d: 1 })} title="İleri" aria-label="İleri">
          <Ico n="chevron-right" s={15} />
        </button>
        <UrlBox key={p.ref} p={p} />
      </>
    )
  if (p.kind === 'proj')
    return (
      <>
        {b('eye', 'Önizle')}
        <button className="hbt" title="Yayınla (örnek)">
          <Ico n="rocket" s={13} />
          Yayınla
        </button>
      </>
    )
  const notlar = p.kind === 'tool' && p.ref === 'dosya' && T.dosya.m[p.sec[0]]?.[1][p.sec[1]]?.n === 'Notlar'
  if (p.kind === 'note' || notlar)
    return (
      <>
        {b('bold', 'Kalın')}
        {b('italic', 'Eğik')}
        {b('underline', 'Altı çizili')}
      </>
    )
  if (p.kind === 'tool' && SUZ.includes(p.ref ?? '')) return b('list-filter', 'Süz')
  return null
}

/** Adres satırı. Yazılan şeyi çekirdek sınıflandırır: adresse gidilir, değilse aranır; `zation:not` ve `zation:gorev` yeni pano açar. */
function UrlBox({ p }: { p: Pane }) {
  const { d, core } = useSerit()
  const [v, setV] = useState(p.ref ?? '')
  const git = () => {
    const text = v.trim()
    if (!text) return
    const kind = core.classify(text)
    if (kind === 'internal') {
      const page = text.slice('zation:'.length).toLocaleLowerCase('tr')
      d(page.startsWith('gorev') || page.startsWith('görev') ? { t: 'tasks' } : { t: 'note' })
    } else d({ t: 'url', id: p.id, url: kind === 'url' ? text : SEARCH + encodeURIComponent(text) })
  }
  return (
    <input
      className="url"
      value={v}
      aria-label="Adres ya da arama"
      spellCheck={false}
      autoComplete="off"
      onChange={(e) => setV(e.target.value)}
      onFocus={(e) => e.target.select()}
      onKeyDown={(e) => {
        if (e.key !== 'Enter') return
        e.preventDefault() // Enter yeni açılan notun içine satır olarak düşmesin
        git()
      }}
    />
  )
}
