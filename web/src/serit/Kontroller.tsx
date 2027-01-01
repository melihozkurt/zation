// KONTROLLER: bütün işlevler ve ayarlar, grup grup (komut.ts GRUPLAR). Bir grup tek başına, açık açık görünür; gruplara toplu listeden ve şeritteki son yerlerden girilir.
// Menüde iki şey var: satır (basılır) ve bölümlerin arasındaki çizgi. Kısayol burada, Düzenle'yle verilir.
import { Fragment, type CSSProperties, type ReactNode } from 'react'
import { katla, useKatli } from './durum.ts'
import { Ico } from './Ico.tsx'
import { yerAyar } from './bolumler.ts'
import { kabukSimdi, useKabuk } from './kabuk.ts'
import { ALTLAR, GRUPLAR, IC_PARCA, SIRA_ALT, WEB_KISIM, YALNIZ_ARA, parcaOlur, parcalar } from './islevyer.ts'
import { IC_GRUP, anaGrup, bolumle, siraAd, type Komut } from './komut.ts'
import { AltBas, Gorunum, KomSatir, Ornekler, Satir } from './Liste.tsx'
import { RenkSec } from './ListeDuzen.tsx'
import { RENKLI } from './tema.ts'
import { DOKUZ } from './tus.ts'
import { cizgiVar } from './yerayar.ts'

const siradaMi = (k: Komut) => !!siraAd(k.id)
/** 1-9: her kısmın kendi içinde. Tuş sıranındır, o an orada duran yanında yazar; boş sıraya da kısayol verilebilir. */
const SIRALI: Record<string, [string, string]> = { Pencere: ['sekme', 'pencereler'], 'Alanlar': ['alan', 'alanlar'], [WEB_KISIM]: ['site', 'globe'] }

export type IslevGrup = { ad: string; bolumler: { ad: string; i?: string; l: Komut[]; /** Bu pencere'nin parçası: başlığı yazılabilir */ parca?: string }[] }
/** Menü ilk açılınca gelen grup. Öndeki sitenin ve uygulamanın işlevleri ayrı ikon değildir: Bu pencere'nin altında durur. */
// oxlint-disable-next-line react/only-export-components
export const ILK_GRUP = 'kg:bu'
/** Düzenle'de Bu pencere'nin altında, varsa */
// oxlint-disable-next-line react/only-export-components
export const ONDEKI = ['kg:sayfa', 'kg:onde', 'kg:yonet']

// oxlint-disable-next-line react/only-export-components
export function islevGruplari(kom: Komut[], duzen: boolean): Map<string, IslevGrup> {
  const kisim = (g: string) => {
    const l = kom.filter((k) => k.grup === g && !siradaMi(k) && (duzen || (!k.secenek && !YALNIZ_ARA.includes(k.id))))
    const [kok, iko] = SIRALI[g] ?? []
    // sıra komutları yalnız kısayol vermek içindir
    if (kok && duzen)
      for (const x of DOKUZ) {
        const id = `${kok}/${x}`
        const k = kom.find((z) => z.id === id)
        l.push({ id, grup: g, alt: SIRA_ALT, n: siraAd(id)!, i: iko, val: k?.n, dis: !k || k.dis, go: () => k?.go() })
      }
    return bolumle(g, l)
  }
  const kisimlar = new Map(Object.keys(ALTLAR).map((g) => [g, kisim(g)]))
  const y = new Map<string, IslevGrup>()
  for (const [id, ad, parcalar] of GRUPLAR) {
    let bolumler = parcalar.flatMap(([g, adlar]) => (adlar ? adlar.flatMap((x) => kisimlar.get(g)!.filter((b) => b.ad === x)) : kisimlar.get(g)!))
    // Düzenle'de seçenekler (Boyut › Geniş gibi) de kısayol alır: yerinde durana dokunmadan, sonda ayrı bir bölümde
    const secenek = bolumler.flatMap((b) => b.l.filter((k) => k.secenek))
    if (secenek.length) {
      bolumler = bolumler.map((b) => ({ ...b, l: b.l.filter((k) => !k.secenek) }))
      bolumler.splice(bolumler.at(-1)?.ad === SIRA_ALT ? -1 : bolumler.length, 0, { ad: 'Seçenekler', i: '', l: secenek })
    }
    if (bolumler.length) y.set('kg:' + id, { ad, bolumler })
  }
  // öndeki uygulamanın kendi işlevleri, onun adıyla
  const ic = kom.filter((k) => anaGrup(k) === 'ic')
  // Bu pencere'nin her parçası kendi başına da bir kısımdır; içinde yapılacak iş kalmayan parça yoktur
  const parca = pencereParcalari(kom, ic)
  for (const g of parcalar(kabukSimdi().pencereBol)) {
    const l = parca.filter((b) => b.ad.startsWith(g.id + '/'))
    if (l.length) y.set('pr:' + g.id, { ad: g.ad, bolumler: l })
  }
  if (!duzen) return y.set('kg:bu', { ad: 'Bu pencere', bolumler: parca })
  if (ic.length) y.set('kg:onde', { ad: ic[0].grup.slice(IC_GRUP.length), bolumler: [...new Set(ic.map((k) => k.alt ?? ''))].map((ad) => ({ ad, l: ic.filter((k) => (k.alt ?? '') === ad) })) })
  return y
}

