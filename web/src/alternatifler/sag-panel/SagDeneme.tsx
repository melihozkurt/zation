// Sağ panel ve alt çubuk denemesi. Sekmeler ve alanlar mevcut Şerit durumunu kullanır.
import { useEffect, useRef, useState } from 'react'
import { Ico } from '../../serit/Ico.tsx'
import { useAra } from '../../serit/ara.ts'
import { geriGit, geriOlur, ileriGit, ileriOlur, useGecmis } from '../../serit/gecmis.ts'
import { info, type State } from '../../serit/model.ts'
import type { Komut } from '../../serit/komut.ts'
import { useSerit } from '../../serit/ortam.ts'
import { yeniBitir, yeniPanel } from '../../serit/durum.ts'
import { yenile, yenilenir } from '../../serit/sayfa.ts'
import { sayfalarOf } from '../../serit/sayfalar.ts'
import { arayuzOdak } from '../../serit/yerli.ts'
import './sag-deneme.css'

type Kip = 'gez' | 'ara' | 'ac' | 'islem' | 'duzen'
type Parca = 'pencereler' | 'alanlar' | 'kisayollar'
type Duzen = { sira: Parca[]; gizli: Parca[]; gor?: 'liste' | 'kart' }
const ILK: Duzen = { sira: ['pencereler', 'alanlar', 'kisayollar'], gizli: [], gor: 'liste' }
const AD: Record<Parca, string> = { pencereler: 'Açık sekmeler', alanlar: 'Alanlar', kisayollar: 'Kısayollar' }
const KEY = 'zation-sag-deneme-duzen'
function oku(): Duzen {
  try {
    const x = JSON.parse(localStorage.getItem(KEY) || 'null') as Duzen | null
    if (x && Array.isArray(x.sira) && Array.isArray(x.gizli)) {
      const sira = [...new Set([...x.sira.filter((p) => p in AD), ...ILK.sira])]
      return { sira, gizli: x.gizli.filter((p) => p in AD), gor: x.gor === 'kart' ? 'kart' : 'liste' }
    }
  } catch { /* İlk düzeni kullan. */ }
  return ILK
}

