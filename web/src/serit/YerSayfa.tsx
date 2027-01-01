// YER SAYFASI: menüdeki her yerin ayarları tek sayfa, tek kalıp. Üç katman aynı sayfayı kullanır: Kısımlar → bölüm → kısım. Üstte değişen alttakilere geçer (yerayar.ts).
// Hiçbir yerin menüsü ayrıca yazılmaz: yerin kalıbı (kalip.ts) ne taşıdığını söyler, boş kat çizilmez. Açık kapalı olan her şey anahtar, birkaç seçenekten biri tikli satır, sayfası olan oklu satırdır.
// AZ SATIR: sayfada yalnız sık değişenler ve içindekiler durur. Nasıl göründüğünün hepsi Görünüm klasöründe, yeri ve davranışı Kısım ayarları'ndadır (`sayfa`). Yazınca klasörlerin içi de bulunur.
// İki yerden açılır: bakılan yerin üç noktasından ve Kısımları düzenle'den (`baska`).
import { Fragment, type ReactNode } from 'react'
import { AlanIsaret } from './Alanlar.tsx'
import { bolumAyar, bolumAyarYaz, bolumeDon, bolumeUygula, bolumOf, kisimler, useBolumler, yerAyar, yerAyarYaz, yerBilgi, yerSabitle, tekMi } from './bolumler.ts'
import { BOLGE, bolgesi, bolgeyeKoy } from './dizilim.ts'
import { FIRMS } from './data.ts'
import { bolmeSil } from './duzenek.ts'
import { ekAdla, ekBul, ekSil } from './ekfirma.ts'
import { IkonSec } from './Duzenek.tsx'
import { eslesir } from './esles.ts'
import { Ico } from './Ico.tsx'
import { GrupIci, islevGruplari } from './Kontroller.tsx'
import { GorunumSayfa, type Baslik } from './GorunumSayfa.tsx'
import { gorAd, gorIko, HIZA, olcuVar, sonrakiGor } from './gorunumler.ts'
import { GR, KATLAR, KISIMLAR_YER, ONERI_YER, bolumKalibi, kalipOf, type Kat } from './kalip.ts'
import { cubugaOlur, cubukCikar, cubukEkle, cubuktaMi, ikonYaz, kabukSimdi, kabukYaz, useKabuk } from './kabuk.ts'
import { listeSil } from './kisaliste.ts'
import { PROJE_IC, PROJE_IKO } from './listeayar.ts'
import { RenkSec, Sayac, Sec } from './ListeDuzen.tsx'
import { KomSatir, OnayliSatir, Satir } from './Liste.tsx'
import type { Pane, State } from './model.ts'
import { RENKLI } from './tema.ts'
import type { Komut } from './komut.ts'
import { Yapayzekalar } from './Ekranlar.tsx'
import { Anahtarlar } from './YapayZeka.tsx'
import { tusIsleri } from './ogemenu.ts'
import { useSerit, type MenuOge } from './ortam.ts'
import { ayriMi, bolAnahtar, bolMu, KAC_EN, KONUM, SINIR, YAZI_SINIR, YENI_YER, type YerAyar } from './yerayar.ts'

/** pencere ayarları açık mı */
type Bir = { n: string; ara?: string; el: ReactNode }
type SatirAyar = { secim?: boolean; on?: boolean; sw?: boolean; sil?: boolean; onay?: boolean; ara?: string; kom?: string; gir?: string; ok?: boolean; deger?: string }
const satir = (n: string, iko: ReactNode | undefined, bas: () => void, o: SatirAyar = {}): Bir => ({
  n,
  ara: o.ara,
  el: o.onay ? <OnayliSatir n={n} iko={iko as string} bas={bas} /> : <Satir n={n} iko={iko} kom={o.kom} gir={o.gir} on={o.on} secim={o.secim} deger={o.deger} cls={o.sil ? ' sil' : ''} son={o.sw !== undefined ? <span className={'sw' + (o.sw ? ' on' : '')} /> : (o.ok || o.gir) && <Ico n="chevron-right" s={20} />} bas={bas} />,
})
const ogeler = (l: MenuOge[]): Bir[] => l.flatMap((x) => (x ? [satir(x.n, x.i, x.go, { sil: x.sil, onay: x.onay })] : []))

