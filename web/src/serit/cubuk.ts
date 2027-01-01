// Üst çubuğun düzeni. Ortada sekmenin parçası (ortaSol · ad · ortaSag), iki yanda istenen kadar grup:
//   [ sol grupları… ]   [ ortaSol · sekmenin adı · ortaSag ]   [ sag grupları… ]
// Her grup kendi cam hapı; "şeffaf" grup camsız durur, boşluk gibi görünür. Boş grup çizilmez ve editör kapanınca silinir.
// Her öğe ya hep görünür ya da yalnız fare çubuktayken ("fare"). Boşluk birden çok kez konabilir; sabitlenen kısayollar
// ("kisa:<tür>:<id>") da çubuğa konabilir. Sayfa menüsü (≡) kaldırılamaz: editöre oradan dönülür.
import { useSyncExternalStore } from 'react'

export type Oge = { k: string; fare?: boolean }
export type Grup = { id: string; ogeler: Oge[]; seffaf?: boolean }
export type Duzen = { sol: Grup[]; ortaSol: Oge[]; ortaSag: Oge[]; sag: Grup[] }
export type Taraf = 'sol' | 'sag'
/** Bir öğenin yeri: grup kimliği ya da ortanın bir yanı ('ortaSol', 'ortaSag'), ve sırası. */
export type Yer = { g: string; i: number }

/** Çubuğa konabilen işlevler. */
/** Çubuğa konabilecek bütün işlevler; g: editördeki listede hangi başlık altında. */
export const OGELER: Record<string, { n: string; i: string; d: string; g: string }> = {
  geri: { n: 'Geri', i: 'chevron-left', d: 'Sayfada önceki adres', g: 'Gezinme' },
  ileri: { n: 'İleri', i: 'chevron-right', d: 'Sayfada sonraki adres', g: 'Gezinme' },
  onceki: { n: 'Önceki pencere', i: 'sekme-onceki', d: 'Soldaki pencereye geç', g: 'Gezinme' },
  sonraki: { n: 'Sonraki pencere', i: 'sekme-sonraki', d: 'Sağdaki pencereye geç', g: 'Gezinme' },
  yenile: { n: 'Yenile', i: 'rotate-cw', d: 'Sayfayı yeniden yükle', g: 'Gezinme' },
  menu: { n: 'Sayfa menüsü', i: 'cizgi-2', d: 'Kaldırılamaz', g: 'Pencere' },
  boyut: { n: 'Pencere boyutu', i: 'gen-h', d: 'Dar, yarım, geniş', g: 'Pencere' },
  kapat: { n: 'Pencereyi kapat', i: 'x', d: 'Bulunulan pencere', g: 'Pencere' },
  bol: { n: 'Ekranı böl', i: 'bol-alt', d: 'Altına yeni pencere; bölmedeyse yan yana ↔ alt alta', g: 'Pencere' },
  yapis: { n: 'Sabitle', i: 'pin', d: 'Kayarken pencere solda ya da sağda durur', g: 'Pencere' },
  solmenu: { n: 'Sol menü', i: 'panel-left', d: 'Uygulamanın menüsü: açık, dar, gizli', g: 'Pencere' },
  yeni: { n: 'Yeni pencere', i: 'yeni', d: 'Paneli yeni pencere için aç', g: 'Pencere' },
  geriac: { n: 'Kapatılanı geri aç', i: 'undo-2', d: 'Son kapatılan', g: 'Pencere' },
  gorunum: { n: 'Görünüm', i: 'gor-serit', d: 'Tek sayfa, Yan yana, Hepsi, Ana sayfa', g: 'Görünüm' },
  ana: { n: 'Ana sayfa', i: 'gor-ana', d: 'Bulunulan yerin ana sayfası', g: 'Görünüm' },
  paylas: { n: 'Paylaş', i: 'share', d: 'Sayfanın bağlantısı', g: 'Diğer' },
  yardimci: { n: 'Yardımcı', i: 'sparkles', d: 'Yardımcıya sor', g: 'Diğer' },
  bosluk: { n: 'Boşluk', i: 'move-horizontal', d: 'Düğmeler arasına boş yer', g: 'Diğer' },
}
/** Kaldırılamayan öğeler (yalnız yeri değişir). */
export const KILITLI = ['menu']

