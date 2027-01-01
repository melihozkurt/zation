// ÖNERİ: yazarken arama yerinin kendi önerileri. Seçili yere sorulur; "Hepsi"de hazır arama yerine. Gizli ve şifreli alanda hiç sorulmaz, Ayarlar'dan kapanır.
// Vikipedi dışarıdan sorulmasına izin verir. Google, YouTube ve DuckDuckGo vermez: geliştirme sunucusu bizim yerimize sorar (vite.config.ts); Mac sürümünde bunu uygulamanın kendisi yapacak.
import { useEffect, useRef, useState } from 'react'
import { araUrl, type AraYer } from './arayer.ts'

export type Oneri = { n: string; url: string }

/** Bizim yerimize sorulanlar: aramanın sitesi → sunucudaki yolu */
const VEKIL: Record<string, string> = { 'https://www.google.com/search': 'google', 'https://www.youtube.com/results': 'youtube', 'https://duckduckgo.com/': 'ddg' }

/** Yerin öneri adresi; öneri veremeyen yerde yok. vekil: bizim yerimize soran sunucu var */
export function oneriUrl(y: AraYer, q: string, vekil = !!(import.meta as { env?: { DEV?: boolean } }).env?.DEV): string | null {
  const v = VEKIL[y.url.split('?')[0]]
  if (v) return vekil ? `/oneri/${v}?q=${encodeURIComponent(q)}` : null
  const h = /^https:\/\/([a-z-]+\.wikipedia\.org)\//.exec(y.url)?.[1]
  // site ilk harfi İngilizce büyütür: "istanbul" İstanbul'u bulmaz
  const soz = h?.startsWith('tr.') ? q.replace(/^i/, 'İ') : q
  return h ? `https://${h}/w/api.php?action=opensearch&format=json&origin=*&limit=6&search=${encodeURIComponent(soz)}` : null
}
/** Gelen yanıt. Vikipedi sayfanın adresini de verir: yalnız sorulan sitenin sayfaları alınır. Ötekiler yalnız söz verir: o söz aynı yerde aranır. */
export function oneriOku(x: unknown, sorulan: string, y: AraYer): Oneri[] {
  if (!Array.isArray(x) || !Array.isArray(x[1])) return []
  const l = x[1].slice(0, 6)
  if (sorulan.startsWith('/')) return l.flatMap((n: unknown) => (typeof n === 'string' && n ? [{ n, url: araUrl(y, n) }] : []))
  if (!Array.isArray(x[3])) return []
  const kok = new URL(sorulan).origin + '/'
  return l.flatMap((n: unknown, i: number) => {
    const url: unknown = x[3][i]
    return typeof n === 'string' && typeof url === 'string' && url.startsWith(kok) ? [{ n, url }] : []
  })
}

export function useOneri(yer: AraYer | undefined, q: string): Oneri[] {
  const [gelen, setGelen] = useState<{ yer: string; q: string; l: Oneri[] } | null>(null)
  const url = yer && q ? oneriUrl(yer, q) : null
  const id = yer?.id
  const guncel = useRef(yer)
  useEffect(() => {
    guncel.current = yer
  })
  useEffect(() => {
    if (!url || !id) return
    const c = new AbortController()
    const t = setTimeout(() => {
      fetch(url, { signal: c.signal, credentials: 'omit', referrerPolicy: 'no-referrer' })
        .then((r) => (r.ok ? r.json() : null))
        .then((x: unknown) => guncel.current && setGelen({ yer: id, q, l: oneriOku(x, url, guncel.current) }))
        .catch(() => {})
    }, 180)
    return () => (clearTimeout(t), c.abort())
  }, [url, id, q])
  // yazı uzarken ya da kısalırken önceki durur: satırlar yanıp sönmez. Bambaşka bir şey yazılınca eskisi kalkar
  return url && gelen && gelen.yer === id && (q.startsWith(gelen.q) || gelen.q.startsWith(q)) ? gelen.l : []
}
