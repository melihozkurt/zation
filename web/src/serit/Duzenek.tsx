// DÜZENLEME EKRANLARININ YAPI TAŞI (saf kısmı duzenek.ts): bölümler ve içindekiler tek listede. Tutamaktan sürüklenir, satıra basınca altında ikonu ve ayarları açılır.
// Kısımlar (Kisimlar.tsx) ve çubuğun iki yanı (Cubuk.tsx) aynı ekranı kullanır.
import { Fragment, useState, type KeyboardEvent, type ReactNode } from 'react'
import { ayracMi, basId, bolmeSil, bolmeTasi, emojiMi, type Bolme } from './duzenek.ts'
import { EMOJI } from './emojiler.ts'
import { Ico } from './Ico.tsx'
import { KISIM_IKON } from './kisim.ts'
import { Tutamak, useTutamak } from './tutamak.tsx'

/** İkon seçimi: simgeler, sondaki düğmeyle emojiler. `hazir`: başta duran kendi ikonu, seçilince değişiklik geri alınır. */
export function IkonSec({ v, hazir, hazirAd = 'Kendi ikonu', simge = KISIM_IKON, yaz }: { v?: string; hazir?: ReactNode; hazirAd?: string; simge?: string[]; yaz: (i?: string) => void }) {
  const [emoji, setEmoji] = useState(emojiMi(v))
  if (emoji)
    return (
      <div className="kb-ikemo" role="group" aria-label="Emoji">
        <div className="kb-secenek">
          <button className="kb-d" aria-label="Simgelere dön" onClick={() => setEmoji(false)}>
            <Ico n="chevron-left" s={20} />
          </button>
          {EMOJI.flat().map(([e, ad]) => (
            <button key={e} className={'kb-d' + (v === e ? ' on' : '')} aria-label={ad.split(',')[0]} aria-pressed={v === e} onClick={() => yaz(e)}>
              <Ico n={e} s={24} />
            </button>
          ))}
        </div>
      </div>
    )
  return (
    <div className="kb-secenek" role="group" aria-label="İkon">
      {hazir && (
        <button className={'kb-d' + (v ? '' : ' on')} aria-label={hazirAd} aria-pressed={!v} onClick={() => yaz(undefined)}>
          {hazir}
        </button>
      )}
      {simge.map((i) => (
        <button key={i} className={'kb-d' + (v === i ? ' on' : '')} aria-label={i} aria-pressed={v === i} onClick={() => yaz(i)}>
          <Ico n={i} s={20} />
        </button>
      ))}
      <button className="kb-d" aria-label="Emojiler" onClick={() => setEmoji(true)}>
        <Ico n="smile" s={20} />
      </button>
    </div>
  )
}

export type DuzenOge = { n: string; iko: ReactNode; val?: string; /** gizli: soluk durur */ soluk?: boolean }

/** ↩ yazılanı alır, esc bırakır; ikisi de menüye geçmez */
const adTusu = (eski: string) => (e: KeyboardEvent<HTMLInputElement>) => {
  e.stopPropagation()
  if (e.key !== 'Enter' && e.key !== 'Escape') return
  e.nativeEvent.stopImmediatePropagation()
  if (e.key === 'Escape') e.currentTarget.value = eski
  e.currentTarget.blur()
}

