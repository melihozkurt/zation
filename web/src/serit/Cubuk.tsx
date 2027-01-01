// ÇUBUK: çubukta ne duracağı ve nasıl görüneceği, kendi kısmında (Kısımlar › Çubuk). Üç yanı ayrı ayrı: sol (her yerde aynı duranlar), orta (pencerenin adı ve iki yanındakiler), sağ (öndeki pencereye göre).
// Hepsi gruplara ayrılır (duzenek.ts); bir şey menüden sürüklenerek ya da sağ tıkla da eklenir.
import { ISLEV_KUTU, ISLEV_YERI, UST_SEKME, ayriSatirMi } from './cubukboy.ts'
import { Fragment, useState } from 'react'
import { bolmeYeni, fareAyir, fareBirles, type Bolme } from './duzenek.ts'
import { BolmeDuzen, IkonSec } from './Duzenek.tsx'
import { Ico } from './Ico.tsx'
import { ADA_DUGME, ADA_GRUP, ADA_SINIR, CUBUK_BOYU, CUBUK_YAZI, FIRMA_YER, type FirmaYer, cubukBoy, KISA_SINIR, adaAcKapa, adaBol, cubukCikar, cubukEkle, ikonYaz, kabukSimdi, kabukYaz, kisaGizle, kisaSec, seciliKisa, useKabuk, type KabukAyar } from './kabuk.ts'
import type { Komut } from './komut.ts'
import { KomSatir, Satir } from './Liste.tsx'
import { SINIRLAR } from './gorunumler.ts'
import { RenkSec, Sayac, Sec } from './ListeDuzen.tsx'
import { info, type State } from './model.ts'
import { KomIko } from './PanoIko.tsx'
import { ikonlarOf, uygKey } from './sayfalar.ts'

const anahtar = (on: boolean) => <span className={'sw' + (on ? ' on' : '')} />
type Yan = 'sol' | 'orta' | 'sag'
const YANLAR: [Yan, string, string][] = [['sol', 'Sol yana taşı', 'arrow-left'], ['orta', 'Adın yanına taşı', 'rectangle-horizontal'], ['sag', 'Sağ yana taşı', 'arrow-right']]

