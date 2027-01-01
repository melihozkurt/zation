// SUNUM KISMI: hazır boyutlar ve kullanıcının kendi boyutları, altında boyuttan bağımsız Tam ekran anahtarı. Basınca o boyutta başlar; sunum açıkken boyut hemen değişir. İçerinin büyüklüğü üç noktasındadır.
import { useState } from 'react'
import { Ico } from './Ico.tsx'
import { Satir } from './Liste.tsx'
import { useSerit } from './ortam.ts'
import { HAZIR_BOY, boyEkle } from './sunum.ts'
import { boyuSec, cercevede, sunum, sunumSimdi, sunumYaz, tamEkran, tamOlur, useSunum } from './sunumOlay.ts'
import { masaustu } from './yerli.ts'

export function SunumKisim({ kapat }: { kapat: () => void }) {
  const { menu } = useSerit()
  const { sec, kendi, tam, tamYok } = useSunum()
  const [adlanan, setAdlanan] = useState('')
  const adla = (id: string, ad: string) => {
    setAdlanan('')
    if (ad.trim()) sunumYaz({ kendi: sunumSimdi().kendi.map((x) => (x.id === id ? { ...x, ad: ad.trim() } : x)) })
  }
  const secili = (id: string) => cercevede && sec === id
  const ac = (id: string) => (boyuSec(id), kapat())
  const yeni = () => {
    const id = 'b' + Date.now().toString(36)
    sunumYaz(boyEkle(sunumSimdi(), id))
    setAdlanan(id)
  }
  return (
    <>
      {!masaustu && (
        <>
          {HAZIR_BOY.map((b) => <Satir key={b.id} n={b.ad} iko={b.i} kom={'sunum/' + b.id} deger={b.deger || undefined} secim on={secili(b.id)} bas={() => ac(b.id)} />)}
          {kendi.map((b) =>
            adlanan === b.id ? (
              <div key={b.id} className="sb-sat adla">
                <input autoFocus defaultValue={b.ad} aria-label="Boyutun adı" onFocus={(e) => e.target.select()} onBlur={(e) => adla(b.id, e.target.value)} onKeyDown={(e) => {
                  if (e.key !== 'Enter' && e.key !== 'Escape') return
                  e.stopPropagation()
                  adla(b.id, e.key === 'Enter' ? e.currentTarget.value : b.ad)
                }} />
              </div>
            ) : (
              <Satir key={b.id} n={b.ad} iko="sunum" kom={'sunum/' + b.id} secim on={secili(b.id)} bas={() => ac(b.id)} gizli sag={
                <button className="kb-d" aria-label={`${b.ad}: menü`} onClick={(e) => menu(e, { t: 'liste', dugme: e.currentTarget.getBoundingClientRect(), l: [{ i: 'pencil', n: 'Ad değiştir', go: () => setAdlanan(b.id) }, { i: 'trash-2', n: 'Sil', sil: true, onay: true, go: () => sunumYaz({ kendi: sunumSimdi().kendi.filter((x) => x.id !== b.id) }) }] })}><Ico n="ellipsis" s={20} /></button>
              } />
            ),
          )}
          <Satir n="Yeni boyut" iko="yeni" bas={yeni} />
          <div className="kb-cizgi" />
        </>
      )}
      <Satir n="Tam ekran" iko="tam-ekran" kom="tam-ekran" deger={tamYok ? 'Burada açılmıyor' : undefined} dis={!tamOlur} bas={tamEkran} son={masaustu ? undefined : <span className={'sw' + (tam ? ' on' : '')} />} />
      {cercevede && <Satir n="Sunumu bitir" iko="x" kom="sunum" bas={sunum} />}
    </>
  )
}
