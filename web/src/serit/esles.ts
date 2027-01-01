// Aramada eşleşme: büyük küçük harf ve Türkçe işaretler fark etmez ("gecmis" Geçmiş'i bulur), kelimelerin sırası da.
export const duz = (x: string): string =>
  x
    .toLocaleLowerCase('tr')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ı/g, 'i')
/** Sayfanın adı: başlığı, yoksa sitesi. */
export const sayfaAdi = (baslik: string | undefined, url: string): string => baslik?.trim() || url.replace(/^https?:\/\/(www\.)?/, '').split(/[/?#]/)[0]
/** Aranan her kelime metinlerden birinde geçiyor mu. */
export const eslesir = (q: string, ...metin: (string | undefined)[]): boolean => {
  const m = duz(metin.filter(Boolean).join(' '))
  const k = duz(q).split(/\s+/).filter(Boolean)
  return k.length > 0 && k.every((x) => m.includes(x))
}
/** Yazılan ne kadar uyuyor: 0 adın kendisi · 1 adında o sözcük var · 2 adında öyle başlayan sözcük ya da eş anlamlısı · 3 yalnız bir sözcüğün içinde geçiyor ("çık" → Açık).
 *  Birden çok sözcükte en zayıfı sayılır. */
export const uyum = (q: string, ad: string, es?: string): number => {
  const k = duz(q).trim()
  const n = duz(ad)
  if (n === k) return 0
  const nl = n.split(/\s+/)
  const el = duz(es ?? '').split(/\s+/)
  return Math.max(...k.split(/\s+/).map((x) => (nl.includes(x) ? 1 : nl.some((y) => y.startsWith(x)) || el.includes(x) ? 2 : 3)))
}
