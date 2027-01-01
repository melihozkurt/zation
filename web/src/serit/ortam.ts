// Parçaların ortak kullandığı, değişmeyen üç şey: eylem gönderme, çekirdek (adres sınıflandırma) ve sağ tık menüsü.
// Durum buradan geçmez; parçalara özellik olarak verilir, böylece değişmeyen pano yeniden çizilmez.
import { createContext, useContext, type Dispatch, type MouseEvent } from 'react'
import type { Core } from '../core/wasm'
import type { Action } from './model.ts'

/** Sağ tık menüsünün satırı; null çizgidir */
export type MenuOge = { /** altına açılan seçenekler; varsa `go` çalışmaz */ alt?: NonNullable<MenuOge>[]; i: string; /** sitenin logosu; yüklenmezse i */ url?: string; n: string; go: () => void; /** silen iş: kırmızı */ sil?: boolean; /** geri alınamaz: satır yerinde Vazgeç ve Sil'e döner */ onay?: boolean; /** o an seçili olan */ secili?: boolean; /** içine girilince üstte ikonla dururken kısa adı */ kisa?: string } | null
export type Menu = { t: 'liste'; l: MenuOge[]; /** düğmenin menüsü: düğmenin üstünde (yer yoksa altında) durur, onu örtmez */ dugme?: { left: number; top: number; bottom: number } } | { t: 'pane'; id: string } | { t: 'grp'; id: string } | { t: 'open'; kind: 'tool' | 'proj'; ref: string }
export type Ortam = { d: Dispatch<Action>; core: Core; menu: (e: MouseEvent, m: Menu) => void }

export const SeritOrtam = createContext<Ortam | null>(null)

/** Alanların kısayolları (seyrek değişir): uygulamanın menüsündeki kısayol listesi için. */
export type Firmalar = Record<string, { tools: string[]; fav: string[] }>
export const FirmOrtam = createContext<Firmalar>({})
export const useFirmalar = (): Firmalar => useContext(FirmOrtam)

export function useSerit(): Ortam {
  const o = useContext(SeritOrtam)
  if (!o) throw new Error('Şerit ortamı yok')
  return o
}
