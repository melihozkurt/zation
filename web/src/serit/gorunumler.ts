// GÖRÜNÜMLER: menüdeki her liste ve her işlev grubu beş görünümden birini kullanır. Beşi de aynı ayarlardan türer (ikon, yazı, yerleşim, gruplar); aralarında başka fark yoktur, biri ötekine çevrilebilir.
// Ayarlar yalnız burada durur: bir kez ayarlanır, onu kullanan her kısım uyar. Kısım yalnız hangi görünümde olduğunu saklar (yerayar.ts gor).
// Beşinin ayarları birlikte bir takımdır; takım adıyla kaydedilir, sonra geri çağrılır. Saf modül: testte denenir.

/** l Liste: alt alta · k İkili: ikişer satır · i Izgara: ikon ve altında adı · s Dolu: aynı kutular yazısız · n İkon: yalnız ikon, kendi eninde yan yana */
export type Gor = 'l' | 'k' | 'i' | 's' | 'n'
export const GORLER: [Gor, string, string][] = [['l', 'Liste', 'rows-3'], ['k', 'İkili', 'gor-ikili'], ['i', 'Izgara', 'grid-3x3'], ['s', 'Dolu', 'gor-dolu'], ['n', 'İkon', 'gor-ikon']]
export const gorMu = (x: unknown): x is Gor => GORLER.some(([v]) => v === x)
export const gorAd = (g: Gor): string => GORLER.find(([v]) => v === g)![1]
export const gorIko = (g: Gor): string => GORLER.find(([v]) => v === g)![2]
export const sonrakiGor = (g: Gor): Gor => GORLER[(GORLER.findIndex(([v]) => v === g) + 1) % GORLER.length][0]

/** Bir kutunun rengi: yok · hafif · belirgin · öndeki pencerenin firmasının rengi · logonun kendi rengi (yalnız kutucuğun ikon kutusunda) */
export type Zemin = 'yok' | 'gri' | 'koyu' | 'vurgu' | 'renk'
const ZEMIN: [Zemin, string][] = [['yok', 'Yok'], ['gri', 'Hafif'], ['koyu', 'Belirgin'], ['vurgu', 'Firma rengi'], ['renk', 'Logo rengi']]
/** Üstüne gelinen öğede ne renklenir */
export type Vurgu = 'oge' | 'ikon'
export const VURGU: [Vurgu, string][] = [['oge', 'Öğe kutusu'], ['ikon', 'İkon kutusu']]
/** kutucuk: ikon adın üstünde ya da ad gizli. Değilse satırdır, ikonla ad yan yana */
export const kutuMu = (g: Gor, o: Olcu): boolean => g !== 'l' && (!o.ad || (o.ikon && o.yon === 'dikey'))
/** logo rengi yalnız kutucukta, ikonun arkasında olur */
export const zeminler = (g: Gor, o: Olcu, k: Kutu): [Zemin, string][] => (k === 'zIkon' && kutuMu(g, o) ? ZEMIN : ZEMIN.slice(0, 4))

