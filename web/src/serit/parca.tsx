// Birkaç yerde kullanılan küçük parçalar.
import { FIRMS, type Dev, type Rows } from './data.ts'
import { Ico } from './Ico.tsx'
import { useSerit } from './ortam.ts'

/** İkon karesi. Uygulamalar kendi renginde, araçlar çerçeveli. */
export function Tile({ i, dev }: { i: string; dev?: Dev }) {
  return (
    <span className={'tl' + (dev ? ' own' : '')} style={dev ? { background: dev.c, color: dev.on } : undefined}>
      <Ico n={i} s={18} />
    </span>
  )
}

/** Alanın renkli baş harfi. */
export function Sq({ k }: { k: string }) {
  const f = FIRMS[k]
  return (
    <span className="sq" style={{ background: f.c, color: f.on }}>
      {f.n[0]}
    </span>
  )
}

export function Panel({ hd, rows }: { hd?: string; rows?: Rows }) {
  return (
    <div className="panel">
      {hd && <div className="hd">{hd}</div>}
      <div className="grp">
        {rows?.length ? (
          rows.map((x, i) => (
            <div className="rw" key={i}>
              <span className="a">{x[0]}</span>
              <span className="b">{x[1]}</span>
            </div>
          ))
        ) : (
          <div className="note">Örnek veri yok.</div>
        )}
      </div>
    </div>
  )
}

export function Empty() {
  const { d } = useSerit()
  return (
    <div className="empty">
      <div>Açık pano yok.</div>
      <button className="aib" onClick={() => d({ t: 'new' })}>
        <Ico n="plus" s={18} />
        <span>Bir şey aç</span>
      </button>
    </div>
  )
}