export const DUZEN_ILK: Duzen = {
  sol: [{ id: 'g-sol', ogeler: [{ k: 'geri' }, { k: 'ileri' }] }],
  // sıra: sol menü, böl, en sonda boyut (her görünümde yok)
  ortaSol: [{ k: 'menu' }, { k: 'yapis', fare: true }, { k: 'solmenu', fare: true }, { k: 'bol', fare: true }, { k: 'boyut', fare: true }],
  ortaSag: [{ k: 'kapat', fare: true }, { k: 'yenile' }],
  sag: [{ id: 'g-sag', ogeler: [{ k: 'gorunum' }, { k: 'yeni' }] }],
}

const KEY = 'zation-cubuk'
const SURUM = 4
const gecerli = (k: string) => k in OGELER || /^kisa:(tool|proj):[\w-]+(:[\w-]+)?$/.test(k)
const ogeOku = (a: unknown): Oge[] =>
  (Array.isArray(a) ? a : [])
    .filter((o): o is Oge => !!o && typeof o === 'object' && typeof (o as Oge).k === 'string' && gecerli((o as Oge).k))
    .map((o) => ({ k: o.k, ...(o.fare ? { fare: true } : {}) }))
/** Gruplar; eski kayıtta (tek dizi öğe) tek gruba sarılır. */
const grupOku = (a: unknown, taraf: Taraf): Grup[] => {
  if (!Array.isArray(a)) return []
  if (a.length && typeof (a[0] as Oge).k === 'string') return [{ id: 'g-' + taraf, ogeler: ogeOku(a) }]
  return a
    .filter((g): g is Grup => !!g && typeof g === 'object' && typeof (g as Grup).id === 'string')
    .map((g) => ({ id: g.id, ogeler: ogeOku(g.ogeler), ...(g.seffaf ? { seffaf: true } : {}) }))
}

function oku(): Duzen {
  try {
    const x = JSON.parse(localStorage.getItem(KEY) || 'null') as Record<string, unknown> | null
    if (x && typeof x === 'object') {
      const d: Duzen = { sol: grupOku(x.sol, 'sol'), ortaSol: ogeOku(x.ortaSol), ortaSag: ogeOku(x.ortaSag), sag: grupOku(x.sag, 'sag') }
      // menü kaybolduysa (bozuk kayıt) başa geri konur
      if (!vardir(d, 'menu')) d.ortaSol.unshift({ k: 'menu' })
      // sürüm 2: "Böl" ve "Sol menü" eklendi; sürüm 3: ortada sıra sol menü, böl, boyut.
      // Eski kayda bir kez uygulanır: eksikse eklenir, ortadaysa bu sıraya dizilir.
      // sürüm 4: Sabitle (sola/sağa yapış) sayfa menüsünün hemen ardına
      if ((typeof x.v !== 'number' || x.v < 4) && !vardir(d, 'yapis')) {
        const i = d.ortaSol.findIndex((o) => o.k === 'menu')
        d.ortaSol.splice(i + 1, 0, { k: 'yapis', fare: true })
      }
      if (typeof x.v !== 'number' || x.v < 3) {
        const sira = ['solmenu', 'bol', 'boyut']
        for (const k of ['bol', 'solmenu']) if (!vardir(d, k)) d.ortaSol.push({ k, fare: true })
        const yerler = d.ortaSol.map((o, i) => (sira.includes(o.k) ? i : -1)).filter((i) => i >= 0)
        const dizili = yerler.map((i) => d.ortaSol[i]).sort((a, b) => sira.indexOf(a.k) - sira.indexOf(b.k))
        yerler.forEach((i, j) => (d.ortaSol[i] = dizili[j]))
      }
      return d
    }
  } catch {
    /* bozuk kayıt */
  }
  return kopya(DUZEN_ILK)
}

