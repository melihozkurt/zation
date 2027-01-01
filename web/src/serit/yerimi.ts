// Tarayıcı kısayolları (yer imleri): herhangi bir alana bağlı olmayan düz siteler, gruplara ayrılır.
// Tarayıcıda saklanır; birden çok yerde aynı anda kullanılır (adres listesi, sekme listesi, sayfa menüsü).
import { useSyncExternalStore } from 'react'

export type YerImi = { id: string; n: string; url: string; /** içinde durduğu klasör */ kl?: string }
export type YerKlasor = { id: string; ad: string }
/** Grup nerede görünsün: tarayıcının listelerinde, genelde (Ana sayfa'nın yanında) ya da ikisinde. */
export type YerNere = 'web' | 'genel' | 'iki'
export const NERE: [YerNere, string][] = [['web', 'Tarayıcıda'], ['genel', 'Genelde'], ['iki', 'İkisinde']]
export type YerGrup = { id: string; ad: string; ogeler: YerImi[]; klasorler?: YerKlasor[]; yer?: YerNere }
/** Seçilmediyse okuma listesi geneldir, ötekiler tarayıcının. */
export const nerede = (g: YerGrup): YerNere => g.yer ?? (g.id === 'oku' ? 'genel' : 'web')

const KEY = 'zation-yerimi'
const yeniId = () => Math.random().toString(36).slice(2, 9)
const ILK: YerGrup[] = [
  {
    id: 'sik',
    ad: 'Yer imleri',
    ogeler: [
      { id: 'g', n: 'Google', url: 'https://www.google.com' },
      { id: 'w', n: 'Vikipedi', url: 'https://tr.wikipedia.org' },
      { id: 'e', n: 'Example', url: 'https://example.com' },
    ],
  },
  { id: 'oku', ad: 'Okuma listesi', ogeler: [{ id: 'm', n: 'MDN', url: 'https://developer.mozilla.org' }] },
]

const oku = (): YerGrup[] => {
  try {
    const x = JSON.parse(localStorage.getItem(KEY) || 'null')
    // eski adı Sık kullanılanlar'dı; kullanıcının verdiği ada dokunulmaz
    return Array.isArray(x) ? (x as YerGrup[]).map((g) => (g.id === 'sik' && g.ad === 'Sık kullanılanlar' ? { ...g, ad: 'Yer imleri' } : g)) : ILK
  } catch {
    return ILK
  }
}

let gruplar = oku()
const dinle = new Set<() => void>()
const yaz = (yeni: YerGrup[]) => {
  gruplar = yeni
  try {
    localStorage.setItem(KEY, JSON.stringify(yeni))
  } catch {
    /* bu oturumda kalır */
  }
  dinle.forEach((f) => f())
}

export function useYerimi(): YerGrup[] {
  return useSyncExternalStore(
    (f) => {
      dinle.add(f)
      return () => dinle.delete(f)
    },
    () => gruplar,
  )
}

const ayni = (a: string, b: string) => a.replace(/\/+$/, '') === b.replace(/\/+$/, '')
export const yerimindeMi = (url: string): boolean => gruplar.some((g) => g.ogeler.some((o) => ayni(o.url, url)))

/** Sayfayı ekler (grup verilmezse ilk gruba); zaten varsa çıkarır. */
export function yerimiAcKapa(url: string, n: string, grupId?: string): void {
  if (yerimindeMi(url)) return yaz(gruplar.map((g) => ({ ...g, ogeler: g.ogeler.filter((o) => !ayni(o.url, url)) })))
  const hedef = grupId ?? gruplar[0]?.id
  if (!hedef) return yaz([{ id: yeniId(), ad: 'Yer imleri', ogeler: [{ id: yeniId(), n, url }] }])
  yaz(gruplar.map((g) => (g.id === hedef ? { ...g, ogeler: [...g.ogeler, { id: yeniId(), n, url }] } : g)))
}

