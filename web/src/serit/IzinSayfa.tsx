// Site izinlerinin iki ekranı: hepsi için (Tarayıcı ayarları › Site izinleri) ve öndeki site için (Site ayarları).
import { Ico } from './Ico.tsx'
import { Satir } from './Liste.tsx'
import { Sec } from './ListeDuzen.tsx'
import { IZINLER, izinCoz, siteSil, siteVer, useIzin, varsayilanVer, type Izin } from './izin.ts'
import { host, type Pane } from './model.ts'

const ac = (i: Izin): string => IZINLER.find(([k]) => k === i)![2]

/** Varsayılanlar ve bir şeyi farklı olan siteler */
export function IzinSayfa() {
  const k = useIzin()
  const genel = izinCoz(k, '')
  const siteler = Object.entries(k.siteler).sort(([a], [b]) => a.localeCompare(b))
  return (
    <>
      {IZINLER.map(([i, n]) => <Sec key={i} n={n} v={genel[i] ? 1 : 0} l={[[1, ac(i)], [0, 'Kapalı']]} yaz={(v) => varsayilanVer(i, v === 1)} />)}
      {siteler.length > 0 && <div className="kb-cizgi" />}
      {siteler.map(([h, x]) => (
        <Satir
          key={h}
          n={h}
          deger={IZINLER.filter(([i]) => x[i] !== undefined).map(([, n]) => n).join(', ')}
          bas={() => {}}
          gizli
          sag={
            <button className="kb-d" onClick={() => siteSil(h)} aria-label={`${h}: varsayılana dön`}>
              <Ico n="x" s={20} />
            </button>
          }
        />
      ))}
    </>
  )
}

/** Öndeki sitenin kendi ayarları. Seçilmeyen varsayılana uyar */
export function SiteSayfa({ p }: { p: Pane }) {
  const k = useIzin(!!p.gizli)
  const url = p.ref ?? ''
  const h = host(url)
  const kendi = Object.hasOwn(k.siteler, h) ? k.siteler[h] : {}
  const guvenli = url.startsWith('https:')
  return (
    <>
      <div className="pr kb-sec">
        <span className="n">{h}</span>
        <span className="s">{guvenli ? 'Güvenli' : 'Güvenli değil'}</span>
      </div>
      <div className="kb-cizgi" />
      {IZINLER.map(([i, n]) => (
        <Sec
          key={i}
          n={n}
          v={kendi[i] === undefined ? 'oto' : kendi[i] ? 'ac' : 'yok'}
          l={[['oto', 'Varsayılan'], ['ac', ac(i)], ['yok', 'Kapalı']]}
          yaz={(v) => siteVer(h, i, v === 'oto' ? undefined : v === 'ac', p.gizli)}
        />
      ))}
    </>
  )
}
