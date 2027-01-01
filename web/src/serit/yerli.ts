// Masaüstü uygulaması (Tauri): her web panosu pencerenin içinde ayrı, gerçek bir web görünümüdür.
// Görünüm sayfanın üstünde durur, HTML onu örtemez. Bu yüzden:
// - panonun yeri her karede ölçülür, değişince görünüm oraya taşınır;
// - pano şeridin içinde tam görünmüyorsa ya da bir menü açıksa görünüm gizlenir, yerinde HTML yer tutucu kalır.
// Görünüm adres ve başlık değişince, yeni sekme istediğinde `web-olay` yollar.
import { invoke } from '@tauri-apps/api/core'
import { listen } from '@tauri-apps/api/event'
import type { Dispatch } from 'react'
import { bagAc } from './baglanti.ts'
import { indirBasla, indirBitti } from './izler.ts'
import type { Action } from './model.ts'

/** telefonda yerel masaüstü komutları yok: orada web sürümü gibi davranılır */
export const masaustu = typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window && !/Android|iPhone|iPad/.test(navigator.userAgent)
/** Windows uygulaması: pencere düğmeleri bizim çizdiklerimizdir */
export const windows = masaustu && /Windows/.test(navigator.userAgent)
if (windows) document.documentElement.classList.add('windows')
/** Sitelerin ayrı yerel görünümü. Linux'ta yerine oturmaz (Tauri sınırı): orada siteler web sürümündeki gibi çerçevede açılır */
export const yerliGorunum = masaustu && !/Linux/.test(navigator.userAgent)

/** Açıkken web görünümlerini gizleyen katmanlar: menüler, arama, sağ tık menüsü. */
const ORTU = '.pop, .ctx, .lsy, .kb-pop, .app.bosluk, .bos-yolda'

const acik = new Set<string>()
/** görünümün son konumu; '' = gizli */
const yer = new Map<string, string>()
/** görünümdeki adres: bizim yolladığımız ya da görünümün bildirdiği */
const son = new Map<string, string>()
/** bizim başlattığımız gezinti: gelecek ilk adres onun sonucudur (yönlendirme olabilir) */
const bekleyen = new Set<string>()

/** görünüm gizli oturumla mı açıldı; sekmenin gizliliği değişirse görünüm kapatılıp yeniden kurulur */
const gizliMi = new Map<string, boolean>()
/** görünümün açıldığı profil; değişince görünüm yeni oturumla yeniden kurulur */
const profili = new Map<string, string | undefined>()
const kapanan = new Set<string>()

const hata = (e: unknown) => console.warn('web görünümü:', e)

/** Görünümlerin son ekran görüntüsü (data: adresi). Görünüm gizliyken yer tutucu bunu gösterir, sayfa yanıp sönmez. */
const resim = new Map<string, string>()
const resimDinleyen = new Set<() => void>()
export const resimOku = (id: string) => resim.get(id)
/** Mac uygulamasının görüntüsü de aynı yerde durur (sekme listelerindeki küçük resimler buradan okur). */
export function resimYaz(id: string, url: string | null): void {
  if (url) resim.set(id, url)
  else resim.delete(id)
  resimDinleyen.forEach((f) => f())
}
export function resimAbone(f: () => void): () => void {
  resimDinleyen.add(f)
  return () => void resimDinleyen.delete(f)
}
/** Görünüyorsa ekran görüntüsü iste (sonuç `web-olay` "resim" olarak gelir). */
const resimIste = (id: string) => {
  if (acik.has(id) && yer.get(id)) invoke('web_resim', { id }).catch(hata)
}
// görünen her görünümün resmi ara ara tazelenir (sayfa kendi içinde kaydırılmış, değişmiş olabilir)
// görüntüler sık tazelenir: kaydırırken yer tutucuda son hâl durur
if (masaustu) setInterval(() => acik.forEach(resimIste), 1500)

/** Şerit kayarken gerçek görünüm arayüzün bir kare gerisinde kalıp sallanır (yeri ayrı süreçten geç gelir).
 *  O yüzden kayarken gizlenir, yerinde HTML'deki ekran görüntüsü şeritle birlikte kayar; durunca geri gelir. */
let sonKayma = 0
if (masaustu)
  document.addEventListener(
    'scroll',
    (e) => {
      if ((e.target as Element | null)?.classList?.contains('strip')) sonKayma = performance.now()
    },
    { capture: true, passive: true },
  )
