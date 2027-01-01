// ALANLAR VE KISIMLAR: menünün tek uzun sayfasının parçaları, hepsi aynı satır kalıbıyla, başlıksız. En üstte alanlar, altında bulunulan alanın pencereleri ve kısayolları,
// onun altında öneriler ve kısımlar (listeler, projeler, işlevler). Kilitli alanın içi görünmez.
import { Fragment, useState, type Dispatch, type HTMLAttributes, type MouseEvent as ReactMouseEvent, type ReactNode } from 'react'
import { genelAcKapa, genelSimdi, useArka, useMalzeme, useGenel } from './durum.ts'
import { hedefAnahtar, paneHedef } from './tekrar.ts'
import { Ico } from './Ico.tsx'
import { kabukYaz, useKabuk } from './kabuk.ts'
import { useTusKip } from './kayit.ts'
import type { Komut } from './komut.ts'
import { gorunur, kisimGor, islevMi, seritOf, useBolumler, yerAyar, yerBul, type BolumTanim } from './bolumler.ts'
import { IkonSec } from './Duzenek.tsx'
import { useIndirilen } from './izler.ts'
import { islevGruplari } from './Kontroller.tsx'
import { kisayolIsleri } from './ogemenu.ts'
import { AltBas, Gorunum, KomSatir, OgeListe, Satir, YerBas, YerCizgi, useGor, useKutu } from './Liste.tsx'
import { calanaGit, BASLA, kilitliMi, tabItems, vis, type Action, type Alan, type Pane, type State } from './model.ts'
import { Isler } from './Ic.tsx'
import { useSerit, type MenuOge } from './ortam.ts'
import { konanlar, parcaMi } from './dizilim.ts'
import { ALANLAR_YER, KISIMLAR_YER, SABIT_AD, VAZGECILMEZ, kalipOf } from './kalip.ts'
import { acikOlan } from './genelkisa.ts'
import { STILLER, gorunenStil, kendiTema, type Tema } from './tema.ts'
import { useKendiArka } from './kendiarka.ts'
import { AdGir } from './YerListe.tsx'
import { adsizBas, klasorIsleri, useKlasorAd, SekmeListesi, suruklenen } from './Ust.tsx'

/** alana verilebilen ikonlar */
const IKONLAR = ['house', 'building', 'laptop', 'code-xml', 'terminal', 'book-open', 'notebook-pen', 'rocket', 'flask-conical', 'heart', 'star', 'camera', 'image', 'shopping-bag', 'wallet', 'calendar', 'mail', 'users', 'globe']

/** Alanın işareti: arka planı, ikon seçildiyse üstünde ikonu. Kilitli ve gizli alan kendi işaretini taşır. Ayardan (Alan adının yanında) yalnız ikon da olur, hiç de çıkmaz. */
export function AlanIsaret({ s, x, hep }: { s: State; x: Alan; /** ayar ne olursa olsun tam görünsün: alanın kendi sayfası */ hep?: boolean }) {
  const { alanTema, alanIsaret } = useKabuk()
  const genel = { arka: useArka(), mod: s.ay.mod }
  const t = (alanTema && x.tema) || genel
  const iko = kilitliMi(s, x.id) ? 'lock' : (x.ikon ?? (x.gizli ? 'gizli' : ''))
  if (!hep && alanIsaret !== 'tema') return alanIsaret === 'ikon' && iko ? <Ico n={iko} s={20} /> : null
  return (
    <span className="kb-renk kb-alanr">
      <i className={`r-${t.arka} m-${t.mod}`}>
        {iko && <Ico n={iko} s={14} />}
      </i>
    </span>
  )
}

