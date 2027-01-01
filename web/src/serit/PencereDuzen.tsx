// BU PENCERE'Yİ DÜZENLE: parçalar (Pencere, Gezinme, Yerleşim…) ve içlerindeki işler. Kısımlar ve çubukla aynı ekran (Duzenek.tsx): sürükle, adını yaz, gizle, grup ekle.
// Öndeki uygulamanın kendi sayfaları tek satırdır: basınca o uygulamanın kendi düzeni açılır.
import { useState } from 'react'
import { bolmeYeni } from './duzenek.ts'
import { BolmeDuzen, type DuzenOge } from './Duzenek.tsx'
import { Ico } from './Ico.tsx'
import { IC_PARCA, parcalar } from './islevyer.ts'
import { kabukYaz, useKabuk } from './kabuk.ts'
import type { Komut } from './komut.ts'
import { Satir } from './Liste.tsx'
import type { State } from './model.ts'

export function PencereDuzen({ s, kom, gir }: { s: State; kom: Komut[]; gir: (id: string) => void }) {
  const { pencereBol, pencereGizli } = useKabuk()
  const [ilkGizli] = useState(() => new Set(pencereGizli))
  const b = parcalar(pencereBol)
  const cur = s.st.panes.find((p) => p.id === s.st.act)
  const proje = cur?.kind === 'proj' ? `proje:${cur.fm}:${cur.ref}` : undefined
  const oge = (id: string): DuzenOge | undefined => {
    const soluk = pencereGizli.includes(id)
    if (id === IC_PARCA) return { n: 'Uygulamanın sayfaları', iko: <Ico n="uygulama" s={20} />, soluk }
    const k = kom.find((x) => x.id === id)
    return k && { n: k.n, iko: <Ico n={k.i} s={20} />, soluk }
  }
  return (
    <>
      <BolmeDuzen
        b={b}
        gizlenen={(id) => ilkGizli.has(id) && pencereGizli.includes(id)}
        oge={oge}
        yaz={(pencereBol) => kabukYaz({ pencereBol })}
        son={(id, ad) => {
          const gizli = pencereGizli.includes(id)
          return (
            <button className="kb-d" aria-pressed={!gizli} aria-label={`${ad}: ${gizli ? 'göster' : 'gizle'}`} onClick={() => kabukYaz({ pencereGizli: gizli ? pencereGizli.filter((x) => x !== id) : [...pencereGizli, id] })}>
              <Ico n={gizli ? 'eye-off' : 'eye'} s={20} />
            </button>
          )
        }}
      />
      <div className="kb-cizgi" />
      <Satir n="Grup ekle" iko="folder-plus" bas={() => kabukYaz({ pencereBol: bolmeYeni(b) })} />
      {proje && <Satir n="Bu projenin sayfalarını düzenle" iko="sliders-horizontal" gir={proje} son={<Ico n="chevron-right" s={20} />} bas={() => gir(proje)} />}
      {(pencereBol.length > 0 || pencereGizli.length > 0) && <Satir n="Hazır hâline dön" iko="undo-2" bas={() => kabukYaz({ pencereBol: [], pencereGizli: [] })} />}
    </>
  )
}
