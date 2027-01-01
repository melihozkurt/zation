// ARKA PLANLAR: kabuğun arka planı burada seçilir, yenisi burada yapılır. Hazır olanlar ve kullanıcınınkiler tek listede; kendininkilerin üç noktasında Düzenle ve Sil.
import { useRef, useState } from 'react'
import { SAHNELER, canliMi } from './canli/sahne.ts'
import { ETKILER, IZ_ETKILERI, HIZLAR, etkiYaz, hizYaz, useEtki, useHiz } from './canli/hiz.ts'
import { arkaYaz, useArka } from './durum.ts'
import { Ico } from './Ico.tsx'
import { fotodan, kendiId, kendiSimdi, kendiYaz, useKendiArka } from './kendiarka.ts'
import type { Komut } from './komut.ts'
import { Sec } from './ListeDuzen.tsx'
import { useSerit } from './ortam.ts'
import { STILLER, kendiTema, ornekSinif, type KendiArka } from './tema.ts'

/** Hepsi tek ızgarada: `stil` komutunun seçenekleri (hazırlar, sonra kendininkiler) */
export function ArkaPlanlar({ kom }: { kom: Komut[] }) {
  const { menu, d } = useSerit()
  const kendi = useKendiArka()
  const [acik, setAcik] = useState('')
  const [not, setNot] = useState('')
  const dosya = useRef<HTMLInputElement>(null)
  const l = kom.filter((k) => k.secenek === 'stil')
  const duzenlenen = kendi.find((x) => x.id === acik)
  // hız yalnız hareketli bir arka plan seçiliyken sorulur
  const genel = useArka()
  const yapHiz = useHiz('yap')
  const sokHiz = useHiz('sok')
  const etki = useEtki()
  const secili = l.find((k) => k.secili)
  const arka = (secili && STILLER[+secili.id.slice(5)]?.arka) || genel
  const sahne = canliMi(arka) && SAHNELER[arka].hiz ? arka : null
  // ilmeği olmayanlarda (durgun renkler, fotoğraf, Kızıl dalga) fare ışık izi bırakır
  const ilmekli = canliMi(arka) && arka !== 'kizil'
  const ekle = (x: KendiArka) => {
    if (!kendiYaz([...kendiSimdi(), x])) return setNot('Yer kalmadı: önce eklediğin fotoğraflardan birini sil')
    setNot('')
    setAcik(x.id)
    // ad ve renkler en üstte açılır
    dosya.current?.closest('.kb-gel')?.scrollIntoView({ block: 'start' })
    yap(x)
  }
  /** yenisi hemen arkada görünür */
  const yap = (x: KendiArka) => {
    const t = kendiTema(x)
    arkaYaz(t.arka)
    d({ t: 'mod', v: t.mod })
  }
  const degis = (y: Partial<KendiArka>) => {
    if (!duzenlenen) return
    const x = { ...duzenlenen, ...y }
    kendiYaz(kendiSimdi().map((z) => (z.id === x.id ? x : z)))
    if (y.mod) d({ t: 'mod', v: y.mod })
  }
  const sil = (x: KendiArka) => {
    if (acik === x.id) setAcik('')
    // kullanılıyorsa hazır olana döner
    if (l.find((k) => k.id === 'stil/' + x.id)?.secili) l[0]?.go()
    kendiYaz(kendiSimdi().filter((z) => z.id !== x.id))
  }
  const isler = (x: KendiArka) => [{ i: 'pencil', n: 'Düzenle', go: () => setAcik(x.id) }, { i: 'trash-2', n: 'Sil', sil: true, onay: true, go: () => sil(x) }]
  return (
    <>
      {not && <div className="kb-not" role="status">{not}</div>}
      {duzenlenen && (
        <>
          <div className="sb-sat adla">
            <input key={duzenlenen.id} defaultValue={duzenlenen.ad} aria-label="Arka planın adı" spellCheck={false} onChange={(e) => e.target.value.trim() && degis({ ad: e.target.value.trim().slice(0, 40) })} onKeyDown={(e) => {
              e.stopPropagation()
              if (e.key === 'Enter' || e.key === 'Escape') setAcik('')
            }} />
            <button className="kb-d" aria-label="Bitti" onClick={() => setAcik('')}><Ico n="check" s={20} /></button>
          </div>
          {!duzenlenen.resim && (
            <div className="ap-renkler">
              {duzenlenen.renk.map((r, i) => <input key={i} type="color" value={r} aria-label={`${i + 1}. renk`} onChange={(e) => degis({ renk: duzenlenen.renk.with(i, e.target.value) as KendiArka['renk'] })} />)}
            </div>
          )}
          <Sec i="eye" n="Sayfa rengi" v={duzenlenen.mod} l={[['dark', 'Koyu'], ['light', 'Açık']]} yaz={(mod) => degis({ mod })} />
          <div className="kb-cizgi" />
        </>
      )}
      <Sec i="eye" n="Fare etkisi" v={etki} l={ilmekli ? ETKILER : IZ_ETKILERI} yaz={etkiYaz} />
      {sahne && (
        <>
          <Sec i="eye" n={sahne === 'orgu' || sahne === 'kazak' ? 'Örme hızı' : sahne === 'dokuma' || sahne === 'kilim' ? 'Dokuma hızı' : 'Hareket hızı'} v={yapHiz} l={HIZLAR} yaz={(v) => hizYaz('yap', v)} />
          {['orgu', 'kazak', 'dokuma', 'kilim'].includes(sahne) && <Sec i="undo-2" n="Sökme hızı" v={sokHiz} l={HIZLAR} yaz={(v) => hizYaz('sok', v)} />}
          <div className="kb-cizgi" />
        </>
      )}
      <div className="kb-secenek ap" role="group" aria-label="Arka planlar">
        <button className="kb-renk ekle" onClick={() => ekle({ id: kendiId(), ad: 'Arka planım', renk: ['#5b2cff', '#ff3d8b', '#12b5cb'], mod: 'dark' })}>
          <i><Ico n="plus" s={20} /></i>
          <span>Yeni</span>
        </button>
        <button className="kb-renk ekle" onClick={() => dosya.current?.click()}>
          <i><Ico n="image" s={20} /></i>
          <span>Fotoğraf</span>
        </button>
        {/* kendininkiler başta */}
        {[...l.filter((k) => k.id.startsWith('stil/kendi-')), ...l.filter((k) => !k.id.startsWith('stil/kendi-'))].map((k) => {
          const x = kendi.find((y) => 'stil/' + y.id === k.id)
          const el = (
            <button key={k.id} className={'kb-renk' + (k.secili ? ' on' : '')} aria-pressed={!!k.secili} onClick={() => (k.go(), x ? undefined : setAcik(''))} onContextMenu={x ? (e) => menu(e, { t: 'liste', l: isler(x) }) : undefined}>
              <i className={ornekSinif(k.id)} />
              <span>{k.n}</span>
            </button>
          )
          return x ? (
            <div key={k.id} className="ap-kap">
              {el}
              <button className="kb-d" aria-label={`${x.ad}: menü`} onClick={(e) => menu(e, { t: 'liste', dugme: e.currentTarget.getBoundingClientRect(), l: isler(x) })}>
                <Ico n="ellipsis" s={20} />
              </button>
            </div>
          ) : (
            el
          )
        })}
      </div>
      <input ref={dosya} type="file" accept="image/*" hidden onChange={async (e) => {
        const f = e.target.files?.[0]
        e.target.value = ''
        if (!f) return
        const x = await fotodan(f)
        if (x) ekle(x)
        else setNot('Bu dosya açılamadı')
      }} />
    </>
  )
}