/** Alanlar, pencereler gibi satır satır ya da ikonlarla (alanın arka planı ikonun zeminidir). Basınca o alana geçilir, bulunulana basınca pencerelerine inilir; ayarları sağ tıkta ve üç noktadadır; bir pencere satırı üstüne bırakılırsa oraya taşınır. */
export function AlanSatirlari({ s, cur, sec, sayfasi }: { s: State; cur?: Pane; /** alana geç (null: yeni) */ sec: (id: string | null) => void; sayfasi: (id: string) => void }) {
  const { d, menu } = useSerit()
  const kb = useKabuk()
  const { gizliSifre } = kb
  const nerede = yerAyar(kb, ALANLAR_YER).yeni
  const duzen = useTusKip()
  const ikon = useKutu(ALANLAR_YER)
  const [ustunde, setUstunde] = useState<string | null>(null)
  const sar = (x: Alan): HTMLAttributes<HTMLElement> => ({
    onContextMenu: (e) => menu(e, { t: 'liste', l: [{ i: 'pencil', n: 'Düzenle', go: () => sayfasi(x.id) }, ...alanIsleri(s, x, cur, d)] }),
    onDragOver: (e) => {
      if (x.id === s.alan || !suruklenen()) return
      e.preventDefault()
      setUstunde(x.id)
    },
    onDragLeave: () => setUstunde(null),
    onDrop: (e) => {
      e.preventDefault()
      setUstunde(null)
      const id = suruklenen()
      if (id) d({ t: 'alanTasi', id, alan: x.id })
    },
  })
  const yeni: HTMLAttributes<HTMLElement> = { onContextMenu: (e) => menu(e, { t: 'liste', l: [{ i: 'yeni', n: 'Yeni alan', go: () => sec(null) }, { i: 'gizli', n: 'Yeni gizli alan', go: () => d({ t: 'alanYeni', gizli: true, kilitli: gizliSifre }) }] }) }
  if (ikon) {
    const yeniIko = (
      <button key="~yeni" className="pi" data-kom="alan-yeni" aria-label="Yeni alan" onClick={() => sec(null)} {...yeni}>
        <span className="tl"><Ico n="yeni" s={20} /></span>
        <span className="uyg-ad">Yeni alan</span>
      </button>
    )
    return (
      <Gorunum id={ALANLAR_YER}>
        {nerede === 'bas' && yeniIko}
        {s.alanlar.map((x, i) => (
          <button key={x.id} className={'pi' + (x.id === s.alan ? ' on' : '') + (ustunde === x.id ? ' tutulu' : '')} data-kom={`alan/${i + 1}`} aria-label={x.ad} aria-current={x.id === s.alan || undefined} onClick={() => sec(x.id)} {...sar(x)}>
            <span className="tl"><AlanIsaret s={s} x={x} hep /></span>
            <span className="uyg-ad">{x.ad}</span>
          </button>
        ))}
        {nerede === 'son' && yeniIko}
      </Gorunum>
    )
  }
  const yeniSatir = <Satir key="~yeni" n="Yeni alan" iko="yeni" kom="alan-yeni" bas={() => sec(null)} sar={yeni} />
  return (
    <Gorunum id={ALANLAR_YER}>
      {nerede === 'bas' && yeniSatir}
      {s.alanlar.map((x, i) => {
        const on = x.id === s.alan
        return <Satir key={x.id} n={x.ad} iko={<AlanIsaret s={s} x={x} />} kom={`alan/${i + 1}`} on={on} cls={ustunde === x.id ? ' tutulu' : ''} bas={() => sec(x.id)} sar={sar(x)} />
      })}
      {(nerede === 'son' || (nerede === 'yok' && duzen)) && yeniSatir}
    </Gorunum>
  )
}

/** Kullanıcının seçtiği işlev ve kısayollar, pencerelerin altında; hiç yoksa yer tutmaz. */
export function Kisayollar({ kom, yeni, kapat }: { kom: Komut[]; /** seçilen yeni pencerede açılır */ yeni: boolean; kapat: () => void }) {
  const l = seritOf(useKabuk()).flatMap((id) => kom.find((x) => x.id === id.slice(3)) ?? [])
  if (!l.length) return null
  return (
    <>
      <div className="kb-cizgi" />
      {l.map((k) => <KomSatir key={k.id} k={!yeni && k.burada ? { ...k, go: k.burada } : k} kapat={kapat} />)}
    </>
  )
}

