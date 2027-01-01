// LİSTEYİ DÜZENLE: yalnız o listenin içindekiler; nasıl göründüğü (görünüm, gruplar) listenin üç noktasındadır (Panel.tsx).
// Stüdyo ve Atölye'de araçlar (göz açar kapar, kalp kısayol yapar), projede sayfalar, sitelerde adlar ve klasörler. Hızlı erişim ve kullanıcının listeleri yalnız içindekileri gösterir (Ekle.tsx).
import { Fragment, useState } from 'react'
import { AcOk, Ornekler, Satir } from './Liste.tsx'
import { FIRMS, T, TG } from './data.ts'
import { sonaAl } from './duzenek.ts'
import { IkonSec } from './Duzenek.tsx'
import { EkliListe } from './Ekle.tsx'
import { PencereDuzen } from './PencereDuzen.tsx'
import { Ico } from './Ico.tsx'
import { kabukYaz, useKabuk } from './kabuk.ts'
import { listeDegis } from './kisaliste.ts'
import { DILLER } from './kisim.ts'
import type { Komut } from './komut.ts'
import { FIRMA_AD, ayarOf, diz, yeniSira, type ListeAyar } from './listeayar.ts'
import { firmOf, type State } from './model.ts'
import { useSerit } from './ortam.ts'
import { Tutamak, useTutamak } from './tutamak.tsx'
import { YerDuzen } from './YerListe.tsx'

/** Renk: adı ve seçili olan bir satır, altında örnek renkler. Çok seçenekli temalar alt alta satır olmaz */
export function RenkSec({ i, n, v, l }: { i: string; n: string; v?: string; l: Komut[] }) {
  return (
    <>
      <div className="pr kb-sec">
        <Ico n={i} s={20} />
        <span className="n">{n}</span>
        <span className="kb-renkad" aria-live="polite">{v}</span>
      </div>
      <Ornekler n={n} l={l} />
    </>
  )
}
/** Sayı: azalt, değer, artır. Değerin üstüne basınca elle de yazılır; ↩ alır, esc bırakır. sifir: 0'ın adı */
export function Sayac({ i, n, v, min = 1, en, adim = 1, sifir, yaz }: { i?: string; n: string; v: number; min?: number; en: number; adim?: number; sifir?: string; yaz: (v: number) => void }) {
  return (
    <div className="pr kb-sec">
      {i && <span className="kb-ik"><Ico n={i} s={20} /></span>}
      <span className="n">{n}</span>
      <span className="kb-secim" role="group" aria-label={n}>
        <button aria-label={`${n}: azalt`} disabled={v <= min} onClick={() => yaz(Math.max(min, v - adim))}><Ico n="minus" s={20} /></button>
        <input
          key={v}
          className="kb-sayi"
          defaultValue={sifir && !v ? sifir : v}
          inputMode="numeric"
          aria-label={n}
          onFocus={(e) => e.target.select()}
          onBlur={(e) => {
            const y = e.target.value.trim()
            const x = sifir && y.toLocaleLowerCase('tr') === sifir.toLocaleLowerCase('tr') ? 0 : /^\d+$/.test(y) ? Math.min(en, Math.max(min, Number(y))) : v
            // sınıra çekilen ya da okunamayan yazı ekranda kalmaz
            e.target.value = sifir && !x ? sifir : String(x)
            if (x !== v) yaz(x)
          }}
          onKeyDown={(e) => {
            e.stopPropagation()
            if (e.key !== 'Enter' && e.key !== 'Escape') return
            e.nativeEvent.stopImmediatePropagation()
            if (e.key === 'Escape') e.currentTarget.value = sifir && !v ? sifir : String(v)
            e.currentTarget.blur()
          }}
        />
        <button aria-label={`${n}: artır`} disabled={v >= en} onClick={() => yaz(Math.min(en, v + adim))}><Ico n="plus" s={20} /></button>
      </span>
    </div>
  )
}
/** BİRKAÇ SEÇENEKTEN BİRİ, her yerde aynı: satırda adı ve o anki seçim, basınca seçenekler altına açılır. Seçenekler yan yana düğme olmaz.
 *  kom: satırın komutu; seçeneğin dördüncüsü kendi komutu, ikisi de kısayol alır · hep: ararken açık durur · v yoksa karışıktır */
