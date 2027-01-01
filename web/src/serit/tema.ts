// TEMA: arka plan + malzeme + renk. Genel tema herkes içindir; "Alana özel tema" ayarı açıksa alan kendi temasını taşıyabilir (Alan.tema).
import type { Arka, HazirArka, Malzeme } from './durum.ts'

export type Mod = 'light' | 'dark' | 'sepia'
export type Tema = { arka: Arka; malzeme: Malzeme; mod: Mod }
export const ARKA_AD: Record<HazirArka, string> = { akis: 'Akış', safak: 'Şafak', gece: 'Gece', deniz: 'Deniz', orman: 'Orman', gul: 'Gül', aksam: 'Gün batımı', lavanta: 'Lavanta', kum: 'Kum', kuzey: 'Kuzey ışıkları', uzay: 'Uzay', kor: 'Kor', daglar: 'Dağlar', sehir: 'Şehir', dalgalar: 'Dalgalar', col: 'Çöl', harita: 'Harita', geometri: 'Geometrik', noktali: 'Noktalı', kareli: 'Kareli', canli: 'Canlı', yayla: 'Yayla', yaylayolu: 'Yayla yolu', lav: 'Lav', ipekmor: 'Ametist', zumrut: 'Zümrüt', okyanus: 'Okyanus', murekkep: 'Mürekkep', mercan: 'Mercan', tropik: 'Tropik', galaksi: 'Galaksi', mehtap: 'Mehtap', neon: 'Neon', orgu: 'Örgü', dokuma: 'Dokuma', akinti: 'Akıntı', telkari: 'İp sanatı', kizil: 'Kızıl dalga', kazak: 'Kazak', kilim: 'Kilim', halka: 'Halkalar', duz: 'Düz' }
export const ARKALAR = Object.keys(ARKA_AD) as HazirArka[]
const KENDI = /^kendi-[a-z0-9]{1,16}$/
export const arkaMi = (v: unknown): v is Arka => typeof v === 'string' && (Object.hasOwn(ARKA_AD, v) || KENDI.test(v))
/** Hazır görünümler: birbirine yakışan arka plan + malzeme + renk. */
export const STILLER: ({ ad: string } & Tema)[] = [
  { ad: 'Gece', arka: 'gece', malzeme: 'cam', mod: 'dark' },
  { ad: 'Koyu cam', arka: 'akis', malzeme: 'cam', mod: 'dark' },
  { ad: 'Sade koyu', arka: 'duz', malzeme: 'duz', mod: 'dark' },
  { ad: 'Açık cam', arka: 'akis', malzeme: 'cam', mod: 'light' },
  { ad: 'Şafak', arka: 'safak', malzeme: 'cam', mod: 'light' },
  { ad: 'Sade açık', arka: 'duz', malzeme: 'duz', mod: 'light' },
  { ad: 'Sepya', arka: 'duz', malzeme: 'cam', mod: 'sepia' },
  // sona eklenir: verilen kısayollar sıra numarasıyla durur
  { ad: 'Deniz', arka: 'deniz', malzeme: 'cam', mod: 'light' },
  { ad: 'Orman', arka: 'orman', malzeme: 'cam', mod: 'dark' },
  { ad: 'Gül', arka: 'gul', malzeme: 'cam', mod: 'light' },
  { ad: 'Gün batımı', arka: 'aksam', malzeme: 'cam', mod: 'light' },
  { ad: 'Lavanta', arka: 'lavanta', malzeme: 'cam', mod: 'light' },
  { ad: 'Kum', arka: 'kum', malzeme: 'cam', mod: 'sepia' },
  { ad: 'Kuzey ışıkları', arka: 'kuzey', malzeme: 'cam', mod: 'dark' },
  { ad: 'Uzay', arka: 'uzay', malzeme: 'cam', mod: 'dark' },
  { ad: 'Kor', arka: 'kor', malzeme: 'cam', mod: 'dark' },
  { ad: 'Dağlar', arka: 'daglar', malzeme: 'cam', mod: 'light' },
  { ad: 'Şehir', arka: 'sehir', malzeme: 'cam', mod: 'dark' },
  { ad: 'Dalgalar', arka: 'dalgalar', malzeme: 'cam', mod: 'dark' },
  { ad: 'Çöl', arka: 'col', malzeme: 'cam', mod: 'light' },
  { ad: 'Harita', arka: 'harita', malzeme: 'cam', mod: 'dark' },
  { ad: 'Geometrik', arka: 'geometri', malzeme: 'cam', mod: 'light' },
  { ad: 'Noktalı', arka: 'noktali', malzeme: 'cam', mod: 'dark' },
  { ad: 'Kareli', arka: 'kareli', malzeme: 'cam', mod: 'light' },
  { ad: 'Canlı', arka: 'canli', malzeme: 'cam', mod: 'dark' },
  { ad: 'Yayla', arka: 'yayla', malzeme: 'cam', mod: 'light' },
  { ad: 'Yayla yolu', arka: 'yaylayolu', malzeme: 'cam', mod: 'light' },
  { ad: 'Lav', arka: 'lav', malzeme: 'cam', mod: 'dark' },
  { ad: 'Ametist', arka: 'ipekmor', malzeme: 'cam', mod: 'dark' },
  { ad: 'Zümrüt', arka: 'zumrut', malzeme: 'cam', mod: 'dark' },
  { ad: 'Okyanus', arka: 'okyanus', malzeme: 'cam', mod: 'dark' },
  { ad: 'Mürekkep', arka: 'murekkep', malzeme: 'cam', mod: 'dark' },
  { ad: 'Mercan', arka: 'mercan', malzeme: 'cam', mod: 'light' },
  { ad: 'Tropik', arka: 'tropik', malzeme: 'cam', mod: 'light' },
  { ad: 'Galaksi', arka: 'galaksi', malzeme: 'cam', mod: 'dark' },
  { ad: 'Mehtap', arka: 'mehtap', malzeme: 'cam', mod: 'dark' },
  { ad: 'Neon', arka: 'neon', malzeme: 'cam', mod: 'dark' },
  // canlı ve çizilen (canli/)
  { ad: 'Örgü', arka: 'orgu', malzeme: 'cam', mod: 'dark' },
  { ad: 'Dokuma', arka: 'dokuma', malzeme: 'cam', mod: 'dark' },
  { ad: 'Akıntı', arka: 'akinti', malzeme: 'cam', mod: 'dark' },
  { ad: 'İp sanatı', arka: 'telkari', malzeme: 'cam', mod: 'dark' },
  { ad: 'Kızıl dalga', arka: 'kizil', malzeme: 'cam', mod: 'dark' },
  { ad: 'Kazak', arka: 'kazak', malzeme: 'cam', mod: 'dark' },
  { ad: 'Kilim', arka: 'kilim', malzeme: 'cam', mod: 'dark' },
  { ad: 'Halkalar', arka: 'halka', malzeme: 'cam', mod: 'light' },
]
/** Listede duranlar, bu sırayla: koyular, canlılar, sadeler. Ötekiler emekli: seçiliyse ya da kısayolu varsa çalışır, listede yalnız seçiliyken görünür */
export const SECKI = ['Örgü', 'Dokuma', 'Akıntı', 'İp sanatı', 'Kızıl dalga', 'Kazak', 'Kilim', 'Halkalar', 'Galaksi', 'Mehtap', 'Neon', 'Okyanus', 'Ametist', 'Lav', 'Zümrüt', 'Mürekkep', 'Kuzey ışıkları', 'Mercan', 'Tropik', 'Dağlar', 'Yayla yolu', 'Koyu cam', 'Sade koyu', 'Açık cam', 'Sade açık', 'Sepya']
/** Listede görünen hazır görünümlerin sıra numaraları */
export const gorunenStil = (secili?: Tema): number[] => {
  const l = SECKI.map((ad) => STILLER.findIndex((x) => x.ad === ad))
  const s = secili ? stilSira(secili) : -1
  return s < 0 || l.includes(s) ? l : [s, ...l]
}