/** Yerin işleri: satırına sağ tık. Ayarları kendi sayfasındadır (YerSayfa.tsx) */
// oxlint-disable-next-line react/only-export-components
export const yerIsleri = (id: string, duzenle: (id: string) => void, sayfasi?: (id: string) => void): MenuOge[] => [
  ...(!kalipOf(id).duzen ? [] : [{ i: 'sliders-horizontal', n: 'İçindekileri düzenle', go: () => duzenle(id) }]),
  ...kisayolIsleri('b:' + id),
  ...(sayfasi ? [null, { i: 'pencil', n: 'Düzenle', go: () => sayfasi(id) }] : []),
]

/** Yerden bu alanda açık bir pencere var; İndirilenler'de inen ya da yeni inmiş dosya. */
function useAcikYer(s: State): Set<string> {
  const { indirBakildi } = useKabuk()
  const inen = useIndirilen()
  const acik = new Set<string>(s.st.panes.map((p) => (p.kind === 'proj' ? `proje:${p.fm}:${p.ref}` : p.kind === 'tool' ? `arac:${p.fm}` : p.kind)))
  if (inen.some((x) => x.hal === 'iniyor' || x.t > indirBakildi)) acik.add('indir')
  return acik
}

/** kilitli alanda yalnız işlevler */
const olurMu = (s: State, gruplar: Map<string, unknown>) => (id: string) => (islevMi(id) ? gruplar.has(id) : !kilitliMi(s, s.alan))

/** KISIMLAR: açılabilecek her yer. Önce kendi gruplarıyla kısımlar; en altta menüde zaten duranlar (dizilim.ts, Kisimlar.tsx). Gizlenenler yalnız düzenleme ekranındadır. Satır ya da ikon. */
export function Yerler({ s, kom, nerede, sec, kapat, duzenle, sayfasi }: { s: State; kom: Komut[]; /** buraya hangi kısımdan gelindi: seçili durur */ nerede?: string; /** kısmın içine gir */ sec: (id: string) => void; kapat: () => void; duzenle: (id: string) => void; sayfasi: (id: string) => void }) {
  const { menu } = useSerit()
  const kb = useKabuk()
  const hepsi = useBolumler()
  const dolu = useAcikYer(s)
  const olur = olurMu(s, islevGruplari(kom, false))
  type Yer = { id: string; ad: string; i: string; kom?: string; bas: () => void; isler?: () => MenuOge[]; dolu?: boolean }
  const kisim = (b: BolumTanim): Yer => ({ id: b.id, ad: b.ad, i: b.i, kom: 'b:' + b.id, bas: () => sec(b.id), dolu: dolu.has(b.id), isler: () => yerIsleri(b.id, duzenle, sayfasi) })
  /** Araçlar'daki işlev: basınca çalışır. Bu sürümde olmayan çizilmez */
  const arac = (k: Komut): Yer => ({ id: k.id, ad: k.n, i: kb.ikonlar[k.id] ?? k.i, kom: k.id, bas: () => (k.go(), !k.ekran && kapat()), isler: () => kisayolIsleri(k.id) })
  /** menünün kendi parçası: basınca oraya kayar */
  const parca = (id: string): Yer => {
    const [ad, i] = SABIT_AD[id]
    return { id, ad, i: kb.ikonlar['b:' + id] ?? i, kom: id === VAZGECILMEZ || id === 'sekme' ? 'b:' + id : undefined, bas: () => sec(id), isler: () => (id === VAZGECILMEZ ? yerIsleri(id, duzenle, sayfasi) : [{ i: 'pencil', n: 'Düzenle', go: () => sayfasi(id) }]) }
  }
  const bolge = (l: string[]) => l.flatMap((id) => (!gorunur(kb, id) ? [] : parcaMi(id) ? [parca(id)] : olur(id) ? ((b) => (b ? [kisim(b)] : []))(yerBul(hepsi, id)) : []))
  const bolumler: Yer[][] = [
    ...kisimGor(kb, hepsi, true).map((g) => g.l.flatMap((id) => (id.startsWith('is:') ? kom.filter((k) => k.id === id.slice(3) && !k.dis).map(arac) : olur(id) ? [kisim(yerBul(hepsi, id)!)] : []))),
    bolge(konanlar(kb.dizilim)),
  ].filter((x) => x.length)
  const ikon = useKutu(KISIMLAR_YER)
  const sag = (y: Yer) => (y.isler ? (e: ReactMouseEvent) => menu(e, { t: 'liste', l: y.isler!() }) : undefined)
  return bolumler.map((x, i) => (
    <Fragment key={x[0].id}>
      {i > 0 && <div className="kb-cizgi" />}
      {ikon ? (
        <Gorunum id={KISIMLAR_YER}>
          {x.map((y) => (
            <button key={y.id} className={'pi' + (y.id === nerede ? ' on' : '')} aria-current={y.id === nerede || undefined} data-kom={y.kom} aria-label={y.ad} onClick={y.bas} onContextMenu={sag(y)}>
              <span className="tl"><Ico n={y.i} s={20} /></span>
              <span className="uyg-ad">{y.ad}</span>
            </button>
          ))}
        </Gorunum>
      ) : (
        <Gorunum id={KISIMLAR_YER}>{x.map((y) => <Satir key={y.id} n={y.ad} iko={y.i} kom={y.kom} on={y.id === nerede} son={y.dolu && <i className="kb-nokta" />} bas={y.bas} sar={{ onContextMenu: sag(y) }} />)}</Gorunum>
      )}
    </Fragment>
  ))
}