const KAYMA_BEKLE = 180
export const kayiyorMu = (): boolean => performance.now() - sonKayma < KAYMA_BEKLE

export const yerliAdres = (url: string) => /^https?:\/\//i.test(url)

/** x,y,w,h: sayfanın tamamı; k*: görünen parçası (şeridin kenarından taşan yer kesilir). */
type Kutu = { x: number; y: number; w: number; h: number; kx: number; ky: number; kw: number; kh: number; r: number; z: number }

/** Panonun yer tutucusunun penceredeki yeri; görünüm gösterilmeyecekse null. */
export function kutuOlc(el: HTMLElement, zoom: number): Kutu | null {
  // menü açıkken ya da sürüklerken (bölme, ayırıcı, boyut) yerli görünüm HTML'in üstünde kalıp fareyi yutmasın
  if (document.querySelector(ORTU) || document.body.classList.contains('rzing')) return null
  // sabitlenen kayarken yerinde durur: gizlenmez (yoksa her kaydırmada yanıp söner)
  const sabit = !!el.closest('.yapis-sol, .yapis-sag') && !el.closest('.app.izgara')
  if (!sabit && performance.now() - sonKayma < KAYMA_BEKLE) return null
  const r = el.getBoundingClientRect()
  if (r.width < 40 || r.height < 40) return null
  // şeridin dışına taşan yer kesilir: sayfa yarım ama canlı görünür (Mac'te kırpma kutusu)
  const kap = el.closest('.strip')?.getBoundingClientRect() ?? { left: 0, top: 0, right: window.innerWidth, bottom: window.innerHeight }
  // sabitlenenlerin altından geçen sayfa onların kenarında kesilir (gerçek görünüm HTML'in hep üstünde çizilir)
  let sol = kap.left
  let sag = kap.right
  const serit = el.closest('.strip')
  if (serit && !el.closest('.yapis-sol, .yapis-sag, .app.izgara')) {
    for (const n of serit.querySelectorAll(':scope > .yapis-sol')) sol = Math.max(sol, n.getBoundingClientRect().right)
    for (const n of serit.querySelectorAll(':scope > .yapis-sag')) sag = Math.min(sag, n.getBoundingClientRect().left)
  }
  const kx = Math.max(r.left, sol)
  const ky = Math.max(r.top, kap.top)
  const kw = Math.min(r.right, sag, window.innerWidth) - kx
  const kh = Math.min(r.bottom, kap.bottom, window.innerHeight) - ky
  if (kw < 24 || kh < 24) return null
  // küçük görünümlerde pano ölçeklenir: sayfa da aynı oranda küçülsün
  const olcek = el.offsetWidth ? r.width / el.offsetWidth : 1
  // köşe: panonun iç köşesi kadar (Tam ekranda 0), ölçekle birlikte
  const kose = parseFloat(getComputedStyle(el.closest('.pb') ?? el).borderTopLeftRadius) || 0
  return { x: r.left, y: r.top, w: r.width, h: r.height, kx, ky, kw, kh, r: kose * olcek, z: zoom * olcek }
}

/** Görünümü yerine koyar ya da gizler; yalnız değişince çağrı yapar. */
export function webYerlestir(id: string, url: string, k: Kutu | null, gizli: boolean, profil?: string, /** içindeki video kendiliğinden başlamasın */ durgun = false): void {
  if (!k) {
    if (yer.get(id)) {
      // gizlenmeden hemen önce son hâlini al
      resimIste(id)
      yer.set(id, '')
      invoke('web_gizle', { id }).catch(hata)
    }
    return
  }
  if (kapanan.has(id)) return
  if (acik.has(id) && (gizliMi.get(id) !== gizli || profili.get(id) !== profil)) {
    kapanan.add(id)
    void sil(id).finally(() => kapanan.delete(id))
    return
  }
  const [x, y, w, h, kx, ky, kw, kh, r] = [k.x, k.y, k.w, k.h, k.kx, k.ky, k.kw, k.kh, k.r].map((v) => v * yakin)
  const anahtar = [x, y, w, h, kx, ky, kw, kh, r].map(Math.round).join(',') + '@' + k.z.toFixed(2)
  if (yer.get(id) === anahtar) return
  const zEski = yer.get(id)?.split('@')[1]
  yer.set(id, anahtar)
  if (!acik.has(id)) {
    acik.add(id)
    gizliMi.set(id, gizli)
    profili.set(id, profil)
    son.set(id, url)
    bekleyen.add(id)
  }
  invoke('web_ac', { id, url, x, y, w, h, kx, ky, kw, kh, r, gizli, profil, durgun })
    .then(() => (zEski !== k.z.toFixed(2) ? invoke('web_zoom', { id, z: k.z }) : undefined))
    .catch(hata)
}

