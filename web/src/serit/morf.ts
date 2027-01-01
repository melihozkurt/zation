// MENÜ ÇUBUĞUN KENDİSİDİR: ad basılınca yeni bir kutu açılmaz, çubuğun ortası yukarı doğru büyüyüp menü olur; kapanınca yine çubuğa iner.
// Çubuğun satırı menünün en altında yerinde kalır: ada bir daha basmak kapatır, artı seçilecek şeyin yerini değiştirir (bu pencere / yeni pencere).
// Büyüme kırpmadır (kabuk.css kbMorf): içindekiler baştan yerindedir, hiçbir şey kaymaz ve yeniden dizilmez.
import { cssOlcek } from './yerli.ts'

/** büyümenin başladığı yer: çubuğun menüye göre ölçüsü */
export function morfOlc(panel: HTMLElement | null, ada: DOMRect): void {
  if (!panel) return
  const z = cssOlcek()
  panel.style.setProperty('--mx', `${Math.max(0, (panel.offsetWidth - ada.width / z) / 2)}px`)
  panel.style.setProperty('--my', `${Math.max(0, panel.offsetHeight - ada.height / z)}px`)
}

/** Menü kalkarken görüntüsü çubuğa iner. Menünün kendisi hemen gider: durumu, dinleyicileri ve odağı beklemez */
export function morfKapan(panel: HTMLElement | null, acildi: number): void {
  const kap = panel?.parentElement
  if (!kap || performance.now() - acildi < 80 || !panel.closest('.app.alt') || matchMedia('(prefers-reduced-motion:reduce)').matches) return
  const k = panel.cloneNode(true) as HTMLElement
  const KAYAN = '.kb-sy-ic,.kb-bulunan'
  const eski = [...panel.querySelectorAll(KAYAN)].map((e) => e.scrollTop)
  k.classList.add('gidiyor')
  k.inert = true
  k.setAttribute('aria-hidden', 'true')
  kap.append(k)
  k.querySelectorAll(KAYAN).forEach((e, i) => (e.scrollTop = eski[i]))
  k.addEventListener('animationend', (e) => e.target === k && k.remove())
  setTimeout(() => k.remove(), 500)
}
export const morfTemizle = (): void => document.querySelectorAll('.kb-panel.gidiyor').forEach((e) => e.remove())