// oxlint-disable-next-line react/only-export-components
export const alanIsleri = (s: State, x: Alan, cur: Pane | undefined, d: Dispatch<Action>): MenuOge[] => {
  const kilitte = kilitliMi(s, x.id)
  return [
    ...(cur && x.id !== s.alan ? [{ i: 'arrow-right', n: 'Öndeki pencereyi buraya taşı', go: () => d({ t: 'alanTasi', id: cur.id, alan: x.id }) }] : []),
    ...(kilitte ? [] : [null, ...(x.kilitli && x.id === s.alan ? [{ i: 'lock', n: 'Şimdi kilitle', go: () => d({ t: 'kilitle' }) }] : []), { i: 'lock', n: x.kilitli ? 'Şifreyi kaldır' : 'Şifre iste', go: () => d({ t: 'alanSifre', id: x.id }) }, { i: 'gizli', n: x.gizli ? 'Gizli olmasın' : 'Gizli alan yap', go: () => d({ t: 'alanGizli', id: x.id }) }]),
    ...(kilitte || s.alanlar.length < 2 ? [] : [null, { i: 'trash-2', n: 'Alanı sil', sil: true, onay: true, go: () => d({ t: 'alanSil', id: x.id }) }]),
  ]
}

/** Alanın adı, basınca yazılır */
export function AlanAdi({ s, x }: { s: State; x: Alan }) {
  const { d } = useSerit()
  return (
    <label className="kb-mara kb-adgir">
      <AlanIsaret s={s} x={x} hep />
      <input
        key={x.id}
        defaultValue={x.ad}
        aria-label="Alanın adı"
        spellCheck={false}
        onBlur={(e) => e.target.value.trim() && d({ t: 'alanAd', id: x.id, ad: e.target.value.trim() })}
        onKeyDown={(e) => {
          e.stopPropagation()
          if (e.key !== 'Enter' && e.key !== 'Escape') return
          e.nativeEvent.stopImmediatePropagation()
          if (e.key === 'Escape') e.currentTarget.value = x.ad
          e.currentTarget.blur()
        }}
      />
    </label>
  )
}

/** Açık kapalı: kapalıyken altındaki seçenekler çizilmez */
const Anahtar = ({ n, i, on, bas }: { n: string; i: string; on: boolean; bas: () => void }) => <Satir n={n} iko={i} son={<span className={'sw' + (on ? ' on' : '')} />} bas={bas} />

