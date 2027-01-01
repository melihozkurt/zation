// ARAMA YERLERİ: yazılanın nerede aranacağı. Hepsi, İşlevler ve Pencereler Zation'ın içindedir; ötekiler sitelerdir (Google, Vikipedi…), kullanıcı ekler ve çıkarır.
// Yazarken "!v kedi" ya da "kedi !v" Vikipedi'de arar. Saf modül: testte denenir.

/** url: arananın yeri %s */
export type AraYer = { id: string; ad: string; k: string; url: string }

export const HAZIR_YER: AraYer[] = [
  { id: 'google', ad: 'Google', k: 'g', url: 'https://www.google.com/search?igu=1&q=%s' },
  { id: 'vikipedi', ad: 'Vikipedi', k: 'v', url: 'https://tr.wikipedia.org/w/index.php?search=%s' },
  { id: 'youtube', ad: 'YouTube', k: 'yt', url: 'https://www.youtube.com/results?search_query=%s' },
  { id: 'harita', ad: 'Haritalar', k: 'h', url: 'https://www.google.com/maps/search/%s' },
  { id: 'github', ad: 'GitHub', k: 'gh', url: 'https://github.com/search?q=%s' },
  { id: 'ddg', ad: 'DuckDuckGo', k: 'd', url: 'https://duckduckgo.com/?q=%s' },
]
/** YAPAY ZEKÂLAR, hazır liste: yazılan soru olarak gider. Kullanıcı adını, kısaltmasını, adresini değiştirir, ekler, kaldırır (kabuk ayarı yzler); site oturumu kullanıcınındır */
export const YZ_YER: AraYer[] = [
  { id: 'chatgpt', ad: 'ChatGPT', k: 'gpt', url: 'https://chatgpt.com/?q=%s' },
  { id: 'claude', ad: 'Claude', k: 'cl', url: 'https://claude.ai/new?q=%s' },
  { id: 'perplexity', ad: 'Perplexity', k: 'px', url: 'https://www.perplexity.ai/search?q=%s' },
  { id: 'googleai', ad: 'Google Yapay Zekâ', k: 'ai', url: 'https://www.google.com/search?igu=1&udm=50&q=%s' },
]
export const yzlerOf = (l: AraYer[] | undefined): AraYer[] => (l?.length ? l : YZ_YER)
/** Sorusuz adresi: sitenin kendisi */
export const yzKok = (x: AraYer): string => {
  const k = x.url.replace(/[?&][^=&?#]+=%s/, '')
  return k.includes('%s') ? new URL(k.replaceAll('%s', '')).origin : k
}
/** Yazılan adres: sorunun yeri belliyse taşır, yalnız siteyse site olduğu gibi açılır (Google'da aranmaz) */
export const yzUrl = (ham: string): string | null => {
  const y = yerUrl(ham)
  if (!y || !y.startsWith(SITEDE)) return y
  const s = ham.trim()
  return /^https?:/i.test(s) ? s : 'https://' + s
}
/** Adres bir yapay zekânın sitesi mi. Google'da arama değil, yapay zekâ kipi */
export const yzOf = (url: string | null | undefined, l: AraYer[]): AraYer | undefined => {
  if (!url || !URL.canParse(url)) return undefined
  const u = new URL(url)
  const ev = (h: string) => h.replace(/^www\./, '')
  return l.find((x) => {
    const k = new URL(yzKok(x))
    return ev(k.hostname) === ev(u.hostname) && (k.searchParams.get('udm') ?? '') === (k.searchParams.has('udm') ? (u.searchParams.get('udm') ?? '') : '')
  })
}
/** Sitesinde sesli konuşma olanlar. Dışarıdan başlatılamaz: sitesi açılır, konuşma orada başlar */
export const YZ_KONUSUR = ['chatgpt', 'claude', 'perplexity']
export const yzMi = (id: string | undefined, l: AraYer[]): boolean => l.some((x) => x.id === id)
export const yzHazir = (id: string, l: AraYer[]): AraYer => l.find((x) => x.id === id) ?? l[0]
/** Sorular siteye değil Zation'ın kendi sohbetine (sohbet.ts) gidiyorsa kabuk ayarındaki yzYer budur */
export const SOHBET_YER = 'sohbet'
/** Zation'ın içi; kısaltmaları değişmez */
export const IC_YER = [
  { id: 'hepsi', ad: 'Hepsi', k: '', i: 'search' },
  { id: 'islev', ad: 'İşlevler', k: 'i', i: 'cizgi-2' },
  { id: 'pencere', ad: 'Pencereler', k: 'p', i: 'pencereler' },
  { id: 'alan', ad: 'Alanlar', k: 'a', i: 'alanlar' },
  { id: 'kisim', ad: 'Kısımlar', k: 'ks', i: 'library' },
  { id: 'proje', ad: 'Projeler', k: 'pr', i: 'folder' },
  { id: 'mac', ad: 'Bilgisayar', k: 'bu', i: 'laptop' },
  { id: 'site', ad: 'Siteler', k: 's', i: 'star' },
  { id: 'gecmis', ad: 'Geçmiş', k: 'ge', i: 'history' },
  { id: 'indir', ad: 'İndirilenler', k: 'in', i: 'arrow-down' },
  { id: 'kapali', ad: 'Son kapatılanlar', k: 'ka', i: 'undo-2' },
  { id: 'sohbet', ad: 'Sohbetler', k: 'so', i: 'message-circle' },
]
/** SONUÇLARIN SIRASI: Hepsi'nde aranırken neyin önce geleceği. Kullanıcı sıralar; hazır sıra budur. "web" web aramasıdır (ve önerileri), hep çıkar; "yz" aynı sözü yapay zekâya sorar. */
export const ARA_SIRA = ['pencere', 'alan', 'kisim', 'proje', 'mac', 'site', 'gecmis', 'indir', 'kapali', 'sohbet', 'islev', 'web', 'yz']
/** Kayıttaki sıra: tanınmayan düşer, eksik olan (yeni eklenen tür) web'den hemen önce girer */
export function araSirala(kayit: string[]): string[] {
  const l = [...new Set(kayit)].filter((x) => ARA_SIRA.includes(x))
  if (!l.includes('web')) l.push('web')
  l.splice(l.indexOf('web'), 0, ...ARA_SIRA.filter((x) => x !== 'yz' && !l.includes(x)))
  return l.includes('yz') ? l : [...l, 'yz']
}
/** Bir aramada türlerin sırası: yazılana en iyi uyan tür öne geçer (esles.ts uyum), eşitlerde kullanıcının sırası korunur. Web'in önüne ve ardına konanlar yerinde kalır. */
export function sonucSira(sira: string[], puan: (id: string) => number): string[] {
  const w = sira.indexOf('web')
  const diz = (l: string[]) => [...l].sort((a, b) => puan(a) - puan(b))
  return [...diz(sira.slice(0, w)), 'web', ...diz(sira.slice(w + 1))]
}
export type AraAyar = { araSira: string[]; araKapali: string[]; araProje: Record<string, boolean>; araYeni: boolean }
/** Tür Hepsi'nde çıkar mı */
export const araAcik = (a: AraAyar, id: string): boolean => id === 'web' || !a.araKapali.includes(id)
/** Proje aramada çıkar mı: elle seçilmediyse yeni projelerin ayarı geçerlidir */
export const projeAcik = (a: AraAyar, id: string): boolean => a.araProje[id] ?? a.araYeni
/** Yeni projelerin ayarı değişince var olanlar olduğu gibi kalır */
export const yeniProje = (a: AraAyar, projeler: string[], v: boolean): Partial<AraAyar> => ({ araYeni: v, araProje: { ...a.araProje, ...Object.fromEntries(projeler.map((p) => [p, projeAcik(a, p)])) } })
/** Projenin bir şeyi hangi projenindir: is/st/proj/pin/2 → proje:st:pin · is/st/tool/x → arac:st */
export const komProje = (id: string): string => {
  const [, fm, tur, ref] = id.split('/')
  return tur === 'proj' ? `proje:${fm}:${ref}` : 'arac:' + fm
}

/** Komutun içinde durduğu proje ya da site listesi (Arama kısmında açılıp kapanan, sıralanan satır) */
export const icYer = (id: string): string => (id.startsWith('is/') ? komProje(id) : id.startsWith('genel/') ? 'genel' : id.startsWith('yer/') ? 'yer:' + id.split('/')[1] : '')
/** Kullanıcının verdiği sıra; sonradan eklenen sonda */
export const icSirala = (kayit: string[], l: string[]): string[] => [...kayit.filter((x) => l.includes(x)), ...l.filter((x) => !kayit.includes(x))]

/** Bütün yerler, Tab'ın gezdiği sırayla: hepsi, siteler, Zation'ın içi */
export const butunYerler = (l: AraYer[]) => [IC_YER[0], ...l, ...IC_YER.slice(1)]
/** Bir yerin birden çok kısaltması olabilir, virgülle: "yt, tube" */
export const kisaltmalar = (k: string): string[] => k.toLocaleLowerCase('tr').split(/[\s,!]+/).filter(Boolean)
/** Satırda ve yazılırken görünen hâli: "!yt, !tube". Ünlemi kullanıcı yazmaz; virgülden ya da boşluktan sonra yenisi başlar */
export const kisaltmaYaz = (k: string): string => {
  const l = kisaltmalar(k).map((x) => '!' + x).join(', ')
  return l && /[\s,]$/.test(k) ? l + ', ' : l
}

/** Adres yazılıp aranacak söz bu sitede aranırken yazılan deneme sözüyse yeri bulunur */
export const DENEME = 'zation'

export const yerlerOf = (l: AraYer[] | undefined): AraYer[] => (l?.length ? l : HAZIR_YER)
/** Sitelerle birlikte yapay zekâlar: yazının gidebileceği her yer. Kullanıcının kısaltması öne geçsin diye onunkiler başta */
export const tumSite = (l: AraYer[] | undefined, yz: AraYer[] | undefined): AraYer[] => [...yerlerOf(l), ...yzlerOf(yz)]
/** Yerin adı */
export const araYerAdi = (id: string, l: AraYer[]): string => [...IC_YER, ...l].find((x) => x.id === id)?.ad ?? ''
/** Web araması hazırda nereye gider */
export const hazirYer = (l: AraYer[], id: string): AraYer => l.find((x) => x.id === id) ?? l[0]
export const araUrl = (y: AraYer, q: string): string => y.url.replaceAll('%s', encodeURIComponent(q))

/** Yazının başında ya da sonunda "!kısaltma". yer: bulunan (yoksa boş), kalan: aranacak, k: yazılan kısaltma */
export function bangOku(q: string, l: AraYer[]): { yer?: string; kalan: string; k: string } | null {
  const y = q.trim()
  const m = /^!(\S*)\s*(.*)$/su.exec(y)
  const n = m ? null : /^(.*\S)\s+!(\S*)$/su.exec(y)
  if (!m && !n) return null
  const k = (m ? m[1] : n![2]).toLocaleLowerCase('tr')
  return { k, kalan: (m ? m[2] : n![1]).trim(), yer: [...l, ...IC_YER].find((x) => kisaltmalar(x.k).includes(k))?.id }
}

/** Yapıştırılan adres: %s varsa odur; deneme sözü geçiyorsa yeri odur; yoksa o site Google'da aranır. Geçersizse null. */
export function yerUrl(ham: string): string | null {
  const s = ham.trim()
  if (!s || /\s/.test(s)) return null
  const tam = /^[a-z][a-z0-9+.-]*:/i.test(s) && !/^[^/]+:\d+(\/|$)/.test(s) ? s : 'https://' + s
  let u: URL
  try {
    u = new URL(tam.replaceAll('%s', 'ARANAN'))
  } catch {
    return null
  }
  if (!/^https?:$/.test(u.protocol) || u.username || !(u.hostname.includes('.') || u.hostname === 'localhost') || u.hostname.toLowerCase().includes('aranan')) return null
  if (tam.includes('%s')) return tam
  const i = tam.toLowerCase().lastIndexOf(DENEME)
  if (i > tam.indexOf(u.host.toLowerCase()) + u.host.length) return tam.slice(0, i) + '%s' + tam.slice(i + DENEME.length)
  return `${SITEDE}${encodeURIComponent(u.hostname.replace(/^www\./, '') + ' ')}%s`
}
/** Yalnız sitesi yazılan yerde aramayı Google yapar */
const SITEDE = 'https://www.google.com/search?igu=1&q=site%3A'

/** l: bütün siteler ve yapay zekâlar (tumSite). İstenen kısaltmalardan başkasında olmayanlar; hiç kalmazsa addan boş bir tane */
export function bosKisaltma(ad: string, istenen: string, l: AraYer[], id = ''): string {
  const dolu = new Set([...IC_YER, ...l.filter((x) => x.id !== id)].flatMap((x) => kisaltmalar(x.k)))
  const olan = [...new Set(kisaltmalar(istenen))].filter((x) => !dolu.has(x))
  if (olan.length) return olan.join(', ')
  const tam = ad.toLocaleLowerCase('tr').replace(/[\s!,]/g, '') || 'a'
  const bos = [1, 2, 3].map((n) => tam.slice(0, n)).find((x) => !dolu.has(x))
  if (bos) return bos
  for (let n = 2; ; n++) if (!dolu.has(tam.slice(0, 2) + n)) return tam.slice(0, 2) + n
}
/** Yerin logosu hangi siteden: aynı siteden iki yer varsa (Google, Haritalar) logo ilkinindir, ötekinin kendi simgesi kalır. */
export function araLogo(id: string, l: AraYer[]): string | undefined {
  const kok = (y: AraYer) => (URL.canParse(y.url) ? new URL(y.url).origin : '')
  const y = l.find((x) => x.id === id)
  return y && kok(y) && l.find((x) => kok(x) === kok(y)) === y ? kok(y) : undefined
}
