// Telefonda kaydırınca küçülmenin kararı (kucul.ts). Saf modül: testte denenir.
export type Kayma = { kucuk: boolean; /** son dönüşten beri aynı yöne gidilen yol */ yol: number }
const YETER = 28
/** dy: bu kaymanın yolu; ust: yeni yeri; kalan: altında kalan; pay: sayfanın toplam kayma payı */
export function kaymaIsle(k: Kayma, dy: number, ust: number, kalan: number, pay: number): Kayma {
  if (ust <= 4) return { kucuk: false, yol: 0 }
  // sonda lastik gibi geri dönüş ve kısa sayfalar sayılmaz: çubuk gidip gelmesin
  if (!dy || kalan <= 2 || (!k.kucuk && pay < 160)) return k
  const yol = Math.sign(dy) === Math.sign(k.yol) ? k.yol + dy : dy
  return Math.abs(yol) < YETER ? { ...k, yol } : { kucuk: yol > 0, yol }
}