/** Alanın kendi arka planı: kapalıyken genel tema; açılınca renkler gelir. Açınca hiçbir şey değişmez, genel temanın aynısından başlar */
export function AlanArka({ s, x }: { s: State; x: Alan }) {
  const { d } = useSerit()
  const { alanTema } = useKabuk()
  const genel: Tema = { arka: useArka(), malzeme: useMalzeme(), mod: s.ay.mod }
  const kendi = alanTema ? x.tema : undefined
  const benim = useKendiArka()
  const ayni = (t: Tema) => !!kendi && kendi.arka === t.arka && kendi.mod === t.mod && kendi.malzeme === t.malzeme
  const yaz = (tema?: Tema) => (tema && !alanTema && kabukYaz({ alanTema: true }), d({ t: 'alanTema', id: x.id, tema }))
  return (
    <>
      <Anahtar n="Arka plan" i="palette" on={!!kendi} bas={() => yaz(kendi ? undefined : genel)} />
      {kendi && (
        <div className="kb-secenek" role="group" aria-label="Arka plan">
          {[...gorunenStil(kendi).map((i) => STILLER[i]), ...benim.map((x) => ({ ad: x.ad, ...kendiTema(x) }))].map(({ ad, ...t }) => (
            <button key={t.arka + ad} className={'kb-renk' + (ayni(t) ? ' on' : '')} aria-label={ad} aria-pressed={ayni(t)} onClick={() => yaz(t)}>
              <i className={`r-${t.arka} m-${t.mod}`} />
            </button>
          ))}
        </div>
      )}
    </>
  )
}

/** Alanın ikonu: hazırda yoktur; açılınca ikonlar gelir */
export function AlanIkonu({ x }: { x: Alan }) {
  const { d } = useSerit()
  const yaz = (ikon?: string) => d({ t: 'alanIkon', id: x.id, ikon })
  return (
    <>
      <Anahtar n="İkon" i="smile" on={!!x.ikon} bas={() => yaz(x.ikon ? undefined : IKONLAR[0])} />
      {x.ikon && <IkonSec v={x.ikon} simge={IKONLAR} yaz={yaz} />}
    </>
  )
}

/** Alanı düzenle: yalnız alanın kendisi (adı, arka planı, ikonu, gizliliği, silmek). Geçmek ve pencereleri alan satırlarındadır; bütün alanlarda geçerli olanlar Alanlar'ın üç noktasında. */
export function AlanSayfa({ s, id, kapat, bitti }: { s: State; id: string; kapat: () => void; bitti: () => void }) {
  const { d } = useSerit()
  const x = s.alanlar.find((y) => y.id === id)
  if (!x) return null
  const kilitte = kilitliMi(s, id)
  return (
    <>
      <AlanAdi s={s} x={x} />
      {kilitte ? (
        <Satir n="Kilidi aç" iko="lock" bas={() => (id !== s.alan && d({ t: 'alan', id }), d({ t: 'kilitSor' }), kapat())} />
      ) : (
        <>
          <AlanArka s={s} x={x} />
          <AlanIkonu x={x} />
          <div className="kb-cizgi" />
        </>
      )}
      <Isler l={alanIsleri(s, x, undefined, d).map((y) => y && (y.sil ? { ...y, go: () => (y.go(), bitti()) } : y))} />
    </>
  )
}

/** VAZGEÇİLMEZLER: alanlarla pencerelerin arasında, her alanda aynı. Açıksa penceresine geçer, değilse yeni pencerede açar: öndekinin yerini almaz. Boşsa yer tutmaz. */
export function Vazgecilmezler({ s, kom, kapat, duzenle, sayfasi }: { s: State; kom: Komut[]; kapat: () => void; duzenle: () => void; sayfasi: (id: string) => void }) {
  const { d, menu } = useSerit()
  const [ustunde, setUstunde] = useState(false)
  /** pencere satırı buraya bırakılınca saklanır: sonra kapatılsa da hep burada durur */
  const sakla = (id: string | null) => {
    const p = vis(s.st).find((x) => x.id === id)
    const k = p && !p.gizli && p.ref !== BASLA ? (p.kind === 'web' ? 'web:' + p.ref : hedefAnahtar(paneHedef(p))) : undefined
    if (k && !genelSimdi().includes(k)) genelAcKapa(k)
  }
  const kb = useKabuk()
  const l = kom.filter((k) => k.id.startsWith('genel/')).map((k): Komut => {
    const p = acikOlan(k, s)
    return { ...k, burada: undefined, acikta: !!p, val: p && p.id === s.st.act ? 'Öndeki' : undefined, go: p ? () => calanaGit(s, p.id, d) : k.go }
  })
  if (!l.length || !gorunur(kb, VAZGECILMEZ)) return null
  return (
    <div
      className={ustunde ? 'kb-birakilir' : undefined}
      onDragOver={(e) => suruklenen() && (e.preventDefault(), setUstunde(true))}
      onDragLeave={() => setUstunde(false)}
      onDrop={(e) => (e.preventDefault(), setUstunde(false), sakla(suruklenen()))}
      data-yer={VAZGECILMEZ} role="group" aria-label={SABIT_AD[VAZGECILMEZ][0]} onContextMenu={(e) => !e.defaultPrevented && menu(e, { t: 'liste', l: yerIsleri(VAZGECILMEZ, duzenle, sayfasi) })}>
      <YerCizgi id={VAZGECILMEZ} />
      <YerBas id={VAZGECILMEZ} ad={SABIT_AD[VAZGECILMEZ][0]} sayfasi={sayfasi} />
      <OgeListe id={VAZGECILMEZ} l={l} kapat={kapat} logo={!s.alanlar.find((x) => x.id === s.alan)?.gizli} />
    </div>
  )
}

