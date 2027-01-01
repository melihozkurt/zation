// BÖLÜMLER: menünün parçaları. Üç yer (Aç, Pencereler ile aynı sayfada), çubuktaki üç düğmeyle aynı sırada: Yap (öndekinin işleri ve ayarlar), Pencereler (alanlar ve pencereleri),
// Aç (açılabilecek her şey: listeler, projeler, uygulamalar). Aralarında Tab geçirir.
// AD: şeritte duran her şey penceredir (bir uygulamanın birden çok penceresi olabilir), toplandıkları yer alan. "Sekme" yalnız tarayıcının içi için kullanılır (kod kimlikleri eski: 'sekme').
// Bir şey AÇAN her liste (kapatılanlar, sık kullanılanlar, uygulamalar…) menünün yerler listesinde bir satırdır.
import { useMemo } from 'react'
import { FIRMS } from './data.ts'
import { useEk } from './ekfirma.ts'
import { yerlestir, type Bolme } from './duzenek.ts'
import { ARAC_ISLEV, GRUPLAR, PARCA_IKO, YAP_GRUP, parcalar } from './islevyer.ts'
import { kabukSimdi, kabukYaz, useKabuk, type KabukAyar } from './kabuk.ts'
import { ACILAN, ALANLAR_YER, GR, GRUP_IKO, ISLERIM, KAPALI, ONERI_YER, SABIT_AD, SABIT_YER, TURLER, VAZGECILMEZ, kalipOf, turOf, type Tur } from './kalip.ts'
import { konanlar } from './dizilim.ts'
import { anahtarMi } from './tekrar.ts'
import { ilgiliKisimlar } from './ilgili.ts'
import { BASLA, type Pane } from './model.ts'
import { SABIT_EN, bosListe, kisimAd, type KisaListe } from './kisim.ts'
import { menuSira } from './menu.ts'
import { sonrakiGor, sutunSay, ustOlcu, type Gor, type Olcu } from './gorunumler.ts'
import { masaustu, windows } from './yerli.ts'
import { cizgiAcik, bolAnahtar, kacTane, ayarCoz, ayarYaz, ayrilan, ayriMi, ayriSil, bolumeYaz, ortak, type Secince, type YerAyar } from './yerayar.ts'
import { nerede, useYerimi, type YerGrup, type YerNere } from './yerimi.ts'

export type BolumTanim = { id: string; ad: string; i: string; /** aramada bulunduğu öteki adlar */ ara?: string; /** yazılmayan geneldir */ nere?: YerNere; /** kendi başlığının altında durur */ takim?: 'Projeler' | 'Mac'; /** bu sürümde açılamaz (tarayıcıda Bilgisayar): yalnız düzenlerken görünür */ uzak?: boolean }

/** Firmanın ve projenin logosu, her yerde aynı (Ico.tsx Logo) */
export const takimIko = (fm: string): string => (FIRMS[fm] ? 'logo:' + fm : 'folder')
export const projeIko = (fm: string, id: string): string => `logo:${fm}:${id}`
/** Her proje kendi listesidir: içinde sayfaları. Kimliği `proje:<takım>:<proje>`, komutlarının kökü `is/<takım>/proj/<proje>`. */
const projeKisim = (): BolumTanim[] => [
  { id: 'firmalar', ad: 'Firmalar', i: 'landmark', ara: 'firmalarım şirket company takım ekip', takim: 'Projeler' },
  { id: 'projeler', ad: 'Projeler', i: 'folder', ara: 'projelerim çalıştıklarım uygulamalarım project bütün tüm', takim: 'Projeler' },
  { id: ISLERIM, ad: 'İşlerim', i: 'layers', ara: 'firma ve projeler firmanın projeleri', takim: 'Projeler' },
  // her firma bir kısımdır: projeleri, ayarları, araçları. Kimliği `arac:<firma>`
  ...Object.entries(FIRMS).map(([fm, f]): BolumTanim => ({ id: 'arac:' + fm, ad: f.n, i: takimIko(fm), ara: 'firma ayarları ekip erişim plan', takim: 'Projeler' })),
  ...Object.entries(FIRMS).flatMap(([fm, f]) => f.devs.map((v): BolumTanim => ({ id: `proje:${fm}:${v.id}`, ad: v.n, i: projeIko(fm, v.id), takim: 'Projeler' }))),
]
export const projeKok = (id: string): string => id.replace(/^proje:([^:]+):/, 'is/$1/proj/')