/** Bu pencere: parçalar, kullanıcının sırasıyla. İçinde o an olabilecek hiçbir iş kalmayan parça çizilmez */
function pencereParcalari(kom: Komut[], ic: Komut[]): IslevGrup['bolumler'] {
  const { pencereBol, pencereGizli } = kabukSimdi()
  const site = !kom.find((k) => k.id === 'sayfa')?.dis
  return parcalar(pencereBol).flatMap((g) => {
    const bolumler: IslevGrup['bolumler'] = []
    let l: Komut[] = []
    for (const id of g.l) {
      if (pencereGizli.includes(id)) continue
      if (id !== IC_PARCA) {
        const k = kom.find((x) => x.id === id)
        if (k && parcaOlur(id, !!k.dis, site)) l.push(k)
        continue
      }
      // uygulamanın kendi sayfaları kendi bölümleriyle, onun adı altında
      if (l.length) bolumler.push({ ad: g.ad, l })
      l = []
      for (const alt of new Set(ic.map((k) => k.alt ?? ''))) bolumler.push({ ad: alt || ic[0].grup.slice(IC_GRUP.length), l: ic.filter((k) => (k.alt ?? '') === alt) })
    }
    if (l.length) bolumler.push({ ad: g.ad, l })
    const ad = g.id === 'ic' && ic.length ? ic[0].grup.slice(IC_GRUP.length) : g.ad
    return bolumler.filter((b) => b.l.some((k) => !k.dis)).map((b, i) => ({ ...b, ad: g.id + '/' + b.ad, parca: i ? '' : ad }))
  })
}

/** Dokuzuna birden kısayol: satıra basıp ⌘3 demek yeter. Oku tek tek olanları açar. */
function Dokuz({ l, kapat }: { l: Komut[]; kapat: () => void }) {
  const id = l[0].id.slice(0, -1) + '*'
  const k = 'dokuz:' + id
  const acik = useKatli().includes(k)
  return (
    <>
      <Satir n={siraAd(id)!} iko={l[0].i} kom={id} acik={acik} bas={() => katla(k)} son={<span className="kb-ok" onClick={(e) => (e.stopPropagation(), katla(k))}><Ico n={acik ? 'chevron-down' : 'chevron-right'} s={20} /></span>} />
      {acik && l.map((y) => <KomSatir key={y.id} k={y} kapat={kapat} hep />)}
    </>
  )
}

/** birlikte tek satır olanlar: küçült, gerçek boyut, büyüt */
const YAKINLIK = [['web/kucult', 'web/gercek', 'web/buyut'], ['arayuz/kucult', 'arayuz/gercek', 'arayuz/buyut']]
function Yakinlik({ l }: { l: Komut[] }) {
  const [az, tam, cok] = l
  const ad = az.id.startsWith('web/') ? 'Yakınlık' : 'Arayüz'
  const dugme = (k: Komut, ic: ReactNode) => <button data-kom={k.id} aria-label={k.n} aria-disabled={k.dis || undefined} onClick={() => !k.dis && k.go()}>{ic}</button>
  return (
    <div className="pr kb-sec">
      <span className="kb-ik"><Ico n="zoom-in" s={20} /></span>
      <span className="n">{ad}</span>
      <span className="kb-secim kb-yakin" role="group" aria-label={ad}>
        {dugme(az, <Ico n="minus" s={20} />)}
        {dugme(tam, tam.val ?? cok.val)}
        {dugme(cok, <Ico n="plus" s={20} />)}
      </span>
    </div>
  )
}

