// Sağ tık menüsü: sekmede, pano başlığında ve küçük resimde pano işleri; klasör düğmesinde klasör işleri; seçicide "yeni panoda aç" ve kısayol.
import { useKabuk } from './kabuk.ts'
import { Fragment, useLayoutEffect, useRef, useState } from 'react'
import { Ico } from './Ico.tsx'
import { firmOf, grpOf, type Action, type State } from './model.ts'
import { pencereIsleri, sadeMenu } from './ogemenu.ts'
import { useSerit, type Menu } from './ortam.ts'
import { SiteIko } from './PanoIko.tsx'
import { cubukNitelik } from './tema.ts'
import { cssOlcek } from './yerli.ts'

export type MenuAt = Menu & { x: number; y: number }

export function CtxMenu({ s, m }: { s: State; m: MenuAt }) {
  const { d } = useSerit()
  const renk = useKabuk().cubukRenk
  const ref = useRef<HTMLDivElement>(null)
  /** onay bekleyen satır */
  const [sor, setSor] = useState<number | null>(null)
  /** altı açık duran satır */
  const [acik, setAcik] = useState<number | null>(null)
  // ekrandan taşmasın
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const b = m.t === 'liste' ? m.dugme : undefined
    const z = cssOlcek()
    const ust = b && b.top / z - el.offsetHeight - 8
    const [x, y] = b ? [b.left / z, ust! >= 8 ? ust! : b.bottom / z + 8] : [m.x / z, m.y / z]
    el.style.left = Math.max(8, Math.min(x, innerWidth / z - el.offsetWidth - 8)) + 'px'
    el.style.top = Math.max(8, Math.min(y, innerHeight / z - el.offsetHeight - 8)) + 'px'
  })
  const st = s.st
  const it = (a: Action, ic: string, tx: string) => (
    <button className="pr" key={tx} onClick={() => d(a)}>
      <Ico n={ic} s={18} />
      <span>{tx}</span>
    </button>
  )
  let body
  if (m.t === 'liste' || m.t === 'pane') {
    const l = sadeMenu(m.t === 'liste' ? m.l : pencereIsleri(s, m.id, d))
    if (!l.length) return null
    body = l.map((x, i) =>
      x && sor === i ? (
        <div className="kb-onay" key={i}>
          <button className="pr" role="menuitem">Vazgeç</button>
          <button className="pr sil" role="menuitem" onClick={(e) => (e.detail < 2 ? x.go() : e.stopPropagation())}>Sil</button>
        </div>
      ) : x?.alt ? (
        <Fragment key={i}>
          <button className="pr" role="menuitem" aria-expanded={acik === i} onClick={(e) => (e.stopPropagation(), setAcik(acik === i ? null : i))}>
            <Ico n={x.i} s={18} />
            <span className="n">{x.n}</span>
            <Ico n={acik === i ? 'chevron-down' : 'chevron-right'} s={18} />
          </button>
          {acik === i && x.alt.map((y) => (
            <button className="pr alt" role="menuitem" key={y.n} onClick={y.go}>
              <Ico n={y.i} s={18} />
              <span className="n">{y.n}</span>
            </button>
          ))}
        </Fragment>
      ) : x ? (
        <button className={'pr' + (x.sil ? ' sil' : '') + (x.secili ? ' on' : '')} role="menuitem" key={i} onClick={x.onay ? (e) => (e.stopPropagation(), setSor(i)) : x.go}>
          <SiteIko url={x.url} boy={18} yoksa={<Ico n={x.i} s={18} />} />
          <span className="n">{x.n}</span>
          {x.secili && <Ico n="check" s={18} />}
        </button>
      ) : (
        <div className="psep" key={i} />
      ),
    )
  } else if (m.t === 'grp') {
    const g = grpOf(st, m.id)
    if (!g) return null
    body = (
      <>
        {it({ t: 'gt', g: g.id }, 'folder', g.open ? 'Klasörü kapat' : 'Klasörü aç')}
        {it({ t: 'gx', g: g.id }, 'x', 'Klasörü dağıt (panolar kalır)')}
      </>
    )
  } else {
    body = (
      <>
        {it({ t: 'open', kind: m.kind, ref: m.ref, fresh: true }, 'plus', 'Yeni panoda aç')}
        {it({ t: 'fav', ref: m.ref }, 'heart', firmOf(s).fav.includes(m.ref) ? 'Kısayoldan çıkar' : 'Kısayol yap')}
      </>
    )
  }
  return (
    <div className="ctx" {...cubukNitelik(renk)} ref={ref} role="menu" style={{ left: m.x, top: m.y }}>
      {body}
    </div>
  )
}
