// GÖRÜNÜM: nasıl göründüğünün hepsi tek ekranda. Bir kısmın üç noktasından açılınca üç bölümdür: hangi görünüm ve örneği · yalnız o kısmınkiler (başlık, alt başlık, içerik, düğmeler) · görünümün kendi ayarları.
// Görünümün ayarları (ikon, yazı, arka plan, yerleşim, gruplar) onu kullanan her kısımda birlikte değişir (gorunumler.ts); işlevlerden açılınca yalnız onlar vardır. Her başlık basınca açılır, ikonsuzdur.
import { Fragment, useState, type CSSProperties, type ReactNode } from 'react'
import { GORLER, HIZA, KALAN, OLCU_AD, OLCU_GRUP, SINIRLAR, YON, bolunurMu, gorAd, gorunumOzet, degisti, gosterGizle, grupOzet, GRUP_KUTU, guncelle, kendiMi, kutuMu, olcuSinir, otoOlur, VURGU, olcuVar, olcuYaz, takimSec, takimSil, takimlar, yeniKaydet, yonSec, zeminOf, zeminler, type Gor, type Gorunumler, type Hiza, type Olcu, type OlcuGrup } from './gorunumler.ts'
import { Ico } from './Ico.tsx'
import { kabukYaz, useKabuk } from './kabuk.ts'
import { AcOk, Kap, OnayliSatir, Satir } from './Liste.tsx'
import { Sayac, Sec } from './ListeDuzen.tsx'

/** Beş görünümden biri: her yerde aynı beş kutucuk. Bölümde karışıksa hiçbiri seçili değildir */
export function GorSec({ v, yaz }: { v?: Gor; yaz: (v: Gor) => void }) {
  return (
    <div className="kb-gorsec" role="radiogroup" aria-label="Görünüm">
      {GORLER.map(([g, ad, i]) => (
        <div key={g} className={'kb-asat' + (g === v ? ' on' : '')}>
          <button className="pr" role="radio" data-kom={'gor-sec/' + g} aria-checked={g === v} onClick={() => yaz(g)}>
            <span className="kb-ik"><Ico n={i} s={20} /></span>
            <span className="n">{ad}</span>
          </button>
        </div>
      ))}
    </div>
  )
}

const ORNEK: [string, string][] = [['Pin', 'logo:st:pin'], ['Posta', 'mail'], ['Notlar', 'notebook-pen'], ['Resimler', 'image'], ['Dosyalar', 'folder'], ['Kitaplar', 'book-open'], ['Kamera', 'camera'], ['Kişiler', 'users'], ['Müzik', 'zap'], ['Hedefler', 'target'], ['Evim', 'house'], ['Yıldızlı', 'star'], ['Alışveriş', 'shopping-bag'], ['Cüzdan', 'wallet']]
/** iki grubun kaçar öğesi gösterilir: ölçülerin hepsi görünsün, ekran dolmasın */
const ADET: Record<Gor, [number, number]> = { l: [2, 1], k: [3, 2], i: [7, 3], s: [7, 3], n: [7, 3] }
function Ornek({ g, o }: { g: Gor; o: Olcu }) {
  const [a, b] = ADET[g]
  const grup = (l: [string, string][]) => (
    <Kap g={g} o={o}>
      {l.map(([n, i]) =>
        kutuMu(g, o) ? (
          <button key={n} className="pi" tabIndex={-1}>
            <span className="tl"><Ico n={i} s={20} /></span>
            <span className="uyg-ad">{n}</span>
          </button>
        ) : (
          <Satir key={n} n={n} iko={i} bas={() => {}} />
        ),
      )}
    </Kap>
  )
  return (
    <div className="kb-ornek" aria-hidden inert style={{ '--g-ara': o.ara + 'px' } as CSSProperties}>
      {grup(ORNEK.slice(0, a))}
      <div className="kb-cizgi" />
      {grup(ORNEK.slice(a, a + b))}
    </div>
  )
}

