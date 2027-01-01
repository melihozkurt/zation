// SİTE LİSTELERİ (Yer imleri, Okuma listesi ve açılan öteki listeler). Klasörler üstte, basınca yerinde açılır; içindekiler hemen altındadır.
// Sağ tık: ad değiştir, klasöre taşı, kaldır. Düzenlemede yalnız listede olanlar durur: ad, sıra, klasör, kaldır. Dışarıdan bir şey eklenmez.
import { useEffect, useState } from 'react'
import { katla, useKatli } from './durum.ts'
import { Ico } from './Ico.tsx'
import type { Komut } from './komut.ts'
import { useKabuk } from './kabuk.ts'
import { AltBas, Gorunum, OgeListe, Satir, useGor } from './Liste.tsx'
import { EKLER } from './ogemenu.ts'
import type { MenuOge } from './ortam.ts'
import { Tutamak, useTutamak } from './tutamak.tsx'
import { yerAyar } from './bolumler.ts'
import { klasorAd, klasorEkle, klasorSil, useYerimi, yerimiAd, yerimiKlasor, yerimiSil, yerimiSirala } from './yerimi.ts'

const KL = '~kl/'

/** Satırın yerinde ad yazma. */
export function AdGir({ ad, i, yaz, bitti }: { ad: string; i: string; yaz: (n: string) => void; bitti: () => void }) {
  return (
    <label className="kb-mara kb-adgir">
      <Ico n={i} s={20} />
      <input
        autoFocus
        defaultValue={ad}
        aria-label="Adı"
        spellCheck={false}
        onFocus={(e) => e.target.select()}
        onBlur={(e) => (e.target.value.trim() && yaz(e.target.value.trim()), bitti())}
        onKeyDown={(e) => {
          e.stopPropagation()
          if (e.key !== 'Enter' && e.key !== 'Escape') return
          e.nativeEvent.stopImmediatePropagation()
          if (e.key === 'Escape') e.currentTarget.value = ad
          e.currentTarget.blur()
        }}
      />
    </label>
  )
}

/** l: listenin siteleri (komut olarak) */
export function YerListe({ gid, l, kapat }: { gid: string; l: Komut[]; kapat: () => void }) {
  const g = useYerimi().find((x) => x.id === gid)
  const katlilar = useKatli()
  const ikon = useGor('yer:' + gid) !== 'l'
  const [adla, setAdla] = useState<string | null>(null)
  const yeni = yerAyar(useKabuk(), 'yer:' + gid).yeni
  const kls = g?.klasorler ?? []
  const icinde = (id: string) => l.filter((k) => k.kl === id)
  const klKom = kls.map((x): Komut => ({ id: KL + x.id, grup: '', n: x.ad, i: 'folder', val: String(icinde(x.id).length), ekran: true, go: () => katla('kl:' + x.id) }))
  const goster = [...klKom, ...l.filter((k) => !kls.some((x) => x.id === k.kl))]
  const oid = (k: Komut) => k.id.split('/').at(-1)!
  const ek = (k: Komut): MenuOge[] =>
    k.id.startsWith(KL)
      ? [{ i: 'pencil', n: 'Adını değiştir', go: () => setAdla(k.id) }, { i: 'x', n: 'Klasörü dağıt (siteler kalır)', go: () => klasorSil(gid, oid(k)) }]
      : [
          { i: 'pencil', n: 'Adını değiştir', go: () => setAdla(k.id) },
          ...kls.filter((x) => x.id !== k.kl).map((x) => ({ i: 'folder', n: `${x.ad} klasörüne taşı`, go: () => yerimiKlasor(oid(k), x.id) })),
          { i: 'folder-plus', n: 'Yeni klasöre al', go: () => setAdla(KL + klasorEkle(gid, oid(k))) },
          ...(k.kl ? [{ i: 'arrow-right', n: 'Klasörden çıkar', go: () => yerimiKlasor(oid(k), undefined) }] : []),
          { i: 'trash-2', n: 'Listeden kaldır', sil: true, go: () => yerimiSil(oid(k)) },
        ]
  // bu satırların işleri, içine girilince de çıkar
  useEffect(() => {
    for (const k of [...klKom, ...l]) EKLER.set(k.id, () => ek(k))
  })
  const adYaz = (k: Komut) => <AdGir key={k.id} ad={k.n} i={k.i} yaz={(n) => (k.id.startsWith(KL) ? klasorAd(gid, oid(k), n) : yerimiAd(oid(k), n))} bitti={() => setAdla(null)} />
  // adı hemen yerinde yazılır; sağ tıkla ya da Düzenle'den içine site alınır
  const yeniKlasor = () => setAdla(KL + klasorEkle(gid))
  const yeniKom: Komut = { id: '~klasor', grup: '', n: 'Yeni klasör', i: 'folder-plus', ekran: true, go: yeniKlasor }
  const liste = (x: Komut[]) => (ikon ? <OgeListe id={'yer:' + gid} l={x} kapat={kapat} ek={ek} /> : x.map((k) => (adla === k.id ? adYaz(k) : <OgeListe key={k.id} yalin id={'yer:' + gid} l={[k]} kapat={kapat} ek={ek} />)))
  const acik = (k: Komut) => k.id.startsWith(KL) && katlilar.includes('kl:' + oid(k))
  const ici = (k: Komut) => (
    <div key={k.id + '/ic'} className="kb-kl" role="group" aria-label={k.n}>
      {icinde(oid(k)).length ? liste(icinde(oid(k))) : <div className="kb-bas">Klasör boş</div>}
    </div>
  )
  if (ikon) {
    const yazilan = [...goster, ...l].find((k) => k.id === adla)
    return (
      <>
        {yazilan && adYaz(yazilan)}
        {liste(yeni === 'bas' ? [yeniKom, ...goster] : yeni === 'son' ? [...goster, yeniKom] : goster)}
        {goster.filter(acik).map((k) => [<AltBas key={k.id + '/ad'} id={'yer:' + gid} ad={k.n} />, ici(k)])}
      </>
    )
  }
  const yeniSatir = <Satir key="~klasor" n="Yeni klasör" iko="folder-plus" bas={yeniKlasor} />
  return <Gorunum id={'yer:' + gid}>{yeni === 'bas' && yeniSatir}{goster.map((k) => [liste([k]), acik(k) && ici(k)])}{yeni === 'son' && yeniSatir}</Gorunum>
}

