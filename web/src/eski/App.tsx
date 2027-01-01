import { useCallback, useEffect, useReducer, useState } from 'react'
import { TabBar } from './components/TabBar'
import { TabContent } from './components/TabContent'
import { TabOverview } from './components/TabOverview'
import { Toolbar } from './components/Toolbar'
import type { Core } from './core/wasm'
import { loadState, makeTab, reducer, saveState, webTab, type TabData } from './tabs/model'

const SEARCH_URL = 'https://duckduckgo.com/?q='

export default function App({ core }: { core: Core }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadState)
  const [overview, setOverview] = useState(false)
  const [focusSignal, setFocusSignal] = useState(0)
  const active = state.tabs.find((t) => t.id === state.activeId) ?? state.tabs[0]

  useEffect(() => saveState(state), [state])

  useEffect(() => {
    document.title = active.kind === 'start' ? 'Zation' : `${active.title} · Zation`
  }, [active])

  const newTab = useCallback(() => {
    dispatch({ type: 'open', tab: makeTab() })
    setFocusSignal((n) => n + 1)
  }, [])

  // Boş "Yeni Sekme" yerinde dönüşür; dolu bir sekme ise korunur ve yanına yenisi açılır.
  const create = useCallback(
    (data: TabData) => {
      const tab = data.kind === 'web' ? webTab(data.url) : makeTab(data)
      if (active.kind === 'start') dispatch({ type: 'replace', id: active.id, tab })
      else dispatch({ type: 'open', tab })
    },
    [active],
  )

  const submitAddress = (input: string) => {
    const text = input.trim()
    const kind = core.classify(text)
    if (kind === 'internal') {
      const page = text.slice('zation:'.length).toLowerCase()
      create(page.startsWith('gorev') || page.startsWith('görev') ? { kind: 'tasks', items: [] } : { kind: 'note', text: '' })
      return
    }
    const url =
      kind === 'url'
        ? /^https?:\/\//i.test(text) ? text : `${text.startsWith('localhost') ? 'http' : 'https'}://${text}`
        : SEARCH_URL + encodeURIComponent(text)
    if (active.kind === 'web' || active.kind === 'start') dispatch({ type: 'navigate', id: active.id, url })
    else dispatch({ type: 'open', tab: webTab(url) })
  }

  // Tarayıcı ⌘T / ⌘W gibi kısayolları kendine ayırır, o yüzden şimdilik ⌥ (Option/Alt) kullanıyoruz.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!e.altKey || e.metaKey || e.ctrlKey) return
      const digit = /^Digit([1-9])$/.exec(e.code)
      const run = (fn: () => void) => {
        e.preventDefault()
        fn()
      }
      if (digit) return run(() => dispatch({ type: 'activateIndex', index: Number(digit[1]) - 1 }))
      // Mac'te ⌥ harfi değiştirir (⌥T → †), bu yüzden fiziksel tuşa (code) bakıyoruz.
      const code = e.code || ({ '\\': 'Backslash', '[': 'BracketLeft', ']': 'BracketRight' } as Record<string, string>)[e.key]
      switch (code) {
        case 'KeyT':
          return run(newTab)
        case 'KeyW':
          return run(() => dispatch({ type: 'close', id: state.activeId }))
        case 'KeyN':
          return run(() => dispatch({ type: 'open', tab: makeTab({ kind: 'note', text: '' }) }))
        case 'KeyL':
          return run(() => setFocusSignal((n) => n + 1))
        case 'Backslash':
          return run(() => setOverview((v) => !v))
        case 'BracketRight':
          return run(() => dispatch({ type: 'cycle', delta: 1 }))
        case 'BracketLeft':
          return run(() => dispatch({ type: 'cycle', delta: -1 }))
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [newTab, state.activeId])

  return (
    <div className="shell">
      <Toolbar
        core={core}
        active={active}
        tabs={state.tabs}
        canBack={active.kind === 'web' && active.index > 0}
        canForward={active.kind === 'web' && active.index < active.history.length - 1}
        onBack={() => dispatch({ type: 'history', id: active.id, delta: -1 })}
        onForward={() => dispatch({ type: 'history', id: active.id, delta: 1 })}
        onSubmit={submitAddress}
        onSwitch={(id) => dispatch({ type: 'activate', id })}
        onOverview={() => setOverview(true)}
        onNewTab={newTab}
        focusSignal={focusSignal}
      />
      {state.tabs.length > 1 && (
        <TabBar tabs={state.tabs} activeId={state.activeId} dispatch={dispatch} onNewTab={newTab} />
      )}
      <main className="content">
        {state.tabs.map((tab) => (
          <section key={tab.id} className="pane" hidden={tab.id !== active.id} role="tabpanel">
            <TabContent
              tab={tab}
              tabs={state.tabs}
              dispatch={dispatch}
              onCreate={create}
              onFocusAddress={() => setFocusSignal((n) => n + 1)}
            />
          </section>
        ))}
      </main>
      {overview && (
        <TabOverview
          core={core}
          tabs={state.tabs}
          activeId={state.activeId}
          dispatch={dispatch}
          onClose={() => setOverview(false)}
          onNewTab={newTab}
        />
      )}
    </div>
  )
}
