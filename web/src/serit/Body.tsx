import { cihazSig, type Cihaz } from './cihaz.ts'
import { GercekTerm } from './Terminal.tsx'
import { cerceveYuklendi } from './gecmis.ts'
// Pano gövdesi: türüne göre içerik. `mini` küçük resim içindir (genel bakış, küçültülmüş panolar): çerçeve yüklenmez, düğmeler çalışmaz.
import { Fragment, memo, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { FIRMS, PT, SAMPLE, T } from './data.ts'
import { Ico } from './Ico.tsx'
import { SohbetGovde } from './Sohbet.tsx'
import { ytGomme } from './medya.ts'
import { gommeBagla, medyaSil } from './medyaOlay.ts'
import { BASLA, devOf, host, type Pane } from './model.ts'
import { Baslangic } from './Baslangic.tsx'
import { useFirmalar, useSerit } from './ortam.ts'
import { Panel } from './parca.tsx'
import { cerceveIzin, izinCoz, useIzin } from './izin.ts'
import { izinIste, useMac } from './macPencere.ts'
import { useUygulamalar } from './uygulamalar.ts'
import { kutuOlc, masaustu, yerliGorunum, webGit, webYerlestir, yerliAdres, resimAbone, resimOku } from './yerli.ts'

type Props = { p: Pane; mini?: boolean }

/** Mac uygulamasının yuvası: penceresi buranın tam üstüne oturur (macPencere.ts). Altındaki yer tutucu, pencere
 *  henüz gelmediyse ya da kabuk öndeyken (menü açık) görünür. */
function MacBody({ p, mini }: Props) {
  const u = useUygulamalar().liste.find((x) => x.yol === p.ref)
  const { izin, oturan, yer } = useMac()
  // son görüntüsü: kaydırırken ve menü açıkken canlı pencerenin tam yerinde durur
  const foto = useSyncExternalStore(resimAbone, () => resimOku(p.id))
  const k = yer[p.id]
  if (!mini && foto && k)
    return (
      <div className="mac-yuva resimli" data-id={p.id}>
        <img className="mac-resim" src={foto} alt="" draggable={false} style={{ left: k.x, top: k.y, width: k.en, height: k.boy }} />
      </div>
    )
  const oturdu = oturan.has(p.id)
  const yazi = !masaustu
    ? 'Mac uygulamaları yalnız masaüstü sürümünde buraya oturur.'
    : !izin
      ? 'Uygulamanın burada açılması için izin gerekli. Düğmeye basınca açılan sayfadaki listede Zation’ı aç. Zaten açıksa kapatıp yeniden aç.'
      : !oturdu
        ? 'Açılıyor…'
        : ''
  return (
    <div className="mac-yuva" data-id={mini ? undefined : p.id}>
      {u?.ikon ? <img src={u.ikon} width={64} height={64} alt="" draggable={false} /> : <Ico n="app-window" s={40} />}
      <b>{p.title}</b>
      {!mini && yazi && <span>{yazi}</span>}
      {!mini && masaustu && !izin && (
        <button className="mac-one" onClick={() => void izinIste()}>
          İzin ver
        </button>
      )}
    </div>
  )
}

export const Body = memo(function Body({ p, mini }: Props) {
  switch (p.kind) {
    case 'tool':
      return <ToolBody p={p} />
    case 'proj':
      return <ProjBody p={p} mini={mini} />
    case 'web':
      return p.ref === BASLA ? <Baslangic p={p} mini={mini} /> : <WebBody p={p} mini={mini} />
    case 'note':
      return <NoteBody p={p} mini={mini} />
    case 'tasks':
      return <TasksBody p={p} mini={mini} />
    case 'sohbet':
      return <SohbetGovde p={p} mini={mini} />
    case 'term':
      return masaustu && !mini ? <GercekTerm id={p.id} /> : <TermBody mini={mini} />
    case 'mac':
      return <MacBody p={p} mini={mini} />
    case 'ai':
      return (
        <div className="tc">
          <h3>{p.ai?.t}</h3>
          <div className="note">Yardımcının şu istekten kurduğu örnek pano: “{p.ai?.q}”. İçerik sahtedir.</div>
          {p.ai?.ps.map((x) => <Panel key={x[0]} hd={x[0]} rows={x[1]} />)}
        </div>
      )
  }
})

/** Uygulamanın menüsünün başı. Üstte bölümün kısayolları (hep açık, menünün öteki satırları gibi); altında
 *  yalnız yazı olarak bölüm ve uygulamanın adı. Ada basınca üstteki panel o bölüm seçili açılır.
 *  Menü darken kısayollar ve ad yalnız ikon olur (uygulamanın sabit ikonu). */
function Konum({ p, ad }: { p: Pane; ad: string }) {
  const { d } = useSerit()
  const firmalar = useFirmalar()
  const f = FIRMS[p.fm]
  const kisalar = (firmalar[p.fm]?.fav ?? []).filter((id) => id !== 'home' && (T[id] || devOf(p.fm, id)))
  return (
    <>
      {kisalar.length > 0 && (
        <div className="tm-kisa">
          {kisalar.map((id) => {
            const dv = devOf(p.fm, id)
            const x = dv ? { n: dv.n, i: dv.i, kind: 'proj' as const } : { n: T[id].n, i: T[id].i, kind: 'tool' as const }
            const bu = p.ref === id
            return (
              <button key={id} className={'mi' + (bu ? ' on' : '')} onClick={() => !bu && d({ t: 'yerine', kind: x.kind, ref: id })} aria-label={x.n} aria-current={bu || undefined}>
                <Ico n={x.i} s={18} />
                <span className="n">{x.n}</span>
              </button>
            )
          })}
          <div className="mg" />
        </div>
      )}
      <button
        className="tm-bas"
        onClick={() => {
          d({ t: 'focus', id: p.id })
          d({ t: 'firm', k: p.fm })
          d({ t: 'cmd' })
        }}
        aria-label={`${f?.n ?? ''} · ${ad}: paneli aç`}
      >
        <Ico n="uygulama" s={18} />
        <span className="y">
          {f && <span className="u">{f.n}</span>}
          <span className="a">{ad}</span>
        </span>
      </button>
    </>
  )
}

// aracın menüsü panonun içinde, solda; pano darken üstte yatay sıra
function ToolBody({ p }: Props) {
  const { d } = useSerit()
  const t = T[p.ref ?? '']
  const [gi, ii] = p.sec
  const it = t?.m[gi]?.[1][ii]
  if (!t || !it) return null
  return (
    <div className={'tw' + (p.menu ? ' m-' + p.menu : '')}>
      <div className="tmy">
      <Konum p={p} ad={t.n} />
      <nav className="tm" aria-label={`${t.n} menüsü`}>
        {t.m.map((g, i) => (
          <Fragment key={g[0]}>
            {i > 0 && <div className="mg" />}
            {g[1].map((x, j) => (
              <button key={x.n} className={'mi' + (i === gi && j === ii ? ' on' : '')} onClick={() => d({ t: 'sec', id: p.id, g: i, i: j })} aria-label={x.n}>
                <Ico n={x.i} s={18} />
                <span className="n">{x.n}</span>
              </button>
            ))}
          </Fragment>
        ))}
      </nav>
      </div>
      <div className="tc">
        <h3>{it.n}</h3>
        {it.d && <div className="note">{it.d}</div>}
        <Panel rows={FIRMS[p.fm]?.ek ? undefined : SAMPLE[it.n]} />
      </div>
    </div>
  )
}

function ProjBody({ p, mini }: Props) {
  const { d } = useSerit()
  const dv = devOf(p.fm, p.ref)
  if (!dv) return null
  const t = PT[p.pt]
  // bölümün içinden tek ekran
  const tek = p.pa === undefined ? undefined : t[2][p.pa]
  return (
    <div className={'tw' + (p.menu ? ' m-' + p.menu : '')}>
      <div className="tmy">
      <Konum p={p} ad={dv.n} />
      <nav className="tm" aria-label={`${dv.n} menüsü`}>
        {PT.map((_, i) => (
          <Fragment key={i}>
            {(i === 5 || i === 8) && <div className="mg" />}
            <button className={'mi' + (i === p.pt ? ' on' : '')} onClick={() => d({ t: 'pt', id: p.id, i })} aria-label={PT[i][0]}>
              <Ico n={PT[i][1]} s={18} />
              <span className="n">{PT[i][0]}</span>
            </button>
          </Fragment>
        ))}
      </nav>
      </div>
      {p.pt !== 2 ? (
        <div className="tc">
          <h3>{tek ?? t[0]}</h3>
          <div className="note">
            {tek ? t[0] : `${dv.k} · ${dv.d}`}
          </div>
          {tek ? <Panel rows={dv.ek ? undefined : SAMPLE[tek]} /> : t[2].map((n) => <Panel key={n} hd={n} rows={dv.ek ? undefined : SAMPLE[n]} />)}
        </div>
      ) : dv.board && !mini ? (
        <div className="tf">
          <CihazKutu c={p.cihaz}>
            <div className="note">Board burada açılır. {dv.board} adresinde çalışan bir Board yoksa önce onu başlat.</div>
            <iframe className="bf" src={dv.board} title={`${dv.n} Board`} />
          </CihazKutu>
        </div>
      ) : (
        <div className="tf">
          <div className="tc">
            <h3>Board</h3>
            <div className="note">Bu projenin Board’u burada açılır.</div>
          </div>
        </div>
      )}
    </div>
  )
}

/** Sayfanın kutusu. Cihaz seçiliyse onun genişliğinde ortada durur; ağaç aynı kaldığı için sayfa yeniden yüklenmez. */
function CihazKutu({ c, children }: { c?: Cihaz; children: ReactNode }) {
  const kutu = useRef<HTMLDivElement>(null)
  const [o, setO] = useState<[number, number]>([0, 0])
  useLayoutEffect(() => {
    const el = kutu.current
    if (!c || !el) return
    const olc = () => setO([el.clientWidth, el.clientHeight])
    olc()
    const g = new ResizeObserver(olc)
    g.observe(el)
    return () => g.disconnect()
  }, [c])
  const y = c && o[0] ? cihazSig(c, o[0], o[1]) : undefined
  return (
    <div className="bw" ref={kutu}>
      <div className={'bw-ic' + (y ? ' cihaz' : '')} style={y && { width: y.w, height: y.h, transform: `translate(-50%,-50%) scale(${y.olcek})` }}>
        {children}
      </div>
    </div>
  )
}

function WebBody({ p, mini }: Props) {
  const url = p.ref ?? ''
  const h = host(url)
  const { allow, sandbox } = cerceveIzin(izinCoz(useIzin(!!p.gizli), h))
  // önizlemede YouTube videosu gömülü oynatıcıda açılır; kapanınca medya düğmeleri de gider
  const video = yerliGorunum || mini ? undefined : ytGomme(url)
  useEffect(() => (video ? () => medyaSil(p.id) : undefined), [video, p.id])
  if (mini)
    return (
      <div className="tc">
        <h3>{p.baslik || h}</h3>
        <div className="note">{p.baslik ? h : 'Web sitesi'}</div>
      </div>
    )
  if (yerliGorunum && yerliAdres(url)) return <YerliWeb p={p} url={url} />
  // adres ya da izinleri değişince çerçeve yeniden kurulur; öteki eylemlerde yerinde kalır, sayfa baştan yüklenmez
  return (
    <CihazKutu c={p.cihaz}>
      <div className="note">{h} · Boş kalırsa site, tarayıcı önizlemesinde açılmaya izin vermiyordur.</div>
      <iframe
        key={url + allow + sandbox}
        className="bf"
        src={video ?? url}
        title={h}
        allow={video ? `${allow ? allow + '; ' : ''}autoplay` : allow}
        sandbox={sandbox}
        // autoplay: video kendiliğinden başlamaz, Medya kısmındaki düğme başlatabilsin diyedir
        // gömülü video nerede oynatıldığını bilmek ister, yoksa açılmaz: yalnız ona Zation'ın adresi gider
        referrerPolicy={video ? 'origin' : 'no-referrer'}
        onLoad={(e) => {
          if (video) return gommeBagla(p.id, e.currentTarget)
          // ilk yükleme adresin kendisidir; sonrakiler sayfanın içinde tıklanan bağlantılardır
          const f = e.currentTarget
          if (f.dataset.yuklendi) cerceveYuklendi(p.id)
          else f.dataset.yuklendi = '1'
        }}
      />
    </CihazKutu>
  )
}

/** Masaüstünde gerçek web görünümü: bu kutu yalnız yer tutar; görünüm gizliyken (menü açık, pano yarım görünüyor) bu yazı görünür. */
function YerliWeb({ p, url }: { p: Pane; url: string }) {
  const kutu = useRef<HTMLDivElement>(null)
  // her karede yerini ölç: şerit kayarken, görünüm değişirken, menü açılıp kapanırken görünüm ardından gelsin
  useEffect(() => {
    let kare = 0
    const tur = () => {
      const el = kutu.current
      if (el) webYerlestir(p.id, url, kutuOlc(el, p.zoom), !!p.gizli, p.profil, !!p.durgun)
      kare = requestAnimationFrame(tur)
    }
    tur()
    return () => {
      cancelAnimationFrame(kare)
      webYerlestir(p.id, url, null, false)
    }
    // adres değişince görünüm yeniden kurulmaz: aşağıdaki etki oraya götürür
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.id, p.zoom, p.gizli, p.profil])
  useEffect(() => webGit(p.id, url), [p.id, url])
  // görünüm gizliyken (kaydırırken, menü açıkken) sayfanın son ekran görüntüsü görünür
  const foto = useSyncExternalStore(resimAbone, () => resimOku(p.id))
  return (
    <div className={'bw yerli' + (p.cihaz ? ' dar-' + p.cihaz : '')} ref={kutu}>
      {foto && <img className="yerli-resim" src={foto} alt="" draggable={false} />}
      <div className="note">
        <b>{p.baslik || host(url)}</b>
        <span>{host(url)}</span>
      </div>
    </div>
  )
}

/** Tarayıcı önizlemesinde ve küçük resimde terminal örnektir; masaüstünde gerçeği çalışır (Terminal.tsx). */
function TermBody({ mini }: { mini?: boolean }) {
  if (mini)
    return (
      <div className="tc">
        <h3>Terminal</h3>
        <div className="note">zsh</div>
      </div>
    )
  return (
    <pre className="term" aria-label="Terminal (örnek)">
      <span className="tp">~/Zation</span> $ ls{'\n'}
      README.md  core  web{'\n'}
      <span className="tp">~/Zation</span> $ <span className="tk" />
      {'\n\n'}
      <span className="tn">Örnek terminal. Gerçeği Mac ve Windows uygulamasında çalışır.</span>
    </pre>
  )
}

function NoteBody({ p, mini }: Props) {
  const { d } = useSerit()
  const ta = useRef<HTMLTextAreaElement>(null)
  const yeni = !mini && p.text === '' && p.title === 'Not'
  // yeni açılan boş notta yazmaya hazır ol; şeridin kaymasını bozmadan
  useEffect(() => {
    if (yeni) ta.current?.focus({ preventScroll: true })
    // yalnız pano ilk çizildiğinde
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  if (mini)
    return (
      <div className="tc">
        <h3>{p.title.trim() || 'Not'}</h3>
        <div className="note" style={{ whiteSpace: 'pre-wrap' }}>
          {p.text || 'Boş not'}
        </div>
      </div>
    )
  return (
    <div className="tc" style={{ height: '100%' }}>
      <input className="ntt" value={p.title} placeholder="Not" aria-label="Not başlığı" onChange={(e) => d({ t: 'doc', id: p.id, title: e.target.value })} />
      <textarea ref={ta} className="ntb" value={p.text} placeholder="Yazmaya başla…" aria-label="Not" onChange={(e) => d({ t: 'doc', id: p.id, text: e.target.value })} />
    </div>
  )
}

function TasksBody({ p, mini }: Props) {
  const { d } = useSerit()
  const [draft, setDraft] = useState('')
  const left = p.items.filter((x) => !x.done).length
  return (
    <div className="tc">
      <h3>Görev listesi</h3>
      <div className="note">{p.items.length ? `${left} görev kaldı` : 'Henüz görev yok'}</div>
      {!mini && (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (!draft.trim()) return
            d({ t: 'tadd', id: p.id, text: draft })
            setDraft('')
          }}
        >
          <input className="tki" value={draft} placeholder="Görev yaz, Enter’a bas" aria-label="Yeni görev" onChange={(e) => setDraft(e.target.value)} />
        </form>
      )}
      <ul className="tkl">
        {p.items.map((x) => (
          <li key={x.id} className={'tk' + (x.done ? ' done' : '')}>
            <label>
              <input type="checkbox" checked={x.done} onChange={() => d({ t: 'ttog', id: p.id, k: x.id })} />
              <span>{x.text}</span>
            </label>
            <button className="hb" onClick={() => d({ t: 'tdel', id: p.id, k: x.id })} aria-label={`${x.text} görevini sil`}>
              <Ico n="x" s={14} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
