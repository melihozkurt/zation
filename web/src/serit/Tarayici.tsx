// Kısayollar › Tarayıcı: hiçbir alana bağlı olmayan düz siteler (yer imleri), gruplara ayrılmış.
// Stüdyo ve Atölye'nin kısayollarıyla aynı düzen: Liste / İkon / Düzenle üstte, bölüm ayarları Düzenle'nin altında.
import { katla, useKatli } from './durum.ts'
import { Ico } from './Ico.tsx'
import { host, type Pane, type State } from './model.ts'
import { useSerit } from './ortam.ts'
import { BolumAyarlari } from './Picker.tsx'
import { sonGorunum, useBolum } from './bolum.ts'
import { ONERI, grupAd, grupEkle, grupSil, grupYer, NERE, nerede, useYerimi, yerimiAcKapa, yerimiAd, yerimindeMi, yerimiSil, yerimiTasi, type YerImi, type YerNere } from './yerimi.ts'

const ANAHTAR = 'tarayici'

/** Sitenin baş harfi: ikonu olmayan siteler için kutucuk. */
function Harf({ url, n, buyuk }: { url: string; n?: string; buyuk?: boolean }) {
  const h = n?.trim() || host(url).replace(/^www\./, '')
  return <span className={'tl harf' + (buyuk ? '' : ' kucuk')}>{(h[0] ?? '?').toLocaleUpperCase('tr')}</span>
}

export function Tarayici({ s, sonra, grup }: { s: State; sonra?: () => void; /** yalnız bu grubun siteleri, başlıksız */ grup?: string }) {
  const { d } = useSerit()
  const gruplar = useYerimi()
  const [ayar] = useBolum(ANAHTAR)
  const v = s.ay.pkv
  const varsay = sonGorunum(v)
  const gorOf = (lab: string): 'l' | 'i' => ayar.gor?.[lab] ?? varsay
  // yer imi bulunulan sekmenin yerine açılır (Safari gibi); açık sekmeler arası geçiş alttaki listeden
  const sade = (u: string) => u.replace(/\/+$/, '')
  const acikOf = (o: YerImi) => s.st.panes.find((p) => p.kind === 'web' && p.ref && sade(p.ref) === sade(o.url))
  const ac = (o: YerImi) => {
    d({ t: 'yerine', kind: 'web', ref: o.url })
    sonra?.()
  }
  const oge = (g: 'l' | 'i') => (o: YerImi) => (
    <button key={o.id} className={(g === 'i' ? 'pi' : 'pr') + (acikOf(o) ? ' acik-oge' : '')} onClick={() => ac(o)} aria-label={o.n}>
      <Harf url={o.url} n={o.n} buyuk={g === 'i'} />
      <span>{o.n}</span>
      {g === 'l' && (acikOf(o) ? <span className="acik-nokta" aria-label="açık" /> : <span className="s">{host(o.url).replace(/^www\./, '')}</span>)}
    </button>
  )
  const liste = (os: YerImi[], g: 'l' | 'i') => (g === 'i' ? <div className="pig">{os.map(oge(g))}</div> : os.map(oge(g)))
  // grup başlıkları açılır kapanır: basınca grup katlanır
  const katlilar = useKatli()
  const baslik = (lab: string) => (
    <button className={'pr katla' + (katlilar.includes('tar:' + lab) ? ' kapali' : '')} onClick={() => katla('tar:' + lab)} aria-expanded={!katlilar.includes('tar:' + lab)}>
      <span className="n">{lab}</span>
      <Ico n="chevron-down" s={16} />
    </button>
  )

  if (v === 'd') return <TarayiciDuzenle s={s} varsay={varsay} />
  if (grup) {
    const g = gruplar.find((x) => x.id === grup)
    return g?.ogeler.length ? <div className="pks">{liste(g.ogeler, gorOf(g.ad))}</div> : null
  }
  if (!gruplar.some((g) => g.ogeler.length))
    return (
      <div className="pks">
        <div className="pr bos">
          <Ico n="star" s={20} />
          <span className="n">Henüz site yok. Bir sayfadayken Bu pencere'den Yer imi'ne bas.</span>
        </div>
      </div>
    )
  return ayar.grup ? (
    <>
      {gruplar
        .filter((g) => g.ogeler.length)
        .map((g) => (
          <div className="pks" key={g.id}>
            {baslik(g.ad)}
            {!katlilar.includes('tar:' + g.ad) && liste(g.ogeler, gorOf(g.ad))}
          </div>
        ))}
    </>
  ) : (
    <div className="pks">
      {liste(gruplar.flatMap((g) => g.ogeler), varsay)}
    </div>
  )
}

