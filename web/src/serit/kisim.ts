// KISIM: menüde açılan her yer (Geçmiş, bir proje, Görünüm…). Kullanıcının ya da bir yapay zekânın eklediği kısım da aynı kalıptadır: ikon, ad, öteki dillerde adı, içindekiler.
// Kayıt yalnız buradan geçerek okunur; eksik ya da bozuk alan hazır değerine döner, kalıba uymayan alınmaz. Saf modül: testte denenir.
import { P } from './data.ts'
import { ikonOlur } from './duzenek.ts'

export type KisaListe = { id: string; ad: string; /** ikon tablosundaki adı ya da emoji */ i?: string; /** hangi bölümde dursun (kalip.ts TURLER); yazılmayan Listeler'e girer */ bol?: string; /** öteki dillerde adı: { en: 'Work' } */ cev?: Record<string, string>; /** içindekiler: `web:`, `mac:`, `kisa:` anahtarları */ l: string[] }

/** Adın çevrilebileceği diller */
export const DILLER: [string, string][] = [['en', 'İngilizce'], ['de', 'Almanca'], ['fr', 'Fransızca'], ['es', 'İspanyolca'], ['ar', 'Arapça'], ['ru', 'Rusça']]
export const KISIM_IKON = ['list', 'star', 'heart', 'house', 'folder', 'rocket', 'zap', 'target', 'code-xml', 'terminal', 'book-open', 'notebook-pen', 'image', 'camera', 'mail', 'calendar', 'users', 'shopping-bag', 'wallet', 'sparkles', 'globe', 'building', 'laptop', 'flask-conical', 'palette', 'music', 'message-square-text'].filter((x) => Object.hasOwn(P, x))

const nesne = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x)
export function kisimOku(x: unknown): KisaListe | null {
  if (!nesne(x) || typeof x.id !== 'string' || !x.id || typeof x.ad !== 'string' || !Array.isArray(x.l)) return null
  const cev = nesne(x.cev) ? Object.fromEntries(DILLER.flatMap(([d]) => { const y = (x.cev as Record<string, unknown>)[d]; return typeof y === 'string' && y.trim() ? [[d, y]] : [] })) : {}
  return { id: x.id, ad: x.ad, ...(ikonOlur(x.i) && { i: x.i }), ...(typeof x.bol === 'string' && { bol: x.bol }), ...(Object.keys(cev).length && { cev }), l: x.l.filter((k): k is string => typeof k === 'string') }
}
export const kisimlarOku = (x: unknown): KisaListe[] => (Array.isArray(x) ? x.flatMap((y) => kisimOku(y) ?? []) : [])
/** Adı da içi de yok: açılıp bırakılmış yeni liste */
export const bosListe = (x: KisaListe): boolean => !x.ad.trim() && !x.l.length && !Object.values(x.cev ?? {}).some(Boolean)
/** Arayüzün dilindeki adı; çevrilmediyse kendi adı */
export const kisimAd = (x: KisaListe, dil = 'tr'): string => x.cev?.[dil] ?? (x.ad.trim() || 'Liste')

/** Öneriler'de en çok bu kadar kısım sabitlenir, gerisi kendiliğinden gelenlerindir */
export const SABIT_EN = 8