/** Bulunulan alanın pencereleri; başında ya da sonunda (ayarı üç noktada) Yeni pencere: basınca aşağıdaki listelere kayar, seçilen yeni pencerede açılır. */
export function Pencereler({ s, kom, kapat, yeni, yeniBas, devami }: { /** aynı görünümdeki öneriler: pencerelerin ardından, aynı sütunlarda */ devami?: ReactNode; s: State; kom: Komut[]; kapat: () => void; /** Yeni pencere seçili */ yeni: boolean; yeniBas: () => void }) {
  const { d } = useSerit()
  const kb = useKabuk()
  const { yeniTerm } = kb
  const duzen = useTusKip()
  const gor = useGor('sekme')
  const kutu = useKutu('sekme')
  const { yeni: nerede } = yerAyar(kb, 'sekme')
  const [adla, setAdla] = useKlasorAd(s)
  // Hızlı erişim'de duran açık pencere aşağıda bir daha yazılmaz
  const genel = useGenel()
  const ustte = new Set(gorunur(kb, VAZGECILMEZ) ? kom.filter((k) => genel.length && k.id.startsWith('genel/')).flatMap((k) => acikOlan(k, s)?.id ?? []) : [])
  if (kilitliMi(s, s.alan)) return <Satir n="Kilidi aç" iko="lock" bas={() => (d({ t: 'kilitSor' }), kapat())} />
  if (!vis(s.st).length && !s.st.groups.length) return null
  // kutucukta çarpıya yer yoktur: ilk basış seçer, ikincisi kapatır, menü açık kalır. Yeni pencere de ötekiler gibi bir kutucuktur
  if (kutu) {
    const tek = (p: Pane): Komut[] => ustte.has(p.id) ? [] : kom.filter((k) => k.id.startsWith('sekme/') && k.pane === p.id).map((k) => ({ ...k, ekran: true, go: () => adsizBas(d, p, p.id === s.st.act) }))
    // klasör de bir kutucuktur; açıkken içindekiler altta kendi adıyla durur, toplanınca yalnız kutucuğu kalır
    const l = tabItems(s.st)
    const pencere = l.flatMap((x): Komut[] => (x.t === 'pane' ? tek(x.p) : [{ id: '~kls/' + x.g.id, grup: '', n: x.g.n, i: x.g.open ? 'folder-open' : 'folder', ekran: true, go: () => d({ t: 'gt', g: x.g.id }) }]))
    const acik = l.flatMap((x) => (x.t === 'grp' && x.g.open ? [x] : []))
    const yazilan = s.st.groups.find((g) => g.id === adla)
    const logo = !s.alanlar.find((x) => x.id === s.alan)?.gizli
    const klasorEk = (k: Komut): MenuOge[] => (k.id.startsWith('~kls/') ? klasorIsleri(s, k.id.slice(5), d, () => setAdla(k.id.slice(5))) : [])
    const yeniler = [...kom.filter((k) => k.id === 'bos').map((k) => ({ ...k, val: yeni ? 'Öndeki' : undefined, go: yeniBas })), ...(yeniTerm ? kom.filter((k) => k.id === 'terminal') : [])]
    return (
      <>
        {yazilan && <AdGir key={yazilan.id} ad={yazilan.n} i="folder" yaz={(ad) => d({ t: 'gad', g: yazilan.id, ad })} bitti={() => setAdla(null)} />}
        <Gorunum id="sekme">
          <OgeListe yalin id="sekme" ek={klasorEk} l={nerede === 'bas' ? [...yeniler, ...pencere] : nerede === 'son' ? [...pencere, ...yeniler] : [...pencere, ...yeniler.filter((k) => k.id === 'terminal')]} kapat={kapat} logo={logo} />
          {!acik.length && devami}
        </Gorunum>
        {acik.map(({ g, ms }) => (
          <div key={g.id} role="group" aria-label={g.n}>
            <AltBas id="sekme" ad={g.n} />
            <Gorunum id="sekme"><OgeListe yalin id="sekme" l={ms.flatMap(tek)} kapat={kapat} logo={logo} /></Gorunum>
          </div>
        ))}
        {acik.length > 0 && <Gorunum id="sekme">{devami}</Gorunum>}
      </>
    )
  }
  const yeniSatir = (
    <Satir
      n="Yeni pencere"
      iko="yeni"
      kom="bos"
      on={yeni}
      bas={yeniBas}
      sag={yeniTerm && !duzen && (
        <button className="kb-d" aria-label="Yeni terminal" onClick={() => (d({ t: 'term' }), kapat())}>
          <Ico n="terminal" s={20} />
        </button>
      )}
    />
  )
  return (
    <Gorunum id="sekme">
      {nerede === 'bas' && yeniSatir}
      <SekmeListesi s={s} gizle={ustte} sec={kapat} yeniYok secisiz={yeni} dar={gor !== 'l'} />
      {(nerede === 'son' || (nerede === 'yok' && duzen)) && yeniSatir}
      {nerede === 'yok' && !duzen && yeniTerm && <Satir n="Yeni terminal" iko="yeni" kom="terminal" bas={() => (d({ t: 'term' }), kapat())} />}
      {devami}
    </Gorunum>
  )
}