export type Yon = 'yatay' | 'dikey'
export const YON: [Yon, string][] = [['yatay', 'İkonun yanında'], ['dikey', 'İkonun altında']]
/** İÇTEN DIŞA ÜÇ KUTU: ikonunki · ikonla adı saran öğeninki · bütün öğeleri saran grubunki. Her birinin rengi ve iç boşluğu ayrıdır, birlikte de kullanılır */
export type Kutu = 'zIkon' | 'zOge' | 'zGrup'
const KUTULAR = ['zIkon', 'zOge', 'zGrup'] as const
/** Son sıraya yetmeyen öğeler: yeri boş kalsın · bütün sıralar eşitlensin (4 3) · kademeli azalsın (4 2 1), her sıra dolsun */
export type Kalan = 'bos' | 'esit' | 'kademe'
export const KALAN: [Kalan, string][] = [['bos', 'Boş yer kalsın'], ['esit', 'Eşit böl'], ['kademe', 'Kademeli']]
/** sırayı doldurmayan öğeler nerede dursun; başlıkların yeri de aynı üç seçenektendir */
export type Hiza = 'sol' | 'orta' | 'sag'
export const HIZA: [Hiza, string][] = [['sol', 'Solda'], ['orta', 'Ortada'], ['sag', 'Sağda']]
export type Olcu = {
  ikon: boolean
  /** adı yazsın; ikonla ikisi birden kapanmaz */
  ad: boolean
  /** ikonla ad: yan yana ya da alt alta */
  yon: Yon
  zIkon: Zemin
  zOge: Zemin
  zGrup: Zemin
  /** üstüne gelince hangi kutu renklenir */
  vurgu: Vurgu
  /** çizgili ikonun boyu */
  boy: number
  /** sitelerin, uygulamaların ve projelerin logosu; 0: ikonla aynı */
  logo: number
  /** ikona ayrılan yer; 0: ikon ile logonun büyüğü kadar. Sayı verilince yer sabittir: ikon büyüse de ortasında taşar, hiçbir şey kaymaz */
  alan: number
  /** ikonun çevresinde kendi kutusunun iç boşluğu */
  kutu: number
  /** adın boyu */
  yazi: number
  /** ikonla ad arası */
  aralik: number
  /** öğenin kendi içindeki boşluk, üstte ve altta · yanlarda */
  ic: number
  yan: number
  /** öğeler arası, dikey ve yatay */
  dikey: number
  yatay: number
  /** öğe sütununun bütün enini alsın; kapalıyken kendi enindedir ve `hiza`ya yaslanır */
  doldur: boolean
  /** son sıraya yetmeyenler ne olsun. Yalnız doldururken */
  kalan: Kalan
  hiza: Hiza
  /** bir sırada en çok kaç tane; 0: sığdığı kadar */
  sutun: number
  /** grubun içinde, üstte ve altta */
  grup: number
  /** iki grubun arası */
  ara: number
}
type Sayi = Exclude<keyof Olcu, 'ikon' | 'ad' | 'yon' | Kutu | 'vurgu' | 'doldur' | 'kalan' | 'hiza'>
export type Olculer = Record<Gor, Olcu>
const SATIR: Olcu = { ikon: true, ad: true, yon: 'yatay', zIkon: 'yok', zOge: 'yok', zGrup: 'yok', vurgu: 'oge', boy: 20, logo: 30, alan: 0, kutu: 0, yazi: 17, aralik: 10, ic: 8, yan: 12, dikey: 0, yatay: 0, doldur: true, kalan: 'bos', hiza: 'sol', sutun: 1, grup: 0, ara: 12 }
const KUTUCUK: Olcu = { ikon: true, ad: true, yon: 'dikey', zIkon: 'gri', zOge: 'yok', zGrup: 'yok', vurgu: 'oge', boy: 20, logo: 30, alan: 20, kutu: 14, yazi: 12, aralik: 6, ic: 6, yan: 2, dikey: 4, yatay: 8, doldur: true, kalan: 'esit', hiza: 'orta', sutun: 3, grup: 0, ara: 12 }
/** Izgara: ikon ve altında adı, her öğe kendi sütununda; son sırada yer boş kalabilir. Dolu: aynı kutular yazısız, sıralar sayıya göre eşit bölünür, tek başına kalan olmaz (4 → 2 2, 5 → 3 2). İkon: kutusuz, kendi eninde */
export const HAZIR_OLCU: Olculer = { l: SATIR, k: { ...SATIR, yatay: 4, sutun: 2 }, i: { ...KUTUCUK, kalan: 'bos', hiza: 'sol' }, s: { ...KUTUCUK, ad: false, ic: 0, dikey: 8 }, n: { ...KUTUCUK, hiza: 'sol', ad: false, zIkon: 'yok', kutu: 12, ic: 0, doldur: false, kalan: 'bos', sutun: 0 } }
/** en az, en çok. İkonun en büyüğü 44'lük düğmeye sığar: menüde, üst satırda ve çubukta aynı boydadır. Logo ve yer 0 olabilir (kendiliğinden) */
export const SINIRLAR: Record<Sayi, [number, number]> = { boy: [16, 40], logo: [0, 56], alan: [0, 64], yazi: [11, 22], yan: [0, 24], kutu: [0, 24], aralik: [0, 24], ic: [0, 24], dikey: [0, 24], yatay: [0, 24], sutun: [0, 8], grup: [0, 24], ara: [0, 40] }
/** AYAR BAŞLIKLARI: ekranda bunlar durur, basınca altları açılır. İçten dışa: ikon, yazı, sonra onları saran üç kutu, en sonda dizilişleri */
export type OlcuGrup = 'ikon' | 'yazi' | 'ikutu' | 'oge' | 'grup' | 'dizi'
export const OLCU_GRUP: [OlcuGrup, string][] = [['ikon', 'İkon'], ['yazi', 'Yazı'], ['ikutu', 'İkon kutusu'], ['oge', 'Öğe kutusu'], ['grup', 'Grup kutusu'], ['dizi', 'Yerleşim']]
export const GRUP_KUTU: Partial<Record<OlcuGrup, Kutu>> = { ikutu: 'zIkon', oge: 'zOge', grup: 'zGrup' }
export const OLCU_AD: [Sayi, string, OlcuGrup][] = [
  ['boy', 'İkon boyu', 'ikon'],
  ['logo', 'Logo boyu', 'ikon'],
  ['yazi', 'Boyut', 'yazi'],
  ['aralik', 'İkona uzaklık', 'yazi'],
  ['alan', 'İkonun yeri', 'ikutu'],
  ['kutu', 'İç boşluk', 'ikutu'],
  ['ic', 'Üst ve alt boşluk', 'oge'],
  ['yan', 'Yan boşluk', 'oge'],
  ['grup', 'İç boşluk', 'grup'],
  ['sutun', 'Bir sırada', 'dizi'],
  ['dikey', 'Dikey aralık', 'dizi'],
  ['yatay', 'Yatay aralık', 'dizi'],
  ['ara', 'Gruplar arası', 'dizi'],
]
/** Başlığın sağındaki kısa özet: açmadan da ne olduğu bilinir */
export const grupOzet = (g: Gor, o: Olcu, k: OlcuGrup): string =>
  k === 'ikon' ? (!o.ikon ? 'Kapalı' : o.logo && o.logo !== o.boy ? `${o.boy}, logo ${o.logo}` : String(o.boy)) : k === 'yazi' ? (!o.ad ? 'Kapalı' : !o.ikon ? 'Açık' : kutuMu(g, o) ? 'Altta' : 'Yanda') : k === 'dizi' ? (g === 'l' ? 'Alt alta' : o.sutun ? `Sırada ${o.sutun}` : 'Otomatik') : ZEMIN.find(([v]) => v === zeminOf(g, o)[GRUP_KUTU[k]!])![1]