/** Yer imi grupları da birer bölümdür: `yer:<grup>`. */
const dogal = (yer: YerGrup[], listeler: KisaListe[]): BolumTanim[] => [
  { id: 'sayfak', ad: 'Yap', i: 'cizgi-2' },
  { id: 'sekme', ad: 'Pencereler', i: 'pencereler' },
  { id: 'ac', ad: 'Aç', i: 'yeni' },
  { id: VAZGECILMEZ, ad: 'Hızlı erişim', i: 'house', ara: 'essentials vazgeçilmezler genel liste ana sayfa favoriler sabit' },
  ...listeler.filter((x) => !bosListe(x)).map((x): BolumTanim => ({ id: 'oz:' + x.id, ad: kisimAd(x), i: x.i ?? 'list', ara: [x.ad, ...Object.values(x.cev ?? {})].join(' ') })),
  ...yer.map((g) => ({ id: 'yer:' + g.id, ad: g.ad, i: g.id === 'sik' ? 'star' : 'bookmark', nere: nerede(g) })),
  ...projeKisim(),
  // tarayıcıda açılan Zation bilgisayarı göremez: orada yalnız düzenlerken durur
  { id: 'mac', ad: 'Bilgisayar', i: 'laptop', takim: 'Mac', uzak: !masaustu || windows },
  { id: 'uyg', ad: 'Bilgisayar uygulamaları', i: 'layout-grid', takim: 'Mac', uzak: !masaustu || windows },
  { id: ACILAN, ad: 'Son açılanlar', i: 'clock', ara: 'recent son baktıklarım' },
  { id: KAPALI, ad: 'Son kapatılanlar', i: 'undo-2', ara: 'kapatılanlar closed' },
  { id: 'gecmis', ad: 'Geçmiş', i: 'history', nere: 'web' },
  { id: 'indir', ad: 'İndirilenler', i: 'arrow-down' },
  { id: 'term', ad: 'Terminal', i: 'terminal' },
  { id: 'muzik', ad: 'Medya', i: 'music', ara: 'music müzik media merkezi video çalan şarkı spotify ses player' },
  { id: 'ara', ad: 'Arama', i: 'search' },
  { id: 'yz', ad: 'Yapay zekâ', i: 'sparkles' },
  { id: 'emoji', ad: 'Emoji', i: 'smile' },
  { id: 'sunum', ad: 'Sunum', i: 'sunum', ara: 'presentation demo kayıt çerçeve boyut tam ekran full screen' },
]

/** Menünün sayfaları, soldan sağa. Ötekiler yerdir. */
export const SAYFALAR = ['sayfak', 'sekme', 'ac']
export const icte = (id: string): boolean => !SAYFALAR.includes(id)

/** Kullanıcının sırası; sırada olmayan (yeni eklenen) bölüm doğal komşusunun ardına girer. */
export function sirala(hepsi: BolumTanim[], sira: string[]): BolumTanim[] {
  const o = sira.map((id) => hepsi.find((x) => x.id === id)).filter((x, i, l): x is BolumTanim => !!x && l.indexOf(x) === i)
  hepsi.forEach((x, i) => {
    if (!o.includes(x)) o.splice(i ? o.indexOf(hepsi[i - 1]) + 1 : 0, 0, x)
  })
  return o
}

/** kullanıcının verdiği ikonla */
const ikonlu = (b: BolumTanim, ikonlar: Record<string, string>): BolumTanim => (ikonlar['b:' + b.id] ? { ...b, i: ikonlar['b:' + b.id] } : b)