/** Listeyi düzenle: yalnız listede olanlar. Klasörün üstüne sürüklenen içine girer. */
export function YerDuzen({ gid }: { gid: string }) {
  const g = useYerimi().find((x) => x.id === gid)
  const [tutulan, setTutulan] = useTutamak((id, yere) => yere && yerimiSirala(gid, id, yere))
  if (!g) return null
  const kls = g.klasorler ?? []
  const satir = (id: string, i: string, ad: string, yaz: (n: string) => void, sil: () => void, ne: string) => (
    <div key={id} className={'kb-asat kb-yduz' + (tutulan === id ? ' tutulu' : '')} data-bolum={id}>
      <span className="kb-ik"><Ico n={i} s={20} /></span>
      <input value={ad} onChange={(e) => yaz(e.target.value)} aria-label={`${ne} adı`} spellCheck={false} />
      {ne === 'Site' && <Tutamak ad={ad} tut={() => setTutulan(id)} adim={(y) => {
        const h = g.ogeler
        const n = h[h.findIndex((o) => o.id === id) + y]
        if (n) yerimiSirala(gid, id, n.id)
      }} />}
      <button className="kb-d" onClick={sil} aria-label={ne === 'Site' ? `${ad}: listeden kaldır` : `${ad}: klasörü dağıt`}>
        <Ico n="x" s={20} />
      </button>
    </div>
  )
  const siteler = (kl?: string) => g.ogeler.filter((o) => (kl ? o.kl === kl : !kls.some((x) => x.id === o.kl))).map((o) => satir(o.id, 'globe', o.n, (n) => yerimiAd(o.id, n), () => yerimiSil(o.id), 'Site'))
  return (
    <>
      {kls.map((x) => (
        <div key={x.id}>
          {satir(KL + x.id, 'folder', x.ad, (n) => klasorAd(gid, x.id, n), () => klasorSil(gid, x.id), 'Klasör')}
          <div className="kb-kl">{siteler(x.id)}</div>
        </div>
      ))}
      {siteler()}
      {(g.ogeler.length > 0 || kls.length > 0) && <div className="kb-cizgi" />}
      <button className="pr" onClick={() => klasorEkle(gid)}>
        <Ico n="folder-plus" s={20} />
        <span className="n">Yeni klasör</span>
      </button>
    </>
  )
}