/** Görünümde anlamı olmayan ayar gösterilmez: tek sütunun yatay aralığı yoktur, ikonsuzken ikonun ölçüsü yoktur */
export const olcuVar = (g: Gor, k: keyof Olcu, o: Olcu): boolean =>
  k === 'ad' || k === 'sutun' || k === 'yatay' || k === 'doldur' ? g !== 'l' : k === 'kalan' ? g === 's' && o.doldur && o.sutun !== 1 : k === 'hiza' ? !kutuMu(g, o) || !o.doldur || bolunurMu(g, o) || o.sutun !== 1 : k === 'yon' ? g !== 'l' && o.ikon && o.ad : k === 'aralik' ? o.ikon && o.ad : k === 'boy' || k === 'logo' || k === 'alan' || k === 'kutu' || k === 'zIkon' ? o.ikon : k === 'zOge' || k === 'yan' || k === 'yazi' ? o.ad : k === 'vurgu' ? o.ikon && o.ad : true
/** İkon ve ad birlikte gizlenmez: biri kapanırken öteki kapalıysa açılır */
export const gosterGizle = (o: Olcu, k: 'ikon' | 'ad'): Partial<Olcu> => ({ [k]: !o[k], ...(o[k] && { [k === 'ikon' ? 'ad' : 'ikon']: true }) })
/** Yön değişince sütun da ona uyar: yan yana ikiden çoğunda ad sığmaz, alt alta dönünce hazır sayısına gelir */
export const yonSec = (g: Gor, o: Olcu, yon: Yon): Partial<Olcu> => ({ yon, ...(yon === 'yatay' && (o.sutun > 2 || !o.sutun) ? { sutun: 2 } : yon === 'dikey' && o.yon === 'yatay' && o.sutun === 2 ? { sutun: HAZIR_OLCU[g].sutun } : {}) })
/** kendiliğinden olabilen ölçüler 0'dan sonra 16'dan başlar: arası ikon için küçüktür */
const EN_AZ_IKON = 16
export const otoOlur = (k: Sayi): boolean => k === 'logo' || k === 'alan' || k === 'sutun'
export const olcuSinir = (k: Sayi, v: number): number => {
  const x = Math.round(Math.min(SINIRLAR[k][1], Math.max(SINIRLAR[k][0], v)))
  return (k === 'logo' || k === 'alan') && x > 0 && x < EN_AZ_IKON ? (x < EN_AZ_IKON / 2 ? EN_AZ_IKON : 0) : x
}

export const logoBoy = (o: Olcu): number => o.logo || o.boy
/** ikona ayrılan yer */
export const alanBoy = (o: Olcu): number => o.alan || Math.max(o.boy, logoBoy(o))
/** ikonun kutusuyla birlikte eni */
const kap = (o: Olcu): number => alanBoy(o) + 2 * o.kutu
/** adın satır yüksekliği */
const satirBoy = (g: Gor, o: Olcu): number => o.yazi + (kutuMu(g, o) ? 3 : 5)
/** Öğenin kendi eni: doldururken en azı, doldurmazken eninin kendisi */
const enAz = (g: Gor, o: Olcu): number => (!kutuMu(g, o) ? 140 : o.ad ? Math.max(72, kap(o)) : kap(o))
/** Kutuların ekrandaki rengi. İkon ya da ad gizliyken ikisinin kutusu aynıdır: gizlenenin rengini öteki alır. Logo rengi yalnız kutucuğun ikonunda olur */
export const zeminOf = (g: Gor, o: Olcu): Record<Kutu, Zemin> => {
  const zIkon = o.zIkon === 'renk' && !(kutuMu(g, o) && o.ikon) ? 'gri' : o.zIkon
  const biri = (a: Zemin, b: Zemin): Zemin => (a === 'yok' ? b : a)
  return { zIkon: !o.ikon ? 'yok' : o.ad ? zIkon : biri(zIkon, o.zOge), zOge: !o.ad ? 'yok' : o.ikon ? o.zOge : biri(o.zOge, zIkon), zGrup: o.zGrup }
}
/** grubun kutusunun kendi iç boşluğu en az bu kadardır: satırların köşesi kutununkiyle uyuşsun */
const GRUP_IC = 4
/** HİZA: menüde her şeyin göze görünen sol kenarı aynı dikey çizgidedir: satırın ikonu, başlık, çizgi, kutunun kenarı. Satırda bu yeri satırın iç boşluğu verir; zemini görünen kutucukta kabın kenarı verir.
 *  Zeminsiz ikonda görünen ikonun kendisidir: kutusunun iç boşluğu zaten aynıdır. Ayarı yoktur, ölçülerden çıkar */
const HIZA_X = 12
const kenar = (g: Gor, o: Olcu): number => {
  const z = zeminOf(g, o)
  if (z.zGrup !== 'yok') return Math.max(GRUP_IC, o.grup)
  if (!kutuMu(g, o)) return 0
  if (z.zOge !== 'yok') return HIZA_X
  if (z.zIkon !== 'yok') return Math.max(0, HIZA_X - (o.ad ? o.yan : 0))
  return !o.ad && !o.doldur ? Math.max(0, HIZA_X - o.kutu - (alanBoy(o) - o.boy) / 2) : 0
}
/** ÜST MENÜNÜN STİLİ: menünün üstünde sabit duranlar (alanlar, Hızlı erişim, pencereler) aynı görünümü kullanır, boşlukları ondan türer; ayrıca ayarlanmaz. Görünüm değişince kendiliğinden uyar.
 *  Satır 44'ü geçmez, üstündeki yazı alanıyla aynı boydadır · görünmeyen ikon kutusu yer kaplamaz: ikonun üstü, adın altı ve yanlar aynı boşluktur · yalnız ikonda basılan yer 44'tür */
