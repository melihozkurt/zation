// Komut kutusu (⌘K): açık panolar, seçili alanın uygulamaları ve araçları, eylemler, renk modu, öteki alanlar.
import { Ico } from './Ico.tsx'
import { cmdItems, type State } from './model.ts'
import { useSerit } from './ortam.ts'

export function Cmd({ s }: { s: State }) {
  const { d } = useSerit()
  const items = cmdItems(s)
  return (
    <div className="cmd" onClick={(e) => e.target === e.currentTarget && d({ t: 'cmd' })}>
      <div className="cbox" role="dialog" aria-label="Komut kutusu">
        <input
          className="cin"
          autoFocus
          value={s.q}
          placeholder="Araç, uygulama ya da pano ara"
          aria-label="Komut"
          autoComplete="off"
          onChange={(e) => d({ t: 'q', q: e.target.value })}
          onKeyDown={(e) => {
            if (e.key !== 'Enter') return
            e.preventDefault()
            if (items[0]) d(items[0].a)
          }}
        />
        <div className="cl">
          {items.length === 0 && (
            <div className="note" style={{ padding: 10 }}>
              Eşleşen bir şey yok.
            </div>
          )}
          {items.map((x, i) => (
            <button className="pr" key={i} onClick={() => d(x.a)}>
              <Ico n={x.i} s={16} />
              <span>{x.n}</span>
              <span className="s">{x.s}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