const kopya = (d: Duzen): Duzen => ({
  sol: d.sol.map((g) => ({ ...g, ogeler: [...g.ogeler] })),
  ortaSol: [...d.ortaSol],
  ortaSag: [...d.ortaSag],
  sag: d.sag.map((g) => ({ ...g, ogeler: [...g.ogeler] })),
})

/** Bir yerin öğe dizisi (kopya üstünde değiştirilebilir). */
export function dizi(d: Duzen, g: string): Oge[] | null {
  if (g === 'ortaSol' || g === 'ortaSag') return d[g]
  return [...d.sol, ...d.sag].find((x) => x.id === g)?.ogeler ?? null
}
export const grupOf = (d: Duzen, id: string): Grup | undefined => [...d.sol, ...d.sag].find((x) => x.id === id)

let duzen = oku()
const dinleyen = new Set<() => void>()

export function duzenYaz(d: Duzen): void {
  duzen = d
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...d, v: SURUM }))
  } catch {
    /* saklanamadıysa bu oturumda kalır */
  }
  dinleyen.forEach((f) => f())
}
/** Şu anki düzen (bileşen dışından, ör. kapanırken). */
export const duzenSimdi = (): Duzen => duzen
export const duzenSifirla = (): void => duzenYaz(kopya(DUZEN_ILK))

export function useDuzen(): Duzen {
  return useSyncExternalStore(
    (f) => {
      dinleyen.add(f)
      return () => dinleyen.delete(f)
    },
    () => duzen,
  )
}

/** Çubukta zaten var mı (boşluk hariç her öğe bir kez). */
export const vardir = (d: Duzen, k: string): boolean =>
  k !== 'bosluk' && [d.ortaSol, d.ortaSag, ...d.sol.map((g) => g.ogeler), ...d.sag.map((g) => g.ogeler)].some((a) => a.some((o) => o.k === k || (k.startsWith('kisa:') && kisaKok(o.k) === kisaKok(k))))

/** Bir öğeyi bir yerden alıp başka yere koyar. nereden null ise listeden yeni öğedir. */
export function tasi(d: Duzen, nereden: Yer | null, k: string, nereye: Yer): Duzen {
  if (!nereden && vardir(d, k)) return d
  const y = kopya(d)
  const hedef = dizi(y, nereye.g)
  if (!hedef) return d
  let oge: Oge = { k }
  let sira = nereye.i
  if (nereden) {
    const kaynak = dizi(y, nereden.g)
    if (!kaynak) return d
    oge = kaynak[nereden.i]
    kaynak.splice(nereden.i, 1)
    // aynı yerde ileri taşınırken çıkarılan yer sırayı bir kaydırır
    if (nereden.g === nereye.g && nereden.i < sira) sira--
  }
  hedef.splice(Math.max(0, Math.min(sira, hedef.length)), 0, oge)
  return y
}

export function cikar(d: Duzen, yer: Yer): Duzen {
  if (KILITLI.includes(dizi(d, yer.g)?.[yer.i]?.k ?? '')) return d
  const y = kopya(d)
  dizi(y, yer.g)?.splice(yer.i, 1)
  return y
}

export function fareDegistir(d: Duzen, yer: Yer): Duzen {
  const y = kopya(d)
  const a = dizi(y, yer.g)
  if (!a?.[yer.i]) return d
  const o = a[yer.i]
  a[yer.i] = o.fare ? { k: o.k } : { k: o.k, fare: true }
  return y
}

/** Yeni boş grup: tarafın dışına (solda en başa, sağda en sona). Kimliğini de döndürür. */
export function grupEkle(d: Duzen, taraf: Taraf): [Duzen, string] {
  const y = kopya(d)
  const id = 'g-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5)
  if (taraf === 'sol') y.sol.unshift({ id, ogeler: [] })
  else y.sag.push({ id, ogeler: [] })
  return [y, id]
}