/** Sayfa bu grupta mı (Yer imleri, Okuma listesi…). */
export const gruptaMi = (url: string, grupId: string): boolean => !!gruplar.find((g) => g.id === grupId)?.ogeler.some((o) => ayni(o.url, url))
/** Yalnız o grupta ekler ya da çıkarır; öteki gruplara dokunmaz. */
export function grubaAcKapa(url: string, n: string, grupId: string): void {
  // hazır gruplardan biri kayıtta yoksa boş açılır: düğme hiç boşa basılmaz
  const ilk = ILK.find((g) => g.id === grupId)
  if (ilk && !gruplar.some((g) => g.id === grupId)) gruplar = [...gruplar, { ...ilk, ogeler: [] }]
  if (!gruplar.some((g) => g.id === grupId)) return
  yaz(
    gruplar.map((g) =>
      g.id !== grupId ? g : gruptaMi(url, grupId) ? { ...g, ogeler: g.ogeler.filter((o) => !ayni(o.url, url)) } : { ...g, ogeler: [...g.ogeler, { id: yeniId(), n, url }] },
    ),
  )
}

/** Bu sitelerden grupta olmayanları ekler; eklenen sayısını döner. */
export function yerimiEkle(l: { url: string; n: string }[], grupId = 'sik'): number {
  const g = gruplar.find((x) => x.id === grupId) ?? gruplar[0]
  if (!g) return 0
  const yeni: YerImi[] = []
  for (const x of l) if (!g.ogeler.some((o) => ayni(o.url, x.url)) && !yeni.some((o) => ayni(o.url, x.url))) yeni.push({ id: yeniId(), n: x.n, url: x.url })
  if (yeni.length) yaz(gruplar.map((x) => (x === g ? { ...x, ogeler: [...x.ogeler, ...yeni] } : x)))
  return yeni.length
}
/** Tarayıcıların dışa aktardığı yer işaretleri dosyasındaki bağlantılar (yalnız http ve https). */
export const yerimiOku = (html: string): { url: string; n: string }[] => {
  const coz = (t: string) => t.replace(/<[^>]*>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').trim()
  return [...html.matchAll(/<a\s[^>]*?href="(https?:\/\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)].map((m) => ({ url: coz(m[1]), n: coz(m[2]) || coz(m[1]) }))
}
export const yerimiAktar = (html: string): number => yerimiEkle(yerimiOku(html))

export const yerimiSil = (id: string): void => yaz(gruplar.map((g) => ({ ...g, ogeler: g.ogeler.filter((o) => o.id !== id) })))
export const yerimiAd = (id: string, n: string): void => yaz(gruplar.map((g) => ({ ...g, ogeler: g.ogeler.map((o) => (o.id === id ? { ...o, n } : o)) })))
/** Yer imini başka bir gruba taşır (grubun sonuna). */
export function yerimiTasi(id: string, grupId: string): void {
  const o = gruplar.flatMap((g) => g.ogeler).find((x) => x.id === id)
  if (!o) return
  yaz(gruplar.map((g) => ({ ...g, ogeler: g.id === grupId ? [...g.ogeler.filter((x) => x.id !== id), { ...o, kl: undefined }] : g.ogeler.filter((x) => x.id !== id) })))
}

// ---- klasörler: listenin içinde, tek kat
const grupta = (gid: string, f: (g: YerGrup) => YerGrup) => yaz(gruplar.map((g) => (g.id === gid ? f(g) : g)))
/** Yeni klasör; verilirse o site içine girer. Klasörün kimliği döner. */
export function klasorEkle(gid: string, oge?: string): string {
  const id = yeniId()
  grupta(gid, (g) => ({ ...g, klasorler: [...(g.klasorler ?? []), { id, ad: 'Yeni klasör' }], ogeler: g.ogeler.map((o) => (o.id === oge ? { ...o, kl: id } : o)) }))
  return id
}
export const klasorAd = (gid: string, id: string, ad: string): void => grupta(gid, (g) => ({ ...g, klasorler: g.klasorler?.map((k) => (k.id === id ? { ...k, ad } : k)) }))
/** Klasörü dağıtır: siteler listede kalır. */
export const klasorSil = (gid: string, id: string): void => grupta(gid, (g) => ({ ...g, klasorler: g.klasorler?.filter((k) => k.id !== id), ogeler: g.ogeler.map((o) => (o.kl === id ? { ...o, kl: undefined } : o)) }))
export const yerimiKlasor = (id: string, kl: string | undefined): void => yaz(gruplar.map((g) => ({ ...g, ogeler: g.ogeler.map((o) => (o.id === id ? { ...o, kl } : o)) })))
/** Sıralama: siteyi `yere`nin yerine (onun klasörüne) koyar; `yere` bir klasörse (`~kl/<id>`) içine alır. */
export function sirala(g: YerGrup, id: string, yere: string): YerGrup {
  const o = g.ogeler.find((x) => x.id === id)
  if (!o || yere === id) return g
  if (yere.startsWith('~kl/')) return { ...g, ogeler: g.ogeler.map((x) => (x === o ? { ...o, kl: yere.slice(4) } : x)) }
  const yer = g.ogeler.findIndex((x) => x.id === yere)
  if (yer < 0) return g
  const ogeler = g.ogeler.filter((x) => x !== o)
  ogeler.splice(yer, 0, { ...o, kl: g.ogeler[yer].kl })
  return { ...g, ogeler }
}
export const yerimiSirala = (gid: string, id: string, yere: string): void => grupta(gid, (g) => sirala(g, id, yere))
export const grupEkle = (): void => yaz([...gruplar, { id: yeniId(), ad: 'Yeni grup', ogeler: [] }])
export const grupAd = (id: string, ad: string): void => yaz(gruplar.map((g) => (g.id === id ? { ...g, ad } : g)))
export const grupYer = (id: string, yer: YerNere): void => yaz(gruplar.map((g) => (g.id === id ? { ...g, yer } : g)))
/** Grubu siler; içindekiler bir önceki (yoksa sonraki) gruba geçer. */
export function grupSil(id: string): void {
  const i = gruplar.findIndex((g) => g.id === id)
  if (i < 0 || gruplar.length < 2) return
  const hedef = gruplar[i > 0 ? i - 1 : 1].id
  const tasinan = gruplar[i].ogeler.map((o) => ({ ...o, kl: undefined }))
  yaz(gruplar.filter((g) => g.id !== id).map((g) => (g.id === hedef ? { ...g, ogeler: [...g.ogeler, ...tasinan] } : g)))
}

/** Hazır site listesi: Tarayıcı › Düzenle'de "+" ile kısayol yapılır, aramada da çıkar. */
export const ONERI: { n: string; url: string; d: string }[] = [
  { n: 'Wikipedia', url: 'https://tr.wikipedia.org', d: 'Ansiklopedi' },
  { n: 'YouTube', url: 'https://www.youtube.com', d: 'Video' },
  { n: 'GitHub', url: 'https://github.com', d: 'Kod' },
  { n: 'Google Haritalar', url: 'https://maps.google.com', d: 'Harita' },
  { n: 'Google Çeviri', url: 'https://translate.google.com', d: 'Çeviri' },
  { n: 'MDN', url: 'https://developer.mozilla.org', d: 'Web belgeleri' },
  { n: 'Hacker News', url: 'https://news.ycombinator.com', d: 'Haber' },
  { n: 'Figma', url: 'https://www.figma.com', d: 'Tasarım' },
]

/** Sitenin ana sayfasına verilmiş ad (Yer imleri'daki "Vikipedi" gibi); yoksa undefined */
export const yerAdi = (url: string): string | undefined => {
  const kok = (u: string) => {
    try {
      return new URL(u)
    } catch {
      return null
    }
  }
  const h = kok(url)?.host
  return h ? gruplar.flatMap((g) => g.ogeler).find((o) => kok(o.url)?.host === h && kok(o.url)?.pathname === '/')?.n : undefined
}