/** Düzenle: açık sayfayı ekle, adları değiştir, grup taşı ya da sil; yeni grup; en altta bölüm ayarları. */
function TarayiciDuzenle({ s, varsay }: { s: State; varsay: 'l' | 'i' }) {
  const gruplar = useYerimi()
  const acik: Pane | undefined = s.st.panes.find((p) => p.id === s.st.act)
  const web = acik?.kind === 'web' && acik.ref ? acik : null
  const var_ = web ? yerimindeMi(web.ref ?? '') : false
  return (
    <>
      <div className="pks">
        <button className="pr" disabled={!web} onClick={() => web?.ref && yerimiAcKapa(web.ref, host(web.ref).replace(/^www\./, ''))}>
          <Ico n={var_ ? 'star-off' : 'star'} s={20} />
          <span className="n">{!web ? 'Açık sayfayı ekle (öndeki bir site değil)' : var_ ? 'Açık sayfayı çıkar' : 'Açık sayfayı ekle'}</span>
          {web && <span className="s">{host(web.ref ?? '').replace(/^www\./, '')}</span>}
        </button>
      </div>
      <SiteListesi />
      {gruplar.map((g) => (
        <div className="pks" key={g.id}>
          <div className="pr yer-grup">
            <Ico n="folder" s={20} />
            <input className="yer-ad" value={g.ad} onChange={(e) => grupAd(g.id, e.target.value)} aria-label="Grup adı" />
            <select className="yer-tasi" value={nerede(g)} onChange={(e) => grupYer(g.id, e.target.value as YerNere)} aria-label={`${g.ad}: nerede görünsün`}>
              {NERE.map(([k, n]) => (
                <option key={k} value={k}>
                  {n}
                </option>
              ))}
            </select>
            <button className="hb" disabled={gruplar.length < 2} onClick={() => grupSil(g.id)} aria-label={`${g.ad} grubunu sil`}>
              <Ico n="trash-2" s={20} />
            </button>
          </div>
          {g.ogeler.map((o) => (
            <div className="pr yer-oge" key={o.id}>
              <Harf url={o.url} n={o.n} />
              <input className="yer-ad" value={o.n} onChange={(e) => yerimiAd(o.id, e.target.value)} aria-label="Site adı" />
              {gruplar.length > 1 && (
                <select className="yer-tasi" value={g.id} onChange={(e) => yerimiTasi(o.id, e.target.value)} aria-label={`${o.n}: grup`}>
                  {gruplar.map((x) => (
                    <option key={x.id} value={x.id}>
                      {x.ad}
                    </option>
                  ))}
                </select>
              )}
              <button className="hb" onClick={() => yerimiSil(o.id)} aria-label={`${o.n} sil`}>
                <Ico n="x" s={20} />
              </button>
            </div>
          ))}
        </div>
      ))}
      <div className="pks">
        <button className="pr" onClick={grupEkle}>
          <Ico n="folder-plus" s={20} />
          <span className="n">Yeni grup</span>
        </button>
      </div>
      <BolumAyarlari k={ANAHTAR} ad="Tarayıcı" bolumler={gruplar.map((g) => g.ad)} v={varsay} />
    </>
  )
}

/** Hazır siteler: "+" ile kısayol olur, eklenmişse ✓ (basınca çıkar). Katlanır. */
function SiteListesi() {
  useYerimi()
  const katli = useKatli()
  const kapali = katli.includes('tar:Site listesi')
  return (
    <div className="pks">
      <button className={'pr katla' + (kapali ? ' kapali' : '')} onClick={() => katla('tar:Site listesi')} aria-expanded={!kapali}>
        <span className="n">Site listesi</span>
        <Ico n="chevron-down" s={16} />
      </button>
      {!kapali &&
        ONERI.map((o) => {
          const var_ = yerimindeMi(o.url)
          return (
            <button key={o.url} className="pr" onClick={() => yerimiAcKapa(o.url, o.n)} aria-pressed={var_}>
              <Harf url={o.url} n={o.n} />
              <span className="n">{o.n}</span>
              <span className="s">{o.d}</span>
              <Ico n={var_ ? 'check' : 'plus'} s={20} />
            </button>
          )
        })}
    </div>
  )
}
