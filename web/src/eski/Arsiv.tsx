// Uygulama Arşivi düzeni (iOS'teki gibi): her klasör dört parça.
// İlk üç kısayola klasörü açmadan doğrudan basılır; dördüncü parça kalanların küçük ızgarasıdır ve klasörü açar.
// Klasörde dört ya da daha az kısayol varsa dördüncü de doğrudan basılır.
// `perde`: klasör sayfanın üstünde bulanık bir perdeyle açılır (başlangıç sayfası); yoksa yerinde açılır (kısayol listesi).
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { Ico } from './Ico.tsx'

export type ArsivOge = { k: string; n: string; simge: ReactNode; go: () => void; acik?: boolean }
export type ArsivKlasor = { k: string; ad: string; renk?: string; ogeler: ArsivOge[] }

const renkOf = (x: ArsivKlasor) => (x.renk ? ({ '--bs-renk': x.renk } as CSSProperties) : undefined)

export function Arsiv({ klasorler, perde, pasif }: { klasorler: ArsivKlasor[]; perde?: boolean; pasif?: boolean }) {
  const [acik, setAcik] = useState<string | null>(null)
  useEffect(() => {
    if (!acik) return
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.stopPropagation()
      setAcik(null)
    }
    window.addEventListener('keydown', esc, true)
    return () => window.removeEventListener('keydown', esc, true)
  }, [acik])
  const ac = klasorler.find((x) => x.k === acik)
  const ti = pasif ? -1 : undefined

  const oge = (o: ArsivOge, buyuk?: boolean) => (
    <button key={o.k} className={(buyuk ? 'ars-oge' : 'ars-hucre') + (o.acik ? ' acik-oge' : '')} onClick={o.go} aria-label={o.n} tabIndex={ti}>
      <span className="ars-tl">{o.simge}</span>
      {buyuk && <span className="ars-oad">{o.n}</span>}
    </button>
  )

  const acikKlasor = ac && (
    <div className={'ars-acik' + (ac.renk ? ' renkli' : '')} style={renkOf(ac)} onClick={(e) => e.stopPropagation()} role="dialog" aria-label={ac.ad}>
      <div className="ars-acik-bas">
        {!perde && (
          <button className="adp" onClick={() => setAcik(null)} aria-label="Geri">
            <Ico n="chevron-left" s={18} />
          </button>
        )}
        <h3>{ac.ad}</h3>
      </div>
      <div className="ars-acik-izgara">{ac.ogeler.length ? ac.ogeler.map((o) => oge(o, true)) : <div className="ars-bos">Bu klasör boş.</div>}</div>
    </div>
  )

  if (ac && !perde) return <div className="ars">{acikKlasor}</div>

  return (
    <div className="ars">
      <div className="ars-izgara">
        {klasorler.map((x) => {
          const cok = x.ogeler.length > 4
          const dogrudan = x.ogeler.slice(0, cok ? 3 : 4)
          const kalan = cok ? x.ogeler.slice(3) : []
          return (
            <div key={x.k} className={'ars-k' + (x.renk ? ' renkli' : '')} style={renkOf(x)}>
              <div className="ars-kutu">
                {dogrudan.map((o) => oge(o))}
                {cok && (
                  <button className="ars-hucre ars-kalan" onClick={() => setAcik(x.k)} aria-label={`${x.ad}: tümü (${x.ogeler.length})`} tabIndex={ti}>
                    {kalan.slice(0, 4).map((o) => (
                      <span key={o.k} className="ars-mini">
                        {o.simge}
                      </span>
                    ))}
                  </button>
                )}
              </div>
              <button className="ars-ad" onClick={() => setAcik(x.k)} tabIndex={ti}>
                {x.ad}
              </button>
            </div>
          )
        })}
      </div>
      {ac && perde && (
        <div className="ars-perde" onClick={() => setAcik(null)}>
          {acikKlasor}
        </div>
      )}
    </div>
  )
}
