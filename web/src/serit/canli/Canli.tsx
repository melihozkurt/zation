// CANLI ARKA PLAN: zemin katmanındaki tek canvas. Döngü: dolar, bekler, sökülür (ya da solar), yeni desenle baştan.
// Sekme gizliyken tarayıcı kareleri durdurur; "hareketi azalt" açıksa bitmiş hâli çizilir ve kalır.
import { useEffect, useRef } from 'react'
import { SAHNELER, canliMi, type CanliArka, type Sahne } from './sahne.ts'
import { KAT, hizOku } from './hiz.ts'
import './canli.css'

const BEKLE = 14
/** ilk açılışta boş ekran görünmesin: bu kadarı örülü başlar */
const BASTA = 0.35
/** kaçıncı desende kalındığı pencere boyu ya da tema değişince unutulmaz */
const kaldigi: Partial<Record<CanliArka, { tur: number; oran: number }>> = {}

function tuval(w: number, h: number, dpr: number) {
  const t = document.createElement('canvas')
  t.width = Math.round(w * dpr)
  t.height = Math.round(h * dpr)
  const c = t.getContext('2d')!
  c.scale(dpr, dpr)
  return [t, c] as const
}
function bos(c: CanvasRenderingContext2D, s: Sahne, w: number, h: number) {
  c.fillStyle = s.zemin
  c.fillRect(0, 0, w, h)
  s.hazirla?.(c)
}

function oynat(el: HTMLCanvasElement, ad: CanliArka): () => void {
  const { kur, duran, sure } = SAHNELER[ad]
  const ekran = el.getContext('2d')
  const w = el.clientWidth
  const h = el.clientHeight
  if (!ekran || !w || !h) return () => {}
  const dpr = Math.min(devicePixelRatio || 1, 2)
  el.width = Math.round(w * dpr)
  el.height = Math.round(h * dpr)
  ekran.setTransform(dpr, 0, 0, dpr, 0, 0)
  const sabit = duran || matchMedia('(prefers-reduced-motion: reduce)').matches
  const ilk = kaldigi[ad] ?? { tur: 0, oran: BASTA }
  let tur = ilk.tur
  let s = kur(w, h, tur)
  const [birikim, b] = tuval(w, h, dpr)
  bos(b, s, w, h)
  let p = 0
  const ilerle = (hedef: number) => {
    for (; p < hedef; p++) s.ciz(b, p)
  }
  ilerle(Math.floor(s.n * (sabit ? 1 : ilk.oran)))
  const goster = () => ekran.drawImage(birikim, 0, 0, w, h)
  if (sabit) {
    if (s.kare) s.kare(ekran, 0)
    else goster()
    return () => {}
  }

  let durum: 'dol' | 'bekle' | 'sok' = 'dol'
  let gecen = 0
  let artik = 0
  let son = performance.now()
  let no = 0
  // çizimin kendi saati: yavaş hızda dalga, şiş ve mekik de ağır kımıldar
  let saat = 0
  const yeni = () => {
    tur++
    s = kur(w, h, tur)
    bos(b, s, w, h)
    p = 0
    durum = 'dol'
  }
  const adim = (an: number) => {
    no = requestAnimationFrame(adim)
    // saniyede en çok 30 kare; gizli kalıp dönünce zaman sıçramaz
    if (an - son < 32) return
    const dt = Math.min((an - son) / 1000, 0.1)
    son = an
    // hız her karede okunur: ayar değişince çizim baştan başlamaz
    const yap = KAT[hizOku('yap')]
    saat += dt / Math.sqrt(durum === 'sok' ? KAT[hizOku('sok')] : yap)
    if (s.kare) return s.kare(ekran, saat)
    const [dol, sok] = [sure![0] * yap, sure![1] * (s.sil ? KAT[hizOku('sok')] : 1)]
    if (durum === 'dol') {
      artik += (s.n / dol) * dt
      const k = Math.floor(artik)
      artik -= k
      ilerle(Math.min(s.n, p + k))
      if (p >= s.n) {
        durum = 'bekle'
        gecen = 0
      }
    } else if (durum === 'bekle') {
      gecen += dt
      if (gecen > BEKLE) {
        durum = 'sok'
        gecen = 0
        artik = 0
      }
    } else if (s.sil) {
      artik += (s.n / sok) * dt
      let k = Math.floor(artik)
      artik -= k
      while (k-- > 0 && p > 0) s.sil(b, --p)
      if (!p) yeni()
    } else {
      gecen += dt
      b.globalAlpha = 0.06
      b.fillStyle = s.zemin
      b.fillRect(0, 0, w, h)
      b.globalAlpha = 1
      if (gecen > sok) yeni()
    }
    goster()
    if (durum !== 'bekle') s.ust?.(ekran, p, saat)
    kaldigi[ad] = { tur, oran: durum === 'dol' && s.n ? p / s.n : 1 }
  }
  if (s.kare) s.kare(ekran, saat)
  else goster()
  no = requestAnimationFrame(adim)
  return () => cancelAnimationFrame(no)
}

export function Canli({ arka }: { arka: string }) {
  const el = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = el.current
    if (!c || !canliMi(arka)) return
    let dur = () => {}
    let bekle = 0
    let olcu = ''
    const bak = new ResizeObserver(() => {
      const yeni = `${c.clientWidth}x${c.clientHeight}`
      if (yeni === olcu) return
      const ilk = !olcu
      olcu = yeni
      clearTimeout(bekle)
      bekle = window.setTimeout(() => (dur(), (dur = oynat(c, arka))), ilk ? 0 : 250)
    })
    bak.observe(c)
    return () => {
      bak.disconnect()
      clearTimeout(bekle)
      dur()
    }
  }, [arka])
  return canliMi(arka) ? <canvas key={arka} ref={el} className="canli" /> : null
}

/** Listedeki küçük resimler temanın kendi çizimidir */
function ornekler() {
  const css = (Object.keys(SAHNELER) as CanliArka[]).map((ad) => {
    const [t, c] = tuval(480, 320, 0.5)
    const s = SAHNELER[ad].kur(480, 320, 0)
    bos(c, s, 480, 320)
    if (s.kare) s.kare(c, 3)
    for (let i = 0; i < s.n; i++) s.ciz(c, i)
    return `.kb-renk .r-${ad},.arka-o.arka-${ad} .arka-ornek{background:url(${t.toDataURL('image/jpeg', 0.8)}) center/cover}`
  })
  document.head.appendChild(document.createElement('style')).textContent = css.join('\n')
}
if (typeof document !== 'undefined') setTimeout(ornekler, 400)