/** KULLANICININ KENDİ ARKA PLANI: üç renkten ya da bir fotoğraftan. Yedek dosyasından da gelebilir; css'e girdiği için her değeri denetlenir */
export type KendiArka = { id: `kendi-${string}`; ad: string; renk: [string, string, string]; mod: 'dark' | 'light'; /** data: adresi; varsa renklerin yerine */ resim?: string }
const RENK = /^#[0-9a-f]{6}$/i
const RESIM = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/
export const kendiOku = (ham: unknown): KendiArka[] =>
  (Array.isArray(ham) ? ham : []).flatMap((o: unknown) => {
    const x = (o ?? {}) as KendiArka
    if (!KENDI.test(String(x.id)) || !Array.isArray(x.renk) || x.renk.length !== 3 || !x.renk.every((r) => RENK.test(String(r)))) return []
    return [{ id: x.id, ad: String(x.ad ?? '').slice(0, 40) || 'Arka plan', renk: x.renk, mod: x.mod === 'light' ? 'light' : 'dark', ...(typeof x.resim === 'string' && RESIM.test(x.resim) && { resim: x.resim }) }]
  })
export const kendiTema = (x: KendiArka): Tema => ({ arka: x.id, malzeme: 'cam', mod: x.mod })
export const kendiCss = (l: KendiArka[]): string =>
  l
    .map((x) => {
      const [a, b, c] = x.renk
      const z = x.resim ? `url(${x.resim}) center/cover` : `radial-gradient(75% 85% at 8% 10%,${a},transparent 74%),radial-gradient(70% 85% at 94% 14%,${b},transparent 72%),radial-gradient(90% 85% at 60% 104%,${c},transparent 76%),color-mix(in srgb,${a} 45%,${x.mod === 'dark' ? '#0b0b10' : '#ffffff'})`
      return `:root{--${x.id}:${z}}.app.arka-${x.id}>.zemin,.kb-renk .r-${x.id}{background:var(--${x.id})}.app.arka-${x.id}>.zemin::before{display:none}`
    })
    .join('\n')

