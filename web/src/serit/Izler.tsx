// Geçmiş ve İndirilenler listeleri (veri: izler.ts).
import { useContext, useState, type ReactNode } from 'react'
import { Ico } from './Ico.tsx'
import { AltBas, TusHucre } from './Liste.tsx'
import { dosyaAdi, indirSil, useIndirilen, useZiyaret, ziyaretSil } from './izler.ts'
import { OndeKip } from './kayit.ts'
import { host } from './model.ts'
import { useSerit } from './ortam.ts'
import { dosyaGoster } from './yerli.ts'

const site = (u: string) => host(u).replace(/^www\./, '')

const gun = (t: number, simdi: Date): string => {
  if (!t) return 'Daha önce'
  const g = new Date(t)
  const fark = Math.round((new Date(simdi).setHours(0, 0, 0, 0) - new Date(t).setHours(0, 0, 0, 0)) / 864e5)
  return fark <= 0 ? 'Bugün' : fark === 1 ? 'Dün' : g.toLocaleDateString('tr', { day: 'numeric', month: 'long' })
}

/** Gezilen adresler, güne göre. `hepsi` verilirse yalnız en yeni sekizi görünür ve gerisi oradan açılır. */
export function Gecmis({ hepsi, kapat, bos }: { /** hiç yokken yerine */ bos?: ReactNode; hepsi?: () => void; /** açılınca menü kapansın */ kapat?: () => void }) {
  const { d } = useSerit()
  const onde = useContext(OndeKip)
  const l = useZiyaret()
  const [simdi] = useState(() => new Date())
  if (!l.length) return bos
  const goster = l.slice(0, hepsi ? 8 : 150)
  return (
    <>
      {goster.map((x, i) => (
        <div key={x.u}>
          {!hepsi && (i === 0 || gun(goster[i - 1].t, simdi) !== gun(x.t, simdi)) && <AltBas id="gecmis" ad={gun(x.t, simdi)} />}
          <div className="kb-asat">
            <button className="pr" data-kom={'gecmis/' + x.u} onClick={() => (d({ t: 'yerine', kind: 'web', ref: x.u, yeni: !onde }), kapat?.())}>
              <Ico n="history" s={20} />
              <span className="n">{x.n || site(x.u)}</span>
              {x.n && <span className="s">{site(x.u)}</span>}
              <TusHucre id={'gecmis/' + x.u} />
            </button>
            <span className="kb-aekle">
              <button className="kb-d" onClick={() => ziyaretSil(x.u)} aria-label={`${x.n || site(x.u)}: geçmişten sil`}>
                <Ico n="x" s={20} />
              </button>
            </span>
          </div>
        </div>
      ))}
      {hepsi ? (
        l.length > 8 && (
          <button className="pr" onClick={hepsi}>
            <Ico n="chevron-right" s={20} />
            <span className="n">Hepsi</span>
            <span className="s">{l.length}</span>
          </button>
        )
      ) : null}
    </>
  )
}

/** İndirilen dosyalar: basınca Finder'da gösterir. */
export function Indirilenler({ bos }: { /** hiç yokken yerine */ bos?: ReactNode }) {
  const l = useIndirilen()
  if (!l.length) return bos
  return l.map((x) => (
    <div key={x.t} className="kb-asat">
      <button className="pr" data-kom={'indir/' + x.yol} onClick={() => dosyaGoster(x.yol)} disabled={x.hal !== 'tamam'}>
        <Ico n="arrow-down" s={20} />
        <span className="n">{dosyaAdi(x.yol)}</span>
        <span className="s">{x.hal === 'iniyor' ? 'İniyor' : x.hal === 'olmadi' ? 'Olmadı' : site(x.url)}</span>
              <TusHucre id={'indir/' + x.yol} />
            </button>
      <span className="kb-aekle">
        <button className="kb-d" onClick={() => indirSil(x.t)} aria-label={`${dosyaAdi(x.yol)}: listeden çıkar`}>
          <Ico n="x" s={20} />
        </button>
      </span>
    </div>
  ))
}
