// Seçilen alternatifi yükler ve çubuğun yerine çizer.
import { lazy, Suspense, type ComponentType } from 'react'
import type { Komut } from '../serit/komut.ts'
import type { State } from '../serit/model.ts'

/** eski: asıl arayüze döner. menu: asıl menüyü açar */
type Props = { s: State; kom: Komut[]; eski: () => void; menu: () => void }
const CIZEN: Record<string, ComponentType<Props>> = {
  'sag-panel': lazy(() => import('./sag-panel/SagDeneme.tsx').then((m) => ({ default: m.SagDeneme }))),
}

export function Alternatif({ id, ...x }: Props & { id: string }) {
  const C = CIZEN[id]
  return C ? <Suspense><C {...x} /></Suspense> : null
}