export function BolmeDuzen({ b, oge, yaz, son, ic, gir, girBolum, ekle, sabit, sabitGrup, ayrac, gizlenen }: {
  b: Bolme[]
  /** satırın görünüşü; yoksa (o an bulunamayan) çizilmez */
  oge: (id: string) => DuzenOge | undefined
  yaz: (b: Bolme[]) => void
  /** satırın sonundaki düğme: göz ya da çıkar */
  son: (id: string, ad: string) => ReactNode
  /** satırın altında açılan */
  ic?: (id: string) => ReactNode
  /** ya da satıra basınca açılan sayfa */
  gir?: (id: string) => void
  /** bölümün de kendi sayfası varsa adı ve kaldırması oradadır; başlık basılan bir satırdır */
  girBolum?: (bolum: string) => void
  /** gruplar sabittir: adları yazılmaz, yerleri değişmez, kalkmazlar */
  sabit?: boolean
  /** ya da yalnız bunlar sabittir; sayfaları da yoktur */
  sabitGrup?: (grup: string) => boolean
  /** gruptaki ayracın yazısı (duzenek.ts fareAyir): altındakiler yalnız fare gelince görünür */
  ayrac?: string
  /** en altta Gizlenenler başlığında toplanan; gösterilince kendi grubuna, eski yerine döner */
  gizlenen?: (id: string) => boolean
  /** bölüme eklemek; yoksa artı da yoktur */
  ekle?: (bolum: string) => void
}) {
  const [acik, setAcik] = useState<string | null>(null)
  const [tutulan, setTutulan] = useTutamak((id, yere) => yere && yere !== id && yaz(bolmeTasi(b, id, yere)))
  const bolumTutulu = !!tutulan?.startsWith('#')
  // klavyeyle bir adım: ekrandaki sırada
  const gorunen = b.flatMap((g) => [basId(g.id), ...g.l.filter((x) => ayracMi(x) || (oge(x) && !gizlenen?.(x)))])
  /** bir satır; `tasinir` yoksa tutamağı da yoktur */
  const satir = (id: string, tasinir: boolean) => {
    const x = oge(id)
    if (!x) return null
    return (
      <Fragment key={id}>
        <div className={'kb-asat kb-bolsat' + (x.soluk ? ' mnz' : '') + (tutulan === id ? ' tutulu' : '')} data-bolum={tasinir ? id : undefined}>
          <button className={'pr' + (gir ? '' : ' kb-acar')} data-gir={gir && id} aria-expanded={gir ? undefined : acik === id} onClick={() => (gir ? gir(id) : setAcik(acik === id ? null : id))}>
            <span className="kb-ik">{x.iko}</span>
            <span className="n">{x.n}</span>
            {x.val && <span className="s">{x.val}</span>}
          </button>
          {tasinir && <Tutamak ad={x.n} tut={() => (setAcik(null), setTutulan(id))} adim={(y) => yaz(bolmeTasi(b, id, gorunen[gorunen.indexOf(id) + y]))} />}
          {son(id, x.n)}
        </div>
        {ic && acik === id && <div className="kb-altina">{ic(id)}</div>}
      </Fragment>
    )
  }
  const alt = gizlenen ? b.flatMap((g) => g.l).filter((id) => gizlenen(id) && oge(id)) : []
  const gruplar = b.map((g, gi) => {
    const dur = sabit || !!sabitGrup?.(g.id)
    const sayfali = dur ? undefined : girBolum
    return (
    <Fragment key={g.id}>
      <div className={'kb-asat kb-bolbas' + (tutulan === basId(g.id) ? ' tutulu' : '')} data-bolum={basId(g.id)}>
        {sayfali ? (
          <button className="pr" data-gir={basId(g.id)} onClick={() => sayfali(g.id)}>
            <span className="n">{g.ad || 'Grup'}</span>
          </button>
        ) : dur ? (
          <span className="n kb-bolad">{g.ad}</span>
        ) : (
          <input key={g.ad} defaultValue={g.ad} aria-label="Grubun adı" placeholder="Grubun adı" spellCheck={false} autoComplete="off" onKeyDown={adTusu(g.ad)} onBlur={(e) => e.target.value !== g.ad && yaz(b.map((x) => (x === g ? { ...x, ad: e.target.value.trim() } : x)))} />
        )}
        {ekle && (
          <button className="kb-d" aria-label={`${g.ad}: ekle`} onClick={() => ekle(g.id)}>
            <Ico n="plus" s={20} />
          </button>
        )}
        {!dur && <Tutamak ad={g.ad} tut={() => (setAcik(null), setTutulan(basId(g.id)))} adim={(y) => b[gi + y] && yaz(bolmeTasi(b, basId(g.id), basId(b[gi + y].id)))} />}
        {sayfali ? (
          <button className="kb-d" aria-hidden tabIndex={-1} onClick={() => sayfali(g.id)}>
            <Ico n="chevron-right" s={20} />
          </button>
        ) : b.length > 1 && !dur ? (
          <button className="kb-d" aria-label={`${g.ad}: grubu kaldır, içindekiler kalsın`} onClick={() => yaz(bolmeSil(b, g.id))}>
            <Ico n="x" s={20} />
          </button>
        ) : (
          !dur && <span className="kb-yer36" />
        )}
      </div>
      {/* bölüm sürüklenirken yalnız başlıklar durur: yerini görmek kolay olur */}
      {!bolumTutulu &&
        g.l.map((id) => {
          if (ayracMi(id)) return ayrac && <div key={id} className="kb-ayrac" data-bolum={id}>{ayrac}</div>
          return gizlenen?.(id) ? null : satir(id, true)
        })}
      {/* sabit gruplar ötekilerden çizgiyle ayrılır */}
      {sabitGrup?.(g.id) && !bolumTutulu && <div className="kb-cizgi" />}
    </Fragment>
    )
  })
  return (
    <>
      {gruplar}
      {alt.length > 0 && !tutulan && <div className="kb-bas">Gizlenenler</div>}
      {!tutulan && alt.map((id) => satir(id, false))}
    </>
  )
}
