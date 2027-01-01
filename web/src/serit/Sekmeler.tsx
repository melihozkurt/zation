// YERLERİN İÇİ: menünün sayfasında pencerelerin altında, seçilen yerin içi (genel liste, bir proje, terminal, indirilenler… ya da bir işlev grubu).
// Her yer tek başına ve tam açılır; iç içe açılan liste yoktur.
import { YapayZeka } from './YapayZeka.tsx'
import { Fragment, useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { Arama, } from './Ekranlar.tsx'
import { Emoji } from './Emoji.tsx'
import { Muzik } from './Muzik.tsx'
import { ArkaPlanlar } from './ArkaPlanlar.tsx'
import { SunumKisim } from './SunumKisim.tsx'
import { birlesikUye, gorunur, sonAcilan, islevMi, projeKok, useBolumler, yerAyar, takimIko, yerBul, yerKac, type BolumTanim } from './bolumler.ts'
import { FIRMS } from './data.ts'
import { firmaEkle, projeEkle } from './ekfirma.ts'
import { Ico } from './Ico.tsx'
import { CubukDuzen } from './Cubuk.tsx'
import { Gecmis, Indirilenler } from './Izler.tsx'
import { kabukSimdi, kabukYaz, useKabuk, type KabukAyar } from './kabuk.ts'
import { ACILAN, GR, KISIMLAR_YER, ISLERIM, ONERI_YER, SABIT_AD, kalipOf, onerilir } from './kalip.ts'
import { useTusKip } from './kayit.ts'
import type { Komut } from './komut.ts'
import { GrupIci, ONDEKI, islevGruplari } from './Kontroller.tsx'
import { AcOk, AltBas, Gorunum, KomSatir, OgeListe, Satir, YerBas, YerCizgi } from './Liste.tsx'
import { FIRMA_PROJE, firmaAyari, ayarOf, diz, grupAdi, parcala, projeParca } from './listeayar.ts'
import { favs, firmOf, vis, type Pane, type State } from './model.ts'
import { useSerit } from './ortam.ts'
import type { PanelAlt } from './Panel.tsx'
import { Terminaller } from './Alanlar.tsx'
import { genelSimdi } from './durum.ts'
import { GECMIS_ON, SOHBET_ON } from './ogeler.ts'
import { anahtarMi, kisaHedef, onerilen, paneHedef, siteBasina } from './tekrar.ts'
import { Uygulamalar } from './Uygulamalar.tsx'
import { YerListe } from './YerListe.tsx'
import { cizgiAcik, cizgiVar } from './yerayar.ts'

export type Ortak = {
  s: State
  cur?: Pane
  /** her şey: işlevler ve açılan şeyler */
  kom: Komut[]
  kapat: () => void
  /** bölümün kendi sayfasına git; alt: içinde açılacak ekran */
  git: (k: string, alt?: PanelAlt) => void
  /** Emoji kısmında yazılan */
  yazi?: string
}

/** İşlerim'de bakılan firma; '' hepsi. Silinmiş firma da hepsidir */
const bakilanFirma = (kb: KabukAyar): string => (Object.keys(FIRMS).includes(kb.projeFirma) ? kb.projeFirma : '')
/** Bölümün içindekiler, komut listesinden. */
const ogeOf = (id: string, ad: string, { kom, s }: Pick<Ortak, 'kom' | 's'>): Komut[] =>
  // proje: bölümleri ve her bölümün içindeki ekranlar. Projenin kendisi satır değildir: adı başlıkta yazar, ilk sayfası Özet'tir
  id === 'firmalar' ? kom.filter((k) => k.id.startsWith('b:arac:')).map((k) => ({ ...k, val: undefined }))
  : id === 'projeler' || id === ISLERIM ? ((fm) => kom.filter((k) => k.id.startsWith(fm ? `b:proje:${fm}:` : 'b:proje:')).map((k) => ({ ...k, val: fm ? undefined : FIRMS[k.id.split(':')[2]]?.n })))(id === ISLERIM ? bakilanFirma(kabukSimdi()) : '')
  : id.startsWith('arac:') ? kom.filter((k) => k.id.startsWith(`is/${id.slice(5)}/tool/`)).map((k) => ({ ...k, val: undefined }))
  : id.startsWith('proje:') ? kom.filter((k) => k.id.startsWith(projeKok(id) + '/')).map((k) => ({ ...k, val: '' })) : id === 'term' ? [...kom.filter((k) => k.id === 'terminal'), ...vis(s.st).flatMap((p, i) => (p.kind === 'term' ? kom.filter((k) => k.id === `sekme/${i + 1}`) : []))] : id === 'uyg' ? kom.filter((k) => k.oge && k.id.startsWith('mac/')) : id === 'mac' ? kom.filter((k) => k.id.startsWith('mac/') && k.alt === 'Açık' && !s.st.panes.some((p) => p.kind === 'mac' && 'mac/' + p.ref === k.id)) : id.startsWith('oz:') ? kom.filter((k) => k.id.startsWith(`oz/${id.slice(3)}/`)) : kom.filter((k) => k.oge && k.grup === ad)

/** Listenin göstereceği öğeler: gizlenenler çıkmış, sıralanmış; alanda kısayollar başta. */
function gosterilen(id: string, ad: string, o: Pick<Ortak, 'kom' | 's'>, kb: KabukAyar): Komut[] {
  const l = diz(ogeOf(id, ad, o), ayarOf(kb.liste, id))
  // en son açılan proje başta
  if (id === 'firmalar') return l.filter((k) => gorunur(kb, k.id.slice(2)))
  if (id === 'projeler' || id === ISLERIM) {
    const yeni = (k: Komut) => ((i) => (i < 0 ? Infinity : i))(kb.yerSon.indexOf(k.id.slice(2)))
    return l.filter((k) => gorunur(kb, k.id.slice(2))).toSorted((a, b) => (yeni(a) === yeni(b) ? 0 : yeni(a) - yeni(b)))
  }
  if (!id.startsWith('arac:')) return l
  const f = kisayollari(id, o)
  const kalan = l.filter((k) => !f.some((x) => x.id === k.id))
  // firma: projelerine geçiş, öne çıkardıkları, kendi ayarları, sonra araçları
  return [...firmaProje(id.slice(5), o.kom), ...f, ...kalan.filter((k) => firmaAyari(k.id)), ...kalan.filter((k) => !firmaAyari(k.id))]
}
/** Firmanın sayfasının ilk satırı: Projeler, o firma seçilmiş olarak */
const firmaProje = (fm: string, kom: Komut[]): Komut[] =>
  kom.filter((k) => k.id === 'b:' + ISLERIM && FIRMS[fm]?.devs.length).map((k) => ({ ...k, id: FIRMA_PROJE, n: 'Projeler', i: 'folder', go: () => (kabukYaz({ projeFirma: fm }), k.go()) }))
/** Firmanın öne çıkardığı araçlar, kendi sırasıyla */
const kisayollari = (id: string, { kom, s }: Pick<Ortak, 'kom' | 's'>): Komut[] => {
  const fm = id.slice(5)
  return favs(firmOf(s, fm)).flatMap((k) => kom.find((y) => y.id === `is/${fm}/tool/${k}`) ?? []).map((k) => ({ ...k, val: undefined }))
}

/** Listenin öğeleri, kendi ayarına göre gruplanmış: arada çizgi, istenirse grubun adı. tek: gruplamadan */
function Parcali({ id, l, tek, ...o }: Pick<Ortak, 'kom' | 's' | 'kapat'> & { id: string; l: Komut[]; tek?: boolean }) {
  const kb = useKabuk()
  const a = yerAyar(kb, id)
  const { grup, ne: proje } = kalipOf(id)
  if (proje) {
    const ne = a.gor === 'l' ? a.ne : a.neI
    return projeParca(l, ne, a).map((p, i) => (
      <Fragment key={p.l[0].id}>
        {i > 0 && !p.ad && <div className={'kb-cizgi' + (cizgiAcik(a) ? '' : ' bos')} />}
        {p.ad && <AltBas id={id} ad={p.ad} />}
        <OgeListe id={id} l={ne === 'alt' ? p.l.map((k) => ({ ...k, ic: false })) : p.l} kapat={o.kapat} />
      </Fragment>
    ))
  }
  const kis = id.startsWith('arac:') ? kisayollari(id, o).map((k) => k.id) : []
  return parcala(l, { grup: a.grup && grup && !tek }, (k) => grupAdi(id, k, kis)).map((p, i) => (
    <Fragment key={p.ad}>
      {i > 0 && !a.baslik && <div className={'kb-cizgi' + (cizgiVar(a) ? '' : ' bos')} />}
      {a.baslik && p.ad && <AltBas id={id} ad={p.ad} />}
      <OgeListe id={id} l={p.l} kapat={o.kapat} logo={id.startsWith('oz:') && !o.s.alanlar.find((x) => x.id === o.s.alan)?.gizli} />
    </Fragment>
  ))
}

const BOS_YAZI: Record<string, string> = { [ACILAN]: 'Henüz bir kısım açılmadı', indir: 'İndirilen dosya yok', gecmis: 'Gezilen site yok', kapali: 'Kapatılan pencere yok', projeler: 'Proje yok', firmalar: 'Firma yok' }
/** Yeni bir şeyin adı, satırın yerinde yazılır: Enter ekler, Esc vazgeçer */
function AdGir({ yer, bitti }: { yer: string; bitti: (ad: string) => void }) {
  const [ad, setAd] = useState('')
  return (
    <div className="kb-asat">
      <label className="kb-mara">
        <Ico n="yeni" s={20} />
        <input
          autoFocus
          value={ad}
          placeholder={yer}
          aria-label={yer}
          spellCheck={false}
          autoComplete="off"
          onChange={(e) => setAd(e.target.value)}
          onKeyDown={(e) => {
            e.stopPropagation()
            if (e.key !== 'Enter' && e.key !== 'Escape') return
            e.nativeEvent.stopImmediatePropagation()
            bitti(e.key === 'Enter' ? ad : '')
          }}
        />
      </label>
      <button className="kb-d" aria-label={ad.trim() ? 'Ekle' : 'Vazgeç'} onClick={() => bitti(ad)}>
        <Ico n={ad.trim() ? 'check' : 'x'} s={20} />
      </button>
    </div>
  )
}
/** Sonunda (ya da başında, ayarına göre) "Yeni …" satırı olan liste: basınca adı aynı yerde yazılır */
function YeniyleListe({ id, n, yer, ekle, children }: { id: string; n: string; /** yazı alanının ipucu */ yer: string; ekle: (ad: string) => void; children: ReactNode }) {
  const kb = useKabuk()
  const duzen = useTusKip()
  const [yaz, setYaz] = useState(false)
  const nerede = yerAyar(kb, id).yeni
  const satir = yaz ? <AdGir yer={yer} bitti={(ad) => (setYaz(false), ekle(ad))} /> : <Satir n={n} iko="yeni" bas={() => setYaz(true)} />
  return (
    <>
      {nerede === 'bas' && satir}
      {children}
      {(nerede === 'son' || (nerede === 'yok' && duzen)) && satir}
    </>
  )
}
/** Yeni proje hangi firmaya girer: bakılan, yoksa son çalışılan. Yazarken adı görünür */
function ProjeListe({ id, s, children }: { id: string; s: State; children: ReactNode }) {
  const kb = useKabuk()
  const hedef = (id === ISLERIM && bakilanFirma(kb)) || (Object.keys(FIRMS).includes(s.firm) ? s.firm : Object.keys(FIRMS)[0])
  return <YeniyleListe id={id} n="Yeni proje" yer={`${FIRMS[hedef].n} için proje adı`} ekle={(ad) => void projeEkle(hedef, ad)}>{children}</YeniyleListe>
}
/** İŞLERİM: üstteki satır hangi firmaya bakıldığını söyler, basınca altına firmalar açılır (üç noktası firmanın kendi menüsü). Altında o firmanın projeleri */
function Islerim({ kom, s, children }: Pick<Ortak, 'kom' | 's'> & { children: ReactNode }) {
  const kb = useKabuk()
  const [acik, setAcik] = useState(false)
  const secili = bakilanFirma(kb)
  const sec = (projeFirma: string) => (kabukYaz({ projeFirma }), setAcik(false))
  return (
    <>
      <Satir n={secili ? FIRMS[secili].n : 'Tüm firmalar'} iko={secili ? takimIko(secili) : 'landmark'} acik={acik} son={<AcOk acik={acik} />} bas={() => setAcik(!acik)} />
      {acik && (
        <div className="kb-altina" role="radiogroup" aria-label="Firma">
          <Satir n="Tüm firmalar" iko="landmark" secim on={!secili} bas={() => sec('')} />
          {Object.entries(FIRMS).map(([k, f]) => {
            const sayfa = kom.find((x) => x.id === 'b:arac:' + k)
            return <Satir key={k} n={f.n} iko={takimIko(k)} secim on={secili === k} bas={() => sec(k)} sag={sayfa && <button className="kb-d" aria-label={`${f.n}: menü`} onClick={sayfa.go}><Ico n="ellipsis" s={20} /></button>} />
          })}
        </div>
      )}
      <div className="kb-cizgi" />
      <ProjeListe id={ISLERIM} s={s}>{children}</ProjeListe>
    </>
  )
}
/** Kısmın listesi, kendi eklemesiyle: Firmalar, Projeler, İşlerim */
function Ekli({ id, kom, s, children }: Pick<Ortak, 'kom' | 's'> & { id: string; children: ReactNode }) {
  if (id === ISLERIM) return <Islerim kom={kom} s={s}>{children}</Islerim>
  if (id === 'projeler') return <ProjeListe id={id} s={s}>{children}</ProjeListe>
  if (id === 'firmalar') return <YeniyleListe id={id} n="Yeni firma" yer="Firma adı" ekle={(ad) => void firmaEkle(ad)}>{children}</YeniyleListe>
  return children
}
const EKLI = ['firmalar', 'projeler', ISLERIM]
/** Ana menüde pencerelerin altında projelerin kendileri: başlıksız, en son açılan başta */
export function ProjeSatirlari({ kom, s, kapat }: Pick<Ortak, 'kom' | 's' | 'kapat'>) {
  const l = gosterilen('projeler', 'Projeler', { kom, s }, useKabuk())
  return l.length ? <OgeListe id="projeler" l={l} kapat={kapat} /> : null
}
/** Bir listenin ya da projenin içi. */
export function BolumIci({ id, ...o }: Ortak & { id: string }) {
  const hepsi = useBolumler()
  const ad = hepsi.find((b) => b.id === id)?.ad ?? ''
  const { kom, kapat } = o
  const kb = useKabuk()
  // boş kısım boş görünür: başka yerlerin ikonları buraya dolmaz
  const bos = <div className="kb-not">{BOS_YAZI[id] ?? 'Henüz bir şey yok'}</div>
  const { d } = useSerit()
  // firmanın içine girmek onu seçmektir
  const firma = id.startsWith('arac:') ? id.slice(5) : ''
  useEffect(() => {
    if (firma) d({ t: 'firm', k: firma })
  }, [firma, d])
  switch (id) {
    case 'mac':
    case 'uyg':
      return <Uygulamalar kapat={kapat} />
    case 'indir':
      return <Indirilenler bos={bos} />
    case 'ara':
      return <Arama gizli={!!o.s.alanlar.find((x) => x.id === o.s.alan)?.gizli} kom={kom} kapat={kapat} />
    case 'yz':
      return <YapayZeka s={o.s} kapat={kapat} />
    case 'emoji':
      return <Emoji q={o.yazi ?? ''} kapat={kapat} />
    case 'muzik':
      return <Muzik s={o.s} kapat={kapat} />
    case 'sunum':
      return <SunumKisim kapat={kapat} />
    case 'term':
      return <Terminaller s={o.s} kapat={kapat} />
    case 'gecmis':
      return <Gecmis kapat={kapat} bos={bos} />
  }
  const l = id === ACILAN ? acilanlar(kb, hepsi, kom) : gosterilen(id, ad, o, kb)
  if (id.startsWith('yer:') && l.length) return <YerListe gid={id.slice(4)} l={l} kapat={kapat} />
  if (EKLI.includes(id)) return <Ekli id={id} kom={kom} s={o.s}>{l.length > 0 && <Parcali id={id} l={l} {...o} />}</Ekli>
  if (l.length) return <Parcali id={id} l={l} {...o} />
  // kendi listeleri eklenene kadar boştur: öteki yerler buraya dolmaz, yalnız ekleme satırı durur
  return id.startsWith('oz:') ? <Satir n="Kısayol ekle" iko="yeni" bas={() => o.git(id, `d-ekle:${id}`)} /> : bos
}

/** içi satır satır sayılabilen kısımlar; ötekiler (işlevler, Emoji, Arama…) menüye konunca bütünüyle durur */
const sayilir = (id: string): boolean => !islevMi(id) && !['ara', 'yz', 'emoji', 'muzik', 'sunum', 'term'].includes(id)
/** Kısmın içi, en çok `yerKac` kadar; fazlası Tümü'nden kendi sayfasında. İşlevler, Emoji, Arama bütünüyle durur */
function KisimOzet({ id, ad, sec, logo, ...o }: Ortak & { id: string; ad: string; sec: (id: string) => void; logo?: boolean }) {
  const kb = useKabuk()
  const hepsi = useBolumler()
  const l = id === ACILAN ? acilanlar(kb, hepsi, o.kom) : sayilir(id) ? gosterilen(id, ad, o, kb) : []
  const kac = yerKac(kb, id)
  const tumu: Komut = { id: '~tumu', grup: '', n: 'Tümü', i: 'ellipsis', ekran: true, go: () => sec(id) }
  const liste = <OgeListe id={id} l={l.length > kac ? [...l.slice(0, kac), tumu] : l} kapat={o.kapat} logo={logo} />
  if (EKLI.includes(id)) return <Ekli id={id} kom={o.kom} s={o.s}>{l.length > 0 && liste}</Ekli>
  return islevMi(id) ? <Yap id={id} {...o} /> : !sayilir(id) ? <BolumIci id={id} {...o} /> : l.length ? liste : <div className="kb-not">{BOS_YAZI[id] ?? 'Henüz bir şey yok'}</div>
}
/** BİRLEŞİK GRUP (bolumler.ts tekMi): grubun kısımları tek kısımda, istenirse her birinin adı alt başlık. Alt başlığa basmak o kısmı açar. Basınca çalışan işlevler başta, birlikte durur */
function Birlesik({ id, sec, ...o }: Ortak & { id: string; sec: (id: string) => void }) {
  const kb = useKabuk()
  const hepsi = useBolumler()
  const l = birlesikUye(kb, hepsi, id)
  const a = yerAyar(kb, id)
  const logo = !o.s.alanlar.find((x) => x.id === o.s.alan)?.gizli
  const islev = l.flatMap((x) => (x.startsWith('is:') ? o.kom.filter((k) => k.id === x.slice(3) && !k.dis) : []))
  const gruplar = islevGruplari(o.kom, false)
  const kisim = l.flatMap((x) => (x.startsWith('is:') || (islevMi(x) && !gruplar.has(x)) ? [] : (yerBul(hepsi, x) ?? [])))
  return (
    <>
      {islev.length > 0 && <Gorunum id={id}>{islev.map((k) => <KomSatir key={k.id} k={k} kapat={o.kapat} gor={yerAyar(kb, id).gor} />)}</Gorunum>}
      {kisim.map((b, i) => (
        <section key={b.id} aria-label={b.ad}>
          {(i > 0 || islev.length > 0) && <div className={'kb-cizgi' + (cizgiVar(a) ? '' : ' bos')} />}
          {a.baslik && <AltBas id={id} ad={b.ad} bas={() => sec(b.id)} />}
          <KisimOzet id={b.id} ad={b.ad} sec={sec} logo={logo} {...o} />
        </section>
      ))}
    </>
  )
}
/** MENÜYE KONMUŞ KISIM: pencerelerin üstünde ya da altında, içi açık. En çok kaç şey duracağı ayarındadır */
export function Konan({ id, sec, sayfasi, logo, ...o }: Ortak & { id: string; /** kısmın bütünü */ sec: (id: string) => void; sayfasi: (id: string) => void; logo?: boolean }) {
  const kb = useKabuk()
  const b = yerBul(useBolumler(), id)
  if (!b || !gorunur(kb, id) || (islevMi(id) && !islevGruplari(o.kom, false).has(id))) return null
  return (
    <div data-yer={id} role="group" aria-label={b.ad}>
      <YerCizgi id={id} />
      <YerBas id={id} ad={b.ad} sayfasi={sayfasi} />
      {id.startsWith(GR) ? <Birlesik id={id} sec={sec} {...o} /> : <KisimOzet id={id} ad={b.ad} sec={sec} logo={logo} {...o} />}
    </div>
  )
}

/** tarayıcının kendi kısımları: ayarlarının altından da açılır */
const TARAYICI_YER = ['b:gecmis', 'b:indir', 'hesap/sifre']
/** Yap: şeritte seçili grubun içi; adı yazı alanındadır. Bu pencere parçalarından kurulur; Düzenle'de bütün işlevler, sitenin ve uygulamanınkiler de. */
export function Yap({ id, kom, kapat, git }: Ortak & { id: string }) {
  // parçaların düzeni değişince yeniden kurulur
  useKabuk()
  const duzen = useTusKip()
  const g = islevGruplari(kom, duzen)
  if (!g.has(id)) return <div className="kb-not">Bu pencerede yapılacak bir şey yok</div>
  return [id, ...(id === 'kg:bu' && duzen ? ONDEKI : [])].flatMap((x, i) => {
    const y = g.get(x)
    return y ? (
      <Fragment key={x}>
        {i > 0 && x !== 'kg:yonet' && <AltBas id={id} ad={y.ad} />}
        <GrupIci id={id} g={y} kom={kom} kapat={kapat} duzenle={id === 'kg:bu' && !duzen ? () => git('kg:bu', 'd-liste:kg:bu') : undefined} />
        {id === 'kg:tarayici' && !duzen && (
          <>
            <div className="kb-cizgi" />
            <div className="kb-ays">{TARAYICI_YER.flatMap((x) => kom.filter((k) => k.id === x)).map((k) => <KomSatir key={k.id} k={k} kapat={kapat} />)}</div>
          </>
        )}
      </Fragment>
    ) : []
  })
}
/** Kısımları açan komutlar, verilen sırayla */
const kisimKom = (kom: Komut[], l: string[]): Komut[] => l.flatMap((id) => kom.find((k) => k.id === 'b:' + id) ?? [])
const acilanlar = (kb: KabukAyar, hepsi: BolumTanim[], kom: Komut[]): Komut[] => ((y) => kisimKom(kom, [...y.sabit, ...y.son]))(sonAcilan(kb, hepsi, ACILAN))
/** ÖNERİLER: pencerelerin altında kendi yeri (`~oneri`), son kapatılanlarla son açılanlardan (tekrar.ts). Kısma basınca içine girilir, kapatılana basınca pencere geri gelir */
export function Oneriler({ s, kom, simdi, kapat, sayfasi, logo, bitisik }: { /** Pencereler'le aynı görünümde: onların kabında, devamı gibi (bolumler.ts bitisikMi) */ bitisik?: boolean; s: State; kom: Komut[]; /** altta içi açık duran kısım: önerilmez */ simdi?: string; kapat: () => void; sayfasi: (id: string) => void; logo?: boolean }) {
  const kb = useKabuk()
  const { sabit, son } = sonAcilan(kb, useBolumler(), simdi)
  const gruplar = islevGruplari(kom, false)
  const kisim = (l: string[]) => l.filter((id) => !islevMi(id) || gruplar.has(id)).map((id) => ({ id: 'b:' + id, hedef: id }))
  const sabitler = sabit.flatMap((k) => (anahtarMi(k) ? [{ id: 'oneri/' + k, hedef: kisaHedef(k, s.firm) }] : k.startsWith('is:') ? [{ id: k.slice(3), hedef: kom.find((x) => x.id === k.slice(3))?.hedef ?? k }] : kisim([k])))
  // projeler pencerelerin altında tek tek durur: üstlerinde bir de "Projeler" satırı olmasın
  const olmaz = new Set(['projeler', ...vis(s.st).map(paneHedef), ...genelSimdi().map((k) => kisaHedef(k, s.firm))])
  const tur = (on: string) => kom.flatMap((k) => (k.hedef && k.id.startsWith(on) ? [{ id: k.id, hedef: k.hedef }] : []))
  const listeler = [tur('kapali/'), siteBasina(tur(GECMIS_ON)), tur(SOHBET_ON), kisim(son.filter(onerilir))]
  const l = onerilen(sabitler, listeler, olmaz, yerKac(kb, ONERI_YER)).flatMap((id) => ((k) => (k ? { ...k, i: k.id.startsWith(GECMIS_ON) ? 'globe' : k.i } : []))(kom.find((k) => k.id === id)))
  if (!l.length) return null
  if (bitisik) return <OgeListe yalin imi={ONERI_YER} id={ONERI_YER} l={l} kapat={kapat} logo={logo} />
  return (
    <div data-yer={ONERI_YER} role="group" aria-label={SABIT_AD[ONERI_YER][0]}>
      <YerCizgi id={ONERI_YER} />
      <YerBas id={ONERI_YER} ad={SABIT_AD[ONERI_YER][0]} sayfasi={sayfasi} />
      <OgeListe id={ONERI_YER} l={l} kapat={kapat} logo={logo} />
    </div>
  )
}
/** Önerilerin altında: bütün kısımlar ya da seçili kısmın içi. Kısma girince sayfa sıranın altından başlar: ad yalnız başlıkta durur. */
export function Ac({ id, sira, hepsi, sec, ...o }: Ortak & { id: string; /** bir kısma gir */ sec: (id: string) => void; sira: ReactNode; /** bütün kısımlar: kısmın içi yerine */ hepsi?: ReactNode }) {
  const kb = useKabuk()
  const duzen = useTusKip()
  return (
    <>
      {sira}
      <div className="kb-acalt">
        <div key={hepsi ? '~' : id} className="kb-gel" data-hepsi={hepsi ? '' : undefined} style={{ '--g-ara': kb.gorunum.o[yerAyar(kb, hepsi ? KISIMLAR_YER : id).gor].ara + 'px' } as CSSProperties}>
          {hepsi || (id === 'kg:cubuk' && !duzen ? <CubukDuzen s={o.s} kom={o.kom} ekle={(b) => o.git('sekme', `d-ekle:cubuk:${b}`)} /> : id === 'kg:arka' && !duzen ? <ArkaPlanlar kom={o.kom} /> : islevMi(id) ? <Yap id={id} {...o} /> : id.startsWith(GR) ? <Birlesik id={id} sec={sec} {...o} /> : <BolumIci id={id} {...o} />)}
        </div>
      </div>
    </>
  )
}
