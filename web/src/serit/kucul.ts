// TELEFONDA KAYDIRINCA KÜÇÜLÜR (Safari gibi): sayfa aşağı kayarken çubuk yalnız ada iner, üst satır çekilir; pencere onların yerini de alır.
// Yukarı kaydırınca, sayfanın başına gelince ya da küçük çubuğa basınca geri gelir. Başka bir adresteki sitenin içi görülmez (tarayıcı izin vermez): orada küçülmez.
import { useEffect } from 'react'
import { kaymaIsle, type Kayma } from './kayma.ts'

const kok = () => document.documentElement
export const kucukMu = (): boolean => kok().hasAttribute('data-kucuk')
export const buyut = (): void => kok().removeAttribute('data-kucuk')

export function useKucul(acik: boolean, id: string | null): void {
  // menü açılınca ve pencere değişince tam boyuna döner
  useEffect(buyut, [acik, id])
  useEffect(() => {
    if (acik) return
    const dar = matchMedia('(max-width:600px)')
    const yer = new WeakMap<Element, number>()
    let k: Kayma = { kucuk: false, yol: 0 }
    let bekle = 0
    const f = (e: Event) => {
      const t = e.target
      if (!dar.matches || !(t instanceof Element) || !t.closest('.pane')) return
      const ust = t.scrollTop
      const dy = ust - (yer.get(t) ?? 0)
      yer.set(t, ust)
      // boy değişirken sayfa kendiliğinden kayabilir: o kayma sayılmaz
      if (Date.now() < bekle) return
      const pay = t.scrollHeight - t.clientHeight
      const y = kaymaIsle({ kucuk: kucukMu(), yol: k.yol }, dy, ust, pay - ust, pay)
      if (y.kucuk !== kucukMu()) {
        bekle = Date.now() + 360
        kok().toggleAttribute('data-kucuk', y.kucuk)
      }
      k = y
    }
    document.addEventListener('scroll', f, { capture: true, passive: true })
    return () => (document.removeEventListener('scroll', f, true), buyut())
  }, [acik])
}