/** Kısmın kendi görünüm ayarlarından bir başlık (YerSayfa.tsx) */
/** sw: satırın sağındaki aç/kapat; kapalıyken altı da yoktur */
export type Baslik = { k: string; n: string; ozet?: string; ici: ReactNode; sw?: { on: boolean; bas: () => void } }
/** ilk: görünüm; kısımda onun görünümüdür (`sec` değiştirir), karışıksa yoktur · olcusuz: görünümü seçilmeyen kısım */
export function GorunumSayfa({ ilk, sec, ad, kendi = [], olcusuz, hiza, ustte }: { /** kısmın kendi hizası: örnekte de görünsün */ hiza?: Hiza; /** görünümlerin hemen altındaki satırlar */ ustte?: ReactNode; ilk?: Gor; sec?: (g: Gor) => void; /** kısmın adı */ ad?: string; kendi?: Baslik[]; olcusuz?: boolean }) {
  const { gorunum: x } = useKabuk()
  const [secilen, setG] = useState(ilk ?? 'l')
  const g = sec ? (ilk ?? 'l') : secilen
  const [adla, setAdla] = useState(false)
  /** açık başlıklar: görünüm değişince de açık kalır, aynı ayar karşılaştırılır */
  const [acik, setAcik] = useState<string[]>([])
  const yaz = (y: Gorunumler) => kabukYaz({ gorunum: y })
  const o = x.o[g]
  const olc = (y: Partial<Olcu>) => yaz(olcuYaz(x, g, y))
  const fark = degisti(x)
  const secili = takimlar(x).find((t) => t.id === x.sec)
  const anahtar = (n: string, on: boolean, y: Partial<Olcu>) => <Satir n={n} son={<span className={'sw' + (on ? ' on' : '')} />} bas={() => olc(y)} />
  const sayilar = (k: OlcuGrup) =>
    OLCU_AD.filter(([v, , y]) => y === k && olcuVar(g, v, o)).map(([v, ad]) => (
      <Sayac key={v} n={v === 'sutun' && bolunurMu(g, o) ? 'Bir sırada en çok' : ad} v={o[v]} min={SINIRLAR[v][0]} en={SINIRLAR[v][1]} adim={v === 'sutun' ? 1 : 2} sifir={otoOlur(v) ? 'Oto' : undefined} yaz={(y) => olc({ [v]: olcuSinir(v, y) })} />
    ))
  /** üç kutunun kalıbı aynıdır: rengi, sonra iç boşlukları */
  const kutu = (k: OlcuGrup) => {
    const z = GRUP_KUTU[k]!
    return (
      <>
        {olcuVar(g, z, o) && <Sec n="Renk" v={zeminOf(g, o)[z]} l={zeminler(g, o, z)} yaz={(v) => olc({ [z]: v })} />}
        {sayilar(k)}
      </>
    )
  }
  // her başlığın altı: önce açık mı ve nerede, sonra ölçüleri. O an anlamı olmayan ayar çizilmez
  const ici: Record<OlcuGrup, ReactNode> = {
    ikon: sayilar('ikon'),
    yazi: (
      <>
        {olcuVar(g, 'yon', o) && <Sec n="Yeri" v={o.yon} l={YON} yaz={(yon) => olc(yonSec(g, o, yon))} />}
        {sayilar('yazi')}
      </>
    ),
    ikutu: kutu('ikutu'),
    oge: (
      <>
        {kutu('oge')}
        {olcuVar(g, 'vurgu', o) && <Sec n="Üstüne gelince" v={o.vurgu} l={VURGU} yaz={(vurgu) => olc({ vurgu })} />}
      </>
    ),
    grup: kutu('grup'),
    dizi: (
      <>
        {olcuVar(g, 'doldur', o) && anahtar('Genişliği doldur', o.doldur, { doldur: !o.doldur })}
        {olcuVar(g, 'kalan', o) && <Sec n="Son sıralar" v={o.kalan} l={KALAN} yaz={(kalan) => olc({ kalan })} />}
        {sayilar('dizi')}
      </>
    ),
  }
  // açık mı, satırın kendisinde: ikon, yazı. Liste'de yazı hep vardır
  const dugme: Partial<Record<OlcuGrup, { on: boolean; bas: () => void }>> = {
    ikon: { on: o.ikon, bas: () => olc(g === 'l' ? { ikon: !o.ikon } : gosterGizle(o, 'ikon')) },
    ...(olcuVar(g, 'ad', o) && { yazi: { on: o.ad, bas: () => olc(gosterGizle(o, 'ad')) } }),
  }
  const kayitli = (
    <>
      {takimlar(x).map((t) => (
        <Satir key={t.id} n={t.ad} deger={t.id === x.sec && fark ? 'Değişti' : undefined} on={t.id === x.sec} son={t.id === x.sec && <Ico n="check" s={20} />} bas={() => yaz(takimSec(x, t.id))} />
      ))}
      {fark && kendiMi(x) && <Satir n="Kaydet" deger={secili?.ad} bas={() => yaz(guncelle(x))} />}
      {adla ? (
        <label className="kb-mara kb-adgir">
          <Ico n="plus" s={20} />
          <input
            autoFocus
            aria-label="Görünümün adı"
            placeholder="Görünümün adı"
            spellCheck={false}
            autoComplete="off"
            onBlur={() => setAdla(false)}
            onKeyDown={(e) => {
              e.stopPropagation()
              if (e.key !== 'Enter' && e.key !== 'Escape') return
              e.nativeEvent.stopImmediatePropagation()
              const ad = e.currentTarget.value.trim()
              if (e.key === 'Enter' && ad) yaz(yeniKaydet(x, Date.now().toString(36), ad))
              if (e.key === 'Escape' || ad) setAdla(false)
            }}
          />
        </label>
      ) : (
        <Satir n="Yeni kaydet" bas={() => setAdla(true)} />
      )}
      {fark && secili && <Satir n="Değişiklikleri geri al" deger={secili.ad} bas={() => yaz({ ...x, o: secili.o })} />}
      {kendiMi(x) && <OnayliSatir n={`${secili!.ad} görünümünü sil`} bas={() => yaz(takimSil(x, x.sec))} />}
    </>
  )
  const baslik = ({ k, n, ozet, ici, sw }: Baslik) => {
    const a = acik.includes(k) && sw?.on !== false
    const ac = (v: boolean) => setAcik(v ? [...acik.filter((y) => y !== k), k] : acik.filter((y) => y !== k))
    /** açınca altı da açılır, kapatınca kapanır */
    const cevir = sw && (() => (sw.bas(), ac(!sw.on)))
    return (
      <Fragment key={k}>
        <Satir
          n={n}
          on={a}
          deger={a || sw?.on === false ? undefined : ozet}
          acik={a}
          son={sw?.on !== false && <AcOk acik={a} />}
          bas={sw && !sw.on ? cevir! : () => ac(!a)}
          sag={sw && <button className="kb-swd" role="switch" aria-checked={sw.on} aria-label={`${n}: göster`} onClick={cevir}><span className={'sw' + (sw.on ? ' on' : '')} /></button>}
        />
        {a && <div className="kb-altina kb-olcu">{ici}</div>}
      </Fragment>
    )
  }
  // karışık grupta hangi görünümün ayarı olduğu belli değildir: önce biri seçilir
  const olculu = !olcusuz && (!sec || !!ilk)
  return (
    <>
      {!olcusuz && <GorSec v={sec ? ilk : g} yaz={sec ?? setG} />}
      {sec ? ustte : olcuVar(g, 'hiza', o) && <Sec n="Hizalama" v={o.hiza} l={HIZA} yaz={(v) => olc({ hiza: v })} />}
      {olculu && <Ornek g={g} o={hiza ? { ...o, hiza } : o} />}
      {kendi.length > 0 && (
        <>
          {!olcusuz && <div className="kb-cizgi bos" />}
          <div className="kb-bas">{ad}</div>
          {kendi.map(baslik)}
        </>
      )}
      {olculu && (
        <>
          <div className="kb-cizgi bos" />
          {kendi.length > 0 && <div className="kb-bas">{gorAd(g)} görünümü, her yerde</div>}
          {OLCU_GRUP.filter(([k]) => (k === 'ikutu' ? o.ikon : k === 'oge' ? o.ad : true)).map(([k, n]) => baslik({ k, n, ozet: grupOzet(g, o, k), ici: ici[k], sw: dugme[k] }))}
          {baslik({ k: 'kayit', n: 'Kayıtlı görünümler', ozet: gorunumOzet(x), ici: kayitli })}
        </>
      )}
    </>
  )
}
