// KISAYOLA BASMAK: çubukta ya da Hızlı erişim'de, zaten açıksa penceresine geçer (Kabuk.tsx, Alanlar.tsx). Hangi yanda durduğu islevyer.ts sagaMi'dedir.
import { host, type Pane, type State } from './model.ts'

/** komutun yalnız kimliği ve adresi yeter: testler komut.ts'i yüklemesin */
type Kisa = { id: string; ara?: string }
const site = (u: string) => host(u).replace(/^www\./, '')
const duz = (u: string) => u.replace(/^https?:\/\/(www\.)?/, '').replace(/[#?].*$/, '').replace(/\/+$/, '')
const web = (u: unknown): u is string => typeof u === 'string' && /^https?:/.test(u)

/** Kısayolun açık penceresi. Sitede sırayla: aynı sayfa ya da altındaki, bu adresle açılıp aynı sitede gezilen, başka adrese geçirilen (kok); adres sitenin kökü ise o siteden herhangi biri. */
export function acikPencere(k: Kisa, panes: Pane[]): Pane | undefined {
  const yol = /(?:^|\/)mac[/:](.+)$/.exec(k.id)?.[1]
  if (yol) return panes.find((p) => p.kind === 'mac' && p.ref === yol)
  const is = /^is\/([^/]+)\/(proj|tool)\/([^/]+)$/.exec(k.id)
  if (is) return panes.find((p) => p.kind === is[2] && p.fm === is[1] && p.ref === is[3])
  // Hızlı erişim'in ve listelerin anahtarı: is:proj:pin:st, bir ekranıysa sonunda bölümü ve sayfası
  const an = /^(?:genel|oneri|oz\/[^/]+)\/is:(proj|tool):([^:]+):([^:]*)(?::(\d+))?(?::(\d+))?$/.exec(k.id)
  if (an) {
    const [, tur, ref, fm, pt, pa] = an
    return panes.find((p) => p.kind === tur && p.ref === ref && (!fm || p.fm === fm) && (pt === undefined || (p.pt === Number(pt) && p.pa === (pa === undefined ? undefined : Number(pa)))))
  }
  if (!web(k.ara)) return undefined
  const u = k.ara
  const d = duz(u)
  const s = site(u)
  const l = panes.filter((p) => p.kind === 'web' && web(p.ref))
  return (
    l.find((p) => p.ref === u) ??
    l.find((p) => duz(p.ref!) === d || duz(p.ref!).startsWith(d + '/')) ??
    l.find((p) => site(p.ref!) === s && p.hist.some((h) => web(h) && duz(h) === d)) ??
    l.find((p) => web(p.kok) && duz(p.kok) === d && web(p.hist[0]) && site(p.ref!) === site(p.hist[0])) ??
    (d.includes('/') ? undefined : l.find((p) => site(p.ref!) === s))
  )
}

/** Önce bu alanda (toplu klasördekiler de), yoksa öteki alanlarda. Gizli ve kilitli alanlar birbirinden habersizdir */
export function acikOlan(k: Kisa, s: State): Pane | undefined {
  const b = acikPencere(k, s.st.panes)
  const kapali = (x?: { gizli?: boolean; kilitli?: boolean }) => !!x?.gizli || !!x?.kilitli
  if (b || kapali(s.alanlar.find((x) => x.id === s.alan))) return b
  for (const x of s.alanlar) {
    const p = x.id === s.alan || kapali(x) ? undefined : acikPencere(k, x.st.panes)
    if (p) return p
  }
  return undefined
}