/** Panonun adresi değişti (adres çubuğu, geri, ileri): görünüm oraya gitsin. Görünümün kendi bildirdiği adresse bir şey yapma. */
export function webGit(id: string, url: string): void {
  if (!acik.has(id) || son.get(id) === url) return
  son.set(id, url)
  bekleyen.add(id)
  invoke('web_git', { id, url }).catch(hata)
}

export function webYenile(id: string): void {
  if (acik.has(id)) invoke('web_yenile', { id }).catch(hata)
}

const sil = (id: string): Promise<unknown> => {
  acik.delete(id)
  yer.delete(id)
  son.delete(id)
  resim.delete(id)
  bekleyen.delete(id)
  gizliMi.delete(id)
  profili.delete(id)
  return invoke('web_kapat', { id }).catch(hata)
}
/** Kapanan panoların görünümlerini kapatır. */
export const acikSiteler = (): ReadonlySet<string> => acik
export function webTemizle(kalan: Set<string>): void {
  for (const id of acik) if (!kalan.has(id)) void sil(id)
}

/** Sitenin sayfasında bir iş yapar (web.rs: web_is) ve sonucunu döner: ara, okuma modu, yazdır. */
export const webIs = (id: string, is: 'bul' | 'bul-ileri' | 'bul-geri' | 'okuma' | 'pip' | 'sade' | 'koyu' | 'sessiz' | 'medya' | 'yazdir' | 'gelistirici' | 'ham-yenile', deger = ''): Promise<string | void> =>
  masaustu && acik.has(id) ? invoke<string>('web_is', { id, is, deger }).catch(hata) : Promise.resolve()
/** Adresi Mac'in varsayılan tarayıcısında açar. */
export const disAc = (url: string): void => void (masaustu && invoke('dis_ac', { url }).catch(hata))

/** İndirilen dosyayı Finder'da gösterir (yalnız İndirilenler klasöründekiler). */
export const dosyaGoster = (yol: string): void => void (masaustu && invoke('dosya_goster', { yol }).catch(hata))

/** Mac'in parmak izi ya da şifre penceresini açar. Boş yazı: doğrulandı; doluysa neden açılmadığı. Tarayıcı önizlemesinde sormaz. */
export const kilitSor = async (): Promise<string> => (masaustu ? invoke<string>('kilit_sor').catch((e) => (hata(e), 'Şifre sorulamadı')) : '')

/** Arayüzün yakınlığı. Web görünümleri ve Mac pencereleri ekran ölçüsüyle yerleşir: onlara giden yer bununla çarpılır, gelen bölünür. */
let yakin = 1
export const arayuzOlcek = (): number => yakin
/** Tarayıcıda arayüzü CSS büyütür (`zoom`): farenin yeri ve kutuların ekrandaki ölçüsü büyümüş hâldedir, yazılan px ve kaydırma ise büyümemiştir. Ekrandan okunup CSS'e yazılan her sayı buna bölünür; CSS'te vh ve vw de (--yk). Mac'te görünümün kendisi büyür, ikisi hep aynıdır */
export const cssOlcek = (): number => (masaustu ? 1 : yakin)
export function arayuzYakin(z: number): void {
  if (z === yakin) return
  yakin = z
  if (!masaustu) {
    const e = document.documentElement
    e.style.setProperty('zoom', z === 1 ? '' : String(z))
    e.style.setProperty('--yk', String(z))
    // panoların kenar boşluğu bir kare sonra yeniden ölçülür; öndeki pencere ondan sonra ortalansın
    requestAnimationFrame(() => requestAnimationFrame(() => window.dispatchEvent(new Event('resize'))))
    return
  }
  invoke('arayuz_yakin', { z }).catch(hata)
}

type Olay = { id: string; tur: 'adres' | 'konum' | 'baslik' | 'yeni' | 'yukleniyor' | 'resim' | 'indi-basla' | 'indi-bitti'; deger: string }

