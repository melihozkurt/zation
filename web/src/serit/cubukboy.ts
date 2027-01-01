// ÇUBUĞUN BOYU VE ADI: firmanın adı nerede yazar, çubuk ne kadar yüksektir. Saf modül: testte denenir.
import type { Bolme } from './duzenek.ts'
import type { Gorunumler } from './gorunumler.ts'

/** menüdeki satırların yazısı */
export const MENU_YAZI = 17
type CubukKayit = { firmaYer: FirmaYer; cubukBoyu: CubukBoyu; cubukIkon: number; cubukYazi: number; gorunum: Gorunumler }
/** Çubukta firmanın adı, pencerenin adına göre nerede */
export type FirmaYer = 'yok' | 'yan' | 'alt' | 'ust'
export const FIRMA_YER: [FirmaYer, string][] = [['alt', 'Adın altında'], ['ust', 'Adın üstünde'], ['yan', 'Adın yanında'], ['yok', 'Gizli']]
/** önceden iki anahtardı: göster ve üstte göster */
export const firmaOku = (x: { firmaYer?: unknown; firma?: unknown; firmaUst?: unknown }): FirmaYer => FIRMA_YER.find(([v]) => v === x.firmaYer)?.[0] ?? (x.firma === false ? 'yok' : x.firmaUst === true ? 'ust' : 'alt')
/** ÇUBUĞUN BOYU: [yükseklik, ikon]. Ortada ad ile firma iki satırdır (20 + 14); üstünde ve altında kalan 10 ile harflerin kendi payı, ikonun çevresindeki 14'le aynı görünür. Küçükte (hazır) ikon menününkidir */
export type CubukBoyu = 'kucuk' | 'orta' | 'buyuk'
export const CUBUK_BOYU: [CubukBoyu, string][] = [['kucuk', 'Küçük'], ['orta', 'Orta'], ['buyuk', 'Büyük']]
const BOYLAR: Record<CubukBoyu, [boy: number, ikon: number]> = { kucuk: [44, 0], orta: [54, 26], buyuk: [60, 30] }
/** önceden tek anahtardı: iki satıra göre büyüt */
export const cubukBoyuOku = (x: { cubukBoyu?: unknown; cubukFerah?: unknown }): CubukBoyu => CUBUK_BOYU.find(([v]) => v === x.cubukBoyu)?.[0] ?? (x.cubukFerah === true ? 'buyuk' : 'kucuk')
/** Elle seçilen ikon ve yazı boyu öne geçer */
export const cubukBoy = (kb: CubukKayit): { boy: number; ikon: number; yazi: number } => {
  const [boy, ikon] = BOYLAR[kb.cubukBoyu]
  return { boy, ikon: kb.cubukIkon || ikon || kb.gorunum.o.l.boy, yazi: kb.cubukYazi || MENU_YAZI }
}

/** Çubuğun sağındaki kısayolların adları yazılsın mı: hepsi sığıyorsa hepsi, sığmıyorsa hiçbiri. yer: adlara kalan en */
export const adEn = (ad: string): number => Math.ceil(ad.length * 8.4) + 8
export const adlarSigar = (adlar: string[], yer: number): boolean => adlar.length > 0 && adlar.every((x) => x.length <= 12) && adlar.reduce((n, x) => n + adEn(x), 0) <= yer

