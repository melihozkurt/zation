// KISAYOLLAR: her komuta birden çok verilebilir, tarayıcıda saklanır. Üç türü var: klavye tuşu (yerine göre eşleşir, klavye düzeni
// değişse de aynı tuş), farenin yan ya da orta düğmesi, menüdeki bir ikona iki kez basmak.
import { eskiAd } from './eskiad.ts'
import { useSyncExternalStore } from 'react'

/** c: tuşun kodu, `Fare<düğme>` ya da `cift:<ikon>` */
export type Tus = { c: string; ad: string; cmd?: boolean; ctrl?: boolean; alt?: boolean; shift?: boolean }
type Basim = { code: string; key: string; metaKey: boolean; ctrlKey: boolean; altKey: boolean; shiftKey: boolean }
type Harita = Record<string, Tus[]>
/** Windows'ta ⌘'nin yerini Ctrl tutar: kayıtta `cmd` kalır, basışta ve yazıda Ctrl'dür */
const WIN = typeof navigator !== 'undefined' && /Windows/.test(navigator.userAgent)
export const yerel = <T extends { metaKey: boolean; ctrlKey: boolean }>(e: T, win = WIN): T => (win ? { ...e, metaKey: e.ctrlKey, ctrlKey: e.metaKey } : e)
/** KeyboardEvent'in alanları kopyalanmaz: gerekenler tek tek alınır */
const basis = ({ code, key, metaKey, ctrlKey, altKey, shiftKey }: Basim): Basim => yerel({ code, key, metaKey, ctrlKey, altKey, shiftKey })