export function Sec<V extends string | number>({ i, n, v, l, yaz, kom, hep }: { i?: string; n: string; v?: V; l: [V, string, string?, string?][]; yaz: (v: V) => void; kom?: string; hep?: boolean }) {
  const [a, setA] = useState(false)
  const acik = a || !!hep
  return (
    <>
      <Satir n={n} iko={i} kom={kom} cls=" kb-ays" deger={v === undefined ? 'Karışık' : l.find(([x]) => x === v)?.[1]} acik={acik} son={<AcOk acik={acik} />} bas={() => setA(!a)} />
      {acik && (
        <div className="kb-altina kb-ays" role="radiogroup" aria-label={n}>
          {l.map(([x, ad, iko, k]) => <Satir key={x} n={ad} iko={iko ?? (i && '')} kom={k} secim on={x === v} bas={() => yaz(x)} />)}
        </div>
      )}
    </>
  )
}

export function ListeDuzen({ id, s, kom, ekle, gir }: { id: string; /** başka bir listenin düzeni */ gir: (id: string) => void; s: State; kom: Komut[]; /** Ekle sayfasını açar */ ekle: () => void }) {
  const kb = useKabuk()
  const { liste } = kb
  const a = ayarOf(liste, id)
  const yaz = (x: Partial<ListeAyar>) => kabukYaz({ liste: { ...liste, [id]: { ...liste[id], ...x } } })
  if (id === 'kg:bu') return <PencereDuzen s={s} kom={kom} gir={gir} />
  // kısayol listesi: kullanıcının ekledikleri
  if (id === 'genel' || id.startsWith('oz:'))
    return (
      <>
        {id !== 'genel' && <KisimKimlik id={id} />}
        <EkliListe id={id} kom={kom} ekle={ekle} />
      </>
    )
  return (
    <>
      {id.startsWith('arac:') && <AracDuzen fm={id.slice(5)} s={s} a={a} yaz={yaz} />}
      {id.startsWith('proje:') && <SayfaDuzen id={id} kom={kom} a={a} yaz={yaz} />}
      {id.startsWith('yer:') && <YerDuzen gid={id.slice(4)} />}
    </>
  )
}

/** Kısmın kendisi: ikonu, adı, öteki dillerde adı. Ada basmak yazar, ikona basmak ikonları açar. */
function KisimKimlik({ id }: { id: string }) {
  const x = useKabuk().listeler.find((y) => 'oz:' + y.id === id)
  const [acik, setAcik] = useState<'ikon' | 'dil' | null>(null)
  if (!x) return null
  const iko = x.i ?? 'list'
  const cevrili = DILLER.filter(([k]) => x.cev?.[k])
  return (
    <>
      <div className="kb-mara kb-adgir">
        <button className="kb-d" aria-label="İkonu değiştir" aria-expanded={acik === 'ikon'} onClick={() => setAcik(acik === 'ikon' ? null : 'ikon')}>
          <Ico n={iko} s={20} />
        </button>
        <input value={x.ad} aria-label="Listenin adı" placeholder="Listenin adı" spellCheck={false} autoComplete="off" data-ilk={x.ad ? undefined : ''} onChange={(e) => listeDegis(id, { ad: e.target.value })} />
      </div>
      {acik === 'ikon' && (
        <IkonSec v={iko} yaz={(i) => listeDegis(id, { i })} />
      )}
      <button className="pr" aria-expanded={acik === 'dil'} onClick={() => setAcik(acik === 'dil' ? null : 'dil')}>
        <Ico n="languages" s={20} />
        <span className="n">Başka dillerde adı</span>
        {cevrili.length > 0 && <span className="s">{cevrili.map(([k]) => k.toUpperCase()).join(', ')}</span>}
        <Ico n={acik === 'dil' ? 'chevron-down' : 'chevron-right'} s={20} />
      </button>
      {acik === 'dil' &&
        DILLER.map(([k, n]) => (
          <label key={k} className="kb-mara kb-dil">
            <span className="s">{n}</span>
            <input value={x.cev?.[k] ?? ''} aria-label={`${n} adı`} placeholder={x.ad} spellCheck={false} autoComplete="off" onChange={(e) => listeDegis(id, { cev: Object.fromEntries(Object.entries({ ...x.cev, [k]: e.target.value }).filter(([, v]) => v)) })} />
          </label>
        ))}
      <div className="kb-cizgi" />
    </>
  )
}

