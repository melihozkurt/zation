// BİR SATIRIN İÇİ: → ya da ↩ ile girilince listenin yerine gelen içi. Seçenekleri (Boyut › Geniş), içindeki ekranlar (proje sayfası) ve işleri.
import { Fragment, useState } from 'react'
import { Ico } from './Ico.tsx'
import type { Komut } from './komut.ts'
import { AcOk, Gorunum, OgeListe, OnayliSatir, Ornekler, Satir } from './Liste.tsx'
import { RENKLI } from './tema.ts'
import type { State } from './model.ts'
import { kisayolIsleri, ogeIsleri, pencereIsleri, sadeMenu } from './ogemenu.ts'
import { useSerit, type MenuOge } from './ortam.ts'

/** İçine girilenin kimliği: açık pencere sırasıyla değil kendisiyle anılır, biri kapanınca başkasına geçmesin. */
// oxlint-disable-next-line react/only-export-components
export const icKimlik = (k: Komut): string => (k.pane ? '@' + k.pane : k.id)
// oxlint-disable-next-line react/only-export-components
export const icKomut = (id: string, kom: Komut[]): Komut | undefined => (id.startsWith('@') ? kom.find((k) => k.pane === id.slice(1)) : kom.find((k) => k.id === id))

/** Kısa adı olanlar üstte dörtlü ikonlar, ötekiler altında satır. */
export function Isler({ l }: { l: MenuOge[] }) {
  const parca: NonNullable<MenuOge>[][] = [[]]
  for (const x of sadeMenu(l)) {
    if (x) parca.at(-1)!.push(x)
    else parca.push([])
  }
  return parca
    .filter((p) => p.length)
    .map((p, i) => {
      const ikon = p.every((x) => x.kisa)
      const satir = p.map((x, j) => x.alt ? <AltliSatir key={j} x={x} alt={x.alt} /> : x.onay ? <OnayliSatir key={j} n={x.n} iko={x.i} bas={x.go} /> : <Satir key={j} n={(ikon && x.kisa) || x.n} iko={x.i} on={x.secili} cls={x.sil ? ' sil' : ''} son={!ikon && x.secili && <Ico n="check" s={20} />} bas={x.go} />)
      return (
        <Fragment key={i}>
          {i > 0 && <div className="kb-cizgi" />}
          {ikon ? <Gorunum id="kg:bu" gor="s">{satir}</Gorunum> : satir}
        </Fragment>
      )
    })
}

/** Seçenekleri altına açılan iş: Sabitle, Çıkar */
function AltliSatir({ x, alt }: { x: NonNullable<MenuOge>; alt: NonNullable<MenuOge>[] }) {
  const [acik, setAcik] = useState(false)
  return (
    <>
      <Satir n={x.n} iko={x.i} acik={acik} son={<AcOk acik={acik} />} bas={() => setAcik(!acik)} />
      {acik && <div className="kb-altina">{alt.map((y) => <Satir key={y.n} n={y.n} iko={y.i} bas={y.go} />)}</div>}
    </>
  )
}

export function KomutIci({ k, kom, s, kapat }: { k: Komut; kom: Komut[]; s: State; kapat: () => void }) {
  const { d } = useSerit()
  const secenek = kom.filter((x) => x.secenek === k.id)
  const ekranlar = kom.filter((x) => x.ic && x.id.startsWith(k.id + '/'))
  const isler = k.pane ? pencereIsleri(s, k.pane, d) : k.oge ? ogeIsleri(k, kapat) : kisayolIsleri(k.id)
  const bolum = [
    RENKLI.includes(k.id) && secenek.length ? [<Ornekler key="renk" n={k.n} l={secenek} />] : secenek.map((x) => <Satir key={x.id} n={x.n} iko={x.i} kom={x.id} on={x.secili} dis={x.dis} hep secim bas={x.go} />),
    ekranlar.length ? [<OgeListe key="ic" id="~ic" l={ekranlar.map((x) => ({ ...x, ic: false, val: undefined }))} kapat={kapat} />] : [],
    [<Isler key="is" l={isler} />],
  ].filter((x) => x.length)
  return bolum.map((x, i) => (
    <Fragment key={i}>
      {i > 0 && <div className="kb-cizgi" />}
      {x}
    </Fragment>
  ))
}
