import type { Core } from './core/wasm'
import { Serit } from './serit/Serit.tsx'
import { Sunum } from './serit/Sunum.tsx'
import { useSunum } from './serit/sunumOlay.ts'

// Zation'ın arayüzü Şerit'tir. Önceki küçük tarayıcı denemesi src/eski/ altında durur.
export default function App({ core }: { core: Core }) {
  // sunumda uygulama çerçevenin içinde çalışır (sunumOlay.ts)
  return useSunum().acik ? <Sunum /> : <Serit core={core} />
}
