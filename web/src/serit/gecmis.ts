// Web sayfasının içinde tıklanan bağlantılar: çerçeve başka bir siteyi gösterdiği için adresini okuyamayız,
// ama tarayıcının ortak geçmişi bu gezintileri de tutar. Hangi panonun çerçevesinde gezinildiğini sırayla saklarız;
// geri/ileri o panonun en son gezintisiyse tarayıcının kendi geri/ilerisini kullanır, değilse panonun kendi adres geçmişini.
import { useSyncExternalStore, type Dispatch } from 'react'
import type { Action, Pane } from './model.ts'

const geri: string[] = []
const ileri: string[] = []
const bekle = new Set<string>()
let surum = 0
const dinle = new Set<() => void>()
const yay = () => {
  surum++
  dinle.forEach((f) => f())
}

/** Çerçeve yeni bir sayfa yükledi (ilk yükleme hariç). Bizim geri/ilerimizin yol açtığı yükleme sayılmaz. */
export function cerceveYuklendi(id: string): void {
  if (bekle.delete(id)) return
  geri.push(id)
  ileri.length = 0
  yay()
}

const geriVar = (id: string) => geri[geri.length - 1] === id
const ileriVar = (id: string) => ileri[ileri.length - 1] === id

export function geriOlur(p: Pane): boolean {
  return p.kind === 'web' && (geriVar(p.id) || p.hi > 0)
}
export function ileriOlur(p: Pane): boolean {
  return p.kind === 'web' && (ileriVar(p.id) || p.hi < p.hist.length - 1)
}

export function geriGit(p: Pane, d: Dispatch<Action>): void {
  if (geriVar(p.id)) {
    geri.pop()
    ileri.push(p.id)
    bekle.add(p.id)
    history.back()
    yay()
  } else d({ t: 'hist', id: p.id, d: -1 })
}

export function ileriGit(p: Pane, d: Dispatch<Action>): void {
  if (ileriVar(p.id)) {
    ileri.pop()
    geri.push(p.id)
    bekle.add(p.id)
    history.forward()
    yay()
  } else d({ t: 'hist', id: p.id, d: 1 })
}

/** Geri/ileri düğmelerinin durumu değişince yeniden çizilsin diye. */
export function useGecmis(): number {
  return useSyncExternalStore(
    (f) => {
      dinle.add(f)
      return () => dinle.delete(f)
    },
    () => surum,
  )
}
