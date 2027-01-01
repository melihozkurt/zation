// MEDYA KISMI: Terminal gibi, açık bütün medyalar alt alta. Satırların yeri pencerelerin sırasıdır, çalan değişince oynamaz; denetlenenin düğmeleri ve ses en üstteki denetim kısmındadır. Sonra kapatılanlar, müziğin açılacağı siteler, en sonda Mac uygulamaları.
import { Fragment, type CSSProperties } from 'react'
import { PanoIko, SiteIko } from './PanoIko.tsx'
import { Ico } from './Ico.tsx'
import { Satir } from './Liste.tsx'
import { MUZIK_SITE, MUZIK_UYG, sesSinir, kapananMedya, medyaSira, uygMu, type Medya } from './medya.ts'
import { pencereAdi } from './Ust.tsx'
import { calmisAdlar, medyaSes, medyaYap, muzikYap, useHazir } from './medyaOlay.ts'
import { alanKapali, calanaGit, host, info, kilitliMi, tumPanolar, vis, type State } from './model.ts'
import { useSerit } from './ortam.ts'
import { macAc, useUygulamalar } from './uygulamalar.ts'

const DUGME = [['onceki', 'Önceki parça', 'skip-back'], ['geri', '10 saniye geri', 'geri-10'], ['ileri', '10 saniye ileri', 'ileri-10'], ['sonraki', 'Sonraki parça', 'skip-forward']] as const

/** Hepsinin sesi tek yerden: kaydırınca açık bütün medyalara gider. Hoparlöre basmak susturur, bir daha basınca eski sesine döner */
let sonSes = 60
function SesAyar({ l }: { l: Medya[] }) {
  const ses = (l.find((m) => m.ses !== undefined) ?? l[0]).ses ?? 100
  const yaz = (n: number) => {
    if (ses > 0) sonSes = ses
    l.forEach((m) => medyaSes(m, n))
  }
  return (
    <div className="kb-ses">
      <button className="kb-d" aria-label={ses ? 'Sesi kapat' : 'Sesi aç'} onClick={() => yaz(ses ? 0 : sonSes)}><Ico n={!ses ? 'volume-x' : ses < 50 ? 'volume-1' : 'volume-2'} s={20} /></button>
      <input type="range" min={0} max={100} value={ses} aria-label="Ses" style={{ '--dolu': ses + '%' } as CSSProperties} onChange={(e) => yaz(sesSinir(Number(e.target.value)))} onKeyDown={(e) => e.key.startsWith('Arrow') && (e.key === 'ArrowLeft' || e.key === 'ArrowRight') && e.stopPropagation()} />
      <span className="s">{ses}</span>
    </div>
  )
}