type Props = {
  /** yer, kısım ya da `@bölüm` */
  id: string
  /** içinde bulunulmayan bir yerin sayfası: nerede açılacağı orada sorulmaz */
  baska?: boolean
  s: State
  cur?: Pane
  kom: Komut[]
  /** yazılan: satırları süzer, sonundaki satır aynı yazıyı her yerde arar */
  q: string
  her: () => void
  kapat: () => void
  /** yeni pencerede açılsın */
  yeni: boolean
  nereAc: (v: boolean) => void
  /** Menüyü düzenle */
  duzenle: () => void
  /** üst üste gelen klasör; yoksa kısmın kendi sayfası */
  sayfa?: 'gorunum' | 'kisim'
  /** üst üste gelen sayfa: `kis:`, `yg:` (Görünüm), `yk:` (Kısım ayarları), `d-liste:`, `alan:` */
  git: (alt: `yg:${string}` | `yk:${string}` | `kis:${string}` | `d-liste:${string}` | `alan:${string}`) => void
  geri: () => void
  /** "geri götürsün" değişti: içinde bulunulan kısım yeniden bakılır */
  ugrakBak: () => void
}

export function YerSayfa({ id, sayfa, baska, s, cur, kom, q, her, kapat, yeni, nereAc, duzenle, git, geri, ugrakBak }: Props) {
  const kb = useKabuk()
  const { d } = useSerit()
  /** kullanıcının eklediği firma ya da proje: adı değişir, silinir */
  const ek = ekBul(id)
  const hepsi = useBolumler()
  const bolumler = kisimler(kb, hepsi)
  const bolum = bolMu(id) ? bolumler.find((g) => bolAnahtar(g.id) === id) : undefined
  if (bolMu(id) && !bolum) return null
  /** Kısımlar'da duran bir kısım mı (alanlar, pencereler ve listenin kendisi değil) */
  const kisim = !bolum && bolumOf(kb, id) ? id : undefined
  /** birleşik grubun kısım olarak kimliği */
  const birlesik = bolum && hepsi.some((b) => b.id === GR + bolum.id) ? GR + bolum.id : undefined
  const evi = kisim && bolumler.find((g) => g.id === bolumOf(kb, id)?.id)
  const islevdir = id.startsWith('is:')
  /** menüde içi açık duran kısım: kaç şey göstereceği seçilir */
  const konan = !!birlesik || !!kisim && !islevdir && bolgesi(kb.dizilim, id) !== 'yok'
  const kalip = bolum ? bolumKalibi(bolum.l) : kalipOf(id)

  // bölümde ve kısımda aynı satırlar: yalnız okunduğu ve yazıldığı yer değişir
  const al = <K extends keyof YerAyar>(k: K): YerAyar[K] | undefined => (bolum ? bolumAyar(kb, bolum, k) : yerAyar(kb, id)[k])
  const yaz = (x: Partial<YerAyar>) => (bolum ? bolumAyarYaz(bolum, x) : yerAyarYaz(id, x))
  const anahtar = (n: string, i: string | undefined, k: 'dugme' | 'grup' | 'baslik' | 'adi' | 'geri' | 'goster', ara = '', sonra?: () => void) => {
    const v = al(k)
    return satir(n, i, () => (yaz({ [k]: !v }), sonra?.()), { sw: !!v, ara, deger: v === undefined ? 'Karışık' : undefined })
  }

  const arar = !!q.trim()
  /** birkaç seçenekten biri: seçenekleri altına açılır, ararken açık durur */
  const secenek = <V extends string | number>(n: string, i: string | undefined, v: V | undefined, l: [V, string, string?, string?][], yazV: (v: V) => void, ara = '', kom?: string): Bir => ({ n, ara: `${ara} ${l.map(([, ad]) => ad).join(' ')}`, el: <Sec i={i} n={n} v={v} l={l} yaz={yazV} kom={kom} hep={arar} /> })
  /** komut; seçenekliyse seçenekleri altına açılır */
  const islev = (x: string): Bir[] => {
    const k = kom.find((y) => y.id === x)
    if (x === 'menu-duzen') return [satir('Menüyü düzenle', 'list', duzenle, { kom: x })]
    if (!k || k.dis) return []
    if (x === 'yz-anahtar') return [{ n: k.n, ara: k.ara, el: <Anahtarlar kapat={kapat} /> }]
    if (x === 'yz-yerler') return [{ n: k.n, ara: k.ara, el: <Yapayzekalar gizli={!!s.alanlar.find((y) => y.id === s.alan)?.gizli} kom={kom} kapat={kapat} /> }]
    const l = kom.filter((y) => y.secenek === x)
    if (l.length && RENKLI.includes(x)) return [{ n: k.n, ara: `${k.ara ?? ''} renk tema ${l.map((y) => y.n).join(' ')}`, el: <RenkSec i={k.i} n={k.n} v={k.val} l={l} /> }]
    return l.length ? [secenek(k.n, k.i, l.find((y) => y.secili)?.id ?? '', l.map((y) => [y.id, y.n, y.i === k.i ? undefined : y.i, y.id]), (v) => l.find((y) => y.id === v)?.go(), k.ara, x)] : [{ n: k.n, ara: k.ara, el: <KomSatir k={k} kapat={kapat} /> }]
  }
  const gor = al('gor')
  // satır ve ızgara görünümünde ne göründüğü ayrı hatırlanır; bölümde görünüm karışıksa ikisi birden yazılır
  const neyi = gor === undefined ? (['ne', 'neI'] as const) : gor === 'l' ? (['ne'] as const) : (['neI'] as const)
  const ne = al(neyi[0])
  const yeniYer = yerAyar(kb, id).yeni
  /** görünüm klasöründeki satırlar: başlıklar, altında ne varsa */
  const boyut = (k: 'basBoy' | 'altBoy'): Bir => ({ n: 'Yazı boyutu', ara: 'başlık yazı', el: <Sayac n="Yazı boyutu" v={al(k) ?? (k === 'basBoy' ? 15 : 13)} min={YAZI_SINIR[0]} en={YAZI_SINIR[1]} yaz={(v) => yaz({ [k]: v })} /> })
  const konum = (k: 'basYer' | 'altYer') => secenek('Konum', undefined, al(k), KONUM, (v) => yaz({ [k]: v }), 'başlık solda ortada sağda hizala')
  const cizgi = (ara: string) => secenek('Ayırıcı çizgi', undefined, ((v) => (v === undefined || v === 'oto' ? v : v ? 'var' : 'yok'))(al('cizgi')), [['oto', 'Otomatik'], ['var', 'Göster'], ['yok', 'Gizle']], (v) => yaz({ cizgi: v === 'oto' ? v : v === 'var' }), ara)
  const grupVar = kalip.grup && !(kalip.ne && !bolum && ne === 'bolum')

  /** kısmın kendi adı: menünün parçalarında baslik, ötekilerde adi */
  const basK = kalip.parca ? 'baslik' : 'adi'
  const projede = kalip.ne && !bolum
  const gruplu = (grupVar && al('grup') !== false) || !!birlesik
  const altAd = id === 'gecmis' || (gruplu && (projede || !!al('baslik')))
  const kacVar = kalip.sayili || (konan && kalip.gor !== 'islev')
  const hizaAd = (k: 'basYer' | 'altYer') => KONUM.find(([v]) => v === al(k))?.[1] ?? 'Karışık'
  const sayi: Bir[] = kacVar
    ? [
        { n: 'En fazla', ara: 'kaç tane sayı sınır', el: <Sayac n="En fazla" v={al('kac') ?? 4} en={KAC_EN} yaz={(kac) => yaz({ kac })} /> },
        secenek('Birim', undefined, al('sinir'), SINIR, (sinir) => yaz({ sinir }), 'sayı sınır'),
      ]
    : []
  /** "Yeni …" düğmesinin yeri: üç noktada durur. Görünüm'e girmez, her kısımda yoktur */
  const yeniSec = kalip.yeni ? [secenek('Artı tuşu', 'yeni', yeniYer, YENI_YER, (v) => yaz({ yeni: v }), `${kalip.yeni} düğmesi plus gizle göster başa sona yeri`)] : []
  /** öğelerin hizası yalnız bu kısmındır; görünümün ortak hizasına eşitlenen ayrıca yazılmaz. */
  const ortakO = gor && kalip.gor ? kb.gorunum.o[gor] : undefined
  const hizaV = al('hiza')
  const hizaSec = gor && ortakO && olcuVar(gor, 'hiza', ortakO) ? [secenek('Hizalama', undefined, hizaV === 'oto' ? ortakO.hiza : hizaV, HIZA, (v) => yaz({ hiza: v === ortakO.hiza ? 'oto' : v }), 'ortala sola sağa yasla')] : []
  /** GÖRÜNÜM KLASÖRÜ: kısmın kendi başlıkları. Görünümün ölçüleri (ikon, yazı, yerleşim…) altlarında, GorunumSayfa.tsx */
  const gorunum: (Omit<Baslik, 'ici'> & { l: Bir[] })[] = ([
    {
      k: 'bas', n: 'Başlık', ozet: al(basK) ? hizaAd('basYer') : 'Kapalı',
      // aç/kapat satırın kendisindedir; ararken ve kapalıyken çizgisi olan parçalarda listede de durur
      ...(!q.trim() && !(kalip.parca && !al(basK)) && { sw: { on: !!al(basK), bas: () => yaz({ [basK]: !al(basK) }) } }),
      l: id === KISIMLAR_YER || islevdir ? [] : [
        ...(q.trim() || (kalip.parca && !al(basK)) ? [anahtar('Göster', undefined, basK, 'başlık isim ad gizle')] : []),
        // adı yazan kısmın üstüne ayrıca çizgi çizilmez
        ...(al(basK) ? [konum('basYer'), boyut('basBoy')] : kalip.parca ? [cizgi('başlık')] : []),
      ],
    },
    {
      k: 'alt', n: 'Alt başlık', ozet: altAd ? hizaAd('altYer') : 'Kapalı',
      l: [
        ...(grupVar ? [anahtar('Gruplara ayır', undefined, 'grup', 'görünüm grup')] : []),
        ...(gruplu && !projede ? [anahtar('Göster', undefined, 'baslik', 'grup adlarını alt başlık')] : []),
        ...(altAd ? [konum('altYer'), boyut('altBoy')] : []),
        // ad ile çizgi birlikte olmaz: biri yeter
        ...(gruplu && (projede || !al('baslik')) ? [cizgi('grup')] : []),
      ],
    },
    {
      k: 'icerik', n: 'İçerik', ozet: kacVar && id !== ONERI_YER ? `En fazla ${al('kac') ?? ''}` : undefined,
      l: [
        ...(kalip.ne ? [secenek('Gösterilen', undefined, ne, PROJE_IC.map(([v, n]) => [v, n, PROJE_IKO[v]]), (v) => yaz(Object.fromEntries(neyi.map((k) => [k, v]))), 'bölüm alt')] : []),
        ...(id === ONERI_YER ? [] : sayi),
      ],
    },
  ] as (Omit<Baslik, 'ici'> & { l: Bir[] })[]).filter((x) => x.l.length > 0 || x.sw)
  /** KISIM AYARLARI KLASÖRÜ: menüdeki ve çubuktaki yeri, davranışı, ikonu, grubu */
  const kisimAyar = (): Bir[][] => {
    // içinde seçenek seçilen kısımlar: işlevler ve ayarlar
    const secmeli = kalip.gor === 'islev' && !islevdir
    const davranis = [anahtar('Kısımlar’da göster', 'panel-top', 'goster', 'gizle'), ...(islevdir ? [] : [anahtar('Simge geri götürür', 'undo-2', 'geri', 'geri dön uğra', ugrakBak)]), ...(secmeli ? [secenek('Seçince', 'check', al('secince') as string | undefined, [['genel', 'Genel'], ['kal', 'Kal'], ['geri', 'Geri dön'], ['kapat', 'Kapat']], (v) => yaz({ secince: v as YerAyar['secince'] }), 'seçenek seçim')] : [])]
    const x = birlesik ?? kisim
    if (!x) return bolum ? [davranis] : []
    const k = islevdir ? x.slice(3) : 'b:' + x
    // Yapay zekâ'nın düğmesi ve kısayolu penceresini açar (kabuk.ts asilKom)
    const cubukta = cubuktaMi(k)
    const yeri = bolgesi(kb.dizilim, x)
    return [
      [
        ...davranis,
        ...(islevdir ? [] : [secenek('Menüde yeri', 'panel-top', yeri, BOLGE, (b) => kabukYaz({ dizilim: bolgeyeKoy(kabukSimdi().dizilim, x, b) }), 'sabitle taşı pencerelerin üstü')]),
        ...(islevdir || yeri !== 'yok' ? [] : [satir('Öneriler’de sabitle', 'pin', () => yerSabitle(kabukSimdi(), x), { sw: kb.yerSabit.includes(x), ara: 'sabitle' })]),
        ...(cubugaOlur(k) ? [satir('Çubukta göster', 'panel-bottom', () => (cubukta ? cubukCikar(k) : cubukEkle(k)), { sw: cubukta, ara: 'çubuğa ekle' })] : []),
      ],
      ogeler(tusIsleri(k)),
      [{ n: 'İkon', ara: 'simge emoji', el: <IkonSec v={kb.ikonlar[k]} hazir={<Ico n={kb.ikonlar[k] ? 'undo-2' : (yerBilgi(kb, hepsi, x, kom)?.i ?? 'list')} s={20} />} yaz={(i) => ikonYaz(k, i)} /> }],
      evi
        ? [
            satir('Grup', 'folder', () => git(`kis:${bolAnahtar(evi.id)}`), { gir: bolAnahtar(evi.id), deger: evi.ad, ara: evi.ad }),
            ...(ayriMi(kb.yer, id) ? [satir('Gruptaki tüm kısımlara uygula', 'layers', () => (bolumeUygula(id), ugrakBak())), satir('Grup ayarlarına dön', 'undo-2', () => (bolumeDon(id), ugrakBak()), { ara: 'geri al sıfırla' })] : []),
          ]
        : [],
    ]
  }

  const kat: Record<Kat, () => Bir[][]> = {
    gorunum: () => [
      [
        // bastıkça sıradaki görünüme geçer; hangisi olduğu altındaki satırda yazar
        ...(kalip.gor ? [satir('Görünümü değiştir', 'repeat', () => yaz({ gor: sonrakiGor(gor ?? 's') }), { kom: 'gor-degis', ara: 'sıradaki görünüm' })] : []),
        ...(kalip.gor || gorunum.length ? [satir('Görünüm', kalip.gor ? gorIko(gor ?? 'l') : 'rows-3', () => git(`yg:${id}`), { gir: 'yg', deger: kalip.gor ? (gor ? gorAd(gor) : 'Karışık') : undefined, ara: 'liste ikili ızgara dolu ikon tablo boşluk aralık sütun yazı ad yön ölçü boyut kayıtlı kaydet arka plan renk zemin hizalama ortala doldur başlık' })] : []),
        // yazı alanının yanındaki düğme
        ...(kalip.gor ? [anahtar('Görünüm düğmesi', 'eye', 'dugme', 'göster gizle görünümü değiştir')] : []),
        ...yeniSec,
        // önerilerde en sık değişen sayıdır: klasöre girmeden
        ...(id === ONERI_YER ? sayi : []),
        ...(kalip.gizlenir ? [anahtar('Menüde göster', 'panel-top', 'goster', 'gizle kaldır')] : []),
        ...(bolum && bolum.l.length > 1 ? [satir('Tek kısımda birleştir', 'layers', () => (yaz({ tek: !tekMi(kb, bolum.id) }), ugrakBak()), { sw: tekMi(kb, bolum.id), ara: 'topla bütünleştir grup' })] : []),
      ],
    ],
    acilis: () => [kalip.acar && cur && !baska ? [secenek('Nerede açılsın', 'app-window', yeni ? 'yeni' : 'bu', [['bu', 'Bu pencerede', 'app-window'], ['yeni', 'Yeni pencerede', 'pencere-yeni']], (v) => nereAc(v === 'yeni'), 'aç')] : []],
    isler: () => [
      ...kalip.komut.map((l) => l.flatMap(islev)),
    ],
    kisim: () => [
      [
        ...(kalip.duzen && !bolum ? [satir('Öğeleri düzenle', 'list', () => git(`d-liste:${id}`), { ok: true, ara: 'liste sırala ekle çıkar gizle' })] : []),
        ...((kisim && !islevdir) || bolum ? [satir(bolum ? 'Grup ayarları' : 'Kısım ayarları', 'sliders-horizontal', () => git(`yk:${id}`), { gir: 'yk', ara: 'yeri çubuk sabitle ikon grup kısayol' })] : []),
      ],
      // basınca çalışan işlevin ayarı birkaç satırdır: klasöre girmez
      ...(islevdir ? kisimAyar() : []),
    ],
    icindeki: () => {
      // menünün bu parçasında duranlar: her birinin ayarı kendi sayfasında
      if (kalip.icindeki === 'pencere') return []
      if (kalip.icindeki === 'alanlar') {
        const l = s.alanlar.map((x, i) => satir(x.ad, <AlanIsaret s={s} x={x} hep />, () => git(`alan:${x.id}`), { on: x.id === s.alan, kom: `alan/${i + 1}`, gir: x.id, ara: 'alan ad arka plan ikon tema şifre gizli sil' }))
        // Yeni alan gizlense de burada durur
        const { yeni } = yerAyar(kb, id)
        const y = kom.filter((k) => k.id === 'alan-yeni').map((k) => satir(k.n, 'yeni', k.go, { kom: k.id }))
        return [yeni === 'bas' ? [...y, ...l] : [...l, ...y]]
      }
      if (kalip.icindeki === 'bolum') return [bolumler.map((g) => satir(g.ad || 'Grup', 'folder', () => git(`kis:${bolAnahtar(g.id)}`), { gir: bolAnahtar(g.id), ara: 'grup' }))]
      if (!bolum) return []
      return [bolum.l.flatMap((x) => ((b) => (b ? [satir(b.ad, b.i, () => git(`kis:${x}`), { gir: x, deger: b.uzak ? 'Mac’te' : ayriMi(kb.yer, x) ? 'Ayrı' : undefined })] : []))(yerBilgi(kb, hepsi, x, kom)))]
    },
    sil: () => {
      if (bolum) return bolumler.length > 1 ? [[satir('Grubu çöz', 'x', () => (geri(), kabukYaz({ kisimBol: bolmeSil(bolumler, bolum.id) })))]] : []
      if (ek)
        return [[satir(ek.tur === 'firma' ? 'Firmayı sil' : 'Projeyi sil', 'trash-2', () => {
          for (const p of [s.st, ...s.alanlar.map((x) => x.st)].flatMap((x) => x.panes)) if (p.fm === ek.fm && (ek.tur === 'firma' ? p.kind === 'tool' || p.kind === 'proj' : p.kind === 'proj' && p.ref === ek.id)) d({ t: 'close', id: p.id })
          if (ek.tur === 'firma') d({ t: 'firm', k: Object.keys(FIRMS)[0] })
          geri()
          ekSil(id)
        }, { onay: true })]]
      return id.startsWith('oz:') ? [[satir('Listeyi sil', 'trash-2', () => (geri(), listeSil(id)), { onay: true })]] : []
    },
  }
  const y = q.trim()
  if (sayfa === 'gorunum' && !y)
    return <GorunumSayfa ilk={gor} sec={(g) => yaz({ gor: g })} olcusuz={!kalip.gor} hiza={hizaV === 'oto' ? undefined : hizaV} ustte={hizaSec.map((x) => <Fragment key={x.n}>{x.el}</Fragment>)} ad={bolum ? bolum.ad || 'Grup' : yerBilgi(kb, hepsi, id, kom)?.ad} kendi={gorunum.map(({ l, ...x }) => ({ ...x, ici: l.map((y) => <Fragment key={y.n}>{y.el}</Fragment>) }))} />
  // yazınca klasörlerin içindekiler de çıkar, klasörün içindeyken de
  const icler = sayfa ? [] : kat.icindeki()
  /** Bu pencere'nin üç noktası: pencereler kısmının ayarları */
  const pencereAyar = id === 'sekme' && sayfa === 'kisim'
  const satirlar = sayfa && !y && !pencereAyar ? kisimAyar() : [...KATLAR.flatMap((k) => (k === 'icindeki' ? icler : kat[k]())), ...(y ? [hizaSec, ...gorunum.map((x) => x.l.map((z) => ({ ...z, ara: `${x.n} ${z.ara ?? ''}` }))), ...(islevdir ? [] : kisimAyar())] : [])]
  /** alanlar ve kısımlar nesnedir, ikonları durur; ötekiler ayardır, düz yazıdır */
  const nesneler = new Set(icler.flat())
  const l = satirlar.map((p) => (y ? p.filter((x) => eslesir(y, x.n, x.ara)) : p)).filter((p) => p.length)
  if (pencereAyar && !y) l.push([{ n: 'İşlevleri düzenle', el: <Satir n="İşlevleri düzenle" son={<Ico n="chevron-right" s={20} />} bas={() => git('d-liste:kg:bu')} /> }])
  // pencerelerin sayfasında yalnız öndekinin işlevleri durur; ayarlar bu sayfanın üç noktasında
  const islevler = id === 'sekme' && cur && !sayfa ? islevGruplari(kom, false).get('kg:bu') : undefined
  if (islevler) {
    if (y) for (const k of islevler.bolumler.flatMap((b) => b.l)) if (eslesir(y, k.n, k.ara)) l.push([{ n: k.n, el: <KomSatir k={k} kapat={kapat} /> }])
    if (!y)
      return (
        <>
          <GrupIci id="kg:bu" g={islevler} kom={kom} kapat={kapat} duzenle={() => git('d-liste:kg:bu')} />
        </>
      )
  }
  return (
    <>
      {bolum && !y && !sayfa && <BolumAdi key={bolum.id} ad={bolum.ad} yaz={(ad) => kabukYaz({ kisimBol: bolumler.map((g) => (g.id === bolum.id ? { ...g, ad } : g)) })} />}
      {ek && !y && !sayfa && <BolumAdi key={id} ad={ek.n} iko={ek.tur === 'firma' ? 'building' : 'folder'} et={ek.tur === 'firma' ? 'Firmanın adı' : 'Projenin adı'} yaz={(ad) => ekAdla(id, ad)} />}
      {l.map((p, i) => (
        <Fragment key={i}>
          {(i > 0 || ((bolum || ek) && !y && !sayfa)) && <div className="kb-cizgi" />}
          <div className={y || p.some((x) => nesneler.has(x)) ? undefined : 'kb-ays'}>{p.map((x, j) => <Fragment key={x.n + j}>{x.el}</Fragment>)}</div>
        </Fragment>
      ))}
      {y && l.length > 0 && <div className="kb-cizgi" />}
      {y && <Satir n={`“${y}” için her yerde ara`} iko="search" bas={her} />}
    </>
  )
}

/** Bölümün adı, alanınki gibi yerinde yazılır */
function BolumAdi({ ad, yaz, iko = 'folder', et = 'Grubun adı' }: { ad: string; yaz: (ad: string) => void; iko?: string; et?: string }) {
  return (
    <label className="kb-mara kb-adgir">
      <Ico n={iko} s={20} />
      <input
        defaultValue={ad}
        aria-label={et}
        spellCheck={false}
        autoComplete="off"
        onBlur={(e) => e.target.value.trim() && e.target.value.trim() !== ad && yaz(e.target.value.trim())}
        onKeyDown={(e) => {
          e.stopPropagation()
          if (e.key !== 'Enter' && e.key !== 'Escape') return
          e.nativeEvent.stopImmediatePropagation()
          if (e.key === 'Escape') e.currentTarget.value = ad
          e.currentTarget.blur()
        }}
      />
    </label>
  )
}