export const DOKUZ = [1, 2, 3, 4, 5, 6, 7, 8, 9]
const dokuz = (k: string, t: Partial<Tus>): Harita => Object.fromEntries(DOKUZ.map((n) => [`${k}/${n}`, [{ c: 'Digit' + n, ad: String(n), ...t }]]))
export const VARSAYILAN: Harita = {
  'b:sayfak': [{ c: 'KeyP', ad: 'P', cmd: true, shift: true }],
  yeni: [{ c: 'KeyT', ad: 'T', cmd: true }],
  bos: [{ c: 'KeyN', ad: 'N', cmd: true }],
  onceki: [{ c: 'ArrowLeft', ad: '←', cmd: true, alt: true }],
  sonraki: [{ c: 'ArrowRight', ad: '→', cmd: true, alt: true }],
  bul: [{ c: 'KeyF', ad: 'F', cmd: true }],
  'sec-ara': [{ c: 'KeyF', ad: 'F', cmd: true, shift: true }],
  yazdir: [{ c: 'KeyP', ad: 'P', cmd: true }],
  geriac: [{ c: 'KeyT', ad: 'T', cmd: true, shift: true }],
  // 1-9: ⌘ soldan o sıradaki pencere, ⌃ alan, ⌥⌘ tarayıcının o sıradaki penceresi. Üçü ayrı tuş, çakışmaz.
  ...dokuz('sekme', { cmd: true }),
  ...dokuz('alan', WIN ? { alt: true } : { ctrl: true }),
  ...dokuz('site', { cmd: true, alt: true }),
}
const AD: Record<string, string> = { ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', Space: 'Boşluk', Enter: '↩', Tab: '⇥', Backspace: '⌫', Delete: '⌦' }
/** macOS'in, yazı alanlarının ve kabuğun kendi kısayolları: verilemez */
const DOLU = new Set(['c', 'v', 'x', 'a', 'z', 'q', 'w', 'h', 'm', 'k', 'l', 'ü', ',', 'enter', 'tab', 'backspace'])

/** Tuşun kimliği. Harfte klavyenin dizilimine uyar: ⌘P, P yazan tuştur (Q, F, Dvorak fark etmez). Latin olmayan dizilimde, sayılarda, işaretlerde ve
 *  ⌥ basılıyken (harf başka işarete döner) tuşun yeri geçerlidir. Türkçe klavyede i ile ı ayrı tuştur, karışmasın. */
export const tusKod = (e: Pick<Basim, 'code' | 'key' | 'altKey'>): string => (!e.altKey && /^[a-z]$/i.test(e.key) && !(e.code === 'Quote' && /i/i.test(e.key)) ? 'Key' + e.key.toUpperCase() : e.code)

/** Basılan tuşlardan kısayol: 'bekle' henüz yalnız ⌘ ⌥ ⇧ gibi tuşlar, 'yetersiz' ⌘ ya da ⌃ yok, 'dolu' başka bir işin. */
export function tusYap(ham: Basim): Tus | 'bekle' | 'yetersiz' | 'dolu' {
  const e = basis(ham)
  if (['Meta', 'Control', 'Alt', 'Shift', 'CapsLock', 'Dead'].includes(e.key) && !/^(Key|Digit)/.test(e.code)) return 'bekle'
  const f = /^F\d+$/.test(e.code)
  if (!e.metaKey && !e.ctrlKey && !f) return 'yetersiz'
  const k = e.key.toLocaleLowerCase('tr')
  if (e.metaKey && !e.ctrlKey && !e.altKey && (DOLU.has(k) || e.code === 'Tab') && (!e.shiftKey || k === 'z' || k === 'enter')) return 'dolu'
  // ⌥ basılıyken harf başka bir işarete döner: yazısı tuşun kendisinden
  const ad = AD[e.code] ?? (!e.altKey && e.key.length === 1 ? e.key.toLocaleUpperCase('tr') : e.code.replace(/^(Key|Digit|Numpad)/, ''))
  return { c: tusKod(e), ad, ...(e.metaKey && { cmd: true }), ...(e.ctrlKey && { ctrl: true }), ...(e.altKey && { alt: true }), ...(e.shiftKey && { shift: true }) }
}
const FARE: Record<number, string> = { 1: 'Fare orta', 3: 'Fare geri', 4: 'Fare ileri' }
type FareBasim = Omit<Basim, 'code' | 'key'> & { button: number }
/** Farenin sol ve sağ dışındaki düğmesi, klavye tuşu gibi. Sol ve sağ düğme kısayol olamaz. */
export const fareBasim = (e: FareBasim): Basim | undefined => (e.button === 0 || e.button === 2 ? undefined : { code: 'Fare' + e.button, key: '', metaKey: e.metaKey, ctrlKey: e.ctrlKey, altKey: e.altKey, shiftKey: e.shiftKey })
export const fareTus = (ham: FareBasim, e = yerel({ button: ham.button, metaKey: ham.metaKey, ctrlKey: ham.ctrlKey, altKey: ham.altKey, shiftKey: ham.shiftKey })): Tus => ({ c: 'Fare' + e.button, ad: FARE[e.button] ?? `Fare ${e.button + 1}`, ...(e.metaKey && { cmd: true }), ...(e.ctrlKey && { ctrl: true }), ...(e.altKey && { alt: true }), ...(e.shiftKey && { shift: true }) })
/** İkona iki kez basmak. yer: düğmenin data-cift değeri */
export const ciftBasim = (yer: string): Basim => ({ code: 'cift:' + yer, key: '', metaKey: false, ctrlKey: false, altKey: false, shiftKey: false })
export const ciftTus = (yer: string, ad: string): Tus => ({ c: 'cift:' + yer, ad: ad + ' ×2' })
export const tusYaziWin = (t: Tus): string => (t.cmd ? 'Ctrl+' : '') + (t.ctrl ? 'Win+' : '') + (t.alt ? 'Alt+' : '') + (t.shift ? 'Shift+' : '') + t.ad
export const tusYazi = (t: Tus): string => (WIN ? tusYaziWin(t) : (t.ctrl ? '⌃' : '') + (t.alt ? '⌥' : '') + (t.shift ? '⇧' : '') + (t.cmd ? '⌘' : '') + t.ad)
const ayni = (t: Tus, e: Basim) => t.c === tusKod(e) && !!t.cmd === e.metaKey && !!t.ctrl === e.ctrlKey && !!t.alt === e.altKey && !!t.shift === e.shiftKey

/** Basılan tuşların komutu. */
export const tusBul = (h: Harita, ham: Basim, e = basis(ham)): string | undefined => Object.keys(h).find((id) => h[id].some((t) => ayni(t, e)))
const esit = (a: Tus, b: Tus) => a.c === b.c && !a.cmd === !b.cmd && !a.ctrl === !b.ctrl && !a.alt === !b.alt && !a.shift === !b.shift
/** Komuta bir kısayol daha verir. Aynı kısayol başka komuttaysa ondan alınır. */
export function tusEkle(h: Harita, id: string, t: Tus): Harita {
  const y = tusCikar(h, t)
  y[id] = [...(y[id] ?? []), t]
  return y
}
export const tusCikar = (h: Harita, t: Tus): Harita => Object.fromEntries(Object.entries(h).map(([k, l]) => [k, l.some((x) => esit(x, t)) ? l.filter((x) => !esit(x, t)) : l]))
/** Kayıttan okur: eskiden her komutun tek kısayolu vardı (ya da null). Kayıtta olmayan komut varsayılanını alır;
 *  kullanıcının verdiği bir kısayol varsayılanla çakışırsa kullanıcınınki kalır. */
export function tusOku(x: unknown): Harita {
  if (!x || typeof x !== 'object' || Array.isArray(x)) return VARSAYILAN
  const tusMu = (t: unknown): t is Tus => !!t && typeof t === 'object' && typeof (t as Tus).c === 'string' && typeof (t as Tus).ad === 'string'
  const y: Harita = Object.fromEntries(Object.entries(x).map(([id, t]) => [id, (Array.isArray(t) ? t : [t]).filter(tusMu)]))
  const dolu = Object.values(y).flat()
  return { ...Object.fromEntries(Object.entries(VARSAYILAN).map(([id, l]) => [id, l.filter((t) => !dolu.some((z) => esit(z, t)))])), ...y }
}

const ANAHTAR = 'zation-tuslar'
let harita: Harita = VARSAYILAN
try {
  harita = tusOku(eskiAd(JSON.parse(localStorage.getItem(ANAHTAR) || '{}')))
  // sağdaki ikon artık tek basışta yeni pencere açar: eski kayıttaki çift basış düşer
  // Kontroller de Tümü'nün içine girdi: ikonu yok, çift basışı da yok
  for (const k of Object.keys(harita)) harita[k] = harita[k].filter((t) => !['cift:liste', 'cift:kontrol'].includes(t.c)).map((t) => (t.c === 'cift:sekme' ? { ...t, ad: 'Pencereler ×2' } : t))
  // bütün kontroller tek sayfada: eski "Ayarlar" ve "İşlevler" komutlarının kısayolları onu açar
  for (const eski of ['komutlar', 'islevler', 'b:islev', 'b:ayar']) {
    for (const t of harita[eski] ?? []) if (!harita['b:sayfak']?.some((x) => esit(x, t))) harita['b:sayfak'] = [...(harita['b:sayfak'] ?? []), t]
    delete harita[eski]
  }
  // menüde katlanan grup kalmadı
  delete harita['menu-katla']
  for (const k of Object.keys(harita)) harita[k] = harita[k].filter((t) => !['cift:islev', 'cift:ayar'].includes(t.c))
} catch {
  /* varsayılan */
}
const dinleyen = new Set<() => void>()
function yaz(h: Harita): void {
  harita = h
  try {
    localStorage.setItem(ANAHTAR, JSON.stringify(harita))
  } catch {
    /* bu oturumda kalır */
  }
  dinleyen.forEach((f) => f())
}
/** Kısayolu verir; başka bir komuttaydıysa ondan alınır ve o komutun kimliği döner. */
export function tusVer(id: string, t: Tus): string | undefined {
  if (dokuzMu(id)) {
    const kok = id.slice(0, -1)
    const eski = Object.keys(harita).find((k) => !k.startsWith(kok) && harita[k].some((x) => DOKUZ.some((n) => esit(x, rakam(t, n)))))
    yaz(dokuzEkle(harita, id, t))
    // öteki kısmın dokuzu birden alındıysa adı da birlikte söylenir
    return eski?.replace(/^(sekme|alan|site)\/\d$/, '$1/*')
  }
  const eski = Object.keys(harita).find((k) => k !== id && harita[k].some((x) => esit(x, t)))
  yaz(tusEkle(harita, id, t))
  return eski
}
export const tusSil = (t: Tus): void => yaz(t.c === HEPSI ? DOKUZ.reduce((h, n) => tusCikar(h, rakam(t, n)), harita) : tusCikar(harita, t))
export const tuslariOf = (id: string): Tus[] => tusGoster(harita, id)

// ---- 1-9 birlikte: `sekme/*` gibi bir kimlik dokuzunu birden anlatır. ⌘3 verilince dokuzu da ⌘'li olur; tek tek verilenler ayrıca durur.
const HEPSI = 'Digit*'
export const dokuzMu = (id: string): boolean => id.endsWith('/*')
const rakam = (t: Tus, n: number): Tus => ({ ...t, c: 'Digit' + n, ad: String(n) })
/** Komutun yazılacak kısayolları; birlikte verilende dokuzunda da ortak olanlar, "⌘1–9" gibi. */
export function tusGoster(h: Harita, id: string): Tus[] {
  if (!dokuzMu(id)) return h[id] ?? []
  const kok = id.slice(0, -1)
  return (h[kok + 1] ?? []).filter((t) => t.c === 'Digit1' && DOKUZ.every((n) => h[kok + n]?.some((x) => esit(x, rakam(t, n))))).map((t) => ({ ...t, c: HEPSI, ad: '1–9' }))
}
/** Dokuzuna birden: sayıların eski tuşu gider, yenisi gelir. */
export function dokuzEkle(h: Harita, id: string, t: Tus): Harita {
  const kok = id.slice(0, -1)
  const bos = { ...h, ...Object.fromEntries(DOKUZ.map((n) => [kok + n, (h[kok + n] ?? []).filter((x) => x.c !== 'Digit' + n)])) }
  return DOKUZ.reduce((y, n) => tusEkle(y, kok + n, rakam(t, n)), bos)
}
export function useTuslar(): Harita {
  return useSyncExternalStore(
    (f) => {
      dinleyen.add(f)
      return () => void dinleyen.delete(f)
    },
    () => harita,
  )
}
