// PENCERELERİ SEÇ: bulunulan alanın pencereleri tiklenir, alttaki çubuk hepsine birden iş yapar. Kapatılan geri alınabilir.
import { useEffect, useRef, useState } from 'react'
import { Ico } from './Ico.tsx'
import { Onay, Satir } from './Liste.tsx'
import { alanIko } from './komut.ts'
import { BASLA, info, vis, type State } from './model.ts'
import { useSerit } from './ortam.ts'
import { PanoIko, SiteIko } from './PanoIko.tsx'
import { linkOf } from './sayfa.ts'
import { secimBas, secimBitti, secimIlk } from './secim.ts'
import { yerimiEkle } from './yerimi.ts'

export function PencereSec({ s }: { s: State }) {
  const { d } = useSerit()
  const [ham, setSecili] = useState<string[]>(secimIlk)
  const [tasi, setTasi] = useState(false)
  const [sor, setSor] = useState(false)
  const [son, setSon] = useState<string>()
  /** son yapılan iş: satır olarak en altta yazar; kapatılanlar geri alınabilir */
  const [not, setNot] = useState<{ n: string; geri?: { ids: string[]; sira: string[]; act: string | null } } | null>(null)
  const shift = useRef(false)
  useEffect(secimBitti, [])
  const l = vis(s.st)
  const alan = s.alanlar.find((x) => x.id === s.alan)
  // kapanan ya da taşınan seçili kalmaz
  const sec = l.filter((p) => ham.includes(p.id))
  const siteler = sec.filter((p) => p.kind === 'web' && p.ref && p.ref !== BASLA).map((p) => ({ url: p.ref!, n: info(p).n }))
  const linkli = sec.filter((p) => p.kind !== 'mac' && p.ref !== BASLA)
  const kapanir = sec.filter((p) => !p.pin)
  /** gizli ve şifreli pencereler kapatılanlara yazılmaz: geri gelmezler */
  const donmez = !!alan?.kilitli || kapanir.some((p) => p.gizli)
  const oteki = s.alanlar.filter((x) => x.id !== s.alan)
  const bitir = (n: string, geri?: NonNullable<typeof not>['geri']) => (setNot({ n, geri }), setTasi(false), setSor(false))
  const kapat = () => {
    const ids = kapanir.map((p) => p.id)
    ids.forEach((id) => d({ t: 'close', id }))
    bitir(`${ids.length} pencere kapatıldı`, donmez ? undefined : { ids, sira: s.st.panes.map((p) => p.id), act: s.st.act })
    setSecili([])
  }
  const tasiGit = (a: string | null, ad: string) => {
    d({ t: 'topluTasi', ids: sec.map((p) => p.id), alan: a })
    bitir(`${sec.length} pencere taşındı: ${ad}`)
    setSecili([])
  }
  const geri = not?.geri?.ids.some((id) => s.kapali?.some((p) => p.id === id)) ? not.geri : undefined
  const is = (n: string, i: string, olur: boolean, go: () => void, on?: boolean) => (
    <button className="kb-secis" disabled={!olur} aria-expanded={on} onClick={go}>
      <Ico n={i} s={20} />
      <span>{n}</span>
    </button>
  )
  return (
    <div className="kb-toplu" onClickCapture={(e) => void (shift.current = e.shiftKey)}>
      <Satir n={sec.length === l.length && l.length ? 'Seçimi kaldır' : 'Hepsini seç'} iko="square-check" deger={sec.length ? `${sec.length} seçili` : undefined} dis={!l.length} bas={() => (setSecili(sec.length === l.length ? [] : l.map((p) => p.id)), setNot(null))} />
      <div className="kb-cizgi" />
      <div role="group" aria-label="Pencereler">
        {l.map((p) => {
          const on = ham.includes(p.id)
          const n = p.ad ?? info(p).n
          return (
            <Satir
              key={p.id}
              n={n}
              iko={p.kind === 'web' && !p.gizli && p.ref !== BASLA ? <SiteIko url={p.ref} yoksa={<Ico n="globe" s={20} />} /> : <PanoIko p={p} boy={20} yoksa={(i) => <Ico n={i} s={20} />} />}
              deger={p.pin ? 'Sabit' : undefined}
              on={on}
              son={<span className={'kb-tik' + (on ? ' on' : '')} role="checkbox" aria-checked={on} aria-label={n}>{on && <Ico n="check" s={14} />}</span>}
              bas={() => {
                const bas = shift.current ? son : undefined
                setSecili((v) => secimBas(l.map((x) => x.id), v, p.id, bas))
                setSon(p.id)
                setNot(null)
                setSor(false)
              }}
            />
          )
        })}
      </div>
      <div className="kb-topluis">
        {not && (
          <div role="status">
            <Satir n={not.n} iko="check" deger={geri && 'Geri al'} bas={() => (geri && d({ t: 'topluGeri', ...geri }), setNot(null))} dis={!geri} />
          </div>
        )}
        {tasi && sec.length > 0 && (
          <div className="kb-altina" role="group" aria-label="Nereye taşınsın">
            {oteki.map((x) => <Satir key={x.id} n={x.ad} iko={alanIko(x)} bas={() => tasiGit(x.id, x.ad)} />)}
            <Satir n="Yeni alan" iko="yeni" bas={() => tasiGit(null, 'yeni alan')} />
          </div>
        )}
        {sor ? (
          <Onay ad="Gizli pencereleri kapat" vazgec={() => setSor(false)} sil={kapat} />
        ) : (
          <div className="kb-secisler" role="toolbar" aria-label="Seçilenler">
            {is('Kapat', 'x', kapanir.length > 0, () => (donmez ? setSor(true) : kapat()))}
            {is('Taşı', 'arrow-right', sec.length > 0, () => setTasi(!tasi), tasi)}
            {is('Klasör', 'folder-plus', sec.length > 0, () => (d({ t: 'grpTopla', ids: sec.map((p) => p.id) }), bitir(`${sec.length} pencere yeni klasöre alındı`), setSecili([])))}
            {is('Yer imi', 'star', siteler.length > 0, () => bitir(`${yerimiEkle(siteler)} yer imi eklendi`))}
            {is('Sonra oku', 'bookmark', siteler.length > 0, () => bitir(`${yerimiEkle(siteler, 'oku')} site listeye eklendi`))}
            {is('Kopyala', 'copy', linkli.length > 0, () => void navigator.clipboard?.writeText(linkli.map(linkOf).join('\n')).then(() => bitir(`${linkli.length} bağlantı kopyalandı`), () => bitir('Kopyalanamadı')))}
          </div>
        )}
      </div>
    </div>
  )
}