const UST_SATIR = 44
export const ustOlcu = (g: Gor, o: Olcu): Olcu => {
  // .kb-asat satırı ölçülerden 2 kısa çizilir (kabuk.css)
  const z = zeminOf(g, o)
  // satır her yerde aynı boydadır; yalnız kutucuklar 44'lük üst sıraya sığar
  if (!kutuMu(g, o)) return o
  if (!o.ad) return { ...o, kutu: Math.max(4, Math.min(o.kutu, Math.floor((UST_SATIR - alanBoy(o)) / 2))) }
  if (!o.ikon || z.zIkon !== 'yok') return o
  return { ...o, kutu: 0, alan: 0, ic: Math.max(4, HIZA_X - (z.zGrup !== 'yok' ? kenar(g, o) : 0)) }
}
/** Sığdığı kadarken bir sırada duran (menünün hazır genişliğinde) */
/** menünün içi, standart boyda; öteki boylarda çağıran verir (bolumler.ts yerKac) */
const EN = 238
export const sutunSay = (g: Gor, o: Olcu, menuEn = EN): number => (g === 'l' ? 1 : o.sutun || Math.max(1, Math.floor((menuEn - 2 * kenar(g, o) - (o.zGrup !== 'yok' ? 2 * HIZA_X : 0) + o.yatay) / (enAz(g, o) + o.yatay))))
/** sıraların kaçar öğe alacağı hesaplanır mı; değilse ızgara kendi kendine dizilir */
export const bolunurMu = (g: Gor, o: Olcu): boolean => olcuVar(g, 'kalan', o) && o.kalan !== 'bos'
/** Son sıraya yetmeyenler ortada ya da sağda dursun: ızgara yerine sıra sıra dizilir (kabuk.css kb-yasla) */
const yaslaMi = (g: Gor, o: Olcu): boolean => g !== 'l' && o.doldur && o.sutun !== 1 && !bolunurMu(g, o) && o.hiza !== 'sol'
/** Hizalama her görünümde bir şey değiştirir. Satırda ikon ve ad, dolan kutuda (Dolu) içindeki ikon yaslanır; ötekilerde öğelerin kendisi */
const icHiza = (g: Gor, o: Olcu): string => (!kutuMu(g, o) ? (o.hiza === 'sol' ? '' : ' hz-' + o.hiza) : bolunurMu(g, o) && o.hiza !== 'orta' ? ' hz-' + o.hiza : '')
/** Eşit: sıralar olabildiğince aynı. 6 → 3 3 · 7 → 4 3 · 5 → 3 2 */
export const esitBol = (n: number, en: number): number[] => {
  const sira = Math.ceil(n / Math.max(1, en))
  return Array.from({ length: sira }, (_, i) => Math.floor(n / sira) + (i < n % sira ? 1 : 0))
}
/** Kademeli: dolan sıralar `en` kadardır; kalanın önce tekliği `en` ile aynı olan en büyük parçası, en altta tek kalan. En 4: 7 → 4 2 1 · en 3: 5 → 3 1 1.
 *  Tek sıraya sığan bölünmez, artmayan olduğu gibi kalır */
export const kademeBol = (n: number, enHam: number): number[] => {
  const en = Math.max(1, enHam)
  if (n <= en) return n ? [n] : []
  const r = n % en
  const ilk = r % 2 === en % 2 ? r : Math.max(0, r - 1)
  return [...Array<number>(Math.floor(n / en)).fill(en), ilk, r - ilk].filter(Boolean)
}
export const siraBol = (k: Kalan, n: number, en: number): number[] => (k === 'kademe' ? kademeBol(n, en) : esitBol(n, en))

