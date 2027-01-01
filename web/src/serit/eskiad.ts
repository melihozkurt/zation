// ESKİ KISIMLAR: başka bir kısmın içine giren kısımların kimliği kayıtlarda (sıra, menüdeki yer, çubuk, kısayol, ikon) yenisine çevrilir. Saf modül: testte denenir.
// Çalıştıklarım, Projeler oldu; yapay zekâ modu Yapay zekâ kısmıdır; Firma ayarları firmanın kendi sayfasına girdi.
const yeniAd = (x: string): string => x.replace(/^((?:is:)?(?:b:)?)calistigim$/, '$1projeler').replace(/^is:yz-mod$/, 'yz').replace(/^((?:is:)?(?:b:)?)fayar:(\w+)$/, '$1arac:$2')

/** Kaydın içindeki bütün eski kimlikler: aynı listede yenisi zaten varsa ikinci kez yazılmaz, ayarda yenisininki kalır */
export function eskiAd<X>(x: X): X {
  if (typeof x === 'string') return yeniAd(x) as X
  if (Array.isArray(x)) {
    const y = x.map(eskiAd)
    return y.filter((z, i) => z === x[i] || typeof z !== 'string' || (!x.includes(z) && y.indexOf(z) === i)) as X
  }
  if (!x || typeof x !== 'object') return x
  const y: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(x)) {
    const n = yeniAd(k)
    if (n !== k && Object.hasOwn(x, n)) {
      // ikisinin de kısayolu varsa ikisi de çalışır
      const o = (x as Record<string, unknown>)[n]
      if (Array.isArray(v) && Array.isArray(o)) y[n] = [...o, ...v]
      continue
    }
    if (!Object.hasOwn(y, n)) y[n] = eskiAd(v)
  }
  return y as X
}
