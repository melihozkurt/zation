// Uygulamanın anlık durumu, Body gibi durumu prop olarak almayan bileşenler için (ör. başlangıç sayfası).
import './ilkgorunum.ts'
import { useSyncExternalStore } from 'react'
import { arkaMi } from './tema.ts'
import type { Action, State } from './model.ts'

let son: State | null = null
const dinle = new Set<() => void>()
export function durumYaz(s: State): void {
  son = s
  dinle.forEach((f) => f())
}
export function useDurum(): State | null {
  return useSyncExternalStore(
    (f) => {
      dinle.add(f)
      return () => dinle.delete(f)
    },
    () => son,
  )
}

/** "+" yeni sekme açmaz, üstteki paneli açar: yazılan adres yeni sekmede açılır, kısayollar açık gelir.
 *  Ad alanına basınca açılan panel ise bulunulan sekmede gezinir. Panel kapanınca yeniBitir. */
let yeni = false
export const yeniMi = (): boolean => yeni
export const yeniBitir = (): void => {
  yeni = false
}
export function yeniPanel(d: (a: Action) => void, acikMi: boolean): void {
  yeni = true
  if (!acikMi) d({ t: 'cmd' })
}

/** Paneldeki "Kısayollar" bölümü gizli mi (sekmeleri görmek isteyen kısayolları kapatabilir). Tarayıcıda saklanır. */
const KISA_GIZLI = 'zation-kisa-gizli'
let kisaGizli = (() => {
  try {
    return localStorage.getItem(KISA_GIZLI) === '1'
  } catch {
    return false
  }
})()
const kisaDinleyen = new Set<() => void>()
export function kisaGizliYaz(v: boolean): void {
  kisaGizli = v
  try {
    localStorage.setItem(KISA_GIZLI, v ? '1' : '0')
  } catch {
    /* bu oturumda kalır */
  }
  kisaDinleyen.forEach((f) => f())
}
export function useKisaGizli(): boolean {
  return useSyncExternalStore(
    (f) => {
      kisaDinleyen.add(f)
      return () => kisaDinleyen.delete(f)
    },
    () => kisaGizli,
  )
}

/** Pano etiketi ayarları: ad, kapat ve boyut düğmesi görünsün mü. Ad başta kapalı. Tarayıcıda saklanır. */
export type EtiketAyar = { ad: boolean; kapat: boolean; boyut: boolean }
const ETIKET = 'zation-etiket'
let etiket: EtiketAyar = (() => {
  const ilk = { ad: false, kapat: true, boyut: true }
  try {
    return { ...ilk, ...(JSON.parse(localStorage.getItem(ETIKET) ?? '{}') as Partial<EtiketAyar>) }
  } catch {
    return ilk
  }
})()
const etiketDinleyen = new Set<() => void>()
export function etiketYaz(x: Partial<EtiketAyar>): void {
  etiket = { ...etiket, ...x }
  try {
    localStorage.setItem(ETIKET, JSON.stringify(etiket))
  } catch {
    /* bu oturumda kalır */
  }
  etiketDinleyen.forEach((f) => f())
}
export function useEtiket(): EtiketAyar {
  return useSyncExternalStore(
    (f) => {
      etiketDinleyen.add(f)
      return () => etiketDinleyen.delete(f)
    },
    () => etiket,
  )
}

/** Panelde kapatılmış (katlanmış) gruplar: "Sık kullanılanlar", "Okuma listesi", "Geçmiş" gibi. */
const KATLI = 'zation-katli'
let katli: string[] = (() => {
  try {
    return JSON.parse(localStorage.getItem(KATLI) || '[]') as string[]
  } catch {
    return []
  }
})()
const katliDinleyen = new Set<() => void>()
export const katla = (k: string): void => katlaYaz([[k, !katli.includes(k)]])
/** Birçok anahtarı birden yazar: [anahtar, listede olsun mu] */
export function katlaYaz(l: [string, boolean][]): void {
  const cikan = new Set(l.map((x) => x[0]))
  katli = [...katli.filter((x) => !cikan.has(x)), ...l.filter((x) => x[1]).map((x) => x[0])]
  try {
    localStorage.setItem(KATLI, JSON.stringify(katli))
  } catch {
    /* bu oturumda kalır */
  }
  katliDinleyen.forEach((f) => f())
}
/** Bölümün bütün gruplarını birden açıp kapayan işlev. */
export const katlaHepsi = new Map<string, () => void>()
export function useKatli(): string[] {
  return useSyncExternalStore(
    (f) => {
      katliDinleyen.add(f)
      return () => katliDinleyen.delete(f)
    },
    () => katli,
  )
}

/** Genel kısayollar: alan ya da tarayıcıdan bağımsız, panelin en üstünde duranlar.
 *  Anahtar: `web:<adres>` ya da `kisa:<tool|proj>:<kimlik>:<alan>`. */
