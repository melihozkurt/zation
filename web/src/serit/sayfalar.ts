// Öndeki şeyin kendi komutları (sayfaları, site işlemleri, Mac uygulamasının komutları).
import { PT, T } from './data.ts'
import { macKomut } from './macPencere.ts'
import { BASLA, info, type Action, type Pane } from './model.ts'
import { CIHAZLAR, siradakiCihaz } from './cihaz.ts'
import { disariAc, kopyala, linkOf, okumaAc, yapistir, yenile } from './sayfa.ts'
import { pipAc, videolu } from './medyaOlay.ts'
import { yerimiAcKapa, yerimindeMi } from './yerimi.ts'

/** kısayolları uygulama başına gizlemek için anahtar: siteler tek anahtar, uygulamalar kendi kimliğiyle */
export const uygKey = (p: Pane) => (p.kind === 'web' ? 'web' : `${p.kind}:${p.ref ?? ''}`)

export type Sayfa = { id: string; n: string; /** çubukta yanına yazılan kısa ad */ kn?: string; /** ikonun yerine yazılan */ yazi?: string; ic: string; on: boolean; /** uygulamanın kendi menüsündeki bölümü */ alt?: string; go: () => void }
/** Sayfaların yanında: solda ikon olarak da durabilen işler */
const isler = (cur: Pane): Sayfa[] => [
  { id: 'kopyala', n: 'Kopyala', ic: 'copy', alt: 'İşler', on: false, go: kopyala },
  { id: 'yapistir', n: 'Yapıştır', ic: 'yapistir', alt: 'İşler', on: false, go: yapistir },
  ...(cur.kind === 'proj' ? [{ id: 'yenile', n: 'Yenile', ic: 'rotate-cw', alt: 'İşler', on: false, go: () => yenile(cur) }] : []),
]

/** Öndeki şeyin kendi komutları: projede ve araçta sayfaları, sitede sayfa işlemleri. Menüde hepsi, çubukta seçilenler. */
export function sayfalarOf(cur: Pane | undefined, d: (a: Action) => void): Sayfa[] {
  if (!cur) return []
  if (cur.kind === 'term') return isler(cur)
  if (cur.kind === 'proj') return [...PT.map(([n, ic], i) => ({ id: 'pt' + i, n, ic, alt: 'Sayfalar', on: cur.pt === i, go: () => d({ t: 'pt', id: cur.id, i }) })), ...isler(cur)]
  if (cur.kind === 'tool')
    return [...(T[cur.ref ?? '']?.m ?? []).flatMap((g, gi) => g[1].map((x, ii) => ({ id: `s${gi}.${ii}`, n: x.n, ic: x.i, alt: g[0], on: cur.sec[0] === gi && cur.sec[1] === ii, go: () => d({ t: 'sec', id: cur.id, g: gi, i: ii }) }))), ...isler(cur)]
  if (cur.kind === 'web' && cur.ref && cur.ref !== BASLA) {
    const u = cur.ref
    return [
      { id: 'okuma', n: 'Okuma modu', kn: 'Okuma', ic: 'book-open', on: !!cur.okuma, go: () => okumaAc(cur, d) },
      ...(videolu(cur) ? [{ id: 'pip', n: 'Resim içinde resim', kn: 'PiP', ic: 'pip', on: false, go: () => void pipAc(cur) }] : []),
      { id: 'yerimi', n: yerimindeMi(u) ? 'Yer imlerinden çıkar' : 'Yer imlerine ekle', kn: 'Yer imi', ic: 'star', on: yerimindeMi(u), go: () => yerimiAcKapa(u, info(cur).n) },
      { id: 'kopya', n: 'Bağlantıyı kopyala', kn: 'Kopyala', ic: 'copy', on: false, go: () => void navigator.clipboard?.writeText(linkOf(cur)).catch(() => {}) },
      { id: 'paylas', n: 'Paylaş', ic: 'share', on: false, go: () => void (navigator.share ? navigator.share({ title: info(cur).n, url: u }).catch(() => {}) : navigator.clipboard?.writeText(u).catch(() => {})) },
      { id: 'cihaz', n: `Cihaz görünümü: ${CIHAZLAR.find(([v]) => v === (cur.cihaz ?? ''))![1]}`, kn: cur.cihaz ? CIHAZLAR.find(([v]) => v === cur.cihaz)![1] : 'Cihaz', ic: CIHAZLAR.find(([v]) => v === (cur.cihaz ?? ''))![2], on: !!cur.cihaz, go: () => d({ t: 'cihaz', id: cur.id, v: siradakiCihaz(cur.cihaz) }) },
      { id: 'kucult', n: 'Uzaklaştır', ic: 'minus', on: false, go: () => d({ t: 'zoom', id: cur.id, z: Math.max(0.5, (cur.zoom || 1) - 0.1) }) },
      { id: 'gercek', n: 'Gerçek boyut', yazi: `%${Math.round((cur.zoom || 1) * 100)}`, ic: 'square', on: (cur.zoom || 1) === 1, go: () => d({ t: 'zoom', id: cur.id, z: 1 }) },
      { id: 'buyut', n: 'Yakınlaştır', ic: 'plus', on: false, go: () => d({ t: 'zoom', id: cur.id, z: Math.min(2, (cur.zoom || 1) + 0.1) }) },
      { id: 'disari', n: 'Varsayılan tarayıcıda aç', kn: 'Dışarıda aç', ic: 'external-link', on: false, go: () => disariAc(cur) },
      { id: 'gizli', n: 'Yeni gizli sekme', ic: 'gizli', on: false, go: () => d({ t: 'web', gizli: true }) },
    ]
  }
  if (cur.kind === 'mac') {
    const term = /\/(Terminal|iTerm|Ghostty|Warp|kitty|Alacritty|WezTerm)\.app$/.test(cur.ref ?? '')
    const k = (id: string, n: string, ic: string, harf: Parameters<typeof macKomut>[1]): Sayfa => ({ id, n, ic, on: false, go: () => macKomut(cur.id, harf) })
    return [k('yapistir', 'Yapıştır', 'yapistir', 'v'), k('kopyala', 'Kopyala', 'copy', 'c'), term ? k('temizle', 'Ekranı temizle', 'silgi', 'k') : k('geri-al', 'Geri al', 'undo-2', 'z'), k('bul', 'Bul', 'search', 'f')]
  }
  return []
}
/** Açık olmasa da uygulamanın solda durabilecek ikonları. k: uygKey */
export function ikonlarOf(k: string): Pick<Sayfa, 'id' | 'n' | 'ic' | 'alt'>[] {
  const i = k.indexOf(':')
  const [kind, ref] = i < 0 ? [k, 'x'] : [k.slice(0, i), k.slice(i + 1)]
  return sayfalarOf({ id: '', kind, ref, sec: [-1, -1], pt: -1 } as unknown as Pane, () => {})
}
