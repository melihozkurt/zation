import { useState } from 'react'
import { sonGorunum, useBolum } from './bolum.ts'
// Seçici: neyi açabilirim. Adres alanına (ya da "+") basınca açılan listenin alt bölümü.
import { FIRMS, T, TG } from './data.ts'
import { Ico } from './Ico.tsx'
import { firmOf, openOf, pickSections, type PickItem, type State } from './model.ts'
import { useSerit } from './ortam.ts'
import { Tile } from './parca.tsx'


/** Düzenle'nin altındaki bölüm ayarları: gruplama, başlık ve her bölümün kendi görünümü (Liste / İkon). */
export function BolumAyarlari({ k, ad, bolumler, v }: { k: string; ad: string; bolumler: string[]; v: 'l' | 'i' }) {
  const [ayar, setAyar] = useBolum(k)
  return (
    <div className="pks">
      <div className="bbas">
        <span>Bölüm ayarları · {ad}</span>
        <i />
      </div>
      {(
        [
          ['layout-grid', 'Gruplara ayır', 'grup', 0],
          ['bold', 'Grup başlığı', 'baslik', 1],
          ['italic', 'Yazı', 'yazi', 2],
          ['minus', 'Çizgi', 'cizgi', 2],
        ] as const
      )
        // üstteki kapalıysa altındakiler görünmez
        .filter(([, , kk]) => kk === 'grup' || (ayar.grup && (kk === 'baslik' || ayar.baslik)))
        .map(([ic, n, kk, girinti]) => (
          <div className={'pr ayar-s g' + girinti} key={kk}>
            <Ico n={ic} s={18} />
            <span className="n">{n}</span>
            <button className={'sw' + (ayar[kk] ? ' on' : '')} role="switch" aria-checked={ayar[kk]} aria-label={n} onClick={() => setAyar({ [kk]: !ayar[kk] })} />
          </div>
        ))}
      {bolumler.length > 0 && (
        <>
          <div className="bbas">
            <span>Bölümlerin görünümü</span>
            <i />
          </div>
          {bolumler.map((lab) => {
            const g = ayar.gor?.[lab] ?? v
            return (
              <div className="pr ayar-s g0" key={lab}>
                <Ico n="folder" s={18} />
                <span className="n">{lab}</span>
                {/* bölümü gizle / göster */}
                <button
                  className={'hb bgiz' + (ayar.gizli?.includes(lab) ? ' kapali' : '')}
                  aria-pressed={!ayar.gizli?.includes(lab)}
                  aria-label={ayar.gizli?.includes(lab) ? `${lab}: göster` : `${lab}: gizle`}
                  onClick={() => setAyar({ gizli: ayar.gizli?.includes(lab) ? ayar.gizli.filter((x) => x !== lab) : [...(ayar.gizli ?? []), lab] })}
                >
                  <Ico n={ayar.gizli?.includes(lab) ? 'eye-off' : 'eye'} s={18} />
                </button>
                <div className="seg kisa-sec bgor" role="group" aria-label={`${lab} görünümü`}>
                  {(
                    [
                      ['l', 'gor-liste', 'Liste'],
                      ['i', 'gor-ikon', 'İkon'],
                    ] as const
                  ).map(([vv, ic, n]) => (
                    <button key={vv} className={g === vv ? 'on' : ''} aria-pressed={g === vv} aria-label={`${lab}: ${n}`} onClick={() => setAyar({ gor: { ...ayar.gor, [lab]: vv } })}>
                      <Ico n={ic} s={18} />
                    </button>
                  ))}
                </div>
              </div>
            )
          })}
        </>
      )}
    </div>
  )
}

/** Seçili alanın kısayolları ve açılabilecek şeyleri. Görünüm (liste / ikon) ve alan seçimi üstteki satırdadır;
 *  Düzenle en alttadır. Düzenle'de kısayollar ve araçlar seçilir, en altta bölüm ayarları durur. */
