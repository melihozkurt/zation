// Mac'te kurulu uygulamalar (yalnız masaüstü sürümünde). Liste bir kez okunur, çalışanlar panel açıldıkça tazelenir.
import { invoke } from '@tauri-apps/api/core'
import { useEffect, useSyncExternalStore } from 'react'
import { kabukSimdi } from './kabuk.ts'
import type { Action } from './model.ts'
import { masaustu } from './yerli.ts'

export type Uygulama = { ad: string; yol: string; ikon: string }
type Durum = { liste: Uygulama[]; acik: ReadonlySet<string>; hazir: boolean }

let durum: Durum = { liste: [], acik: new Set(), hazir: !masaustu }
let istendi = false
const dinleyen = new Set<() => void>()
const yaz = (d: Partial<Durum>) => {
  durum = { ...durum, ...d }
  dinleyen.forEach((f) => f())
}
const abone = (f: () => void) => {
  dinleyen.add(f)
  return () => void dinleyen.delete(f)
}
const hata = (e: unknown) => console.warn('uygulamalar:', e)

function tazele() {
  if (!masaustu) return
  if (!istendi) {
    istendi = true
    invoke<Uygulama[]>('uyg_liste')
      .then((liste) => yaz({ liste, hazir: true }))
      .catch((e) => {
        istendi = false
        hata(e)
        yaz({ hazir: true })
      })
  }
  invoke<string[]>('uyg_calisan')
    .then((l) => yaz({ acik: new Set(l) }))
    .catch(hata)
}

export function useUygulamalar(): Durum {
  useEffect(tazele, [])
  return useSyncExternalStore(abone, () => durum)
}

/** Uygulamayı açar; zaten açıksa öne getirir. */
export const uygAc = (yol: string) => {
  sonEkle(yol)
  void invoke('uyg_ac', { yol }).catch(hata)
}

/** Mac uygulaması: oturtma açıksa şeritte sekme olur, değilse kendi penceresinde açılır. */
export const macAc = (yol: string, ad: string, d: (a: Action) => void): void => {
  if (!masaustu || !kabukSimdi().yuvala) return uygAc(yol)
  sonEkle(yol)
  d({ t: 'mac', yol, ad })
}

const SON_KEY = 'zation-son-uyg'
const sonOku = (): string[] => {
  try {
    const x: unknown = JSON.parse(localStorage.getItem(SON_KEY) || '[]')
    return Array.isArray(x) ? x.filter((y): y is string => typeof y === 'string') : []
  } catch {
    return []
  }
}
/** Zation'dan en son açılan uygulamalar (yolları, en yenisi başta). */
export const sonUygulamalar = sonOku
export function sonEkle(yol: string): void {
  try {
    localStorage.setItem(SON_KEY, JSON.stringify([yol, ...sonOku().filter((x) => x !== yol)].slice(0, 6)))
  } catch {
    /* saklanamazsa liste kısa kalır */
  }
}