/** Açık terminaller: önce bu alandakiler, sonra öteki alanlardakiler (alanın adıyla). Basınca öne gelir, × kapatır; sonda yenisi. */
export function Terminaller({ s, kapat }: { s: State; kapat: () => void }) {
  const { d } = useSerit()
  const nerede = yerAyar(useKabuk(), 'term').yeni
  const yeniSatir = <Satir n="Yeni terminal" iko="yeni" kom="terminal" bas={() => (d({ t: 'term' }), kapat())} />
  const alanlar = [...s.alanlar].sort((a, b) => Number(b.id === s.alan) - Number(a.id === s.alan)).filter((x) => !kilitliMi(s, x.id))
  const l = alanlar.flatMap((x) => vis(x.id === s.alan ? s.st : x.st).flatMap((p) => (p.kind === 'term' ? [{ p, x }] : [])))
  return (
    <>
      {nerede === 'bas' && yeniSatir}
      {l.map(({ p, x }, i) => {
        const n = p.ad ?? (l.length > 1 ? `Terminal ${i + 1}` : 'Terminal')
        const burada = x.id === s.alan
        return (
          <Satir
            key={p.id}
            n={n}
            iko="terminal"
            deger={burada ? undefined : x.ad}
            on={burada && p.id === s.st.act}
            bas={() => (!burada && d({ t: 'alan', id: x.id }), d({ t: 'focus', id: p.id }), kapat())}
            gizli
            sag={!p.pin && (
              <button className="kb-d" aria-label={`${n}: kapat`} onClick={() => d({ t: 'close', id: p.id })}>
                <Ico n="x" s={20} />
              </button>
            )}
          />
        )
      })}
      {(nerede === 'son' || (nerede === 'yok' && !l.length)) && yeniSatir}
    </>
  )
}
