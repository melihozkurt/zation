// SOHBET PENCERESİ (yapay zekâ ekranı): solda sohbetler, sağda konuşma, altında yazı alanı (SohbetGir.tsx). Dar pencerede liste düğmeyle, konuşmanın yerine açılır.
import { memo, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { bagAc } from './baglanti.ts'
import { Ico } from './Ico.tsx'
import { useKomlar } from './komlar.ts'
import type { Pane } from './model.ts'
import { useSerit } from './ortam.ts'
import { gorunen, sohbetAc, sohbetAdla, sohbetSil, sohbetYeriAl, useSohbet, yeniden } from './sohbet.ts'
import { SohbetGir } from './SohbetGir.tsx'
import { icOku, mdOku } from './sohbetyazi.ts'

function Ic({ y }: { y: string }) {
  const { d } = useSerit()
  return icOku(y).map((x, i) =>
    x.t === 'kod' ? <code key={i}>{x.y}</code>
    : x.t === 'kalin' ? <b key={i}>{x.y}</b>
    : x.t === 'egik' ? <i key={i}>{x.y}</i>
    : x.t === 'bag' ? <a key={i} href={x.u} onClick={(e) => (e.preventDefault(), bagAc(x.u, d))}>{x.y}</a>
    : <span key={i}>{x.y}</span>,
  )
}

const Cevap = memo(function Cevap({ y }: { y: string }) {
  return mdOku(y).map((b, i) =>
    b.t === 'kod' ? <pre key={i}>{b.y}</pre>
    : b.t === 'bas' ? <h4 key={i}><Ic y={b.y} /></h4>
    : b.t === 'cizgi' ? <hr key={i} />
    : b.t === 'tablo' ? <div key={i} className="sb-tablo"><table><tbody>{b.l.map((r, j) => <tr key={j}>{r.map((h, k) => (j ? <td key={k}><Ic y={h} /></td> : <th key={k}><Ic y={h} /></th>))}</tr>)}</tbody></table></div>
    : b.t === 'liste' ? (b.sirali ? <ol key={i} start={b.bas}>{b.l.map((x, j) => <li key={j}><Ic y={x} /></li>)}</ol> : <ul key={i}>{b.l.map((x, j) => <li key={j}><Ic y={x} /></li>)}</ul>)
    : <p key={i}><Ic y={b.y} /></p>,
  )
})

/** bundan dar pencerede liste konuşmanın yanına sığmaz (kabuk.css'teki sınırla aynı) */
const DAR = 600
const ILK = 12
const EK = 20
/** Sohbetler: basınca bu pencerede açılır */
function Liste({ bu, sec, ust }: { bu: string | null; sec: () => void; ust: ReactNode }) {
  const { d, menu } = useSerit()
  const { l, akan } = useSohbet()
  const [kac, setKac] = useState(ILK)
  /** adı yazılan */
  const [adlanan, setAdlanan] = useState('')
  const adla = (id: string, ad: string) => {
    setAdlanan('')
    sohbetAdla(d, id, ad)
  }
  const hepsi = gorunen(l, sohbetYeriAl())
  return (
    <nav className="sb-yan" aria-label="Sohbetler">
      {ust}
      <div className="sb-liste">
        {!hepsi.length && <div className="sb-bekle">Henüz sohbet yok</div>}
        {hepsi.slice(0, kac).map((x) =>
          adlanan === x.id ? (
            <div key={x.id} className="sb-sat adla">
              <input autoFocus defaultValue={x.ad} aria-label="Sohbetin adı" onFocus={(e) => e.target.select()} onBlur={(e) => adla(x.id, e.target.value)} onKeyDown={(e) => {
                if (e.key !== 'Enter' && e.key !== 'Escape') return
                e.stopPropagation()
                adla(x.id, e.key === 'Enter' ? e.currentTarget.value : x.ad)
              }} />
            </div>
          ) : (
            <div key={x.id} className={'sb-sat' + (x.id === bu ? ' on' : '')}>
              <button aria-current={x.id === bu || undefined} onClick={() => (sec(), sohbetAc(d, x))}><span>{x.ad}</span>{akan[x.id] !== undefined && x.id !== bu && <i>…</i>}</button>
              <button className="kb-d" aria-label={`${x.ad}: menü`} onClick={(e) => menu(e, { t: 'liste', dugme: e.currentTarget.getBoundingClientRect(), l: [{ i: 'pencil', n: 'Ad değiştir', go: () => setAdlanan(x.id) }, { i: 'trash-2', n: 'Sil', sil: true, onay: true, go: () => sohbetSil(d, x.id) }] })}><Ico n="ellipsis" s={18} /></button>
            </div>
          ),
        )}
        {hepsi.length > kac && <div className="sb-sat"><button onClick={() => setKac(kac + EK)}>Daha fazla göster</button></div>}
      </div>
    </nav>
  )
}

export function SohbetGovde({ p, mini }: { p: Pane; mini?: boolean }) {
  const { l, akan, anahtar } = useSohbet()
  // auto: genişse liste durur (kabuk.css); düğmeye basınca kullanıcınınki
  const [yan, setYan] = useState<'auto' | 'ac' | 'kapa'>('auto')
  const kok = useRef(null as HTMLDivElement | null)
  const m = l.find((x) => x.id === p.ref)?.m ?? []
  const yazilan = akan[p.ref ?? '']
  const kom = useKomlar()
  const { d } = useSerit()
  const kutu = useRef<HTMLDivElement>(null)
  // sondaysa sonda kalır; kullanıcı yukarı çıktıysa cevap akarken yerinden oynatılmaz
  const sonda = useRef(true)
  useLayoutEffect(() => {
    const e = kutu.current
    if (e && sonda.current) e.scrollTop = e.scrollHeight
  }, [m.length, yazilan])
  useEffect(() => {
    sonda.current = true
    const e = kutu.current
    if (e) e.scrollTop = e.scrollHeight
  }, [p.ref])
  if (mini)
    return (
      <div className="tc">
        <h3>{p.title}</h3>
        <div className="note">{m.at(-1)?.y.slice(0, 200)}</div>
      </div>
    )
  const ayar = () => kom.find((k) => k.id === 'yz-anahtar')?.go()
  // dar pencerede liste konuşmayı örter: seçince çekilir
  const sec = () => void ((kok.current?.clientWidth ?? 0) < DAR && setYan('auto'))
  const yanBas = () => setYan((kok.current?.querySelector<HTMLElement>('.sb-yan')?.offsetWidth ?? 0) > 0 ? 'kapa' : 'ac')
  const dugmeler = (
    <div className="sb-ust">
      <button className="kb-d" aria-label="Sohbetler" onClick={yanBas}><Ico n="panel-left" s={20} /></button>
      <button className="kb-d" aria-label="Yeni sohbet" onClick={() => (sec(), sohbetAc(d))}><Ico n="yeni" s={20} /></button>
    </div>
  )
  return (
    <div className="sb" ref={kok}>
    <div className="sb-duz" data-yan={yan}>
      <Liste bu={p.ref} sec={sec} ust={dugmeler} />
      <div className="sb-ana">
      {dugmeler}
      <div className="sb-kay" ref={kutu} onScroll={(e) => void (sonda.current = e.currentTarget.scrollHeight - e.currentTarget.scrollTop - e.currentTarget.clientHeight < 48)}>
      <div className="sb-ic" aria-live="polite" aria-busy={yazilan !== undefined}>
        {!m.length && (
          <div className="sb-bos">
            <Ico n="message-circle" s={40} />
            <b>Yeni sohbet</b>
            {!anahtar && <button className="mac-one" onClick={ayar}>API anahtarını ekle</button>}
          </div>
        )}
        {m.map((x, i) =>
          x.k === 'sen' ? (
            <div key={i} className="sb-sen">{x.y}</div>
          ) : (
            <div key={i} className="sb-yz">
              <Cevap y={x.y} />
              {x.hata && <div className="sb-hata">{x.hata}</div>}
              <div className="sb-is">
                {x.y && <button className="kb-d" aria-label="Cevabı kopyala" onClick={() => void navigator.clipboard?.writeText(x.y).catch(() => {})}><Ico n="copy" s={20} /></button>}
                {i === m.length - 1 && <button className="kb-d" aria-label="Yeniden sor" onClick={() => yeniden(p.ref!)}><Ico n="refresh-cw" s={20} /></button>}
                {x.hata && !anahtar && <button className="mac-one" onClick={ayar}>API anahtarını ekle</button>}
              </div>
            </div>
          ),
        )}
        {yazilan !== undefined && <div className="sb-yz">{yazilan ? <Cevap y={yazilan} /> : <div className="sb-bekle">Düşünüyor…</div>}</div>}
        {/* cevap gelmeden uygulama kapandıysa */}
        {yazilan === undefined && m.at(-1)?.k === 'sen' && <div className="sb-is"><button className="kb-d" aria-label="Yeniden sor" onClick={() => yeniden(p.ref!)}><Ico n="refresh-cw" s={20} /></button></div>}
      </div>
      </div>
      <SohbetGir key={p.ref} id={p.ref!} akiyor={yazilan !== undefined} />
      </div>
    </div>
    </div>
  )
}
