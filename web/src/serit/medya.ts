// MEDYA: hangi pencerede ne çalıyor. Saf mantık; tarayıcıya dokunan yanı medyaOlay.ts'dedir.
/** baslik: çalanın adı. sonraki: sitenin "sonraki"si var mı. an: en son ne zaman başladı ya da durdu */
export type Medya = { id: string; caliyor: boolean; baslik: string; sonraki: boolean; /** sesi, 0–100; bilinmiyorsa yok */ ses?: number; /** görüntüsü de var: küçük pencereye çıkabilir */ goruntu?: true; an: number }
export type MedyaHal = Omit<Medya, 'id' | 'an'>
/** geri, ileri: on saniye sarar */
export type MedyaIs = 'oynat' | 'onceki' | 'sonraki' | 'geri' | 'ileri'
export const SAR = 10
/** ses düğmesinin bir basışı */
export const SES_ADIM = 10
export const sesSinir = (n: number): number => Math.round(Math.max(0, Math.min(100, n)))
const sesOku = (v: unknown): { ses?: number } => (typeof v === 'number' && Number.isFinite(v) ? { ses: sesSinir(v) } : {})
const ayni = (a: MedyaHal, b: MedyaHal): boolean => a.baslik === b.baslik && a.sonraki === b.sonraki && a.ses === b.ses && a.goruntu === b.goruntu
/** durdurulan bu kadar daha düğmesini korur ki yeniden başlatılabilsin */
export const MEDYA_SURE = 6e5

/** Sayfadan gelen cevap (src-tauri/src/web.rs MEDYA_JS). Çalınacak bir şey yoksa ya da bozuksa null. */
export function medyaOku(ham: unknown): MedyaHal | null {
  let x: unknown = ham
  try {
    // sayfa yazı döner, köprü onu bir kez daha tırnaklar
    for (let i = 0; i < 2 && typeof x === 'string'; i++) x = JSON.parse(x)
  } catch {
    return null
  }
  if (!x || typeof x !== 'object') return null
  const { c, ad, s, v, g } = x as Record<string, unknown>
  return typeof c === 'boolean' ? { caliyor: c, baslik: typeof ad === 'string' ? ad.slice(0, 120) : '', sonraki: s === true, ...sesOku(v), ...(g === true && { goruntu: true as const }) } : null
}

/** Bir pencerenin yeni hâlini listeye işler. Hiç çalmamış olan girmez, süresi dolan düşer. Değişen yoksa aynı liste döner. */
export function medyaIsle(l: Medya[], id: string, y: MedyaHal | null, simdi: number): Medya[] {
  const e = l.find((m) => m.id === id)
  const kalan = l.filter((m) => (m.id !== id || !!y) && (m.caliyor || m.id === id || simdi - m.an < MEDYA_SURE))
  if (!y || (!e && !y.caliyor)) return kalan.length === l.length ? l : kalan
  if (e && e.caliyor === y.caliyor) {
    if (!y.caliyor && simdi - e.an >= MEDYA_SURE) return kalan.filter((m) => m !== e)
    if (ayni(e, y)) return kalan.length === l.length ? l : kalan
    return kalan.map((m) => (m === e ? { ...e, ...y } : m))
  }
  return [...kalan.filter((m) => m !== e), { id, ...y, an: simdi }]
}

/** Çalınacak bir şeyi olan bütün pencereler, hiç başlatılmamış olanlar da (Müzik kısmı buradan başlatır). Hiç çalmamışın `an`ı 0'dır. Değişen yoksa aynı liste döner. */
export function hazirIsle(l: Medya[], id: string, y: MedyaHal | null, simdi: number): Medya[] {
  const e = l.find((m) => m.id === id)
  if (!y) return e ? l.filter((m) => m !== e) : l
  if (e && e.caliyor === y.caliyor && ayni(e, y)) return l
  const an = (e?.caliyor ?? false) === y.caliyor ? (e?.an ?? 0) : simdi
  return e ? l.map((m) => (m === e ? { id, ...y, an } : m)) : [...l, { id, ...y, an }]
}