export function CubukDuzen({ s, kom, ekle }: { s: State; kom: Komut[]; /** Ekle sayfasını o bölüm için açar */ ekle: (bolum: string) => void }) {
  const kb = useKabuk()
  const [yan, setYan] = useState<Yan>('sol')
  const cur = s.st.panes.find((p) => p.id === s.st.act)
  const gizliAlan = !!s.alanlar.find((x) => x.id === s.alan && (x.gizli || x.kilitli))
  const ks = (id: string) => kom.filter((k) => k.id === id).map((k) => <KomSatir key={id} k={k} kapat={() => {}} />)
  const dugme = (k: string) => {
    const x = ADA_DUGME.find(([y]) => y === k)!
    return <Satir n={x[1]} iko={x[2]} son={anahtar(!kb.adaGizli.includes(k))} bas={() => adaAcKapa(k)} />
  }
  /** Üç yan da aynı düzen: gruplar, içlerinde düğmeler; ayracın altındakiler yalnız fare gelince görünür. Yalnız kaydedildiği yer değişir */
  const duzen = (bu: Bolme[], kaydet: (l: Bolme[]) => Partial<KabukAyar>, sabit: boolean) => (
    <BolmeDuzen
      b={fareAyir(bu, kb.cubukFare)}
      yaz={(l) => {
        const y = fareBirles(l)
        const burada = y.b.flatMap((g) => g.l)
        kabukYaz({ ...kaydet(y.b), cubukFare: [...kb.cubukFare.filter((x) => !burada.includes(x)), ...y.fare] })
      }}
      ekle={ekle}
      sabit={sabit}
      ayrac="Fare gelince"
      oge={(id) => {
        const k = kom.find((x) => x.id === id)
        return k && { n: k.n, iko: <KomIko k={k} i={kb.ikonlar[id]} logosuz={gizliAlan} />, val: k.dis && id === 'ekran-al' ? 'Mac’te' : undefined }
      }}
      son={(id, ad) => (
        <button className="kb-d" aria-label={`${ad}: çubuktan çıkar`} onClick={() => cubukCikar(id)}>
          <Ico n="x" s={20} />
        </button>
      )}
      ic={(id) => {
        const k = kom.find((x) => x.id === id)!
        return (
          <>
            <IkonSec v={kb.ikonlar[id]} hazir={<KomIko k={k} logosuz={gizliAlan} />} yaz={(i) => ikonYaz(id, i)} />
            {YANLAR.filter(([y]) => y !== yan).map(([y, n, i]) => (
              <Satir key={y} n={n} iko={i} bas={() => tasi(id, y)} />
            ))}
          </>
        )
      }}
    />
  )
  /** öteki yana: oradaki ilk gruba; adın yanında sağa, doluysa sola */
  const tasi = (id: string, y: Yan) => {
    const fare = kb.cubukFare
    const ada = kb.adaSag.length < ADA_SINIR ? ADA_GRUP.sag : ADA_GRUP.sol
    let hedef = y === 'orta' ? ada : kb.cubukBol.find((g) => !!g.sag === (y === 'sag'))?.id
    cubukCikar(id)
    if (!hedef) {
      const l = bolmeYeni(kabukSimdi().cubukBol, y === 'sag')
      hedef = l.at(-1)!.id
      kabukYaz({ cubukBol: l })
    }
    cubukEkle(id, hedef)
    kabukYaz({ cubukFare: fare })
  }
  const bolumler = (sag: boolean) => {
    const bu = kb.cubukBol.filter((g) => !!g.sag === sag)
    const oteki = kb.cubukBol.filter((g) => !!g.sag !== sag)
    const kaydet = (l: Bolme[]) => ({ cubukBol: sag ? [...oteki, ...l] : [...l, ...oteki] })
    return (
      <>
        {duzen(bu, kaydet, false)}
        <Satir n="Grup ekle" iko="folder-plus" bas={() => kabukYaz(kaydet(bolmeYeni(bu, sag)))} />
      </>
    )
  }
  return (
    <>
      {/* adın nasıl yazdığı: hangi yana bakılırsa bakılsın en üstte */}
      <Sec<FirmaYer> i="landmark" n="Firma adı" v={kb.firmaYer} l={FIRMA_YER} yaz={(firmaYer) => kabukYaz({ firmaYer })} kom="firma" />
      <Sec i="rectangle-horizontal" n="Çubuk boyu" v={kb.cubukBoyu} l={CUBUK_BOYU} yaz={(cubukBoyu) => kabukYaz({ cubukBoyu, cubukIkon: 0 })} kom="cubuk-ferah" />
      {['ad-iko', 'sayi'].map(ks)}
      {kom.filter((k) => k.id === 'cubuk-renk').map((k) => <RenkSec key={k.id} i={k.i} n={k.n} v={k.val} l={kom.filter((x) => x.secenek === k.id)} />)}
      <div className="kb-cizgi" />
      <Sec<Yan> i="columns-2" n="Hangi yanı" v={yan} l={[['sol', 'Sol'], ['orta', 'Orta'], ['sag', 'Sağ']]} yaz={setYan} />
      <div className="kb-cizgi" />
      {yan === 'sol' && bolumler(false)}
      {yan === 'orta' && (
        <>
          {/* adın bir yanına en çok iki düğme sığar: fazlası sürüklenince en baştaki düşmez, sığmayan alınmaz */}
          {duzen(adaBol(kb), ([sol, sag]) => (sol.l.length > ADA_SINIR || sag.l.length > ADA_SINIR ? {} : { adaSol: sol.l, adaSag: sag.l }), true)}
          <div className="kb-cizgi" />
          {dugme('uyg')}
          <div className="kb-cizgi" />
          {ks('alt')}
        </>
      )}
      {yan === 'sag' && (
        <>
          <Sec i="panel-top" n="İşlevlerin yeri" v={kb.islevYeri} l={ISLEV_YERI} yaz={(islevYeri) => kabukYaz({ islevYeri })} kom="islev-yer" />
          {ayriSatirMi(kb) && <Sec i="panel-top" n="İkinci satırda sekmeler" v={kb.ustSekme} l={UST_SEKME} yaz={(ustSekme) => kabukYaz({ ustSekme })} kom="ust-sekme" />}
          {ayriSatirMi(kb) && <Sec i="square" n="İkinci satırın kutusu" v={kb.islevKutu} l={ISLEV_KUTU} yaz={(islevKutu) => kabukYaz({ islevKutu })} kom="islev-kutu" />}
          <div className="kb-cizgi" />
          {dugme('gecis')}
          {['ok', 'ok-sira', 'bekle'].map(ks)}
          <div className="kb-cizgi" />
          {bolumler(true)}
          <div className="kb-cizgi" />
          {['kisa', 'kisa-yazi'].map(ks)}
          {cur && kb.kisa && <Satir n={`${cur.kind === 'web' ? 'Siteler' : info(cur).n} için göster`} iko={info(cur).i} son={anahtar(!kb.gizli.includes(uygKey(cur)))} bas={() => kisaGizle(uygKey(cur))} />}
          {/* öndeki uygulamanın hangi sayfaları çubukta dursun */}
          {cur && kb.kisa && !kb.gizli.includes(uygKey(cur)) && <SolDuzen k={uygKey(cur)} />}
        </>
      )}
      {/* üç yan için ortak. İkon boyu çubuğun boyundan gelir; sayıyla değiştirilince o kalır */}
      <div className="kb-cizgi" />
      {ks('cubuk-ikon')}
      <Sayac n="İkon boyutu" v={cubukBoy(kb).ikon} min={SINIRLAR.boy[0]} en={SINIRLAR.boy[1]} adim={2} yaz={(boy) => kabukYaz({ cubukIkon: boy })} />
      {ks('cubuk-yazi')}
      {kb.cubukYazi > 0 && <Sayac n="Yazı boyutu" v={kb.cubukYazi} min={CUBUK_YAZI[0]} en={CUBUK_YAZI[1]} yaz={(cubukYazi) => kabukYaz({ cubukYazi })} />}
    </>
  )
}

/** Uygulama öndeyken çubuğun sağında duracak kendi sayfaları ve işleri. k: uygKey */
export function SolDuzen({ k }: { k: string }) {
  const kb = useKabuk()
  const l = ikonlarOf(k)
  const idler = l.map((x) => x.id)
  const secili = seciliKisa(kb, k, idler)
  return l.map((x, i) => {
    const on = secili.includes(x.id)
    return (
      <Fragment key={x.id}>
        {(i === 0 || l[i - 1].alt !== x.alt) && <div className="kb-bas">{x.alt ?? 'İşler'}{i === 0 && ` · ${secili.length} / ${KISA_SINIR} seçili`}</div>}
        <button className="pr" role="menuitemcheckbox" aria-checked={on} disabled={!on && secili.length >= KISA_SINIR} onClick={() => kisaSec(k, x.id, idler)}>
          <Ico n={x.ic} s={20} />
          <span className="n">{x.n}</span>
          <span className={'kb-tik' + (on ? ' on' : '')}>{on && <Ico n="check" s={14} />}</span>
        </button>
      </Fragment>
    )
  })
}