export function useBolumler(): BolumTanim[] {
  const yer = useYerimi()
  const kb = useKabuk()
  const ek = useEk()
  // ek: firma ve proje tablosu (FIRMS) değişince yeniden kurulur
  return useMemo(() => {
    const l = sirala(dogal(yer, kb.listeler), kb.sira)
    return [...l, ...birlesikler(kb, l)].map((b) => ikonlu(b, kb.ikonlar))
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [yer, kb, ek])
}

/** Açılabilecek her liste, doğal sırasıyla (`dok`: eski sürümde verilmiş sıra). Kullanıcının düzeni `kisimler`dedir. */
function dokOf(kb: KabukAyar, hepsi: BolumTanim[]): BolumTanim[] {
  // bilgisayarın bütün uygulamaları Bilgisayar'ın içindedir
  const l = hepsi.filter((b) => icte(b.id) && b.id !== 'uyg' && b.id !== VAZGECILMEZ && !b.id.startsWith(GR))
  const on = (x: string) => l.filter((b) => b.id.startsWith(x)).map((b) => b.id)
  const dogal = [...new Set(['ara', ...l.filter((b) => b.id.startsWith('oz:')).map((b) => b.id), 'firmalar', 'projeler', ISLERIM, ...on('arac:'), ...on('proje:'), 'mac', ...l.filter((b) => b.id.startsWith('yer:')).map((b) => b.id), 'indir', ACILAN, KAPALI, 'gecmis', 'term', 'muzik', 'yz', 'emoji', 'sunum', ...l.map((b) => b.id)])].flatMap((id) => l.find((b) => b.id === id) ?? [])
  return sirala(dogal, kb.dok)
}
/** İşlev grupları (Görünüm, Hesap…) da birer yerdir; öndeki pencerenin her parçası da (Gezinme, Yerleşim…). Bu pencere hepsini içerir. */
export const islevYer = (): BolumTanim[] => [...YAP_GRUP.map(([id, i]) => ikonlu({ id, ad: GRUPLAR.find((g) => 'kg:' + g[0] === id)?.[1] ?? '', i }, kabukSimdi().ikonlar)), ...parcalar(kabukSimdi().pencereBol).map((g) => ikonlu({ id: 'pr:' + g.id, ad: g.ad || 'Grup', i: PARCA_IKO[g.id] ?? 'folder', ara: 'bu pencere' }, kabukSimdi().ikonlar))]
export const islevMi = (id: string): boolean => /^(kg|pr):/.test(id)
/** Bir yer: liste, proje ya da işlev grubu. Silindiyse yoktur. */
export const yerBul = (hepsi: BolumTanim[], id: string | undefined): BolumTanim | undefined => (id && islevMi(id) ? islevYer().find((b) => b.id === id) : undefined) ?? hepsi.find((b) => icte(b.id) && !b.uzak && b.id === id)
/** Kısmın adı ve ikonu, düzenleme sayfaları için: kapalı olanlar ve bu sürümde açılamayanlar da vardır */
export const yerBilgi = (kb: KabukAyar, hepsi: BolumTanim[], id: string, kom: { id: string; n: string; i: string; dis?: boolean }[]): { ad: string; i: string; uzak?: boolean } | undefined => {
  if (Object.hasOwn(SABIT_AD, id)) return { ad: SABIT_AD[id][0], i: kb.ikonlar['b:' + id] ?? SABIT_AD[id][1] }
  if (!id.startsWith('is:')) return (islevMi(id) ? islevYer() : hepsi).find((b) => b.id === id)
  const k = kom.find((x) => x.id === id.slice(3))
  return k && { ad: k.n, i: kb.ikonlar[k.id] ?? k.i, uzak: k.dis }
}
/** KISIMLARIN DÜZENİ: menüdeki bütün kısımlar bölümlere ayrılı durur; hazır bölümler türlerdir (kalip.ts TURLER). Yeni gelen (yeni proje, yeni liste, yapay zekânın eklediği kısım) kendi bölümüne girer.
 *  `is:` ile başlayan basınca çalışan işlevdir. */
export const KISIM_BOL: Bolme[] = (Object.keys(TURLER) as Tur[]).map((id) => ({ id, ad: TURLER[id].ad, l: [] }))
const bolmeler = (kb: KabukAyar) => (kb.kisimBol.length ? kb.kisimBol : KISIM_BOL)
const evi = (kb: KabukAyar) => (id: string) => kb.listeler.find((x) => 'oz:' + x.id === id)?.bol ?? turOf(id)
export const kisimler = (kb: KabukAyar, hepsi: BolumTanim[]): Bolme[] =>
  yerlestir(bolmeler(kb), [...dokOf(kb, hepsi).map((b) => b.id), ...menuSira(YAP_GRUP.map(([id]) => id), kb.menuI), ...parcalar(kb.pencereBol).map((g) => 'pr:' + g.id), ...ARAC_ISLEV.map((x) => 'is:' + x)], evi(kb))
/** Kısmın bölümü. Alanlar, Pencereler ve Kısımlar'ın kendisi bölümde durmaz */
export function bolumOf(kb: KabukAyar, id: string): Bolme | undefined {
  if (id.startsWith(GR)) return bolmeler(kb).find((g) => GR + g.id === id)
  if (id.startsWith('~') || SABIT_YER.includes(id)) return undefined
  const b = bolmeler(kb)
  return b.find((g) => g.l.includes(id)) ?? yerlestir(b, [...b.flatMap((g) => g.l), id], evi(kb)).find((g) => g.l.includes(id))
}

/** BİRLEŞİK GRUP: kısımları Kısımlar'da tek satırdır, basınca hepsi alt başlıklarıyla tek sayfada açılır (Sekmeler.tsx Birlesik). Kısımlar yine tek tek aranır, kendi ayarlarını taşır.
 *  Tarayıcı hazırda birleşiktir: açık sayfanın bütün işleri tek satırdadır */
export const tekMi = (kb: KabukAyar, grup: string): boolean => kb.yer[bolAnahtar(grup)]?.tek ?? grup === 'web'
/** KATLAR: firma › proje › ekranları. Kısımlar'da yalnız üst kat yazar (Firmalar, Projeler, İşlerim): tek tek firmalar ve projeler onların içindedir. Bu pencere parçalarından kurulur, parçaları kendi satırlarında da durur.
 *  Üstü gizlenen kendi satırıyla çıkar; içtekiler aranır, kısayol alır, menüye konabilir */
const ustKisim = (id: string): string[] => (id.startsWith('arac:') ? ['firmalar', ISLERIM] : id.startsWith('proje:') ? ['projeler', ISLERIM] : [])
export const icteki = (kb: KabukAyar, id: string): boolean => ustKisim(id).some((u) => gorunur(kb, u))
const kapsanansiz = (kb: KabukAyar, l: string[]): string[] => l.filter((id) => !icteki(kb, id))
const acilir = (kb: KabukAyar, hepsi: BolumTanim[]) => (id: string) => gorunur(kb, id) && (id.startsWith('is:') || !!yerBul(hepsi, id))
const birlesikler = (kb: KabukAyar, hepsi: BolumTanim[]): BolumTanim[] =>
  kisimler(kb, hepsi).flatMap((g) => (tekMi(kb, g.id) && kapsanansiz(kb, g.l).filter(acilir(kb, hepsi)).length > 1 ? [{ id: GR + g.id, ad: g.ad || 'Grup', i: GRUP_IKO[g.id] ?? 'folder', ara: 'grup' }] : []))
/** Birleşik grubun içindekiler, sırasıyla */
export const birlesikUye = (kb: KabukAyar, hepsi: BolumTanim[], id: string): string[] => kapsanansiz(kb, kisimler(kb, hepsi).find((g) => GR + g.id === id)?.l ?? []).filter(acilir(kb, hepsi))

/** YERİN AYARI: türünden, bölümünden ve kendisinden (yerayar.ts) */
export const yerAyar = (kb: KabukAyar, id: string): YerAyar => ayarCoz(kb.yer, kalipOf(id).ilk, bolumOf(kb, id)?.id, id)
/** Kısmın ölçüleri: görünümünün ortak ölçüleri; menünün üstünde duruyorsa onlardan türeyen üst stil; hizası kısmın kendi seçimiyse o */
export const kisimOlcu = (kb: KabukAyar, id: string, g: Gor): Olcu => {
  const { ust } = kb.dizilim
  const once = ust.includes(id) ? undefined : bitisikMi(kb, id)
  const o = ust.includes(id) || (once && ust.includes(once)) ? ustOlcu(g, kb.gorunum.o[g]) : kb.gorunum.o[g]
  const { hiza } = yerAyar(kb, id)
  return hiza === 'oto' ? o : { ...o, hiza }
}
/** Menünün içi, boyuna göre (kabuk.css MENÜNÜN ÇERÇEVESİ) */
const MENU_EN = { dar: 238, kucuk: 328, sayfa: 500 }
/** Öneriler, komşusuyla aynı görünümdeyse onun devamı gibi durur: araya boşluk ve çizgi girmez, ölçüleri de onunkidir. Adı ya da çizgisi açıksa, grubun kendi kutusu varsa ya da aralarında başka satır duruyorsa ayrıdır.
 *  Bitiştiği parçanın kimliği; bitişik değilse yok */
export const bitisikMi = (kb: KabukAyar, id: string): string | undefined => {
  const l = konanlar(kb.dizilim).filter((x) => gorunur(kb, x))
  const once = l[l.indexOf(id) - 1]
  if (!l.includes(id) || !once || (id !== ONERI_YER && once !== ONERI_YER) || [id, once].includes(ALANLAR_YER) || (once === 'sekme' && seritOf(kb).length)) return
  const [a, b] = [yerAyar(kb, id), yerAyar(kb, once)]
  const o = kb.gorunum.o[a.gor]
  return a.gor === b.gor && !(kalipOf(id).parca ? a.baslik : a.adi) && !cizgiAcik(a) && o.zGrup === 'yok' ? once : undefined
}
/** Kısımda en çok kaç şey durur */
export const yerKac = (kb: KabukAyar, id: string): number => {
  const a = yerAyar(kb, id)
  return kacTane(a, sutunSay(a.gor, kisimOlcu(kb, id, a.gor), kb.menuOlcu ? kb.menuOlcu.en - 32 : MENU_EN[kb.menuBoy]))
}
/** O kısımda bir seçenek seçilince menü ne yapar */
export const secinceOf = (kb: KabukAyar, id: string): Secince => {
  const v = yerAyar(kb, id).secince
  return v === 'genel' ? kb.secince : v
}
export const yerAyarYaz = (id: string, x: Partial<YerAyar>): void => {
  const kb = kabukSimdi()
  const grup = id.startsWith(GR) && bolumOf(kb, id)
  if (grup) return bolumAyarYaz(grup, x)
  kabukYaz({ yer: ayarYaz(kb.yer, kalipOf(id).ilk, bolumOf(kb, id)?.id, id, x) })
}
/** Menüde görünümü olan en son bakılan kısım: "Görünümü değiştir" ve görünümlerin kısayolları ona uygulanır, menü kapalıyken de */
let gorBakilan = 'sekme'
export const gorBak = (id: string): void => void (gorBakilan = id)
export const gorDegis = (g?: Gor): void => yerAyarYaz(gorBakilan, { gor: g ?? sonrakiGor(yerAyar(kabukSimdi(), gorBakilan).gor) })
/** Bölümün ayarı içindekilere geçer */
export const bolumAyarYaz = (b: Bolme, x: Partial<YerAyar>): void => kabukYaz({ yer: bolumeYaz(kabukSimdi().yer, b.id, b.l, x) })
/** Bölümde görünen değer: o ayarı taşıyanların hepsinde aynıysa o; karışıksa yok */
export const bolumAyar = <K extends keyof YerAyar>(kb: KabukAyar, b: Bolme, k: K): YerAyar[K] | undefined => {
  const tasir = (id: string) => (k === 'gor' || k === 'dugme' || k === 'hiza' ? !!kalipOf(id).gor : k === 'grup' || k === 'baslik' || k === 'cizgi' || k === 'altYer' || k === 'altBoy' ? kalipOf(id).grup : k === 'ne' || k === 'neI' ? kalipOf(id).ne : k === 'geri' || k === 'basYer' || k === 'basBoy' ? !id.startsWith('is:') : true)
  return ortak(b.l.filter(tasir).map((id) => yerAyar(kb, id)[k]))
}
/** Bu kısımdaki hâl bölümün hepsine · kısım yine bölümü gibi */
export const bolumeUygula = (id: string): void => {
  const kb = kabukSimdi()
  const b = bolumOf(kb, id)
  const x = ayrilan(kb.yer, id)
  if (b && ayriMi(kb.yer, id)) kabukYaz({ yer: bolumeYaz(kb.yer, b.id, [...new Set([...b.l, id])], x) })
}
export const bolumeDon = (id: string): void => kabukYaz({ yer: ayriSil(kabukSimdi().yer, id) })

/** Sol üstteki ikonu geri götürür mü: uğranan kısımdır (emoji almak, bir ayar değiştirmek için girilip çıkılan). İçinde kalınmaz; son açılan kısım sayılmaz, sıraya yalnız sabitlenince girer. */
export const ugrakOf = (kb: KabukAyar, id: string): boolean => yerAyar(kb, id).geri
/** Kısımlar'da görünür mü; görünmeyen aramada yine çıkar */
export const gorunur = (kb: KabukAyar, id: string): boolean => yerAyar(kb, id).goster

/** Görünen kısımlar: kapatılanlar ve bu sürümde açılamayanlar yok */
export const kisimGor = (kb: KabukAyar, hepsi: BolumTanim[], /** menüye konmuş olanlar grubunda ikinci kez yazılmaz */ konansiz = false): Bolme[] =>
  kisimler(kb, hepsi).map((g) => {
    const l = tekMi(kb, g.id) ? (hepsi.some((b) => b.id === GR + g.id) ? [GR + g.id] : kapsanansiz(kb, g.l)) : g.l.filter((id) => !icteki(kb, id))
    return { ...g, l: l.filter((id) => (id.startsWith(GR) || acilir(kb, hepsi)(id)) && !(konansiz && konanlar(kb.dizilim).includes(id))) }
  })
/** Son açılan ana kısım: listeler ve projeler. Uğrananlar sayılmaz */
export const sonKisim = (kb: KabukAyar, hepsi: BolumTanim[], /** yeni pencerede açılacak bir şey aranıyor: öndeki pencerenin işlevleri gelmez */ yeni = false): BolumTanim | undefined => {
  const gorunen = kisimGor(kb, hepsi, true).flatMap((g) => g.l)
  // hiç kısım açılmadıysa sık kullanılanlar, kaldırıldıysa listenin başındaki
  for (const id of [...kb.yerSon, ...(gorunen.includes('yer:sik') ? ['yer:sik'] : []), ...gorunen, 'kapali']) {
    const b = SABIT_YER.includes(id) || ugrakOf(kb, id) || (yeni && (islevMi(id) || id === 'gr:web')) ? undefined : yerBul(hepsi, id)
    if (b) return b
  }
}
/** Öndeki pencerenin kısmı; yoksa ya da gizlendiyse boş */
export const ondekiKisim = (kb: KabukAyar, hepsi: BolumTanim[], p: Pane | undefined): BolumTanim | undefined => {
  for (const id of p?.ref === BASLA ? [] : ilgiliKisimlar(p)) {
    const b = gorunur(kb, id) ? yerBul(hepsi, id) : undefined
    if (b) return b
  }
}
/** Önerilebilir ve Son açılanlar'da durabilir: menüde zaten duran, gizlenen ve uğranıp çıkılan sayılmaz */
const anilir = (kb: KabukAyar, hepsi: BolumTanim[]) => {
  // birleşik grubun kısımları tek tek anılmaz, grubun kendisi anılır
  const uye = new Set(hepsi.filter((b) => b.id.startsWith(GR)).flatMap((b) => birlesikUye(kb, hepsi, b.id)))
  return (id: string) => ![...SABIT_YER, ACILAN, KAPALI].includes(id) && !uye.has(id) && !konanlar(kb.dizilim).includes(id) && gorunur(kb, id) && !ugrakOf(kb, id) && !!yerBul(hepsi, id)
}
/** Son açılan kısımlar, en yenisi başta; sabitlenenler ayrı. İçinde bulunulan (`simdi`) aralarında yoktur */
export const sonAcilan = (kb: KabukAyar, hepsi: BolumTanim[], simdi?: string): { sabit: string[]; son: string[] } => {
  const olur = anilir(kb, hepsi)
  // sabitlenen bir site, uygulama ya da işlev de olabilir (tekrar.ts anahtarMi, `is:`); kısımsa var ve menüye ayrıca konmamış olmalı
  return { sabit: kb.yerSabit.filter((id) => id !== simdi && (anahtarMi(id) || id.startsWith('is:') || (!konanlar(kb.dizilim).includes(id) && gorunur(kb, id) && !!yerBul(hepsi, id)))), son: kb.yerSon.filter((id) => id !== simdi && !kb.yerSabit.includes(id) && olur(id)) }
}
/** Ana kısım açıldı */
export const yerSecili = (kb: KabukAyar, id: string): Partial<KabukAyar> => ({ yerSon: [id, ...kb.yerSon.filter((x) => x !== id && !ugrakOf(kb, x))].slice(0, SON_EN) })
/** bu kadar kısım hatırlanır */
const SON_EN = 20
/** Öneriler'in başında hep dursun ya da durmasın; dolunca en eskisi bırakılır */
export const yerSabitle = (kb: KabukAyar, id: string): void => kabukYaz({ yerSabit: kb.yerSabit.includes(id) ? kb.yerSabit.filter((x) => x !== id) : [...kb.yerSabit, id].slice(-SABIT_EN) })
/** Kısmı menüden kaldırır ya da geri getirir */
export const dokAcKapa = (id: string): void => yerAyarYaz(id, { goster: !gorunur(kabukSimdi(), id) })

/** Pencerelerin altında duran işlev ve kısayollar, `is:<komut>` kimliğiyle: basınca çalışır. */
export const seritOf = (kb: KabukAyar): string[] => (kb.serit ?? []).filter((x) => x.startsWith('is:'))
export const seritAcKapa = (kb: KabukAyar, id: string): void => {
  const l = seritOf(kb)
  kabukYaz({ serit: l.includes(id) ? l.filter((x) => x !== id) : [...l, id] })
}
