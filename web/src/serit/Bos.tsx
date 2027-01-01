// BOŞ EKRAN: alanda hiçbir şey yokken ortada, boş pencerede onun içinde. Arama yerinde çalışır (menü açılmaz); yazılmadıkça altında
// son kapatılanlar ve Hızlı erişim durur. Boş penceredeyken seçilen onun yerine geçer (model 'yerine').
import { useEffect, useRef, useState } from 'react'
import { useAra } from './ara.ts'
import { Ico } from './Ico.tsx'
import type { Komut } from './komut.ts'
import { OgeListe } from './Liste.tsx'
import { useSonuclar } from './Sonuclar.tsx'

const kapat = () => {}

export function Bos({ kom, odakla, gizli }: { kom: Komut[]; /** gizli alan ya da pencere: sitelerin logosu istenmez, yazılan önceden sorulmaz */ gizli?: boolean; /** açılınca yazmaya hazır gelsin */ odakla?: boolean }) {
  const [q, setQ] = useState('')
  const sil = () => setQ('')
  const l = useSonuclar(useAra({ kom, q, kapat: sil, temizle: sil, yaz: setQ, gizli }))
  const girdi = useRef<HTMLInputElement>(null)
  useEffect(() => {
    // dokunmatikte klavye kendiliğinden açılmaz; başka bir yere yazılıyorsa odak alınmaz
    if (odakla && matchMedia('(hover:hover)').matches && !document.activeElement?.closest('input,textarea,[contenteditable]')) girdi.current?.focus({ preventScroll: true })
  }, [odakla])
  // Hızlı erişim'dekiler kapatılınca burada bir daha görünmez
  const sabit = new Set(kom.flatMap((k) => (k.id.startsWith('genel/') ? [k.n] : [])))
  const son = kom.filter((k) => k.id.startsWith('kapali/') && !sabit.has(k.n)).slice(0, 3)
  const genel = kom.filter((k) => k.id.startsWith('genel/')).slice(0, 8)
  return (
    <div className="kb-sabit be">
      <label className="be-ara cam">
        <Ico n="search" s={20} />
        <input
          ref={girdi}
          value={q}
          placeholder="Ara ya da adres yaz"
          aria-label="Ara ya da adres yaz"
          spellCheck={false}
          autoComplete="off"
          onChange={(e) => {
            setQ(e.target.value)
            l.basa()
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              if (!q) return
              e.preventDefault()
              return sil()
            }
            if (q.trim()) l.tusla(e)
          }}
        />
      </label>
      {q.trim() ? (
        <div className="be-ic" data-ac>{l.liste}</div>
      ) : (
        <div className="be-ic">
          {son.length > 0 && <div className="kb-bas">Son kapatılanlar</div>}
          {son.length > 0 && <OgeListe id="kapali" l={son} kapat={kapat} logo={!gizli} />}
          {genel.length > 0 && <div className="kb-bas">Hızlı erişim</div>}
          {genel.length > 0 && <OgeListe id="genel" l={genel} kapat={kapat} logo={!gizli} />}
        </div>
      )}
    </div>
  )
}
