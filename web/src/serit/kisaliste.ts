// KISAYOL LİSTELERİ: Hızlı erişim (`genel`) ve kullanıcının kendi açtığı listeler (`oz:<kimlik>`). İkisi de aynı şeyi taşır: her projeden, her ekrandan, siteden ve uygulamadan kısayol.
// Anahtarlar durum.ts'tekiyle aynıdır (`web:`, `mac:`, `kisa:`).
import { genelAcKapa, genelSimdi, genelTasi } from './durum.ts'
import { kabukSimdi, kabukYaz } from './kabuk.ts'
import { bosListe, type KisaListe } from './kisim.ts'
import { menuTasi } from './menu.ts'

const yaz = (id: string, f: (x: KisaListe) => KisaListe) => kabukYaz({ listeler: kabukSimdi().listeler.map((x) => ('oz:' + x.id === id ? f(x) : x)) })

export const listeSimdi = (id: string): string[] => (id === 'genel' ? genelSimdi() : (kabukSimdi().listeler.find((x) => 'oz:' + x.id === id)?.l ?? []))
export const listeAcKapa = (id: string, k: string): void => (id === 'genel' ? genelAcKapa(k) : yaz(id, (x) => ({ ...x, l: x.l.includes(k) ? x.l.filter((y) => y !== k) : [...x.l, k] })))
export function listeTasi(id: string, k: string, yere: string): void {
  const l = listeSimdi(id)
  if (id === 'genel') genelTasi(k, yere, l.indexOf(k) < l.indexOf(yere))
  else yaz(id, (x) => ({ ...x, l: menuTasi(x.l, k, yere) }))
}
/** Yeni boş kısım; kimliğini verir. Adı boştur, açılan ekran adını sorar; adı da içi de boş kalan görünmez (kisim.ts bosListe), bir sonrakinde silinir. */
export function listeYeni(): string {
  const listeler = kabukSimdi().listeler.filter((x) => !bosListe(x))
  const id = Date.now().toString(36)
  kabukYaz({ listeler: [...listeler, { id, ad: '', i: 'list', l: [] }] })
  return 'oz:' + id
}
/** adı, ikonu ya da çevirileri */
export const listeDegis = (id: string, y: Partial<Pick<KisaListe, 'ad' | 'i' | 'cev'>>): void => yaz(id, (x) => ({ ...x, ...y }))
export const listeSil = (id: string): void => kabukYaz({ listeler: kabukSimdi().listeler.filter((x) => 'oz:' + x.id !== id) })