/** gorunum: dışarıdan verilen görünüm (başlangıç sayfası alan başına); once: açmadan önce (ör. alana geç). */
export function PickBody({ s, sonra, once, gorunum, yeniYok }: { s: State; sonra?: () => void; once?: () => void; gorunum?: 'l' | 'i'; yeniYok?: boolean }) {
  const { d, menu } = useSerit()
  const v = gorunum ?? s.ay.pkv
  const [ayar] = useBolum(s.firm)
  const varsay = gorunum ?? sonGorunum(v)
  const gorOf = (lab: string): 'l' | 'i' => ayar.gor?.[lab] ?? varsay
  // Kart görünümü: her şey iki sütunlu kartlar (ikon kutusu, ad, altında açıklama)
  const kartMi = v === 'k'
  const item = (v: 'l' | 'i' | 'k') => (x: PickItem) => {
    const ctx = x.kind === 'tool' || x.kind === 'proj' ? { t: 'open' as const, kind: x.kind, ref: x.id } : null
    return (
      <button
        key={x.kind + x.id}
        className={(v === 'i' ? 'pi' : v === 'k' ? 'pkart' : 'pr') + (x.open ? ' acik-oge' : '')}
        onClick={() => {
          once?.()
          d(openOf(x))
          sonra?.()
        }}
        onContextMenu={ctx ? (e) => menu(e, ctx) : undefined}
        aria-label={x.n}
      >
        {v === 'i' ? <Tile i={x.i} dev={x.dev} /> : v === 'k' ? <span className="pkart-ic"><Ico n={x.i} s={18} /></span> : <Ico n={x.i} s={18} />}
        {v === 'k' ? (
          <span className="pkart-y">
            <span>{x.n}</span>
            {x.sub && <span className="s">{x.sub}</span>}
          </span>
        ) : (
          <span>{x.n}</span>
        )}
        {v === 'k' && x.open && <span className="acik-nokta" aria-label="açık" />}
        {v === 'l' && x.open ? <span className="acik-nokta" aria-label="açık" /> : v === 'l' && x.sub && <span className="s">{x.sub}</span>}
      </button>
    )
  }
  const liste = (items: PickItem[], g: 'l' | 'i' = varsay) =>
    kartMi ? <div className="pkk">{items.map(item('k'))}</div> : g === 'i' ? <div className="pig">{items.map(item(g))}</div> : items.map(item(g))
  // kabukta "Yeni" bölümü yok: yeni not, terminal vb. Sekmeler listesinin başında durur
  const hepsi = pickSections(s).filter((b) => !yeniYok || b.lab !== 'Yeni')
  // kabukta Uygulamalar en sonda: başta tek satırlık kısa bölümler üst üste gelmesin
  const sirali = yeniYok ? [...hepsi.filter((b) => b.lab !== 'Uygulamalar'), ...hepsi.filter((b) => b.lab === 'Uygulamalar')] : hepsi
  const bolumler = sirali.filter((b) => !ayar.gizli?.includes(b.lab))
  // gruplar kapalıysa: Kısayollar ayrı kalır, geri kalan her şey tek parça yan yana dizilir (aynı şey iki kez görünmez)
  const kisa = bolumler.find((b) => b.lab === 'Kısayollar')
  const tek = () => {
    const gor = new Set((kisa?.items ?? []).map((x) => x.kind + x.id))
    return bolumler
      .filter((b) => b !== kisa)
      .flatMap((b) => b.items)
      .filter((x) => !gor.has(x.kind + x.id) && gor.add(x.kind + x.id))
  }
  const baslik = (lab: string) =>
    ayar.baslik &&
    (ayar.yazi || ayar.cizgi) && (
      <div className="bbas">
        {ayar.yazi && <span>{lab}</span>}
        {ayar.cizgi && <i />}
      </div>
    )
  return (
    <>
      {v === 'd' ? (
        <>
          {yeniYok && <BolumAyarlari k={s.firm} ad={FIRMS[s.firm].n} bolumler={ayar.grup ? sirali.map((b) => b.lab) : ['Kısayollar']} v={varsay} />}
          <Duzenle s={s} />
          {!yeniYok && <BolumAyarlari k={s.firm} ad={FIRMS[s.firm].n} bolumler={ayar.grup ? sirali.map((b) => b.lab) : ['Kısayollar']} v={varsay} />}
        </>
      ) : ayar.grup ? (
        bolumler.map((b) => (
          <div className="pks" key={b.lab}>
            {baslik(b.lab)}
            {liste(b.items, gorOf(b.lab))}
          </div>
        ))
      ) : (
        <>
          {kisa && <div className="pks">{liste(kisa.items, gorOf(kisa.lab))}</div>}
          <div className="pks">{liste(tek())}</div>
        </>
      )}
    </>
  )
}

