import { useEffect, useMemo, useRef, useState } from 'react'
import type { Core } from '../core/wasm'
import { KIND_META, addressOf, hostOf, type Tab } from '../tabs/model'

type Props = {
  core: Core
  active: Tab
  tabs: Tab[]
  canBack: boolean
  canForward: boolean
  onBack: () => void
  onForward: () => void
  onSubmit: (input: string) => void
  onSwitch: (id: string) => void
  onOverview: () => void
  onNewTab: () => void
  focusSignal: number
}

export function Toolbar(p: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [focused, setFocused] = useState(false)
  const [draft, setDraft] = useState('')
  const [pick, setPick] = useState(0)

  useEffect(() => {
    if (!p.focusSignal) return
    inputRef.current?.focus()
    inputRef.current?.select()
  }, [p.focusSignal])

  // Yazarken açık sekmelerle eşleşenleri öner: "Sekmeye geç".
  const matches = useMemo(() => {
    if (!focused || !draft.trim()) return []
    return p.tabs
      .filter((t) => t.id !== p.active.id)
      .map((t) => ({ t, s: Math.max(p.core.fuzzy(draft, t.title), p.core.fuzzy(draft, addressOf(t))) }))
      .filter((m) => m.s >= 0)
      .sort((a, b) => b.s - a.s)
      .slice(0, 5)
      .map((m) => m.t)
  }, [draft, focused, p.tabs, p.active.id, p.core])

  const kind = draft.trim() ? p.core.classify(draft) : null
  const hint = kind === 'url' ? 'Git' : kind === 'internal' ? 'Aç' : kind === 'search' ? 'Ara' : ''

  const display =
    p.active.kind === 'web' ? hostOf(p.active.url) : p.active.kind === 'start' ? '' : KIND_META[p.active.kind].label

  return (
    <header className="toolbar">
      <div className="toolbar-side">
        <button className="icon-btn" aria-label="Geri" disabled={!p.canBack} onClick={p.onBack}>
          ‹
        </button>
        <button className="icon-btn" aria-label="İleri" disabled={!p.canForward} onClick={p.onForward}>
          ›
        </button>
      </div>

      <form
        className={`address ${focused ? 'is-focused' : ''}`}
        onSubmit={(e) => {
          e.preventDefault()
          const chosen = matches[pick - 1]
          if (chosen) p.onSwitch(chosen.id)
          else if (draft.trim()) p.onSubmit(draft)
          inputRef.current?.blur()
        }}
      >
        <input
          ref={inputRef}
          aria-label="Adres veya arama"
          placeholder="Ara, adres gir ya da zation:not yaz"
          value={focused ? draft : display}
          spellCheck={false}
          onFocus={(e) => {
            setFocused(true)
            setDraft(addressOf(p.active))
            setPick(0)
            requestAnimationFrame(() => e.target.select())
          }}
          onBlur={() => setFocused(false)}
          onChange={(e) => {
            setDraft(e.target.value)
            setPick(0)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') inputRef.current?.blur()
            if (e.key === 'ArrowDown') {
              e.preventDefault()
              setPick((i) => Math.min(i + 1, matches.length))
            }
            if (e.key === 'ArrowUp') {
              e.preventDefault()
              setPick((i) => Math.max(i - 1, 0))
            }
          }}
        />
        {focused && hint && <span className="address-hint">{hint} ↵</span>}
        {matches.length > 0 && (
          <ul className="suggest" role="listbox">
            {matches.map((t, i) => (
              <li
                key={t.id}
                role="option"
                aria-selected={pick === i + 1}
                className={pick === i + 1 ? 'is-picked' : ''}
                onMouseDown={(e) => {
                  e.preventDefault()
                  p.onSwitch(t.id)
                  inputRef.current?.blur()
                }}
              >
                <span className="tab-icon">{KIND_META[t.kind].icon}</span>
                <span className="suggest-title">{t.title}</span>
                <span className="suggest-meta">Sekmeye geç</span>
              </li>
            ))}
          </ul>
        )}
      </form>

      <div className="toolbar-side toolbar-right">
        <button className="icon-btn" aria-label="Yeni sekme" title="Yeni sekme (⌥T)" onClick={p.onNewTab}>
          +
        </button>
        <button className="icon-btn" aria-label="Tüm sekmeler" title="Tüm sekmeler (⌥\)" onClick={p.onOverview}>
          ⊞
        </button>
      </div>
    </header>
  )
}