export const stilSira = (t: Tema): number => STILLER.findIndex((x) => x.arka === t.arka && x.malzeme === t.malzeme && x.mod === t.mod)
export const stilAdi = (t: Tema): string => STILLER[stilSira(t)]?.ad ?? 'Özel'
/** Kayıttan okur; tanınmayan bir değer varsa tema yok sayılır. */
export function temaOku(x: unknown): Tema | undefined {
  const t = (x ?? {}) as Tema
  return arkaMi(t.arka) && ['cam', 'duz'].includes(t.malzeme) && ['light', 'dark', 'sepia'].includes(t.mod) ? { arka: t.arka, malzeme: t.malzeme, mod: t.mod } : undefined
}

/** ÇUBUK VE MENÜNÜN KENDİ TONLARI: adı ve ailesi (yazı, gölge, denetimler açık mı koyu mu). Renkleri kabuk.css'te [data-ton] */
export const CUBUK_TON = {
  siyah: ['Siyah', 'dark'], lacivert: ['Lacivert', 'dark'], orman: ['Orman', 'dark'], murdum: ['Mürdüm', 'dark'],
  buz: ['Buz', 'light'], nane: ['Nane', 'light'], gul: ['Gül', 'light'], lavanta: ['Lavanta', 'light'],
} as const satisfies Record<string, readonly [string, Mod]>
export type CubukRenk = 'sayfa' | Mod | keyof typeof CUBUK_TON
export const CUBUK_RENK: CubukRenk[] = ['sayfa', 'light', 'dark', 'sepia', ...(Object.keys(CUBUK_TON) as (keyof typeof CUBUK_TON)[])]
/** çubuğun, menünün ve sağ tık menüsünün nitelikleri; Sayfayla aynı ise hiçbiri */
export const cubukNitelik = (v: CubukRenk): { 'data-mod'?: Mod; 'data-ton'?: string } =>
  v === 'sayfa' ? {} : v in CUBUK_TON ? { 'data-mod': CUBUK_TON[v as keyof typeof CUBUK_TON][1], 'data-ton': v } : { 'data-mod': v as Mod }

/** Renk olarak seçilen ayarların (Stil, Arka plan, Çubuk ve menü rengi, alanın arka planı) örnek rengi: seçenek kimliğinden css sınıfı */
export const RENKLI = ['stil', 'arka', 'cubuk-renk', 'alan-arka']
export const ornekSinif = (kimlik: string): string => {
  const [k, v] = kimlik.split('/')
  if (v === 'sayfa' || v === 'genel') return 'r-genel'
  if (k === 'cubuk-renk') return 'c-' + v
  if (k === 'arka') return `r-${v} m-light`
  if (KENDI.test(v)) return 'r-' + v
  const t = STILLER[+v]
  return t ? `r-${t.arka} m-${t.mod}` : ''
}