export type Takim = { id: string; ad: string; o: Olculer }
const oran = (f: (g: Gor, o: Olcu) => Partial<Olcu>): Olculer => Object.fromEntries(GORLER.map(([g]) => [g, { ...HAZIR_OLCU[g], ...f(g, HAZIR_OLCU[g]) }])) as Olculer
/** Hazır takımlar: silinmez, üstüne kaydedilmez */
export const HAZIR_TAKIM: Takim[] = [
  { id: 'hazir', ad: 'Standart', o: HAZIR_OLCU },
  { id: 'siki', ad: 'Sıkı', o: oran((g, o) => (o.yon === 'dikey' ? { aralik: 2, ic: 4, kutu: 10, dikey: 0, yatay: 2, ...(g !== 'n' && { sutun: 4 }), ara: 8 } : { aralik: 8, ic: 8, yatay: g === 'l' ? 0 : 2, ara: 8 })) },
  // her kısım kendi kutusunda: araya çizgi gerekmez
  { id: 'kart', ad: 'Kartlı', o: oran((g) => (g === 'l' || g === 'k' ? { zGrup: 'gri', ara: 10 } : { ara: 10 })) },
  // Spotlight'ın ölçüleri: 36'lık ikon, kendi kutusunda; satır 56
  { id: 'buyuk', ad: 'Büyük ikon', o: oran((g, o) => (o.yon === 'dikey' ? { boy: 24, logo: 40, alan: 24, kutu: g === 'n' ? 12 : 16, aralik: 8, ara: 16 } : { zIkon: 'gri', boy: 24, logo: 36, alan: 36, aralik: 14, ic: 11, ara: 16 })) },
  { id: 'ferah', ad: 'Ferah', o: oran((g, o) => (o.yon === 'dikey' ? { aralik: 10, ic: 10, kutu: 20, dikey: 8, yatay: 12, ...(g !== 'n' && { sutun: 3 }), ara: 20 } : { aralik: 16, ic: 16, dikey: 2, yatay: g === 'l' ? 0 : 8, ara: 20 })) },
]
/** sec: seçili takım · o: şu anki ölçüler; takımınkinden ayrılmışsa değişmiş demektir · taslak: kaydedilmeden başka takıma geçilen hâl */
export type Gorunumler = { sec: string; o: Olculer; kayit: Takim[]; taslak?: Olculer }
export const ILK_GORUNUM: Gorunumler = { sec: 'hazir', o: HAZIR_OLCU, kayit: [] }
export const TASLAK = '~taslak'
export const takimlar = (x: Gorunumler): Takim[] => [...HAZIR_TAKIM, ...x.kayit, ...(x.taslak ? [{ id: TASLAK, ad: 'Kaydedilmemiş', o: x.taslak }] : [])]
const ayni = (a: Olculer, b: Olculer): boolean => GORLER.every(([g]) => (Object.keys(a[g]) as (keyof Olcu)[]).every((k) => a[g][k] === b[g][k]))
export const degisti = (x: Gorunumler): boolean => {
  const t = takimlar(x).find((y) => y.id === x.sec)
  return !t || !ayni(t.o, x.o)
}
export const kendiMi = (x: Gorunumler, id = x.sec): boolean => x.kayit.some((t) => t.id === id)
/** İkonun ve logonun boyu bütün görünümlerde aynıdır: birinde büyüyünce ötekiler de büyür */
const ortak = (o: Olculer, y: Partial<Olcu>): Olculer => Object.fromEntries(GORLER.map(([g]) => [g, { ...o[g], ...y }])) as Olculer
const boyOrtak = (o: Olculer, boy: number): Olculer => ortak(o, { boy })
export const olcuYaz = (x: Gorunumler, g: Gor, y: Partial<Olcu>): Gorunumler => {
  const o = { ...x.o, [g]: { ...x.o[g], ...y } }
  return { ...x, o: ortak(o, { ...(y.boy !== undefined && { boy: y.boy }), ...(y.logo !== undefined && { logo: y.logo }) }) }
}
/** Takım seçildi. Kaydedilmemiş değişiklik kaybolmaz: taslak olarak listede kalır */
export function takimSec(x: Gorunumler, id: string): Gorunumler {
  const t = takimlar(x).find((y) => y.id === id)
  if (!t) return x
  return { ...x, sec: id, o: t.o, ...(degisti(x) && { taslak: x.o }) }
}
/** Seçili takımın üstüne yazar; hazır takımda ve taslakta olmaz */
export const guncelle = (x: Gorunumler): Gorunumler => (kendiMi(x) ? { ...x, kayit: x.kayit.map((t) => (t.id === x.sec ? { ...t, o: x.o } : t)) } : x)
export function yeniKaydet(x: Gorunumler, id: string, ad: string): Gorunumler {
  const { taslak, ...y } = x
  // kaydedilen taslağın kendisiyse listede ikinci kez durmaz
  return { ...y, sec: id, kayit: [...x.kayit, { id, ad: ad.trim() || 'Görünüm', o: x.o }], ...(taslak && !ayni(taslak, x.o) && x.sec !== TASLAK && { taslak }) }
}
/** Silinen seçiliyse ölçüler ekranda kalmaz, standarda dönülür */
export const takimSil = (x: Gorunumler, id: string): Gorunumler => {
  const y = { ...x, kayit: x.kayit.filter((t) => t.id !== id) }
  return x.sec === id ? { ...y, sec: 'hazir', o: HAZIR_OLCU } : y
}

const nesne = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x)
const olcuOku = (x: unknown): Olculer =>
  Object.fromEntries(GORLER.map(([g]) => {
    const y = nesne(x) && nesne(x[g]) ? x[g] : {}
    const o = { ...HAZIR_OLCU[g] }
    if (typeof y.ikon === 'boolean') o.ikon = y.ikon
    if (typeof y.ad === 'boolean' && g !== 'l') o.ad = y.ad || !o.ikon
    if (g !== 'l' && YON.some(([v]) => v === y.yon)) o.yon = y.yon as Yon
    if (g !== 'l' && typeof y.doldur === 'boolean') o.doldur = y.doldur
    if (g !== 'l' && KALAN.some(([v]) => v === y.kalan)) o.kalan = y.kalan as Kalan
    if (HIZA.some(([v]) => v === y.hiza)) o.hiza = y.hiza as Hiza
    // yeri ayrıca tutulmadan önce ikonun kendisi kadardı
    if (kutuMu(g, o) && y.alan === undefined && y.boy !== undefined) o.alan = olcuSinir('alan', Number(y.boy) || o.boy)
    if (y.logo === undefined && typeof y.boy === 'number') o.logo = olcuSinir('logo', Math.max(o.logo, y.boy))
    if (VURGU.some(([v]) => v === y.vurgu)) o.vurgu = y.vurgu as Vurgu
    // otuz dördüncü sürümden önce tek arka plan vardı, bir de neyin arkasında olduğu
    if (y.zemin !== undefined || y.yer !== undefined) {
      const eski = ZEMIN.some(([v]) => v === y.zemin) ? (y.zemin as Zemin) : g === 'l' || g === 'k' || g === 'n' ? 'yok' : 'gri'
      const yer = eski === 'renk' && kutuMu(g, o) && o.ikon ? 'zIkon' : y.yer === 'grup' ? 'zGrup' : y.yer === 'oge' ? 'zOge' : y.yer === 'ikon' ? 'zIkon' : g === 'l' || g === 'k' ? 'zOge' : 'zIkon'
      for (const k of KUTULAR) o[k] = k === yer ? (eski === 'renk' && k !== 'zIkon' ? 'gri' : eski) : 'yok'
    }
    for (const k of KUTULAR) if (ZEMIN.some(([v]) => v === y[k]) && (y[k] !== 'renk' || k === 'zIkon')) o[k] = y[k] as Zemin
    for (const [k] of OLCU_AD) if (typeof y[k] === 'number' && Number.isFinite(y[k])) o[k] = olcuSinir(k, y[k])
    return [g, o]
  })) as Olculer
