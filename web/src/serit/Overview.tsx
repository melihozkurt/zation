// GENEL BAKIŞ: bütün panolar (küçültülmüşler ve kapalı klasördekiler dahil) tek ekranda.
// Şeridin en küçük hâli: ızgara (küçük resimler; sürükleyerek sıralanır). Şerit küçültülünce buraya gelinir (⋯ › Görünüm, ⌥− ya da kıstırma).
import { useLayoutEffect, type CSSProperties } from 'react'
import { FIRMS } from './data.ts'
import { Ico } from './Ico.tsx'
import { grpOf, info, multi, seg, type State } from './model.ts'
import { useSerit } from './ortam.ts'
import { Empty } from './parca.tsx'
import { Thumb } from './Thumb.tsx'

export function Overview({ s }: { s: State }) {
  const { d } = useSerit()
  const st = s.st
  const mu = multi(st)
  // açılınca ve görünüm değişince açık pano ortaya gelir
  useLayoutEffect(() => {
    document.querySelector('.oc.on')?.scrollIntoView({ inline: 'center', block: 'nearest' })
  }, [s.ovgo])
  return (
    <div className="ovw" role="dialog" aria-label="Genel bakış">
      <div className="ovh">
        <b>Genel bakış</b>
        <span className="c">{st.panes.length} pano</span>
        <span style={{ flex: 1 }} />
        <button className="ib" onClick={() => d({ t: 'ov' })} aria-label="Genel bakışı kapat">
          <Ico n="x" s={18} />
        </button>
      </div>
      <div className="ovl" id="ovl">
        {st.panes.length === 0 && <Empty />}
        {st.panes.map((p) => {
          const x = info(p)
          const g = grpOf(st, p.grp)
          return (
            <div key={p.id} className={'oc' + (p.id === st.act ? ' on' : '') + (p.min ? ' mnz' : '')} data-ov={p.id} data-seg={seg(p)} style={{ '--acc': FIRMS[p.fm].c } as CSSProperties}>
              <div className="oh">
                <Ico n={x.i} s={15} />
                <span className="t">{x.n}</span>
                {mu && <span className="bdg">{FIRMS[p.fm].n}</span>}
                {g && <span className="bdg">{g.n}</span>}
                {p.min && <span className="bdg">gizli</span>}
                <button className={'hb' + (p.pin ? ' on' : '')} onClick={() => d({ t: 'pin', id: p.id })} aria-label={p.pin ? 'Favorilerden çıkar' : 'Favorilere ekle'} aria-pressed={p.pin}>
                  <Ico n="heart" s={14} />
                </button>
                {!p.pin && (
                  <button className="hb" onClick={() => d({ t: 'close', id: p.id })} aria-label={`${x.n} panosunu kapat`}>
                    <Ico n="x" s={14} />
                  </button>
                )}
              </div>
              <Thumb p={p} cls="th" />
            </div>
          )
        })}
      </div>
    </div>
  )
}