export function SagDeneme({ s, kom, eski, menu }: { s: State; kom: Komut[]; eski: () => void; menu: () => void }) {
  const { d } = useSerit()
  useGecmis()
  const cur = s.st.panes.find((p) => p.id === s.st.act)
  const alan = s.alanlar.find((a) => a.id === s.alan)
  const [kip, setKip] = useState<Kip | null>(() => new URLSearchParams(window.location.search).get('sag') === '1' ? 'gez' : null)
  const [q, setQ] = useState('')
  const [duzen, setDuzen] = useState<Duzen>(oku)
  const [odakParca, setOdakParca] = useState<Parca | null>(null)
  const girdi = useRef<HTMLInputElement>(null)
  const kapat = () => { setKip(null); setQ(''); setOdakParca(null) }
  const ac = (k: Kip) => {
    if (kip === k) return kapat()
    setQ('')
    setOdakParca(null)
    setKip(k)
    arayuzOdak()
  }
  useEffect(() => {
    if (kip === 'ara' || kip === 'ac') girdi.current?.focus()
    if (!kip) return
    const tus = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); setKip(null); setQ('') }
    }
    window.addEventListener('keydown', tus, true)
    return () => window.removeEventListener('keydown', tus, true)
  }, [kip])
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(duzen)) } catch { /* Bu oturumda kalır. */ }
  }, [duzen])
  useEffect(() => {
    const tus = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey)) return
      if (e.key.toLowerCase() === 'k' || e.key.toLowerCase() === 'l' || e.key.toLowerCase() === 'n') {
        e.preventDefault()
        e.stopImmediatePropagation()
        setQ('')
        setKip(e.key.toLowerCase() === 'n' ? 'ac' : 'ara')
        arayuzOdak()
        requestAnimationFrame(() => girdi.current?.focus())
      }
    }
    window.addEventListener('keydown', tus, true)
    return () => window.removeEventListener('keydown', tus, true)
  }, [])
  const gizli = !!alan?.gizli || !!alan?.kilitli || !!cur?.gizli
  const sonuclar = useAra({ kom, q: kip === 'ara' || kip === 'ac' ? q : '', kapat, temizle: () => setQ(''), yaz: setQ, gizli })
  const calis = (f: () => void, yeni = false) => {
    if (yeni) yeniPanel(d, true)
    try { f() } finally { yeniBitir() }
    kapat()
  }
  const sonucGit = (x: (typeof sonuclar)[number]) => {
    if (x.kom?.dis) return
    if (x.kom?.onay || x.kom?.sil) {
      if (!window.confirm('Bu işlemi uygulamak istiyor musun?')) return
    }
    calis(kip === 'ara' ? (x.burada ?? x.go) : x.go, kip === 'ac')
  }
  const sayfalar = sayfalarOf(cur, d)
  const sayfaNo = sayfalar.findIndex((x) => x.on)
  const bolumlu = cur?.kind === 'proj' || cur?.kind === 'tool'
  const geri = cur?.kind === 'web' ? (geriOlur(cur) ? () => geriGit(cur, d) : undefined) : bolumlu && sayfaNo > 0 ? sayfalar[sayfaNo - 1]?.go : undefined
  const ileri = cur?.kind === 'web' ? (ileriOlur(cur) ? () => ileriGit(cur, d) : undefined) : bolumlu && sayfaNo >= 0 ? sayfalar[sayfaNo + 1]?.go : undefined
  const is = (id: string) => kom.find((x) => x.id === id && !x.dis)
  const yap = (id: string) => {
    const k = is(id)
    if (!k) return
    if ((k.onay || k.sil) && !window.confirm('Bu işlemi uygulamak istiyor musun?')) return
    calis(k.go)
  }
  const sirala = (p: Parca, yon: number) => setDuzen((v) => {
    const sira = [...v.sira]
    const i = sira.indexOf(p)
    if (i + yon < 0 || i + yon >= sira.length) return v
    const onceki = sira[i]
    sira[i] = sira[i + yon]
    sira[i + yon] = onceki
    return { ...v, sira }
  })
  const dugme = (ad: string, ikon: string, bas: () => void, pasif = false, secili = false) => (
    <button type="button" className={'sd-dugme' + (secili ? ' secili' : '')} aria-label={ad} title={ad} disabled={pasif} aria-pressed={secili || undefined} onClick={bas}><Ico n={ikon} s={22} /></button>
  )
  const widget = (p: Parca) => (
    <section className="sd-widget" key={p}>
      <h3>{AD[p]}</h3>
      {p === 'pencereler' && (s.st.panes.length ? s.st.panes.map((x) => (
        <button key={x.id} className={'sd-satir' + (cur?.id === x.id ? ' secili' : '')} onClick={() => calis(() => d({ t: 'focus', id: x.id }))}>
          <Ico n={info(x).i} /><span>{info(x).n}</span>{cur?.id === x.id && <Ico n="check" />}
        </button>
      )) : <p className="sd-bilgi">Açık sekme yok.</p>)}
      {p === 'alanlar' && <>
        {s.alanlar.map((x) => <button key={x.id} className={'sd-satir' + (s.alan === x.id ? ' secili' : '')} onClick={() => calis(() => d({ t: 'alan', id: x.id }))}><Ico n={x.ikon || 'layers'} /><span>{x.ad}</span></button>)}
        <button className="sd-satir" onClick={() => calis(() => d({ t: 'alanYeni' }))}><Ico n="plus" /><span>Yeni alan</span></button>
      </>}
      {p === 'kisayollar' && kom.filter((k) => k.grup === 'Hızlı erişim' && !k.dis && !k.ic).slice(0, 8).map((k) =>
        <button key={k.id} className="sd-satir" onClick={() => calis(k.go)}><Ico n={k.i} /><span>{k.n}</span></button>)}
      {p === 'kisayollar' && <button className="sd-satir" onClick={() => ac('ac')}><Ico n="plus" /><span>Uygulama veya araç aç</span></button>}
    </section>
  )
  return <header className="sd-kabuk">
    {kip && <aside className="sd-cekmece pop" aria-label="Sağ panel">
      <div className="sd-baslik">
        <strong>{kip === 'gez' ? (odakParca ? AD[odakParca] : 'Sekmeler ve alanlar') : kip === 'ara' ? 'Ara ve geç' : kip === 'ac' ? 'Yeni sekme' : kip === 'islem' ? 'Bu sekme' : 'Paneli düzenle'}</strong>
        {dugme('Paneli kapat', 'x', kapat)}
      </div>
      {kip === 'gez' && <div className="sd-icerik">
        {odakParca ? <>
          <button className="sd-satir" onClick={() => setOdakParca(null)}><Ico n="arrow-left" /><span>Parçalara dön</span></button>
          {widget(odakParca)}
        </> : duzen.gor === 'kart' ? <div className="sd-kartlar">
          {duzen.sira.filter((p) => !duzen.gizli.includes(p)).map((p) => <button key={p} className="sd-kart" onClick={() => setOdakParca(p)}>
            <Ico n={p === 'pencereler' ? 'pencereler' : p === 'alanlar' ? 'layers' : 'star'} s={26} /><span>{AD[p]}</span>
          </button>)}
        </div> : duzen.sira.filter((p) => !duzen.gizli.includes(p)).map(widget)}
      </div>}
      {(kip === 'ara' || kip === 'ac') && <>
        <input ref={girdi} className="sd-girdi" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Sekme, uygulama veya işlem ara" onKeyDown={(e) => {
          if (e.key === 'Enter' && sonuclar[0]) { e.preventDefault(); sonucGit(sonuclar[0]) }
        }} />
        {q.trim() ? <div className="sd-sonuclar">
          {sonuclar.length ? sonuclar.map((x) => <button key={x.k} className="sd-satir" disabled={x.kom?.dis} onClick={() => sonucGit(x)}><Ico n={x.i} /><span>{x.n}<small>{x.grup}</small></span></button>) : <p className="sd-bilgi">Eşleşme yok.</p>}
        </div> : <div className="sd-icerik">{duzen.sira.filter((p) => !duzen.gizli.includes(p)).map(widget)}</div>}
        <p className="sd-bilgi">{kip === 'ac' ? 'Seçim yeni sekmede açılır.' : 'Açık sekmeye geç veya içerik ara.'}</p>
      </>}
      {kip === 'islem' && <div className="sd-icerik">
        {cur && <section className="sd-widget"><h3>{info(cur).n}</h3>
          <button className="sd-satir" onClick={() => ac('ara')}><Ico n="search" /><span>İçeriği ara</span></button>
          {yenilenir(cur) && <button className="sd-satir" onClick={() => calis(() => yenile(cur))}><Ico n="rotate-cw" /><span>Yenile</span></button>}
          {['bol', 'boyut', 'sabitle', 'favori', 'cogalt', 'kapat'].map((id) => {
            const k = is(id)
            return k && <button key={id} className="sd-satir" onClick={() => yap(id)}><Ico n={k.i} /><span>{k.n}</span></button>
          })}
        </section>}
        {!!sayfalar.length && <section className="sd-widget"><h3>İçerik bölümleri</h3>{sayfalar.map((x) => <button key={x.id} className={'sd-satir' + (x.on ? ' secili' : '')} onClick={() => calis(x.go)}><Ico n={x.ic} /><span>{x.n}</span></button>)}</section>}
        <button className="sd-satir" onClick={() => { setKip('duzen'); setQ('') }}><Ico n="sliders-horizontal" /><span>Panel parçalarını düzenle</span></button>
        <button className="sd-satir" onClick={() => { kapat(); menu() }}><Ico n="list" /><span>Diğer menüler</span></button>
        <button className="sd-satir" onClick={eski}><Ico n="undo-2" /><span>Eski düzene dön</span></button>
      </div>}
      {kip === 'duzen' && <div className="sd-icerik">
        <div className="sd-gor">
          <button className={'sd-satir' + (duzen.gor !== 'kart' ? ' secili' : '')} onClick={() => setDuzen((v) => ({ ...v, gor: 'liste' }))}><Ico n="list" /><span>Liste</span></button>
          <button className={'sd-satir' + (duzen.gor === 'kart' ? ' secili' : '')} onClick={() => setDuzen((v) => ({ ...v, gor: 'kart' }))}><Ico n="layout-grid" /><span>Kartlar</span></button>
        </div>
        <p className="sd-bilgi">Görünecek parçaları seç ve sıralarını değiştir.</p>
        {duzen.sira.map((p, i) => <section className="sd-widget" key={p}>
          <label className="sd-sec"><input type="checkbox" checked={!duzen.gizli.includes(p)} onChange={() => setDuzen((v) => ({ ...v, gizli: v.gizli.includes(p) ? v.gizli.filter((x) => x !== p) : [...v.gizli, p] }))} />{AD[p]}</label>
          <div className="sd-sira">{dugme('Yukarı taşı', 'arrow-up', () => sirala(p, -1), i === 0)}{dugme('Aşağı taşı', 'arrow-down', () => sirala(p, 1), i === duzen.sira.length - 1)}</div>
        </section>)}
        <button className="sd-satir" onClick={() => setDuzen(ILK)}><Ico n="rotate-cw" /><span>Varsayılan düzen</span></button>
        <button className="sd-satir" onClick={() => ac('gez')}><Ico n="panel-right" /><span>Panele dön</span></button>
        <button className="sd-satir" onClick={eski}><Ico n="undo-2" /><span>Eski düzene dön</span></button>
      </div>}
      {kip !== 'duzen' && <button className="sd-panel-alt" onClick={() => ac('duzen')}><Ico n="sliders-horizontal" /> Paneli düzenle</button>}
    </aside>}
    <div className="sd-cubuk">
      <div className="sd-gecis">
        {dugme('Geri', 'arrow-left', () => geri?.(), !geri)}
        {dugme('İleri', 'arrow-right', () => ileri?.(), !ileri)}
      </div>
      <button className="sd-ad" onClick={() => ac('ara')} aria-label="Ara ve sekmeye geç"><Ico n="search" s={22} /><span>{cur ? info(cur).n : alan?.ad || 'Ara'}</span></button>
      {dugme('Yeni sekme aç', 'plus', () => ac('ac'), false, kip === 'ac')}
      {dugme('Sekme işlemleri', 'ellipsis', () => ac('islem'), false, kip === 'islem')}
      {dugme('Sağ panel', 'panel-right', () => ac('gez'), false, !!kip)}
    </div>
  </header>
}