/** Kayıttan: bozuk ya da eksik olan hazır değerine döner */
export function gorunumOku(x: unknown): Gorunumler {
  if (!nesne(x)) return ILK_GORUNUM
  const kayit = Array.isArray(x.kayit) ? x.kayit.flatMap((t): Takim[] => (nesne(t) && typeof t.id === 'string' && typeof t.ad === 'string' ? [{ id: t.id, ad: t.ad, o: olcuOku(t.o) }] : [])) : []
  const y: Gorunumler = { sec: 'hazir', o: olcuOku(x.o), kayit, ...(nesne(x.taslak) && { taslak: olcuOku(x.taslak) }) }
  return { ...y, sec: takimlar(y).some((t) => t.id === x.sec) ? (x.sec as string) : 'hazir' }
}
/** Yirmi ikinci sürümde "genişliği doldur" ayar olmaktan çıktı, dördüncü görünümün kendisi oldu; adı gizlemek de görünüm değil ayar oldu.
 *  Dolduran ızgara Dolu'ya, doldurmayan ikon görünümü adsız Izgara'ya döner: ekranda görünen değişmez. `takas`: kısımlardaki i ile s yer değiştirir (yerayar.ts gorTakas).
 *  ikonlu: eski ikon görünümünü kullanan bir kısım var mı; yoksa Izgara hazır hâliyle, adıyla başlar */