/** Mac'in müzik uygulamaları (src-tauri/src/muzik.rs). Pencere değildirler: kimlikleri `uyg:` ile başlar */
export const MUZIK_UYG = ['Music', 'Spotify'] as const
export type MuzikUyg = (typeof MUZIK_UYG)[number]
export const uygMu = (id: string): MuzikUyg | undefined => MUZIK_UYG.find((u) => id === 'uyg:' + u)
/** Müzik kısmında açılacak siteler */
export const MUZIK_SITE: [ad: string, url: string][] = [['YouTube Music', 'https://music.youtube.com/'], ['Spotify', 'https://open.spotify.com/'], ['Apple Music', 'https://music.apple.com/'], ['SoundCloud', 'https://soundcloud.com/']]

/** Çalanlar önce, sonra duranlar; ikisinde de tarayıcıdakiler Mac uygulamalarından önce, en son başlayan başta. ids: görünen pencereler (kilitli alandakiler yoktur) */
export const medyaSira = (l: Medya[], ids: Set<string>): Medya[] =>
  l.filter((m) => ids.has(m.id) || uygMu(m.id)).sort((a, b) => Number(b.caliyor) - Number(a.caliyor) || Number(!!uygMu(a.id)) - Number(!!uygMu(b.id)) || b.an - a.an)
/** Düğmelerin denetlediği */
export const medyaSec = (l: Medya[], ids: Set<string>): Medya | undefined => medyaSira(l, ids)[0]

/** Uygulamanın cevabı üç satırdır: hâli, "şarkı · sanatçı" ve sesi. Kapalıysa boş. */
export function muzikOku(ham: unknown): MedyaHal | null {
  if (typeof ham !== 'string' || !ham.trim()) return null
  const [hal, ad = '', ses = ''] = ham.split('\n')
  return { caliyor: hal.trim() === 'playing', baslik: ad.trim().slice(0, 120), sonraki: true, ...sesOku(/^\d+$/.test(ses.trim()) ? Number(ses) : undefined) }
}

// ---- tarayıcı önizlemesi: YouTube videosu yalnız kendi gömme adresinde açılır ve oradan denetlenir
const YT = /^https:\/\/(?:(?:www|m|music)\.youtube\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|live\/)|youtu\.be\/)([\w-]{11})(?![\w-])/
export const YT_KOK = 'https://www.youtube.com'
export function ytGomme(url: string): string | undefined {
  const v = YT.exec(url)?.[1]
  const l = /[?&]list=([\w-]+)/.exec(url)?.[1]
  return v && `${YT_KOK}/embed/${v}?enablejsapi=1${l ? '&list=' + l : ''}`
}
/** Kapatılan medya: son kapatılan pencerelerden bir şey çalmış olanlar (adlar: çalanın adı, pencere kimliğiyle) ve YouTube videoları. Gizli pencere listeye hiç düşmez */
export const kapananMedya = <P extends { id: string; kind: string; ref?: string | null }>(kapali: P[], adlar: ReadonlyMap<string, string>, kac = 5): P[] =>
  kapali.filter((p) => p.kind === 'web' && !!p.ref && (adlar.has(p.id) || !!ytGomme(p.ref))).slice(0, kac)

/** Gömülü oynatıcının kaçıncı saniyede olduğu; haberde yoksa undefined */
export function ytSaniye(ham: unknown): number | undefined {
  try {
    const n: unknown = JSON.parse(String(ham))?.info?.currentTime
    return typeof n === 'number' ? n : undefined
  } catch {
    return undefined
  }
}
/** Gömülü oynatıcının haberini var olan hâlin üstüne işler; ilgisizse aynısı döner */
export function ytOku(ham: unknown, e: MedyaHal | null): MedyaHal | null {
  if (typeof ham !== 'string') return e
  let x: { event?: string; info?: { playerState?: number; videoData?: { title?: string }; playlist?: unknown[] | null; playlistIndex?: number; volume?: number; muted?: boolean } | null }
  try {
    x = JSON.parse(ham)
  } catch {
    return e
  }
  const i = x?.info
  if (!i || typeof i !== 'object' || (x.event !== 'infoDelivery' && x.event !== 'initialDelivery')) return e
  const n = i.playerState
  const y: MedyaHal = { caliyor: e?.caliyor ?? false, baslik: e?.baslik ?? '', sonraki: e?.sonraki ?? false, ...sesOku(i.muted ? 0 : (i.volume ?? e?.ses)) }
  // 1 çalıyor, 3 bekliyor (hâli değişmez), ötekiler durdu
  if (typeof n === 'number' && n !== 3) y.caliyor = n === 1
  if (i.videoData?.title) y.baslik = i.videoData.title
  if (Array.isArray(i.playlist)) y.sonraki = i.playlist.length > 1
  return y
}