/** İKİNCİ SATIR: öndeki pencerenin işlevleri (kendi sayfaları ve sağdaki gruplar) çubuğun hemen üstünde aynı stilde bir satırda, ekranın üstünde ya da çubuğun sağında durur. Çubukta kullanıcının kısayolları kalır */
export type IslevYeri = 'satir' | 'ust' | 'alt'
export const ISLEV_YERI: [IslevYeri, string][] = [['satir', 'Çubuğun üstünde'], ['ust', 'Ekranın üstünde'], ['alt', 'Çubukta']]
/** ikinci satırdaki düğmelerin zemini: yok (yüzer) · her birinin kendi dairesi · grubun kutusu */
export type IslevKutu = 'yok' | 'tek' | 'grup'
export const ISLEV_KUTU: [IslevKutu, string][] = [['yok', 'Yok'], ['tek', 'Tek tek'], ['grup', 'Grup']]
/** ikinci satırda yazılı sekmeler: pencereler ya da alanlar arasında adına basarak geçilir */
export type UstSekme = 'yok' | 'pencere' | 'alan'
export const UST_SEKME: [UstSekme, string][] = [['yok', 'Yok'], ['pencere', 'Pencereler'], ['alan', 'Alanlar']]
/** surum 34 ve öncesinde satır ekranın üstündeydi ve kutusuzdu: çubuğun üstüne iner, çubukla aynı kutuyu alır */
export const islevYeriOku = (x: { islevYeri?: unknown; islevKutu?: unknown; ustSekme?: unknown; surum?: number }): { islevYeri: IslevYeri; islevKutu: IslevKutu; ustSekme: UstSekme } => {
  const eski = (x.surum ?? 0) < 35
  const yer = ISLEV_YERI.find(([v]) => v === x.islevYeri)?.[0] ?? 'satir'
  const kutu = ISLEV_KUTU.find(([v]) => v === x.islevKutu)?.[0] ?? 'grup'
  return { islevYeri: eski && yer === 'ust' ? 'satir' : yer, islevKutu: eski && kutu === 'yok' ? 'grup' : kutu, ustSekme: UST_SEKME.find(([v]) => v === x.ustSekme)?.[0] ?? 'yok' }
}
type SatirAyar = { acik: boolean; alt: boolean; islevYeri: IslevYeri; alternatif: string }
/** telefon boyu: ikinci satır hep ekranın üstündedir, altta çubuğun kendisi kalır */
export const telefonMu = (): boolean => (globalThis as { matchMedia?: (q: string) => { matches: boolean } }).matchMedia?.('(max-width: 760px)').matches === true
/** işlevlerin kendi satırı var mı: yalnız çubuk alttayken vardır */
export const ayriSatirMi = (kb: SatirAyar): boolean => kb.acik && kb.alt && (kb.islevYeri !== 'alt' || telefonMu()) && !kb.alternatif
/** o satır ekranın üstünde mi */
export const ustSatirMi = (kb: SatirAyar): boolean => ayriSatirMi(kb) && (kb.islevYeri === 'ust' || telefonMu())

/** ikinci satırın solundaki pencere düğmeleri, sırasıyla; yalnız ikon. Yan menü yalnız uygulamanın yan menüsü varsa durur. Büyüt ve Küçült iki ayrı düğmedir: o an işe yaramayanı soluk durur, hiçbiri yerinden oynamaz */
export const PEN_DUGME = ['yanmenu', 'boyut', 'buyut', 'kucult', 'sabitle', 'bol']
/** Yeni araç bir kez emojinin (ya da `yan`ın) yanına konur; kaldırılırsa geri gelmez */
const aracEkle = (l: Bolme[], id: string, yan: string[], sinir: number): Bolme[] => {
  if (l.some((g) => g.l.includes(id))) return l
  const hedef = l.find((g) => yan.some((x) => g.l.includes(x))) ?? l.find((g) => g.id === 'arac')
  const once = yan.find((x) => hedef?.l.includes(x)) ?? ''
  return l.map((g) => (g === hedef && g.l.length < sinir ? { ...g, l: g.l.toSpliced(g.l.indexOf(once) + 1 || g.l.length, 0, id) } : g))
}
/** Medya'nın düğmesi sağda, medya düğmelerinin başındadır (kırkıncı sürüm): soldaki bir kez kalkar */
export const muzikAl = (l: Bolme[], surum = 0): Bolme[] => (surum > 39 || !l.some((g) => g.l.includes('b:muzik')) ? l : l.map((g) => ({ ...g, l: g.l.filter((x) => x !== 'b:muzik') })))
/** Sunum otuz dokuzuncu sürümde kısım oldu: başlatan düğme kısmını açar */
export const sunumEkle = (l: Bolme[], surum = 0, sinir = 6): Bolme[] =>
  surum > 38 ? l : aracEkle(l.map((g) => (g.l.includes('sunum') ? { ...g, l: g.l.map((x) => (x === 'sunum' ? 'b:sunum' : x)) } : g)), 'b:sunum', ['emoji'], sinir)