export function doluTasi(ham: unknown, surum: number, yer: unknown, ikonlu: boolean): { gorunum: Gorunumler; takas: boolean } {
  const x = nesne(ham) ? ham : {}
  // yirmi birinci sürümden önce arka plan ve doldurmak yalnız Hızlı erişim'indi
  const y = surum < 21 && nesne(yer) && nesne(yer.genel) ? yer.genel : {}
  const al = (o: unknown, g: 'i' | 's'): Record<string, unknown> => ({ ...(nesne(o) && nesne(o[g]) ? o[g] : {}), ...(y.zemin !== undefined && { zemin: y.zemin }), ...(g === 'i' && y.doldur !== undefined && { doldur: y.doldur }) })
  const takas = al(x.o, 'i').doldur !== false && al(x.o, 's').doldur !== true
  const cevir = (o: unknown) => {
    const e = al(o, 's')
    const ic = typeof e.ic === 'number' ? e.ic : 12
    const adsiz = { sutun: 0, ...e, ad: false, ikon: true, ic: 0, kutu: Math.max(0, ic) }
    const [adli, ikon] = [al(o, 'i'), ikonlu ? adsiz : {}]
    return { ...(nesne(o) ? o : {}), ...(takas ? { i: ikon, s: adli } : { i: adli, s: ikon }) }
  }
  return { takas, gorunum: gorunumOku({ ...x, o: cevir(x.o), kayit: Array.isArray(x.kayit) ? x.kayit.map((t) => (nesne(t) ? { ...t, o: cevir(t.o) } : t)) : [], ...(nesne(x.taslak) && { taslak: cevir(x.taslak) }) }) }
}
/** Yirmi üçüncü sürümde yalnız ikon yine kendi görünümü oldu: yazısı gizlenmiş Izgara İkon'a geçer, Izgara hazır hâline döner. `takas`: kısımlardaki i, n olur (yerayar.ts gorIkon) */
export function ikonAyir(x: Gorunumler): { gorunum: Gorunumler; takas: boolean } {
  const cevir = (o: Olculer): Olculer => (o.i.ad ? o : { ...o, i: HAZIR_OLCU.i, n: { ...o.i, aralik: HAZIR_OLCU.n.aralik, doldur: false, kalan: 'bos', hiza: o.i.doldur ? HAZIR_OLCU.n.hiza : o.i.hiza } })
  return { takas: !x.o.i.ad, gorunum: { ...x, o: cevir(x.o), kayit: x.kayit.map((t) => ({ ...t, o: cevir(t.o) })), ...(x.taslak && { taslak: cevir(x.taslak) }) } }
}
/** Yirmi dördüncü sürümde ikonun boyu ortak oldu (değiştirilmiş olan hepsine geçer), Izgara'nın son sırası ortalandı. Önceden o hâlde hizanın etkisi yoktu, seçilmiş sayılmaz */
export function boyBirlestir(x: Gorunumler): Gorunumler {
  const cevir = (o: Olculer): Olculer => {
    const y = boyOrtak(o, GORLER.map(([g]) => o[g].boy).find((b) => b !== HAZIR_OLCU.l.boy) ?? HAZIR_OLCU.l.boy)
    return y.i.doldur && y.i.kalan === 'bos' ? { ...y, i: { ...y.i, hiza: 'orta' } } : y
  }
  return { ...x, o: cevir(x.o), kayit: x.kayit.map((t) => ({ ...t, o: cevir(t.o) })), ...(x.taslak && { taslak: cevir(x.taslak) }) }
}
/** Yirmi yedinci sürümde standart ölçüler iOS'un menüsüne yaklaştı: ikon 22, sırada üç kutucuk, daha geniş aralıklar. Elle değiştirilmiş ölçü ve kaydedilen görünümler olduğu gibi kalır */
const ESKI_OLCU: Record<'satir' | 'kutucuk', Partial<Record<Sayi, number>>> = { satir: { boy: 20, aralik: 10, ara: 12 }, kutucuk: { boy: 20, kutu: 14, aralik: 6, yatay: 4, sutun: 4, ara: 12 } }
export function iosTasi(x: Gorunumler): Gorunumler {
  const t = HAZIR_TAKIM.find((y) => y.id === x.sec)
  if (t && t.id !== 'hazir') return { ...x, o: t.o }
  if (!t) return x
  const o = Object.fromEntries(GORLER.map(([g]) => {
    const eski = g === 'l' || g === 'k' ? ESKI_OLCU.satir : { ...ESKI_OLCU.kutucuk, ...(g === 'n' && { kutu: 12, sutun: 0 }) }
    const y = { ...x.o[g] }
    for (const [k, v] of Object.entries(eski) as [Sayi, number][]) if (y[k] === v) y[k] = HAZIR_OLCU[g][k]
    return [g, y]
  })) as Olculer
  return { ...x, o }
}
/** Otuzuncu sürümde menü iOS'un küçük menüsüne yaklaştı: ikon 20, yazıya 8, üstte ve altta 10. Yalnız hazır değerde duranlar taşınır; elle değiştirilen ölçü ve kaydedilen görünüm kalır */
const ONCEKI_OLCU = { satir: { boy: 22, aralik: 14, ic: 12, ara: 16 }, kutucuk: { boy: 22, kutu: 16, aralik: 8, ara: 16 } }
export function sikilastir(x: Gorunumler): Gorunumler {
  const t = HAZIR_TAKIM.find((y) => y.id === x.sec)
  if (!t) return x
  if (t.id !== 'hazir') return { ...x, o: t.o }
  return { ...x, o: Object.fromEntries(GORLER.map(([g]) => {
    const once: Partial<Record<Sayi, number>> = g === 'l' || g === 'k' ? ONCEKI_OLCU.satir : { ...ONCEKI_OLCU.kutucuk, ...(g === 'n' && { kutu: 11 }) }
    const y = { ...x.o[g] }
    for (const [k, v] of Object.entries(once) as [Sayi, number][]) if (y[k] === v) y[k] = HAZIR_OLCU[g][k]
    return [g, y]
  })) as Olculer }
}
/** Yirmi sekizinci sürümde sıralar eşit bölünür oldu, Dolu'nun yazısı kalktı. Elle değiştirilmiş olan ve kaydedilen görünümler kalır */
export function dengele(x: Gorunumler): Gorunumler {
  const t = HAZIR_TAKIM.find((y) => y.id === x.sec)
  if (t && t.id !== 'hazir') return { ...x, o: t.o }
  if (!t) return x
  const { i, s } = x.o
  const eski = s.ad && s.kalan === 'kademe' && s.ic === 6 && s.dikey === 4
  return { ...x, o: { ...x.o, i: i.kalan === 'bos' && i.doldur ? { ...i, kalan: 'esit' } : i, s: eski ? { ...s, kalan: 'esit', ad: false, ic: 0, dikey: 8 } : s } }
}
/** Otuz birinci sürümde sayıya göre bölmek yalnız Dolu'nun işi oldu: Izgara sütunlarına döner. Zaten sütununda duran ve elle hizalanan kalır */
export function sutunaDon(x: Gorunumler): Gorunumler {
  const f = (o: Olculer): Olculer => (o.i.kalan === 'bos' ? o : { ...o, i: { ...o.i, kalan: 'bos', hiza: 'sol' } })
  return { ...x, o: f(x.o), kayit: x.kayit.map((t) => ({ ...t, o: f(t.o) })), ...(x.taslak && { taslak: f(x.taslak) }) }
}
/** Otuz ikinci sürümde hizalama Liste'de ve Dolu'da da geçerli oldu. Önceden ikisinde etkisi yoktu, kayıtta kalan değer seçilmiş sayılmaz */
export function hizaAc(x: Gorunumler): Gorunumler {
  const f = (o: Olculer): Olculer => ({ ...o, l: { ...o.l, hiza: HAZIR_OLCU.l.hiza }, s: { ...o.s, hiza: HAZIR_OLCU.s.hiza } })
  return { ...x, o: f(x.o), kayit: x.kayit.map((t) => ({ ...t, o: f(t.o) })), ...(x.taslak && { taslak: f(x.taslak) }) }
}
/** Otuz üçüncü sürümde Izgara'nın yazısı altında açıldı; yazısız kutular Dolu'dur, yalnız ikon İkon'dur */
export function izgaraYazili(x: Gorunumler): Gorunumler {
  const f = (o: Olculer): Olculer => (o.i.ad ? o : { ...o, i: { ...o.i, ad: true, yon: 'dikey' } })
  return { ...x, o: f(x.o), kayit: x.kayit.map((t) => ({ ...t, o: f(t.o) })), ...(x.taslak && { taslak: f(x.taslak) }) }
}
/** Otuz dördüncü sürümde logolar çizgili ikonlardan büyüdü (30), satır 44 oldu. Yalnız hazır değerde duranlar taşınır */
export function logoBuyut(x: Gorunumler): Gorunumler {
  const t = HAZIR_TAKIM.find((y) => y.id === x.sec)
  if (!t) return x
  if (t.id !== 'hazir') return { ...x, o: t.o }
  const f = (g: 'l' | 'k'): Olcu => ({ ...x.o[g], ...(x.o[g].ic === 10 && { ic: SATIR.ic }), ...(x.o[g].aralik === 8 && { aralik: SATIR.aralik }) })
  return { ...x, o: { ...x.o, l: f('l'), k: f('k') } }
}
/** kutuların renkleri saydamdır, arkasındaki cam görünür; logo renginin altında hafif olan durur */
const HAFIF = 'color-mix(in srgb,var(--ink) 7%,transparent)'
const RENKLER: Record<Zemin, string> = { yok: 'none', gri: HAFIF, renk: HAFIF, koyu: 'color-mix(in srgb,var(--ink) 16%,transparent)', vurgu: 'color-mix(in srgb,var(--acc) 30%,transparent)' }
/** Ölçüler CSS'e bu adlarla geçer (kabuk.css GÖRÜNÜMLER). Sütun sığdığı kadarsa kutunun en az eni gerekir */
export const olcuStil = (g: Gor, o: Olcu): Record<string, string | number> => {
  const en = enAz(g, o)
  const yan = kenar(g, o)
  const z = zeminOf(g, o)
  const dis = z.zGrup !== 'yok' ? HIZA_X : 0
  const hiza = { sol: 'flex-start', orta: 'center', sag: 'flex-end' }[o.hiza]
  return {
    '--g-kenar': yan + 'px',
    '--g-boy': o.boy + 'px', '--g-logo': logoBoy(o) + 'px', '--g-alan': alanBoy(o) + 'px', '--g-kap': kap(o) + 'px', '--g-yazi': o.yazi + 'px', '--g-satir': satirBoy(g, o) + 'px', '--g-yan': o.yan + 'px',
    '--z-ikon': RENKLER[z.zIkon], '--z-oge': RENKLER[z.zOge], '--z-grup': RENKLER[z.zGrup], '--g-aralik': o.aralik + 'px', '--g-ic': o.ic + 'px', '--g-dikey': o.dikey + 'px', '--g-yatay': o.yatay + 'px', '--g-grup': o.grup + 'px', '--g-ara': o.ara + 'px', '--g-en': en + 'px', '--g-say': sutunSay(g, o),
    ...(g === 'l' || o.doldur
      ? { '--g-kolon': g === 'l' ? 'minmax(0,1fr)' : `repeat(${o.sutun || 'auto-fill'},minmax(${o.sutun ? 0 : en}px,1fr))`, ...(yaslaMi(g, o) && { '--g-hiza': hiza }) }
      : { '--g-hiza': hiza, ...(o.sutun && { maxWidth: o.sutun * en + (o.sutun - 1) * o.yatay + 2 * yan, marginInline: { sol: `${dis}px auto`, orta: 'auto', sag: `auto ${dis}px` }[o.hiza] }) }),
  }
}
/** Kabın sınıfları (kabuk.css GÖRÜNÜMLER): kb-kt kutucuk · kb-adsiz, ikonsuz · kb-dar kendi eninde · kb-esit her sıra dolar · kb-yasla son sıra ortada ya da sağda · z-ikon, z-oge, z-grup rengi olan kutular · z-renk logo rengi · hv-ikon üstüne gelince ikon kutusu renklenir. İçinde ne olduğuna bakılmaz: açılan şey, işlev ve ayar aynı çizilir */
export const gorSinif = (g: Gor, o: Olcu): string => {
  const kt = kutuMu(g, o)
  const z = zeminOf(g, o)
  return `kb-g kb-g-${g}${kt ? ' kb-kt' : ''}${o.ikon ? '' : ' ikonsuz'}${o.ad ? '' : ' kb-adsiz'}${g !== 'l' && !o.doldur ? ' kb-dar' : ''}${bolunurMu(g, o) ? ' kb-esit' : yaslaMi(g, o) ? ' kb-yasla' : ''}${icHiza(g, o)}${z.zIkon === 'yok' ? '' : ' z-ikon'}${z.zOge === 'yok' ? '' : ' z-oge'}${z.zGrup === 'yok' ? '' : ' z-grup'}${z.zIkon === 'renk' ? ' z-renk' : ''}${o.vurgu === 'ikon' && o.ikon && o.ad ? ' hv-ikon' : ''}`
}
/** Seçili takımın adı; ayrıldıysa Değişti */
export const gorunumOzet = (x: Gorunumler): string => (degisti(x) ? 'Değişti' : (takimlar(x).find((t) => t.id === x.sec)?.ad ?? ''))
