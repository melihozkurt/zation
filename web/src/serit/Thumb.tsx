import { Body } from './Body.tsx'
import { info, type Pane } from './model.ts'
import { useSerit } from './ortam.ts'

/** Küçük resim: panonun gövdesi küçültülmüş hâlde. İçindeki düğmeler çalışmaz; basınca o panoya gidilir. */
export function Thumb({ p, cls }: { p: Pane; cls: 'th' | 'mth' }) {
  const { d, menu } = useSerit()
  const x = info(p)
  const go = () => d({ t: 'focus', id: p.id })
  return (
    <div
      className={cls}
      role="button"
      tabIndex={0}
      onClick={go}
      onKeyDown={(e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return
        e.preventDefault()
        go()
      }}
      onContextMenu={(e) => menu(e, { t: 'pane', id: p.id })}
      aria-label={`${x.n} panosuna git`}
    >
      <div className="thi" inert>
        <Body p={p} mini />
      </div>
    </div>
  )
}
