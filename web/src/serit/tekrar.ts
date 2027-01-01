// ÖNERİLER: menüde pencerelerin altında, yeniden açmak isteyebileceğin birkaç şey: son kapatılan pencereler, son girilen siteler, sohbetler ve projeler. İşlevler, ayarlar ve kayıtlar (Geçmiş…) önerilmez.
// Aynı şey bir kez çıkar, zaten açık olan ve Hızlı erişim'de duran çıkmaz; elle sabitlenen hep durur. Saf modül: testte denenir.
import type { Pane } from './model.ts'

/** id: komutu · hedef: neyi açtığı; aynı yere götürenlerin hedefi aynıdır */
export type Aday = { id: string; hedef: string }

const adres = (u: string): string => u.replace(/#.*$/, '').replace(/\/$/, '')
/** Pencerenin götürdüğü yer. Proje penceresi, menüdeki proje kısmıyla aynı yerdir */
export const paneHedef = (p: Pick<Pane, 'kind' | 'ref' | 'fm'>): string =>
  p.kind === 'web' ? 'web:' + adres(p.ref ?? '') : p.kind === 'proj' ? `proje:${p.fm}:${p.ref}` : p.kind === 'tool' ? `tool:${p.fm}:${p.ref}` : p.kind === 'mac' ? `mac:${p.ref}` : p.kind === 'term' ? 'term' : `${p.kind}:${p.ref ?? ''}`
/** Hızlı erişim'deki kısayolun götürdüğü yer (durum.ts genel); projenin içindeki sayfa projenin kendisi değildir */
export const kisaHedef = (k: string, fm: string): string => {
  if (k.startsWith('web:')) return 'web:' + adres(k.slice(4))
  if (!k.startsWith('kisa:')) return k
  const [, tur, ref, firma, sayfa] = k.split(':')
  return sayfa ? k : `${tur === 'proj' ? 'proje' : tur}:${firma || fm}:${ref}`
}

/** Sabitlenenler hep başta, açık olsalar ve sayıya sığmasalar da. Gerisi puanla: listesinde ne kadar öndeyse o kadar çok; birkaç kez kapatılan ya da birden çok listede olan öne geçer.
 *  Her liste en yenisi başta gelir */
export function onerilen(sabit: Aday[], listeler: Aday[][], olmaz: Set<string>, kac: number): string[] {
  if (!kac) return []
  const m = new Map<string, { id: string; puan: number; sira: number }>()
  const koy = (a: Aday, puan: number) => {
    const y = m.get(a.hedef)
    if (y) y.puan += puan
    else m.set(a.hedef, { id: a.id, puan, sira: m.size })
  }
  sabit.forEach((a, i) => koy(a, 100 - i))
  const basta = m.size
  for (const l of listeler) l.forEach((a, i) => !olmaz.has(a.hedef) && koy(a, 1 / (i + 2)))
  return [...m.values()].sort((a, b) => b.puan - a.puan || a.sira - b.sira).slice(0, Math.max(kac, basta)).map((x) => x.id)
}

/** Site ziyaretlerinden önerilecekler: her siteden yalnız son girilen sayfa */
export const siteBasina = (l: Aday[]): Aday[] => {
  const gorulen = new Set<string>()
  return l.filter((a) => {
    const h = a.hedef.replace(/^web:https?:\/\/(www\.)?/, '').split(/[/?]/)[0]
    return !gorulen.has(h) && gorulen.add(h)
  })
}
/** Açılan bir şeyin kısayol anahtarı (durum.ts genel), Öneriler'de böyle sabitlenir */
export const anahtarMi = (k: string): boolean => /^(web|mac|kisa):/.test(k)
/** Hedeften anahtar: kapatılan ya da açık bir pencere de sabitlenebilsin */
export const hedefAnahtar = (h: string): string | undefined => {
  if (h.startsWith('web:') || h.startsWith('mac:')) return h
  const [tur, fm, ref] = h.split(':')
  return (tur === 'proje' || tur === 'tool') && fm && ref ? `kisa:${tur === 'proje' ? 'proj' : 'tool'}:${ref}:${fm}` : undefined
}
/** Anahtarın kalıcı komutu: sabitlemesi kalksa da çubuktaki yeri ve kısayolu çalışır */
export const anahtarKom = (k: string): string => {
  if (k.startsWith('web:')) return 'gecmis/' + k.slice(4)
  if (k.startsWith('mac:')) return 'mac/' + k.slice(4)
  const [, tur, ref, fm, ...yer] = k.split(':')
  return ['is', fm, tur, ref, ...yer].join('/')
}