/** Grubun içi, açık açık: bölümlerin arası çizgi, hepsi kısmın görünümünde (gorunumler.ts). O an işe yaramayan soluk durur, yerler değişmez;
 *  Düzenle'de de aynı durur, yalnız sona seçenekler ve 1-9 eklenir. */
export function GrupIci({ id, g, kom, kapat, duzenle }: { /** hangi kısmın içinde: görünümü ondan gelir */ id: string; g: IslevGrup; kom: Komut[]; kapat: () => void; /** parçanın başlığına basmak */ duzenle?: () => void }) {
  const kb = useKabuk()
  const a = yerAyar(kb, id)
  const { gor, grup, baslik } = a
  // çizgilerin boşluğu kısmın görünümünden
  const ara = { '--g-ara': kb.gorunum.o[gor].ara + 'px' } as CSSProperties
  const katlilar = useKatli()
  return g.bolumler.map((b, n) => {
    if (b.ad === SIRA_ALT)
      return (
        <Fragment key={b.ad + n}>
          <div className="kb-cizgi" />
          <Dokuz l={b.l} kapat={kapat} />
        </Fragment>
      )
    // her parça kısmın görünümünde: işlev, ayar ve uygulamanın kendi sayfası ayrı çizilmez
    const ad = b.parca || b.ad || g.ad
    // satırda ↩ seçenekleri altına açar (Boyut › Küçük, Orta…)
    // temaların örnek renkleri kutucuğa sığmaz: listede kendi yerinde, ötekilerde kabın altında bütün genişlikte
    const renkler = gor === 'l' ? [] : b.l.filter((k) => !k.secenek && RENKLI.includes(k.id) && kom.some((x) => x.secenek === k.id))
    const l = b.l.filter((k) => !renkler.includes(k)).map((k) => {
      // listede yakınlık tek satırdır: eksi, yüzde (basınca gerçek boyut), artı
      if (gor === 'l') {
        const u = YAKINLIK.find((x) => x.includes(k.id))
        const uc = u?.map((x) => kom.find((y) => y.id === x))
        if (u && uc?.every((x) => x)) return b.l.find((x) => u.includes(x.id)) === k ? <Yakinlik key={k.id} l={uc as Komut[]} /> : null
      }
      const sec = gor === 'l' && !k.secenek ? kom.filter((x) => x.secenek === k.id) : []
      // temaların örnek renkleri hep altında durur, açılıp kapanmaz
      const renkli = sec.length > 0 && RENKLI.includes(k.id)
      const acik = !renkli && sec.length > 0 && katlilar.includes('sec:' + k.id)
      return (
        <Fragment key={k.id}>
          <KomSatir k={k} kapat={kapat} gor={gor} oz={id === 'kg:bu' || id === 'sekme'} hep={gor === 'l'} acik={sec.length && !renkli ? acik : undefined} />
          {renkli && <Ornekler n={k.n} l={sec} />}
          {acik && (
            <div className="kb-altina" data-sahip={k.id}>
              {sec.map((x) => <Satir key={x.id} n={x.n} iko={x.i} kom={x.id} on={x.secili} dis={x.dis} hep secim bas={x.go} />)}
            </div>
          )}
        </Fragment>
      )
    })
    return (
      <section key={b.ad} className="kb-islev" aria-label={ad} style={ara}>
        {b.parca === undefined ? <div className={'kb-cizgi' + (n ? '' : ' ilk')} /> : grup && n > 0 && !a.baslik && <div className={'kb-cizgi' + (cizgiVar(a) ? '' : ' bos')} />}
        {b.parca && grup && baslik && <AltBas id={id} ad={b.parca} bas={duzenle} />}
        {l.length > 0 && <Gorunum id={id} gor={gor}>{l}</Gorunum>}
        {renkler.map((k) => <RenkSec key={k.id} i={k.i} n={k.n} v={k.val} l={kom.filter((x) => x.secenek === k.id)} />)}
      </section>
    )
  })
}
