import { useState } from 'react'
import { KIND_META, type Action, type Tab } from '../tabs/model'

type Props = {
  tabs: Tab[]
  activeId: string
  dispatch: (a: Action) => void
  onNewTab: () => void
}

export function TabBar({ tabs, activeId, dispatch, onNewTab }: Props) {
  const [dragId, setDragId] = useState<string | null>(null)
  const [dropIndex, setDropIndex] = useState<number | null>(null)

  return (
    <div
      className="tabbar"
      role="tablist"
      onDoubleClick={(e) => e.target === e.currentTarget && onNewTab()}
    >
      {tabs.map((tab, i) => (
        <div
          key={tab.id}
          role="tab"
          aria-selected={tab.id === activeId}
          title={tab.title}
          className={[
            'tab',
            tab.id === activeId && 'is-active',
            tab.id === dragId && 'is-dragging',
            dropIndex === i && dragId !== tab.id && 'is-drop-before',
          ]
            .filter(Boolean)
            .join(' ')}
          draggable
          onDragStart={(e) => {
            setDragId(tab.id)
            e.dataTransfer.effectAllowed = 'move'
          }}
          onDragOver={(e) => {
            if (!dragId) return
            e.preventDefault()
            const r = e.currentTarget.getBoundingClientRect()
            setDropIndex(e.clientX < r.left + r.width / 2 ? i : i + 1)
          }}
          onDrop={(e) => {
            e.preventDefault()
            if (dragId && dropIndex != null) {
              const from = tabs.findIndex((t) => t.id === dragId)
              dispatch({ type: 'move', id: dragId, toIndex: dropIndex > from ? dropIndex - 1 : dropIndex })
            }
            setDragId(null)
            setDropIndex(null)
          }}
          onDragEnd={() => {
            setDragId(null)
            setDropIndex(null)
          }}
          onMouseDown={(e) => {
            if (e.button === 1) e.preventDefault()
          }}
          onAuxClick={(e) => e.button === 1 && dispatch({ type: 'close', id: tab.id })}
          onClick={() => dispatch({ type: 'activate', id: tab.id })}
        >
          <button
            className="tab-close"
            aria-label={`${tab.title} sekmesini kapat`}
            onClick={(e) => {
              e.stopPropagation()
              dispatch({ type: 'close', id: tab.id })
            }}
          >
            ×
          </button>
          <span className="tab-icon" aria-hidden>
            {KIND_META[tab.kind].icon}
          </span>
          <span className="tab-title">{tab.title}</span>
        </div>
      ))}
      {dropIndex === tabs.length && <div className="drop-end" />}
      <button className="icon-btn tabbar-add" aria-label="Yeni sekme" title="Yeni sekme (⌥T)" onClick={onNewTab}>
        +
      </button>
    </div>
  )
}