/** Görünümlerden gelen olayları duruma işler. Dönen işlev dinlemeyi bırakır. */
export function webDinle(d: Dispatch<Action>): () => void {
  const bitir = listen<Olay>('web-olay', ({ payload: { id, tur, deger } }) => {
    // indirme, onu başlatan sekme kapansa da biter; gizli sekmenin indirdiği listeye yazılmaz
    if (tur === 'indi-basla') {
      const x = JSON.parse(deger) as { url: string; yol: string }
      if (!gizliMi.get(id)) indirBasla(x.url, x.yol)
      return
    }
    if (tur === 'indi-bitti') {
      const x = JSON.parse(deger) as { url: string; tamam: boolean }
      return indirBitti(x.url, x.tamam)
    }
    if (!acik.has(id)) return
    if (tur === 'adres') {
      const yerine = bekleyen.delete(id)
      son.set(id, deger)
      d({ t: 'webAdres', id, url: deger, yerine })
      // sayfa yüklendi: biraz sonra (çizilince) resmini al
      setTimeout(() => resimIste(id), 900)
    } else if (tur === 'konum') {
      // sayfa yüklenmeden değişen adres (sayfa içi gezinme, iki parmakla geri): geçmişe işlenir, geri düğmesi yanar
      if (deger && deger !== 'about:blank' && deger !== son.get(id) && !bekleyen.has(id)) {
        son.set(id, deger)
        d({ t: 'webAdres', id, url: deger })
      }
    } else if (tur === 'resim') {
      resim.set(id, deger)
      resimDinleyen.forEach((f) => f())
    } else if (tur === 'baslik') d({ t: 'webBaslik', id, baslik: deger })
    else if (tur === 'yeni') bagAc(deger, d, { gizli: gizliMi.get(id), profil: profili.get(id) ?? null })
  })
  // görünen sayfaların adresini her saniye sor
  const sor = setInterval(() => acik.forEach((id) => yer.get(id) && invoke('web_durum', { id }).catch(() => {})), 1000)
  return () => {
    clearInterval(sor)
    void bitir.then((f) => f())
  }
}

/** Sabitle eylemi: o anki genişliği de ölçüp yollar (sabitlenen bu genişlikte kalır). Izgara'da ölçülmez. */
export const yapisEylem = (id: string, v?: 'sol' | 'sag' | 'yok'): Action => {
  if (document.querySelector('.app.izgara')) return { t: 'yapis', id, v }
  const n = document.querySelector<HTMLElement>(`.strip > [data-id="${id}"], .strip > [data-ids~="${id}"]`)
  return n ? { t: 'yapis', id, v, px: n.offsetWidth } : { t: 'yapis', id, v }
}

// ---- kısayollar site öndeyken: tuş siteye gider, arayüze ulaşmaz. Rust (tus.rs) verilen kısayolları siteden önce görüp geri yollar
type TusOlay = { code: string; key: string; metaKey: boolean; ctrlKey: boolean; altKey: boolean; shiftKey: boolean }
/** Verilmiş kısayolları bildirir ("meta+shift+KeyP" gibi). ⌘K ve ⌘L hep bizimdir. */
export function tuslariBildir(l: { c: string; cmd?: boolean; ctrl?: boolean; alt?: boolean; shift?: boolean }[]): void {
  if (!masaustu) return
  const imza = l.filter((t) => !t.c.startsWith('cift:')).map((t) => (t.cmd ? 'meta+' : '') + (t.ctrl ? 'ctrl+' : '') + (t.alt ? 'alt+' : '') + (t.shift ? 'shift+' : '') + t.c)
  invoke('tus_bagli', { l: [...new Set([...imza, 'meta+KeyK', 'meta+KeyL'])] }).catch(hata)
}
/** Yakalanan basış belgeye, orada basılmış gibi verilir. */
export function tuslariDinle(): () => void {
  if (!masaustu) return () => {}
  const bitir = listen<TusOlay>('tus-olay', ({ payload: { code, ...x } }) => {
    const o = { ...x, bubbles: true, cancelable: true }
    document.dispatchEvent(code.startsWith('Fare') ? new MouseEvent('mousedown', { ...o, button: Number(code.slice(4)) }) : new KeyboardEvent('keydown', { ...o, code }))
  })
  return () => void bitir.then((f) => f())
}
export const arayuzOdak = (): void => void (masaustu && invoke('arayuz_odak').catch(hata))