export function Muzik({ s, kapat }: { s: State; kapat: () => void }) {
  const { d } = useSerit()
  const uygl = useUygulamalar()
  const panolar = tumPanolar(s)
  // yalnız bulunulan alanın medyaları; Mac'in müzik uygulamaları hiçbir alana bağlı değildir, hep durur
  const l = medyaSira(useHazir(), new Set(kilitliMi(s, s.alan) ? [] : s.st.panes.map((p) => p.id)))
  // satırlar pencerelerin sırasında
  const yerler = vis(s.st)
  const sirada = (m: Medya) => ((i) => (i < 0 ? yerler.length : i))(yerler.findIndex((y) => y.id === m.id))
  // gizli ve kilitli alanda sitelerden logo istenmez
  const alan = s.alanlar.find((x) => x.id === s.alan)
  const logosuz = !!alan?.gizli || !!alan?.kilitli
  const uygOf = (u: string) => uygl.liste.find((x) => x.yol.endsWith(`/${u}.app`))
  const satir = (m: Medya) => {
    const u = uygMu(m.id)
    const x = u && uygOf(u)
    const p = panolar.find((y) => y.id === m.id)
    const yer = x?.ad ?? u ?? (p ? (p.ref ? host(p.ref) : info(p).n) : '')
    const git = () => (x ? macAc(x.yol, x.ad, d) : calanaGit(s, m.id, d), kapat())
    return (
      <Satir
        n={m.baslik || yer}
        resim={x?.ikon}
        iko={p ? <PanoIko p={p} boy={20} yoksa={(n) => <Ico n={n} s={20} />} /> : 'music'}
        on={m.id === s.st.act}
        bas={git}
        sag={
          <>
            <button className="kb-d" aria-label={`${m.baslik || yer}: ${m.caliyor ? 'durdur' : 'başlat'}`} onClick={() => medyaYap(m, 'oynat')}><Ico n={m.caliyor ? 'pause' : 'play'} s={20} /></button>
            {p && !p.pin && <button className="kb-d" aria-label={`${m.baslik || yer}: kapat`} onClick={() => d({ t: 'close', id: p.id })}><Ico n="x" s={20} /></button>}
          </>
        }
      />
    )
  }
  const bir = l[0]
  // çalan pencerenin yerine açılmaz, müzik susmasın: yanına açılır
  const yanina = l.some((m) => m.caliyor && m.id === s.st.act)
  const calanlar = l.filter((m) => m.caliyor)
  const kapanan = kapananMedya(alanKapali(s), calmisAdlar)
  const uyglar = MUZIK_UYG.flatMap((u) => (uygOf(u) ? [{ u, x: uygOf(u)! }] : []))
  return (
    <>
      {/* üstte denetim kısmı: çalanın düğmeleri ve ses. Altında doğrudan pencereler */}
      {bir && (
        <>
          <div className="kb-calar" role="group" aria-label={bir.baslik || 'Çalan'}>
            {DUGME.map(([is, n, i]) => (
              <Fragment key={is}>
                {is === 'ileri' && <button aria-label={bir.caliyor ? 'Durdur' : 'Başlat'} onClick={() => medyaYap(bir, 'oynat')}><Ico n={bir.caliyor ? 'pause' : 'play'} s={22} /></button>}
                <button disabled={is === 'sonraki' && !bir.sonraki} aria-label={n} onClick={() => medyaYap(bir, is)}><Ico n={i} s={22} /></button>
              </Fragment>
            ))}
          </div>
          <SesAyar l={l} />
          <div className="kb-cizgi" />
        </>
      )}
      {l.toSorted((a, b) => sirada(a) - sirada(b)).map((m) => <Fragment key={m.id}>{satir(m)}</Fragment>)}
      {calanlar.length > 1 && <Satir n="Tümünü durdur" iko="pause" bas={() => calanlar.forEach((m) => medyaYap(m, 'oynat'))} />}
      {l.length > 0 && kapanan.length + uyglar.length > 0 && <div className="kb-cizgi" />}
      {kapanan.map((p) => (
        <Satir key={p.id} n={calmisAdlar.get(p.id) || pencereAdi(p)} iko={<PanoIko p={p} boy={20} yoksa={(n) => <Ico n={n} s={20} />} />} son={<Ico n="undo-2" s={20} />} bas={() => (d({ t: 'geriac', id: p.id }), kapat())} />
      ))}
      {kapanan.length > 0 && (l.length === 0 || uyglar.length > 0) && <div className="kb-cizgi" />}
      {/* açılacak siteler yalnız yönetilecek bir şey yokken */}
      {l.length === 0 && MUZIK_SITE.map(([n, url]) => {
        // zaten açıksa yenisi açılmaz, oraya geçilir
        const p = panolar.find((y) => y.kind === 'web' && !!y.ref && host(y.ref) === host(url))
        return <Satir key={url} n={n} iko={<SiteIko url={logosuz ? null : url} boy={24} yoksa={<Ico n="globe" s={20} />} />} kom={'gecmis/' + url} deger={p ? 'Açık' : undefined} bas={() => (p ? calanaGit(s, p.id, d) : d({ t: 'yerine', kind: 'web', ref: url, ...(yanina && { yeni: true }) }), kapat())} />
      })}
      {uyglar.map(({ u, x }) => (
        <Satir
          key={u}
          n={x.ad}
          resim={x.ikon}
          kom={'mac/' + x.yol}
          bas={() => (macAc(x.yol, x.ad, d), kapat())}
          sag={!l.some((m) => m.id === 'uyg:' + u) && <button className="kb-d" aria-label={`${x.ad}: başlat`} onClick={() => void muzikYap(u, 'oynat')}><Ico n="play" s={20} /></button>}
        />
      ))}
    </>
  )
}
