// CİHAZ GÖRÜNÜMÜ: sayfa telefon ya da tablet genişliğinde durur, kendi düzeni ona göre değişir. Saf: ölçüler ve sığdırma.
import type { Pane } from './model.ts'

export type Cihaz = 'telefon' | 'tablet'
/** değer, ad, ikon; '' olağan hâli: sayfa pencereyi doldurur */
export const CIHAZLAR: [Cihaz | '', string, string][] = [['', 'Masaüstü', 'laptop'], ['telefon', 'Telefon', 'smartphone'], ['tablet', 'Tablet', 'tablet']]
/** çubuktaki düğme: bastıkça sıradaki cihaz, sonuncudan sonra masaüstü */
export const siradakiCihaz = (v?: Cihaz): Cihaz | undefined => CIHAZLAR[(CIHAZLAR.findIndex(([x]) => x === (v ?? '')) + 1) % CIHAZLAR.length][0] || undefined
export const CIHAZ_OLCU: Record<Cihaz, [number, number]> = { telefon: [390, 844], tablet: [820, 1180] }
export const cihazMi = (x: unknown): x is Cihaz => x === 'telefon' || x === 'tablet'

/** Sayfa cihazın genişliğinde kalır; pencere darsa bütünüyle küçülür, kısaysa yalnız boyu kısalır. */
export function cihazSig(c: Cihaz, en: number, boy: number): { w: number; h: number; olcek: number } {
  const [w, h] = CIHAZ_OLCU[c]
  const olcek = Math.min(1, en / w)
  return { w, h: Math.min(h, Math.round(boy / olcek)), olcek }
}
/** içinde gerçek bir sayfa olan pencereler: siteler ve projenin canlı Board'u */
export const cihazOlur = (p: Pane, bos: string, board: boolean): boolean => (p.kind === 'web' ? p.ref !== bos : p.kind === 'proj' && p.pt === 2 && board)

/** Çubukta tam adres: başındaki https:// ve sondaki / yazılmaz, Türkçe harfler okunur durur */
export function tamAdres(u: string): string {
  const y = u.replace(/^https?:\/\//, '').replace(/\/$/, '')
  try {
    return decodeURI(y)
  } catch {
    return y
  }
}
