// SAYFADA BUL: adanın yerine geçer (menü açmaz), böylece aranan sayfa görünür kalır.
import { useEffect, useRef, useState } from 'react'
import { Ico } from './Ico.tsx'
import type { Pane } from './model.ts'
import { bul } from './sayfa.ts'

export function Bul({ p, kapat }: { p: Pane; kapat: () => void }) {
  const [q, setQ] = useState('')
  const [say, setSay] = useState<number | null>(null)
  const kacinci = useRef(0)
  const ara = (yazi: string, yon: 0 | 1 | -1) => {
    kacinci.current = yon ? kacinci.current + yon : 0
    void bul(p, yazi, yon, kacinci.current).then((n) => setSay(yazi ? n : null))
  }
  // kapanınca ya da başka sekmeye geçince işaretler silinir
  useEffect(() => () => void bul(p, '', 0, 0), [p])
  const ok = (yon: 1 | -1, n: string, ic: string) => (
    <button className="kb-d" disabled={!say} onClick={() => ara(q, yon)} aria-label={n}>
      <Ico n={ic} s={20} />
    </button>
  )
  return (
    <>
      <span className="kb-ara">
        <Ico n="search" s={20} />
      </span>
      <input
        className="kb-girdi"
        autoFocus
        value={q}
        placeholder="Sayfada bul"
        aria-label="Sayfada bul"
        spellCheck={false}
        autoComplete="off"
        onChange={(e) => {
          setQ(e.target.value)
          ara(e.target.value, 0)
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && q) ara(q, e.shiftKey ? -1 : 1)
          if (e.key === 'Escape') kapat()
        }}
      />
      {say !== null && <span className="kb-bsay" role="status">{say || 'Yok'}</span>}
      {ok(-1, 'Önceki', 'arrow-up')}
      {ok(1, 'Sonraki', 'arrow-down')}
      <button className="kb-d" onClick={kapat} aria-label="Aramayı kapat">
        <Ico n="x" s={20} />
      </button>
    </>
  )
}