export function grupSil(d: Duzen, id: string): Duzen {
  const g = grupOf(d, id)
  if (!g || g.ogeler.some((o) => KILITLI.includes(o.k))) return d
  const y = kopya(d)
  y.sol = y.sol.filter((x) => x.id !== id)
  y.sag = y.sag.filter((x) => x.id !== id)
  return y
}

export function seffafDegistir(d: Duzen, id: string): Duzen {
  const y = kopya(d)
  const g = grupOf(y, id)
  if (!g) return d
  if (g.seffaf) delete g.seffaf
  else g.seffaf = true
  return y
}

/** Boş grupları siler (editör kapanınca). */
export function temizle(d: Duzen): Duzen {
  // boş şeffaf grup kalır: çubukta boşluk olur. Boş cam grup silinir.
  const kalir = (g: Grup) => g.ogeler.length > 0 || !!g.seffaf
  if ([...d.sol, ...d.sag].every(kalir)) return d
  const y = kopya(d)
  y.sol = y.sol.filter(kalir)
  y.sag = y.sag.filter(kalir)
  return y
}

/** Çubuğa eklenmek üzere listeye konan kısayollar (sayfa menüsü › Çubuğa ekle). Anahtar: kisa:<tür>:<id>:<alan>. */
const EKLI_KEY = 'zation-cubuk-ekli'
let ekli: string[] = (() => {
  try {
    const a = JSON.parse(localStorage.getItem(EKLI_KEY) ?? '[]') as unknown
    return Array.isArray(a) ? a.filter((x): x is string => typeof x === 'string' && gecerli(x)) : []
  } catch {
    return []
  }
})()
const ekliDinleyen = new Set<() => void>()
function ekliYaz(a: string[]): void {
  ekli = a
  try {
    localStorage.setItem(EKLI_KEY, JSON.stringify(a))
  } catch {
    /* bu oturumda kalır */
  }
  ekliDinleyen.forEach((f) => f())
}
/** Aynı kısayol (alanı ne olursa olsun) için: kisa:<tür>:<id> */
export const kisaKok = (k: string): string => k.split(':').slice(0, 3).join(':')
export function useEkli(): string[] {
  return useSyncExternalStore(
    (f) => {
      ekliDinleyen.add(f)
      return () => ekliDinleyen.delete(f)
    },
    () => ekli,
  )
}
export const ekliMi = (k: string): boolean => ekli.some((x) => kisaKok(x) === kisaKok(k))
/** Listeye ekler ve çubuğun en sağdaki grubuna koyar (yoksa yeni grup). */
export function cubugaEkle(k: string): void {
  if (!ekliMi(k)) ekliYaz([...ekli, k])
  if (vardir(duzen, k) || [...duzen.sol, ...duzen.sag].some((g) => g.ogeler.some((o) => kisaKok(o.k) === kisaKok(k)))) return
  let d = duzen
  let g = d.sag[d.sag.length - 1]?.id
  if (!g) [d, g] = grupEkle(d, 'sag')
  duzenYaz(tasi(d, null, k, { g, i: dizi(d, g)?.length ?? 0 }))
}
/** Listeden de çubuktan da çıkarır. */
export function cubuktanCikar(k: string): void {
  ekliYaz(ekli.filter((x) => kisaKok(x) !== kisaKok(k)))
  const y = kopya(duzen)
  const sil = (a: Oge[]) => a.filter((o) => kisaKok(o.k) !== kisaKok(k))
  y.ortaSol = sil(y.ortaSol)
  y.ortaSag = sil(y.ortaSag)
  y.sol.forEach((g) => (g.ogeler = sil(g.ogeler)))
  y.sag.forEach((g) => (g.ogeler = sil(g.ogeler)))
  duzenYaz(y)
}
