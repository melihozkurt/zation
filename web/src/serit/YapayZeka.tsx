// YAPAY ZEKÂ KISMI: yalnız Zation'ın kendi sohbetleri. Seçim ve ayar burada yapılmaz: model, anahtar, siteler ve kısayolları kısmın üç noktasındadır (kalip.ts yz, YerSayfa.tsx).
import { Fragment, useState } from 'react'
import { yerKac } from './bolumler.ts'
import { Ico } from './Ico.tsx'
import { useKabuk } from './kabuk.ts'
import { AcOk, Onay, OnayliSatir, Satir } from './Liste.tsx'
import type { State } from './model.ts'
import { once, SOHBET_ON } from './ogeler.ts'
import { useSerit } from './ortam.ts'
import { anahtarYaz, gorunen, sohbetAc, sohbetSil, useAnahtar, useSohbet } from './sohbet.ts'
import { SIRKET, SIRKETLER, type Sirket } from './saglayici.ts'

/** "Daha fazla göster" her basışta bu kadar ekler; ilk kaç tanesinin görüneceği kısmın ayarıdır */
const EK = 20

export function YapayZeka({ s, kapat }: { s: State; kapat: () => void }) {
  const { d } = useSerit()
  const kb = useKabuk()
  const { l, akan } = useSohbet()
  const [ek, setEk] = useState(0)
  const [silinen, setSilinen] = useState('')
  const cur = s.st.panes.find((p) => p.id === s.st.act)
  const sohbetler = gorunen(l, s.alan)
  const kac = yerKac(kb, 'yz') + ek
  return (
    <>
      <Satir n="Yeni sohbet" iko="yeni" kom="sohbet" bas={() => (kapat(), sohbetAc(d))} />
      {sohbetler.slice(0, kac).map((x) =>
        silinen === x.id ? (
          <Onay key={x.id} ad={x.ad} vazgec={() => setSilinen('')} sil={() => (setSilinen(''), sohbetSil(d, x.id))} />
        ) : (
          <Satir
            key={x.id}
            n={x.ad}
            iko="message-circle"
            deger={akan[x.id] !== undefined ? 'Yazıyor…' : once(x.t)}
            kom={SOHBET_ON + x.id}
            on={cur?.kind === 'sohbet' && cur.ref === x.id}
            bas={() => (kapat(), sohbetAc(d, x))}
            gizli
            sag={
              <button className="kb-d" aria-label={`${x.ad}: sil`} onClick={() => setSilinen(x.id)}>
                <Ico n="trash-2" s={20} />
              </button>
            }
          />
        ),
      )}
      {sohbetler.length > kac && <Satir n="Daha fazla göster" iko="chevron-down" deger={String(sohbetler.length - kac)} bas={() => setEk(ek + EK)} />}
    </>
  )
}

/** ANAHTARLAR: her şirketin API anahtarı. Kullanıcı kendisi yazar; yazılan bir daha gösterilmez */
export function Anahtarlar({ kapat }: { kapat: () => void }) {
  const eklenen = useAnahtar().split(',')
  const [acik, setAcik] = useState(false)
  const [bu, setBu] = useState<Sirket>()
  return (
    <>
      <Satir n="Anahtarlar" iko="key-round" kom="yz-anahtar" deger={SIRKETLER.filter((x) => eklenen.includes(x)).map((x) => SIRKET[x].ad).join(', ') || 'Yok'} acik={acik} son={<AcOk acik={acik} />} bas={() => setAcik(!acik)} />
      {acik && (
        <div className="kb-altina">
          {SIRKETLER.map((x) => (
            <Fragment key={x}>
              <Satir n={SIRKET[x].ad} deger={eklenen.includes(x) ? 'Eklendi' : 'Ekle'} acik={bu === x} son={<AcOk acik={bu === x} />} bas={() => setBu(bu === x ? undefined : x)} />
              {bu === x && (eklenen.includes(x) ? <OnayliSatir n="Anahtarı sil" iko="trash-2" bas={() => anahtarYaz(x, '')} /> : <AnahtarGir x={x} bitti={() => setBu(undefined)} kapat={kapat} />)}
            </Fragment>
          ))}
          <div className="kb-not">Uygulama kapanınca silinir. Aboneliğinden ayrıdır: ücreti anahtarın hesabından alınır.</div>
        </div>
      )}
    </>
  )
}
function AnahtarGir({ x, bitti, kapat }: { x: Sirket; bitti: () => void; kapat: () => void }) {
  const { d } = useSerit()
  const [y, setY] = useState('')
  const { ad, al } = SIRKET[x]
  const kaydet = () => {
    if (!y.trim()) return
    anahtarYaz(x, y)
    bitti()
  }
  return (
    <>
      <div className="kb-asat">
        <label className="kb-mara">
          <input type="password" autoFocus value={y} placeholder="Anahtarı yapıştır" aria-label={`${ad} API anahtarı`} autoComplete="off" spellCheck={false} onChange={(e) => setY(e.target.value)} onKeyDown={(e) => (e.stopPropagation(), e.key === 'Enter' ? kaydet() : e.key === 'Escape' && (setY(''), e.currentTarget.blur()))} />
        </label>
        <button className="kb-d" aria-label="Anahtarı ekle" disabled={!y.trim()} onClick={kaydet}>
          <Ico n="check" s={20} />
        </button>
      </div>
      <Satir n="Anahtar al" iko="external-link" bas={() => (d({ t: 'web', url: al }), kapat())} />
    </>
  )
}