type Yaz = (x: Partial<ListeAyar>) => void

/** Alanın araçları. Göz: listede dursun mu (gizlenen aramada çıkar). Kalp: kısayol, listenin başında. Sıra kendi grubunun içinde değişir. */
function AracDuzen({ fm, s, a, yaz }: { fm: string; s: State; a: ListeAyar; yaz: Yaz }) {
  const { d } = useSerit()
  const f = firmOf(s, fm)
  // araç eylemleri seçili alana uygulanır
  const alanda = (go: () => void) => () => (s.firm !== fm && d({ t: 'firm', k: fm }), go())
  const kid = (k: string) => `is/${fm}/tool/${k}`
  // gelindiğinde gizli olanlar en altta, Gizlenenler'dedir; ekran açıkken gizlenen yerinden oynamaz
  const [gizli] = useState(() => new Set(Object.keys(T).filter((k) => !f.tools.includes(k) || a.gizli.includes(kid(k))).map(kid)))
  const idler = sonaAl(diz(Object.keys(T).map((k) => ({ id: kid(k) })), a, true).map((k) => k.id), gizli)
  const fav = f.fav.filter((x) => T[x])
  const [tutulan, setTutulan] = useTutamak((id, yere) => {
    if (!yere) return
    if (id.startsWith('fav/')) {
      const [x, y] = [id.slice(4), yere.slice(4)]
      if (yere.startsWith('fav/')) alanda(() => d({ t: 'favmv', ref: x, to: y, after: fav.indexOf(x) < fav.indexOf(y) }))()
      return
    }
    const g = (x: string) => T[x.split('/')[3]]?.g
    if (!yere.startsWith('fav/') && g(id) === g(yere)) yaz({ sira: yeniSira(idler, id, yere) })
  })
  const satir = (id: string, k: string, n: string, i: string, adim?: (y: -1 | 1) => void) => {
    const gizli = a.gizli.includes(kid(k))
    const acik = !T[k] || (f.tools.includes(k) && !gizli)
    // gizlemek yalnız listeden kaldırır: açık penceresi durur, aramada çıkar. Alanda hiç açılmamış araç gösterilince açılır
    const goz = () => {
      if (!f.tools.includes(k)) alanda(() => d({ t: 'tt', ref: k }))()
      yaz({ gizli: acik ? [...a.gizli, kid(k)] : a.gizli.filter((x) => x !== kid(k)) })
    }
    const kalp = f.fav.includes(k)
    return (
      <div key={id} className={'kb-asat kb-duzsat' + (acik ? '' : ' mnz') + (tutulan === id ? ' tutulu' : '')} data-bolum={id}>
        <span className="kb-ik"><Ico n={i} s={20} /></span>
        <span className="n">{n}</span>
        <button className={'kb-d' + (kalp ? ' secik' : '')} aria-pressed={kalp} aria-label={`${n}: kısayol`} onClick={alanda(() => d({ t: 'fav', ref: k }))}>
          <Ico n="heart" s={20} />
        </button>
        {adim && <Tutamak ad={n} tut={() => setTutulan(id)} adim={adim} />}
        {T[k] ? (
          <button className="kb-d" aria-pressed={acik} aria-label={`${n}: ${acik ? 'gizle' : 'göster'}`} onClick={goz}>
            <Ico n={acik ? 'eye' : 'eye-off'} s={20} />
          </button>
        ) : (
          <span className="kb-yer36" />
        )}
      </div>
    )
  }
  const altta = (id: string) => gizli.has(id) && (!f.tools.includes(id.split('/')[3]) || a.gizli.includes(id))
  const gizlenen = idler.filter(altta)
  return (
    <>
      {fav.length > 0 && <div className="kb-bas">Kısayollar</div>}
      {fav.map((k, i) => satir('fav/' + k, k, T[k].n, T[k].i, (y) => fav[i + y] && alanda(() => d({ t: 'favmv', ref: k, to: fav[i + y], after: y > 0 }))()))}
      {[...TG].sort((x, y) => Number(y === 'Firma') - Number(x === 'Firma')).map((g) => {
        const gi = TG.indexOf(g)
        const l = idler.filter((id) => T[id.split('/')[3]].g === gi && !altta(id))
        if (!l.length) return null
        return (
          <Fragment key={g}>
            <div className="kb-bas">{FIRMA_AD(g)}</div>
            {l.map((id, i) => {
              const k = id.split('/')[3]
              return satir(id, k, T[k].n, T[k].i, (y) => l[i + y] && yaz({ sira: yeniSira(idler, id, l[i + y]) }))
            })}
          </Fragment>
        )
      })}
      {gizlenen.length > 0 && <div className="kb-bas">Gizlenenler</div>}
      {gizlenen.map((id) => satir(id, id.split('/')[3], T[id.split('/')[3]].n, T[id.split('/')[3]].i))}
    </>
  )
}

