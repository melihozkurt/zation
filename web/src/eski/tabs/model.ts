// Sekme modeli: her sekme bir "tür" taşır. Yeni bir içerik türü eklemek için
// buraya bir tür, TabContent'e bir görünüm eklemek yeterli.

export type Task = { id: string; text: string; done: boolean }

export type TabData =
  | { kind: 'start' }
  | { kind: 'web'; url: string; history: string[]; index: number }
  | { kind: 'note'; text: string }
  | { kind: 'tasks'; items: Task[] }

export type Tab = { id: string; title: string } & TabData
export type TabKind = TabData['kind']

export type State = { tabs: Tab[]; activeId: string }

export const uid = () => Math.random().toString(36).slice(2, 10)

export const KIND_META: Record<TabKind, { label: string; icon: string }> = {
  start: { label: 'Yeni Sekme', icon: '◎' },
  web: { label: 'Web', icon: '◍' },
  note: { label: 'Not', icon: '✎' },
  tasks: { label: 'Görevler', icon: '☑' },
}

export function makeTab(data: TabData = { kind: 'start' }): Tab {
  const title =
    data.kind === 'web' ? hostOf(data.url) : KIND_META[data.kind].label
  return { id: uid(), title, ...data }
}

export function webTab(url: string): Tab {
  return makeTab({ kind: 'web', url, history: [url], index: 0 })
}

export function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

/** Adres çubuğunda gösterilecek metin. */
export function addressOf(tab: Tab): string {
  switch (tab.kind) {
    case 'web':
      return tab.url
    case 'start':
      return ''
    default:
      return `zation:${tab.kind === 'note' ? 'not' : 'gorevler'}`
  }
}

export type Action =
  | { type: 'open'; tab: Tab; background?: boolean; after?: string }
  | { type: 'close'; id: string }
  | { type: 'activate'; id: string }
  | { type: 'activateIndex'; index: number }
  | { type: 'cycle'; delta: number }
  | { type: 'move'; id: string; toIndex: number }
  | { type: 'replace'; id: string; tab: Tab }
  | { type: 'update'; id: string; patch: Partial<Tab> }
  | { type: 'navigate'; id: string; url: string }
  | { type: 'history'; id: string; delta: number }

export function reducer(state: State, action: Action): State {
  const { tabs } = state
  const at = (id: string) => tabs.findIndex((t) => t.id === id)

  switch (action.type) {
    case 'open': {
      // Safari gibi: yeni sekme aktif sekmenin hemen sağına açılır.
      const anchor = at(action.after ?? state.activeId)
      const next = [...tabs]
      next.splice(anchor + 1, 0, action.tab)
      return { tabs: next, activeId: action.background ? state.activeId : action.tab.id }
    }
    case 'close': {
      const i = at(action.id)
      if (i < 0) return state
      const next = tabs.filter((t) => t.id !== action.id)
      if (next.length === 0) {
        const fresh = makeTab()
        return { tabs: [fresh], activeId: fresh.id }
      }
      const activeId =
        state.activeId === action.id ? next[Math.min(i, next.length - 1)].id : state.activeId
      return { tabs: next, activeId }
    }
    case 'activate':
      return at(action.id) < 0 ? state : { ...state, activeId: action.id }
    case 'activateIndex': {
      // 9 her zaman son sekme, Safari'deki gibi.
      const i = action.index >= 8 ? tabs.length - 1 : action.index
      return tabs[i] ? { ...state, activeId: tabs[i].id } : state
    }
    case 'cycle': {
      const i = at(state.activeId)
      const n = tabs.length
      return { ...state, activeId: tabs[(i + action.delta + n) % n].id }
    }
    case 'move': {
      const i = at(action.id)
      if (i < 0) return state
      const next = [...tabs]
      const [tab] = next.splice(i, 1)
      next.splice(Math.max(0, Math.min(action.toIndex, next.length)), 0, tab)
      return { ...state, tabs: next }
    }
    case 'replace':
      return {
        tabs: tabs.map((t) => (t.id === action.id ? { ...action.tab, id: t.id } : t)),
        activeId: state.activeId,
      }
    case 'update':
      return {
        ...state,
        tabs: tabs.map((t) => (t.id === action.id ? ({ ...t, ...action.patch } as Tab) : t)),
      }
    case 'navigate':
      return {
        ...state,
        tabs: tabs.map((t) => {
          if (t.id !== action.id) return t
          if (t.kind !== 'web') return { ...webTab(action.url), id: t.id }
          const history = [...t.history.slice(0, t.index + 1), action.url]
          return { ...t, url: action.url, title: hostOf(action.url), history, index: history.length - 1 }
        }),
      }
    case 'history':
      return {
        ...state,
        tabs: tabs.map((t) => {
          if (t.id !== action.id || t.kind !== 'web') return t
          const index = t.index + action.delta
          if (index < 0 || index >= t.history.length) return t
          const url = t.history[index]
          return { ...t, index, url, title: hostOf(url) }
        }),
      }
  }
}

const STORAGE_KEY = 'zation.tabs.v1'

export function loadState(): State {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const s = JSON.parse(raw) as State
      if (s.tabs?.length && s.tabs.some((t) => t.id === s.activeId)) return s
    }
  } catch {
    /* bozuk kayıt: sıfırdan başla */
  }
  const first = makeTab()
  return { tabs: [first], activeId: first.id }
}

export function saveState(state: State) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}
