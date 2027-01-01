// KISIMLARI DÜZENLE: menüdeki bütün kısımlar tek yerde, gruplarıyla, en altta menünün kendisinde duranlar ve gizlenenler (dizilim.ts). Bir kısım yukarı sürüklenince menüye konur. Göz kapatır ve geri getirir, tutamak sırasını ve bölümünü değiştirir, satıra basınca kısmın kendi sayfası açılır.
// Bölümün başlığına basınca bölümün sayfası: orada değişen, içindeki her kısma geçer.
// O sayfa hiçbir kısım için ayrıca yazılmaz: üç noktasındakiyle aynıdır, kalıbından kurulur (kalip.ts, YerSayfa.tsx). Kapatılan kısım burada soluk durur, aramada yine çıkar.
import { useState } from 'react'
import { dokAcKapa, gorunur, icteki, kisimler, useBolumler, yerBilgi } from './bolumler.ts'
import { bolmeYeni } from './duzenek.ts'
import { BolmeDuzen, type DuzenOge } from './Duzenek.tsx'
import { Ico } from './Ico.tsx'
import { kabukYaz, useKabuk } from './kabuk.ts'
import { bolgeMi, dizilimAyir, dizilimBolme, konanlar, parcaMi } from './dizilim.ts'
import { kalipOf } from './kalip.ts'
import type { Komut } from './komut.ts'
import { ayriMi, bolAnahtar } from './yerayar.ts'
import { Satir } from './Liste.tsx'

export function KisimDuzen({ kom, gir, yeni }: { kom: Komut[]; /** kısmın kendi sayfası */ gir: (id: string) => void; yeni: () => void }) {
  const kb = useKabuk()
  const hepsi = useBolumler()
  const gruplar = kisimler(kb, hepsi)
  const b = dizilimBolme(kb.dizilim, gruplar)
  // gelindiğinde gizli olanlar en altta, Gizlenenler'dedir; ekran açıkken gizlenen yerinden oynamaz
  const [gizli] = useState(() => new Set(b.flatMap((g) => g.l).filter((id) => !gorunur(kb, id))))
  const bul = (id: string): DuzenOge | undefined => {
    // tek tek firmalar ve projeler Firmalar ile Projeler'in içindedir; menüye konmuşsa burada da yazar
    if (icteki(kb, id) && !konanlar(kb.dizilim).includes(id)) return undefined
    const y = yerBilgi(kb, hepsi, id, kom)
    return y && { n: y.ad, iko: <Ico n={y.i} s={20} />, val: y.uzak ? 'Mac’te' : ayriMi(kb.yer, id) ? 'Ayrı' : undefined, soluk: !gorunur(kb, id) }
  }
  return (
    <>
      <BolmeDuzen
        b={b}
        gizlenen={(id) => gizli.has(id) && !gorunur(kb, id)}
        oge={bul}
        yaz={(y) => kabukYaz(dizilimAyir(y, gruplar))}
        sabitGrup={bolgeMi}
        son={(id, ad) => {
          // alanlar ve pencereler gizlenmez
          if (parcaMi(id) && !kalipOf(id).gizlenir) return <span className="kb-yer36" />
          const acik = gorunur(kb, id)
          return (
            <button className="kb-d" aria-pressed={acik} aria-label={`${ad}: ${acik ? 'gizle' : 'göster'}`} onClick={() => dokAcKapa(id)}>
              <Ico n={acik ? 'eye' : 'eye-off'} s={20} />
            </button>
          )
        }}
        gir={gir}
        girBolum={(id) => gir(bolAnahtar(id))}
      />
      <Satir n="Grup ekle" iko="folder-plus" bas={() => kabukYaz({ kisimBol: bolmeYeni(gruplar) })} />
      <Satir n="Yeni liste" iko="yeni" bas={yeni} />
    </>
  )
}
