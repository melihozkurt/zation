import { useMemo, useState } from 'react'
import type { Core } from '../core/wasm'
import { KIND_META, addressOf, type Action, type Tab } from '../tabs/model'

type Props = {
  core: Core
  tabs: Tab[]
  activeId: string
  dispatch: (a: Action) => void
  onClose: () => void
  onNewTab: () => void
}

function preview(tab: Tab): string {
  switch (tab.kind) {
    case 'web':
      return tab.url
    case 'note':
      return tab.text.slice(0, 140) || 'Boş not'
    case 'tasks':
      return tab.items.length
        ? tab.items.slice(0, 4).map((i) => `${i.done ? '✓' : '○'} ${i.text}`).join('\n')
        : 'Görev yok'
    case 'start':
      return 'Yeni sekme'
  }
}

// Safari'nin sekme ızgarası: hepsini bir bakışta gör, ara, geç ya da kapat.
export function TabOverview({ core, tabs, activeId, dispatch, onClose, onNewTab }: Props) {
  const [q, setQ] = useState('')
  const shown = useMemo(() => {
    if (!q.trim()) return tabs
    return tabs
      .map((t) => ({ t, s: Math.max(core.fuzzy(q, t.title), core.fuzzy(q, addressOf(t)), core.fuzzy(q, preview(t))) }))
      .filter((m) => m.s >= 0)
      .sort((a, b) => b.s - a.s)
      .map((m) => m.t)
  }, [q, tabs, core])

  const open = (id: string) => {
    dispatch({ type: 'activate', id })
    onClose()
  }

  return (
    <div className="overview" role="dialog" aria-label="Tüm sekmeler" onKeyDown={(e) => e.key === 'Escape' && onClose()}>
      <div className="overview-head">
        <input
          autoFocus
          className="overview-search"
          placeholder={`${tabs.length} sekmede ara`}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && shown[0] && open(shown[0].id)}
        />
        <button className="icon-btn" aria-label="Yeni sekme" onClick={() => { onNewTab(); onClose() }}>
          +
        </button>
        <button className="text-btn" onClick={onClose}>
          Bitti
        </button>
      </div>
      <div className="overview-grid">
        {shown.map((t) => (
          <article
            key={t.id}
            className={`thumb ${t.id === activeId ? 'is-active' : ''}`}
            onClick={() => open(t.id)}
          >
            <header>
              <button
                className="tab-close"
                aria-label={`${t.title} sekmesini kapat`}
                onClick={(e) => {
                  e.stopPropagation()
                  dispatch({ type: 'close', id: t.id })
                }}
              >
                ×
              </button>
              <span className="tab-icon">{KIND_META[t.kind].icon}</span>
              <span className="tab-title">{t.title}</span>
            </header>
            <pre className="thumb-body">{preview(t)}</pre>
          </article>
        ))}
        {shown.length === 0 && <p className="muted">“{q}” ile eşleşen sekme yok.</p>}
      </div>
    </div>
  )
}
