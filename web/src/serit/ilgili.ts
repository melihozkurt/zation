// ÖNDEKİNİN KISMI: menüde aşağı kaydırınca öndeki pencereyle ilgili kısım gelir. Projede onun ekranları, terminalde terminaller, sitede tarayıcının işleri. Saf modül: testte denenir.
import type { Pane } from './model.ts'

/** Uygun kısımlar, en yakını başta; notta, görev listesinde ve boş pencerede yoktur: orada son açılan kısım gelir */
export function ilgiliKisimlar(p: Pick<Pane, 'kind' | 'fm' | 'ref'> | undefined): string[] {
  switch (p?.kind) {
    case 'proj':
      return [`proje:${p.fm}:${p.ref}`, `arac:${p.fm}`]
    case 'tool':
      return [`arac:${p.fm}`]
    case 'term':
      return ['term']
    case 'sohbet':
      return ['yz']
    case 'web':
      // tarayıcının parçaları tek kısımsa o, ayrıysa sayfanın işleri
      return ['gr:web', 'pr:sayfa']
    case 'mac':
      return ['mac', 'uyg']
    default:
      return []
  }
}
