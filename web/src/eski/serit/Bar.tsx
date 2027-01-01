// ÜST ÇUBUK: tek çubuk. Sekmeler (ne açık; sabitler, klasörler), "+" yüzen seçiciyi açar, sağda küçültülmüş panolar bekler;
// genel bakış, komut kutusu, yardımcı.
import { useEffect, useState } from 'react'
import { FIRMS } from './data.ts'
import { Ico } from './Ico.tsx'
import { info, multi, tabItems, type Pane, type State } from './model.ts'
import { useSerit } from './ortam.ts'
import { Picker } from './Picker.tsx'
import { Thumb } from './Thumb.tsx'

export function Bar({ s }: { s: State }) {
  const { d, menu } = useSerit()
  const st = s.st
  const cur = st.panes.find((p) => p.id === st.act)
  const ci = cur ? info(cur) : { n: 'Açık pano yok', i: 'layout-grid' }
  const mu = multi(st)
  const mins = st.panes.filter((p) => p.min)
  const tab = (p: Pane) => <Tab key={p.id} p={p} on={p.id === st.act} mu={mu} />
  // sekmeler sığmayınca açık panonun sekmesi görünür yerde kalsın
  useEffect(() => {
    document.querySelector('.tabs .tb.on')?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [st.act])
  return (
    <header className="bar">
      <nav className="tabs" aria-label="Açık panolar">
        {tabItems(st).map((x) =>
          x.t === 'pane' ? (
            tab(x.p)
          ) : (
            <div key={x.g.id} className={'fgw' + (x.g.open ? ' open' : '')}>
              <button className="fg" onClick={() => d({ t: 'gt', g: x.g.id })} onContextMenu={(e) => menu(e, { t: 'grp', id: x.g.id })} title={`${x.g.n}: ${x.g.open ? 'kapat' : 'aç'}`} aria-expanded={x.g.open}>
                <Ico n="folder" s={15} />
                <span className="n">{x.g.n}</span>
                <span className="c">{x.ms.length}</span>
              </button>
              {x.g.open && x.ms.map(tab)}
            </div>
          ),
        )}
        <button className={'ib' + (s.pk ? ' on' : '')} id="pkb" onClick={() => d({ t: 'new' })} title="Yeni pano: kısayollar, uygulamalar, araçlar" aria-label="Yeni pano" aria-expanded={s.pk}>
          <Ico n="plus" s={18} />
        </button>
      </nav>
      <button className="mt" onClick={() => d({ t: 'ov' })} title="Genel bakış" aria-expanded={s.ov}>
        <Ico n={ci.i} s={16} />
        <span className="n">{ci.n}</span>
        <span className="c">{st.panes.length}</span>
      </button>
      <button className={'ib mn' + (s.pk ? ' on' : '')} onClick={() => d({ t: 'new' })} title="Yeni pano" aria-label="Yeni pano">
        <Ico n="plus" s={18} />
      </button>
      {mins.length > 0 && (
        <div className="mins" role="group" aria-label="Küçültülmüş panolar">
          {mins.map((p) => <Thumb key={p.id} p={p} cls="mth" />)}
        </div>
      )}
      <button className={'ib ovb' + (s.ov ? ' on' : '')} onClick={() => d({ t: 'ov' })} title="Genel bakış (⌘Ü)" aria-label="Genel bakış" aria-pressed={s.ov}>
        <Ico n="layout-grid" s={17} />
      </button>
      <button className="ib kb" onClick={() => d({ t: 'cmd' })} title="Komut kutusu (⌘K)" aria-label="Komut kutusu">
        <Ico n="command" s={16} />
      </button>
      <button className="aib" onClick={() => d({ t: 'ask' })} title="Yardımcı ile yeni uygulama" aria-expanded={s.ask}>
        <Ico n="sparkles" s={16} />
        <span>Yardımcı ile yeni uygulama</span>
      </button>
      {s.pk && <Picker s={s} />}
      {s.ask && <AskBox />}
    </header>
  )
}

function Tab({ p, on, mu }: { p: Pane; on: boolean; mu: boolean }) {
  const { d, menu } = useSerit()
  const x = info(p)
  const f = FIRMS[p.fm]
  return (
    <div className={'tb' + (on ? ' on' : '') + (p.pin ? ' pin' : '')} onContextMenu={(e) => menu(e, { t: 'pane', id: p.id })}>
      <button className="tn" onClick={() => d({ t: 'focus', id: p.id })} title={x.n + (mu ? ' · ' + f.n : '') + (p.pin ? ' · sabit' : '')}>
        {mu && <span className="fd" style={{ background: f.c }} />}
        <Ico n={x.i} s={16} />
        {!p.pin && <span className="n">{x.n}</span>}
      </button>
      {!p.pin && (
        <button className="x" onClick={() => d({ t: 'close', id: p.id })} title="Kapat" aria-label={`${x.n} panosunu kapat`}>
          <Ico n="x" s={14} />
        </button>
      )}
    </div>
  )
}

const ORNEK = ['Sosyal medyamı yönetecek bir şey', 'Giderlerimi takip et', 'Randevu defteri']

/** Yardımcı ile yeni uygulama: istek yazılır, sağa (sahte içerikli) yeni bir pano eklenir. */
function AskBox() {
  const { d } = useSerit()
  const [v, setV] = useState('')
  return (
    <div className="pop r" role="dialog" aria-label="Yardımcı ile yeni uygulama">
      <div className="note">Ne lazım? Yardımcı onu sağa yeni bir pano olarak kurar.</div>
      <input
        className="cin"
        autoFocus
        value={v}
        placeholder="Örn. sosyal medyamı yönetecek bir şey"
        aria-label="İstek"
        autoComplete="off"
        onChange={(e) => setV(e.target.value)}
        onKeyDown={(e) => {
          if (e.key !== 'Enter') return
          e.preventDefault()
          d({ t: 'make', q: v })
        }}
      />
      <div className="chips">
        {ORNEK.map((x) => (
          <button key={x} onClick={() => d({ t: 'make', q: x })}>
            {x}
          </button>
        ))}
      </div>
      <button className="aib" onClick={() => d({ t: 'make', q: v })}>
        Oluştur
      </button>
    </div>
  )
}