/** Düzenle: üstte eklenen kısayollar (sürükleyerek sıralanır, − ile çıkar),
 *  altta bu alanda açılabilecek her şey (+ ile kısayola eklenir; anahtar aracı alanda açar ya da kapatır). */
function Duzenle({ s }: { s: State }) {
  const { d } = useSerit()
  const f = firmOf(s)
  const [tut, setTut] = useState<string | null>(null)
  const [hedef, setHedef] = useState<{ id: string; after: boolean } | null>(null)
  const adOf = (id: string) => {
    const dv = f.devs.find((x) => x.id === id)
    return dv ? { n: dv.n, i: dv.i } : T[id] ? { n: T[id].n, i: T[id].i } : null
  }
  const ekli = f.fav.filter((id) => id !== 'home' && adOf(id))
  const ekle = (id: string, n: string, on: boolean) =>
    on ? (
      <span className="dz-tik-s" aria-label={`${n} kısayollarda`}>
        <Ico n="check" s={18} />
      </span>
    ) : (
      <button className="hb" onClick={() => d({ t: 'fav', ref: id })} aria-label={`${n} kısayollara ekle`}>
        <Ico n="plus" s={18} />
      </button>
    )
  return (
    <>
      <div className="pks">
        <div className="bbas">
          <span>Kısayollar</span>
          <i />
        </div>
        {ekli.length === 0 && (
          <div className="pr bos">
            <span className="n">Aşağıdan + ile ekle.</span>
          </div>
        )}
        {ekli.map((id) => {
          const x = adOf(id)!
          return (
            <div
              key={id}
              className={'pr srk' + (tut === id ? ' tutulan' : '') + (hedef?.id === id ? (hedef.after ? ' dr-alt' : ' dr-ust') : '')}
              draggable
              onDragStart={(e) => {
                setTut(id)
                e.dataTransfer.effectAllowed = 'move'
                e.dataTransfer.setData('text/plain', id)
              }}
              onDragOver={(e) => {
                if (!tut || tut === id) return
                e.preventDefault()
                const r = e.currentTarget.getBoundingClientRect()
                const after = e.clientY > r.top + r.height / 2
                if (hedef?.id !== id || hedef.after !== after) setHedef({ id, after })
              }}
              onDrop={(e) => {
                e.preventDefault()
                if (tut && hedef) d({ t: 'favmv', ref: tut, to: hedef.id, after: hedef.after })
                setTut(null)
                setHedef(null)
              }}
              onDragEnd={() => {
                setTut(null)
                setHedef(null)
              }}
            >
              <Ico n={x.i} s={18} />
              <span>{x.n}</span>
              <span className="s" />
              <button className="hb" onClick={() => d({ t: 'fav', ref: id })} aria-label={`${x.n} kısayollardan çıkar`}>
                <Ico n="minus" s={18} />
              </button>
            </div>
          )
        })}
      </div>
      {f.devs.length > 0 && (
        <div className="pks">
          <div className="bbas">
            <span>Uygulamalar</span>
            <i />
          </div>
          {f.devs.map((x) => (
            <div className="pr" key={x.id}>
              <Ico n={x.i} s={18} />
              <span>{x.n}</span>
              <span className="s" />
              {ekle(x.id, x.n, f.fav.includes(x.id))}
            </div>
          ))}
        </div>
      )}
      {TG.map((g, gi) => (
        <div className="pks" key={g}>
          <div className="bbas">
            <span>{g}</span>
            <i />
          </div>
          {Object.keys(T)
            .filter((k) => T[k].g === gi)
            .map((k) => {
              const on = f.tools.includes(k)
              return (
                <div className={'pr' + (on ? '' : ' kapali-arac')} key={k}>
                  <Ico n={T[k].i} s={18} />
                  <span>{T[k].n}</span>
                  <span className="s" />
                  {ekle(k, T[k].n, on && f.fav.includes(k))}
                  <button className={'sw' + (on ? ' on' : '')} onClick={() => d({ t: 'tt', ref: k })} aria-label={`${T[k].n} bu alanda aç ya da kapat`} aria-pressed={on} />
                </div>
              )
            })}
        </div>
      ))}
    </>
  )
}
