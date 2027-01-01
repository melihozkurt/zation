// CANLI ARKA PLAN: zemin katmanındaki tek canvas. Döngü: dolar, bekler, sökülür (ya da solar), yeni desenle baştan.
// Duranlar 20 saniye dokunulmayınca sökülmeye başlar. Boşlukta fare gezdiği yeri söker, arkasından hemen örülür (bosluk.ts).
// Sekme gizliyken tarayıcı kareleri durdurur; "hareketi azalt" açıksa bitmiş hâli çizilir ve kalır.
import { useEffect, useRef } from 'react'
import { SAHNELER, canliMi, type CanliArka, type Sahne } from './sahne.ts'
import { AKIS, KAT, etkiOku, hizOku } from './hiz.ts'
import './canli.css'

/** dolduktan sonra ve son dokunuştan bu kadar sonra sökülür, sn */
const BEKLE = 20
/** sökülen ilmek bu kadar sonra yeniden örülür, sn */
const ONARIM = 0.5
let sonDokunus = 0
if (typeof window !== 'undefined')
  for (const t of ['pointermove', 'pointerdown', 'keydown', 'wheel'] as const) window.addEventListener(t, () => (sonDokunus = performance.now()), { capture: true, passive: true })
/** sökülemeyen çizimin solma süresi, sn */
const SOLMA = 4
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
  const { kur, duran, hiz = 0 } = SAHNELER[ad]
  const ekran = el.getContext('2d')
  const w = el.clientWidth
  const h = el.clientHeight
  if (!ekran || !w || !h) return () => {}
  const dpr = Math.min(devicePixelRatio || 1, 2)
  el.width = Math.round(w * dpr)
  el.height = Math.round(h * dpr)
  ekran.setTransform(dpr, 0, 0, dpr, 0, 0)
  const azHareket = matchMedia('(prefers-reduced-motion: reduce)').matches
  const ilk = kaldigi[ad] ?? { tur: 0, oran: duran ? 1 : BASTA }
  let tur = ilk.tur
  let s = kur(w, h, tur)
  const [birikim, b] = tuval(w, h, dpr)
  bos(b, s, w, h)
  let p = 0
  const ilerle = (hedef: number) => {
    for (; p < hedef; p++) s.ciz(b, p)
  }
  ilerle(Math.floor(s.n * (azHareket ? 1 : ilk.oran)))
  const goster = () => ekran.drawImage(birikim, 0, 0, w, h)
  if (azHareket) {
    if (s.kare) s.kare(ekran, 0)
    else goster()
    return () => {}
  }

  let durum: 'dol' | 'bekle' | 'sok' = duran && p >= s.n ? 'bekle' : 'dol'
  let gecen = 0
  let artik = 0
  let son = performance.now()
  sonDokunus = son
  let no = 0
  // çizimin kendi saati: yavaş hızda dalga, şiş ve mekik de ağır kımıldar
  let saat = 0

  // YIRTIK: farenin geçtiği ilmekler hemen sökülür ve fare gezerken bile arkasından örülür; asıl örgü de durmaz
  /** sökülen ilmek → söküldüğü an; sıra eskiden yeniye */
  const yirtik = new Map<number, number>()
  let onarimArtik = 0
  let sonYirtik = 0
  let hizlan = 0
  let iz: [number, number] | null = null
  const sil = (x: number, y: number) => {
    if (s.merkez && s.sil) {
      for (let i = 0; i < p; i++) {
        if (yirtik.has(i)) continue
        const [mx, my] = s.merkez(i)
        if (Math.hypot(mx - x, my - y) > 13 + Math.random() * 7) continue
        s.sil(b, i)
        yirtik.set(i, performance.now())
      }
    } else {
      // sökülemeyen çizim yumuşakça silinir
      const g = b.createRadialGradient(x, y, 4, x, y, 24)
      g.addColorStop(0, s.zemin)
      g.addColorStop(1, s.zemin + '00')
      b.fillStyle = g
      b.fillRect(x - 24, y - 24, 48, 48)
    }
  }
  const yirt = (e: Event) => {
    const etki = etkiOku()
    if (etki === 'kapali') return
    if (etki === 'hizlan') {
      hizlan = performance.now()
      // dolup beklerken de hareket görülsün
      if (durum === 'bekle' && s.sil) {
        durum = 'sok'
        artik = 0
      }
      return
    }
    if (s.kare) return
    // fare gezerken sökülüş sürmez: örülür
    if (durum === 'sok') durum = 'dol'
    const [cx, cy] = (e as CustomEvent<[number, number]>).detail
    const r = el.getBoundingClientRect()
    const x = ((cx - r.left) * w) / r.width
    const y = ((cy - r.top) * h) / r.height
    const an = performance.now()
    // hızlı hareketin arası da silinir
    const [ox, oy] = iz && an - sonYirtik < 120 ? iz : [x, y]
    const adimSay = Math.max(1, Math.ceil(Math.hypot(x - ox, y - oy) / 12))
    for (let k = 1; k <= adimSay; k++) sil(ox + ((x - ox) * k) / adimSay, oy + ((y - oy) * k) / adimSay)
    iz = [x, y]
    sonYirtik = an
    goster()
  }
  window.addEventListener('zemin-yirt', yirt)
  /** eskiden yeniye örer; döndürdüğü son örülen ilmek */
  const onar = (dt: number, an: number): number | undefined => {
    let son: number | undefined
    onarimArtik += Math.max(60, yirtik.size) * dt
    for (const [i, t] of yirtik) {
      if (onarimArtik < 1 || an - t < ONARIM * 1000) break
      onarimArtik--
      yirtik.delete(i)
      s.ciz(b, i)
      son = i
    }
    onarimArtik = Math.min(onarimArtik, 1)
    return son
  }

  const yeni = () => {
    yirtik.clear()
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
    const orulen = yirtik.size ? onar(dt, an) : undefined
    // hız her karede okunur: ayar değişince çizim baştan başlamaz
    const yon = durum === 'sok' ? 'sok' : 'yap'
    saat += dt * AKIS[hizOku(yon)] * (an - hizlan < 300 ? 8 : 1)
    if (s.kare) return s.kare(ekran, saat)
    // sökmek örmekten üç kat çabuktur
    const adimSn = hiz * KAT[hizOku(yon)] * (durum === 'sok' ? 3 : 1) * (an - hizlan < 300 ? 8 : 1)
    if (durum === 'dol') {
      artik += adimSn * dt
      const k = Math.floor(artik)
      artik -= k
      ilerle(Math.min(s.n, p + k))
      if (p >= s.n) {
        durum = 'bekle'
        gecen = 0
      }
    } else if (durum === 'bekle') {
      // sökülemeyen duran çizim öylece kalır
      if (orulen !== undefined) {
        goster()
        s.ust?.(ekran, orulen, an / 1000)
      } else if (sonYirtik > an - 1000) goster()
      if (duran && !s.sil) return
      gecen += dt
      if (gecen > BEKLE && an - sonDokunus > BEKLE * 1000) {
        durum = 'sok'
        gecen = 0
        artik = 0
      }
      return
    } else if (s.sil) {
      artik += adimSn * dt
      let k = Math.floor(artik)
      artik -= k
      while (k-- > 0 && p > 0) {
        s.sil(b, --p)
        yirtik.delete(p)
      }
      if (!p) yeni()
    } else {
      gecen += dt
      b.globalAlpha = 0.06
      b.fillStyle = s.zemin
      b.fillRect(0, 0, w, h)
      b.globalAlpha = 1
      if (gecen > SOLMA) yeni()
    }
    goster()
    if (durum !== 'bekle') s.ust?.(ekran, p, saat)
    kaldigi[ad] = { tur, oran: durum === 'dol' && s.n ? p / s.n : 1 }
  }
  if (s.kare) s.kare(ekran, saat)
  else goster()
  no = requestAnimationFrame(adim)
  return () => {
    window.removeEventListener('zemin-yirt', yirt)
    cancelAnimationFrame(no)
  }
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