const GENEL = 'zation-genel'
/** Hızlı erişim'de hazır gelenler. Bir kez eklenir: çıkarılan geri gelmez */
export const GENEL_HAZIR: [string, string][] = [['https://www.youtube.com', 'YouTube'], ['https://translate.google.com', 'Google Çeviri'], ['https://duck.ai', 'Duck.ai']]
const HAZIR = 'zation-genel-hazir'
let genel: string[] = (() => {
  try {
    const l = JSON.parse(localStorage.getItem(GENEL) || '[]') as string[]
    if (localStorage.getItem(HAZIR)) return l
    const y = [...new Set([...l, ...GENEL_HAZIR.map(([u]) => 'web:' + u)])]
    localStorage.setItem(GENEL, JSON.stringify(y))
    localStorage.setItem(HAZIR, '1')
    return y
  } catch {
    return []
  }
})()
const genelDinleyen = new Set<() => void>()
export function genelAcKapa(k: string): void {
  genel = genel.includes(k) ? genel.filter((x) => x !== k) : [...genel, k]
  try {
    localStorage.setItem(GENEL, JSON.stringify(genel))
  } catch {
    /* bu oturumda kalır */
  }
  genelDinleyen.forEach((f) => f())
}
export const genelSimdi = (): string[] => genel
export function useGenel(): string[] {
  return useSyncExternalStore(
    (f) => {
      genelDinleyen.add(f)
      return () => genelDinleyen.delete(f)
    },
    () => genel,
  )
}
/** Genel kısayolu sürükleyerek yeniden sırala: `k`, `hedef`in önüne ya da ardına. */
export function genelTasi(k: string, hedef: string, sonra: boolean): void {
  if (k === hedef) return
  const l = genel.filter((x) => x !== k)
  const i = l.indexOf(hedef)
  if (i < 0) return
  l.splice(sonra ? i + 1 : i, 0, k)
  genel = l
  try {
    localStorage.setItem(GENEL, JSON.stringify(genel))
  } catch {
    /* bu oturumda kalır */
  }
  genelDinleyen.forEach((f) => f())
}

/** Arka plan: akış (alan renginden yavaş ışık), şafak (çok renkli yavaş dönen), düz. */
export type HazirArka = 'akis' | 'safak' | 'gece' | 'deniz' | 'orman' | 'gul' | 'aksam' | 'lavanta' | 'kum' | 'kuzey' | 'uzay' | 'kor' | 'daglar' | 'sehir' | 'dalgalar' | 'col' | 'harita' | 'geometri' | 'noktali' | 'kareli' | 'canli' | 'yayla' | 'yaylayolu' | 'lav' | 'ipekmor' | 'zumrut' | 'okyanus' | 'murekkep' | 'mercan' | 'tropik' | 'galaksi' | 'mehtap' | 'neon' | 'orgu' | 'dokuma' | 'akinti' | 'telkari' | 'kizil' | 'kazak' | 'kilim' | 'halka' | 'duz'
/** kullanıcının kendi arka planı (kendiarka.ts) */
export type Arka = HazirArka | `kendi-${string}`
const ARKA = 'zation-arka'
let arka: Arka = ((): Arka => {
  const v = localStorage.getItem(ARKA) as Arka
  return arkaMi(v) ? v : 'akis'
})()
const arkaDinleyen = new Set<() => void>()
export function arkaYaz(v: Arka): void {
  arka = v
  try {
    localStorage.setItem(ARKA, v)
  } catch {
    /* bu oturumda kalır */
  }
  arkaDinleyen.forEach((f) => f())
}
export function useArka(): Arka {
  return useSyncExternalStore(
    (f) => {
      arkaDinleyen.add(f)
      return () => arkaDinleyen.delete(f)
    },
    () => arka,
  )
}

/** Sol yan panel: kapalı → açık → dar (yalnız ikonlar) → kapalı. Soldaki düğme sırayla geçer. */
export type Yan = 'kapali' | 'acik' | 'dar'
const YAN = 'zation-yan'
let yan: Yan = ((): Yan => {
  const v = localStorage.getItem(YAN)
  return v === 'acik' || v === 'dar' ? v : v === '1' ? 'acik' : 'kapali'
})()
const yanDinleyen = new Set<() => void>()
export function yanAcKapa(): void {
  yan = yan === 'kapali' ? 'acik' : yan === 'acik' ? 'dar' : 'kapali'
  try {
    localStorage.setItem(YAN, yan)
  } catch {
    /* bu oturumda kalır */
  }
  yanDinleyen.forEach((f) => f())
}
export function yanYaz(v: Yan): void {
  yan = v
  try {
    localStorage.setItem(YAN, yan)
  } catch {
    /* bu oturumda kalır */
  }
  yanDinleyen.forEach((f) => f())
}
export function useYan(): Yan {
  return useSyncExternalStore(
    (f) => {
      yanDinleyen.add(f)
      return () => yanDinleyen.delete(f)
    },
    () => yan,
  )
}

/** Malzeme: cam (bulanık, yarı saydam) ya da düz (dolu zemin). */
export type Malzeme = 'cam' | 'duz'
const MALZEME = 'zation-malzeme'
let malzeme: Malzeme = localStorage.getItem(MALZEME) === 'duz' ? 'duz' : 'cam'
const malzemeDinleyen = new Set<() => void>()
export function malzemeYaz(v: Malzeme): void {
  malzeme = v
  try {
    localStorage.setItem(MALZEME, v)
  } catch {
    /* bu oturumda kalır */
  }
  malzemeDinleyen.forEach((f) => f())
}
export function useMalzeme(): Malzeme {
  return useSyncExternalStore(
    (f) => {
      malzemeDinleyen.add(f)
      return () => malzemeDinleyen.delete(f)
    },
    () => malzeme,
  )
}