/** Projenin sayfaları: sıra ve göz. Gizlenen sayfa ekranlarıyla birlikte listeden kalkar, aramada çıkar. */
function SayfaDuzen({ id, kom, a, yaz }: { id: string; kom: Komut[]; a: ListeAyar; yaz: Yaz }) {
  const [, fm, ref] = id.split(':')
  const kok = `is/${fm}/proj/${ref}`
  const [ilkGizli] = useState(() => new Set(a.gizli))
  const altta = new Set(a.gizli.filter((x) => ilkGizli.has(x)))
  const l = sonaAl(diz(kom.filter((k) => k.id.startsWith(kok + '/') && !k.ic), a, true), altta, (k) => k.id)
  const idler = l.map((k) => k.id)
  const tasi = (x: string, yere: string | undefined) => yaz({ sira: yeniSira(idler, x, yere) })
  const [tutulan, setTutulan] = useTutamak((x, yere) => yere && yere !== x && tasi(x, yere))
  return (
    <>
      <div className="kb-bas">{FIRMS[fm]?.devs.find((v) => v.id === ref)?.n} sayfaları</div>
      {l.map((k, i) => {
        const gizli = a.gizli.includes(k.id)
        const alt = altta.has(k.id)
        return (
          <Fragment key={k.id}>
          {alt && !altta.has(idler[i - 1]) && <div className="kb-bas">Gizlenenler</div>}
          <div className={'kb-asat kb-duzsat' + (gizli ? ' mnz' : '') + (tutulan === k.id ? ' tutulu' : '')} data-bolum={k.id}>
            <span className="kb-ik"><Ico n={k.i} s={20} /></span>
            <span className="n">{k.n}</span>
            {!alt && <Tutamak ad={k.n} tut={() => setTutulan(k.id)} adim={(y) => tasi(k.id, idler[i + y])} />}
            <button className="kb-d" aria-pressed={!gizli} aria-label={`${k.n}: ${gizli ? 'göster' : 'gizle'}`} onClick={() => yaz({ gizli: gizli ? a.gizli.filter((x) => x !== k.id) : [...a.gizli, k.id] })}>
              <Ico n={gizli ? 'eye-off' : 'eye'} s={20} />
            </button>
          </div>
          </Fragment>
        )
      })}
    </>
  )
}
