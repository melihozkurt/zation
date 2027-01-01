import { useState } from 'react'
import { KIND_META, hostOf, uid, type Action, type Tab, type TabData } from '../tabs/model'

type Props = {
  tab: Tab
  tabs: Tab[]
  dispatch: (a: Action) => void
  onCreate: (data: TabData) => void
  onFocusAddress: () => void
}

// Her sekmenin görünümü. Sekmeler arasında geçerken hiçbiri kaldırılmaz,
// yalnızca gizlenir: web sayfası yeniden yüklenmez, yazılan not kaybolmaz.
export function TabContent(p: Props) {
  switch (p.tab.kind) {
    case 'start':
      return <StartPage {...p} />
    case 'web':
      return <WebView tab={p.tab} />
    case 'note':
      return <NoteView tab={p.tab} dispatch={p.dispatch} />
    case 'tasks':
      return <TasksView tab={p.tab} dispatch={p.dispatch} />
  }
}

function StartPage({ tab, tabs, dispatch, onCreate, onFocusAddress }: Props) {
  const others = tabs.filter((t) => t.id !== tab.id)
  const replaceWith = (data: TabData) => onCreate(data)
  return (
    <div className="page start">
      <h1 className="wordmark">Zation</h1>
      <p className="muted">Bu sekmede ne açmak istersin?</p>
      <div className="start-actions">
        <button className="card-btn" onClick={onFocusAddress}>
          <span className="card-icon">{KIND_META.web.icon}</span>
          <span>Web sayfası</span>
          <kbd>⌥L</kbd>
        </button>
        <button className="card-btn" onClick={() => replaceWith({ kind: 'note', text: '' })}>
          <span className="card-icon">{KIND_META.note.icon}</span>
          <span>Not</span>
          <kbd>⌥N</kbd>
        </button>
        <button className="card-btn" onClick={() => replaceWith({ kind: 'tasks', items: [] })}>
          <span className="card-icon">{KIND_META.tasks.icon}</span>
          <span>Görevler</span>
        </button>
      </div>
      {others.length > 0 && (
        <section className="start-open">
          <h2>Açık sekmeler</h2>
          <ul>
            {others.map((t) => (
              <li key={t.id}>
                <button onClick={() => dispatch({ type: 'activate', id: t.id })}>
                  <span className="tab-icon">{KIND_META[t.kind].icon}</span>
                  {t.title}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

function WebView({ tab }: { tab: Extract<Tab, { kind: 'web' }> }) {
  return (
    <div className="web">
      <div className="web-strip">
        <span>
          {hostOf(tab.url)} içeriği gömmeye izin vermiyorsa burada boş görünür.
        </span>
        <a href={tab.url} target="_blank" rel="noreferrer">
          Ayrı pencerede aç ↗
        </a>
      </div>
      <iframe
        key={tab.url}
        src={tab.url}
        title={tab.title}
        sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
        referrerPolicy="no-referrer"
      />
    </div>
  )
}

function NoteView({ tab, dispatch }: { tab: Extract<Tab, { kind: 'note' }>; dispatch: (a: Action) => void }) {
  return (
    <div className="page note">
      <input
        className="note-title"
        value={tab.title}
        aria-label="Not başlığı"
        onChange={(e) => dispatch({ type: 'update', id: tab.id, patch: { title: e.target.value || 'Not' } })}
      />
      <textarea
        className="note-body"
        placeholder="Yazmaya başla…"
        aria-label="Not"
        value={tab.text}
        autoFocus
        onChange={(e) => dispatch({ type: 'update', id: tab.id, patch: { text: e.target.value } })}
      />
    </div>
  )
}

function TasksView({ tab, dispatch }: { tab: Extract<Tab, { kind: 'tasks' }>; dispatch: (a: Action) => void }) {
  const [draft, setDraft] = useState('')
  const set = (items: typeof tab.items) => dispatch({ type: 'update', id: tab.id, patch: { items } })
  const left = tab.items.filter((i) => !i.done).length
  return (
    <div className="page tasks">
      <h1>{tab.title}</h1>
      <p className="muted">{tab.items.length ? `${left} görev kaldı` : 'Henüz görev yok'}</p>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (!draft.trim()) return
          set([...tab.items, { id: uid(), text: draft.trim(), done: false }])
          setDraft('')
        }}
      >
        <input
          className="task-input"
          placeholder="Görev ekle ve Enter'a bas"
          value={draft}
          autoFocus
          onChange={(e) => setDraft(e.target.value)}
        />
      </form>
      <ul className="task-list">
        {tab.items.map((it) => (
          <li key={it.id} className={it.done ? 'is-done' : ''}>
            <label>
              <input
                type="checkbox"
                checked={it.done}
                onChange={() => set(tab.items.map((x) => (x.id === it.id ? { ...x, done: !x.done } : x)))}
              />
              <span>{it.text}</span>
            </label>
            <button
              className="icon-btn"
              aria-label="Görevi sil"
              onClick={() => set(tab.items.filter((x) => x.id !== it.id))}
            >
              ×
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
