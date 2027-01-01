// Panelin içinde açılan küçük ekranlar: pencereye ad ver, göz atma verilerini sil, profiller.
import { Fragment, useState } from 'react'
import { DENEME, IC_YER, SOHBET_YER, yzHazir, araAcik, araLogo, araSirala, bosKisaltma, hazirYer, icSirala, kisaltmaYaz, projeAcik, yeniProje, tumSite, yerUrl, yerlerOf, YZ_YER, yzlerOf, yzUrl, type AraYer } from './arayer.ts'
import { useBolumler, type BolumTanim } from './bolumler.ts'
import { Ico } from './Ico.tsx'
import { kabukYaz, useKabuk } from './kabuk.ts'
import type { Komut } from './komut.ts'
import { AcOk, KomSatir, OnayliSatir, Satir } from './Liste.tsx'
import { yeniSira } from './listeayar.ts'
import { SiteIko } from './PanoIko.tsx'
import { info, type Pane, type State } from './model.ts'
import { tusIsleri } from './ogemenu.ts'
import { useSerit } from './ortam.ts'
import { profilAd, profilAdi, profilCikar, profilEkle, useProfiller } from './profil.ts'
import { ARALIK, profilVerisiSil, veriSil, yedekKoy, yedekSec } from './veri.ts'
import { Tutamak, useTutamak } from './tutamak.tsx'
import type { Yedek } from './yedek.ts'
import { masaustu } from './yerli.ts'

const tik = (on: boolean) => <span className={'kb-tik' + (on ? ' on' : '')}>{on && <Ico n="check" s={14} />}</span>

/** Boş bırakılırsa pencere kendi adına döner. */
export function AdVer({ p, bitti }: { p: Pane; bitti: () => void }) {
  const { d } = useSerit()
  const [ad, setAd] = useState(p.ad ?? '')
  const kaydet = () => (d({ t: 'ad', id: p.id, ad }), bitti())
  return (
    <div className="kb-asat">
      <label className="kb-mara">
        <Ico n="pencil" s={20} />
        <input autoFocus value={ad} placeholder={info({ ...p, ad: undefined }).n} aria-label="Pencerenin adı" onChange={(e) => setAd(e.target.value)} onKeyDown={(e) => (e.stopPropagation(), e.key === 'Enter' && kaydet(), e.key === 'Escape' && bitti())} />
      </label>
      <button className="kb-d" aria-label="Bitti" onClick={kaydet}>
        <Ico n="check" s={20} />
      </button>
    </div>
  )
}

export function VeriSil({ profil }: { profil?: string }) {
  const [aralik, setAralik] = useState('saat')
  const [ne, setNe] = useState({ gecmis: true, cerez: false, onbellek: false })
  const [emin, setEmin] = useState(false)
  const [son, setSon] = useState('')
  const [suruyor, setSuruyor] = useState(false)
  const bos = !ne.gecmis && !ne.cerez && !ne.onbellek
  const sec = (k: keyof typeof ne, n: string, i: string, not?: string) => (
    <button className="pr" role="menuitemcheckbox" aria-checked={ne[k]} disabled={k !== 'gecmis' && !masaustu} onClick={() => (setNe({ ...ne, [k]: !ne[k] }), setEmin(false), setSon(''))}>
      <Ico n={i} s={20} />
      <span className="n">{n}</span>
      {not && <span className="s">{not}</span>}
      {tik(ne[k])}
    </button>
  )
  const sil = () => {
    if (!emin) return setEmin(true)
    setEmin(false)
    setSuruyor(true)
    veriSil(ne, ARALIK.find(([k]) => k === aralik)![2], profil)
      .then((n) => setSon(ne.cerez || ne.onbellek ? `Silindi · ${n} site` : 'Silindi'))
      .catch(() => setSon('Silinemedi'))
      .finally(() => setSuruyor(false))
  }
  return (
    <>
      <div className="kb-bas">Neler silinsin</div>
      {sec('gecmis', 'Gezme geçmişi', 'history')}
      {sec('cerez', 'Çerezler ve site verileri', 'cerez', 'Sitelerden çıkılır')}
      {sec('onbellek', 'Önbellek', 'image')}
      {ne.gecmis && (
        <>
          <div className="kb-bas">Ne kadar geçmiş</div>
          {ARALIK.map(([k, n]) => (
            <button key={k} className="pr" role="menuitemradio" aria-checked={aralik === k} onClick={() => (setAralik(k), setEmin(false), setSon(''))}>
              <Ico n="clock" s={20} />
              <span className="n">{n}</span>
              {tik(aralik === k)}
            </button>
          ))}
        </>
      )}
      {(ne.cerez || ne.onbellek) && <div className="kb-bas">Çerez ve önbellek bütün zamanlar için, {profilAdi(profil)} profilinden silinir</div>}
      <button className="pr kb-sil" disabled={bos || suruyor} onClick={sil} onBlur={() => setEmin(false)}>
        <Ico n="trash-2" s={20} />
        <span className="n">{suruyor ? 'Siliniyor' : emin ? 'Geri alınamaz. Silmek için yeniden bas' : 'Sil'}</span>
        <span className="s" role="status">{son}</span>
      </button>
    </>
  )
}

/** Dosya seçilir, sonra bir kez daha onaylanır. Açık pencerelere, alanlara ve geçmişe dokunmaz. */
export function YedekYukle() {
  const [y, setY] = useState<Yedek | null>(null)
  const [olmadi, setOlmadi] = useState(false)
  return (
    <>
      <button className="pr" onClick={() => yedekSec((x) => (setY(x), setOlmadi(!x)))}>
        <Ico n="file-text" s={20} />
        <span className="n">Yedek dosyasını seç</span>
        <span className="s" role="status">{olmadi ? 'Zation yedeği değil' : y ? 'Seçildi' : ''}</span>
      </button>
      <button className="pr" disabled={!y} onClick={() => y && yedekKoy(y)}>
        <Ico n="download" s={20} />
        <span className="n">Şimdiki ayarların yerine koy</span>
      </button>
      <div className="kb-bas">Pencereler, alanlar ve geçmiş aynı kalır. Sonra “Önceki ayarlara dön” ile geri alabilirsin</div>
    </>
  )
}

/** Basınca o profile geçilir: bundan sonra açılan siteler onun girişleriyle gelir. Açık pencereler kendi profilinde kalır. */
export function Profiller({ s }: { s: State }) {
  const { d } = useSerit()
  const l = useProfiller()
  const [adlanan, setAdlanan] = useState<string | null>(null)
  const [emin, setEmin] = useState<string | null>(null)
  const sil = (id: string) => {
    if (emin !== id) return setEmin(id)
    setEmin(null)
    setAdlanan(null)
    profilCikar(id)
    d({ t: 'profilSil', id })
    // önce o profille açık görünümler kapansın
    setTimeout(() => void profilVerisiSil(id), 2000)
  }
  return (
    <>
      {[{ id: undefined, ad: 'Varsayılan' }, ...l].map((p) =>
        p.id && adlanan === p.id ? (
          <div key={p.id} className="kb-asat">
            <label className="kb-mara">
              <Ico n="circle-user" s={20} />
              <input autoFocus value={p.ad} aria-label="Profilin adı" onFocus={(e) => e.target.select()} onChange={(e) => profilAd(p.id!, e.target.value)} onKeyDown={(e) => (e.stopPropagation(), (e.key === 'Enter' || e.key === 'Escape') && setAdlanan(null))} />
            </label>
            {emin === p.id && <span className="s">Girişleri de silinir</span>}
            <button className={'kb-d' + (emin === p.id ? ' on' : '')} aria-label={emin === p.id ? `${p.ad}: silmek için yeniden bas` : `${p.ad}: sil`} onClick={() => sil(p.id!)} onBlur={() => setEmin(null)}>
              <Ico n="trash-2" s={20} />
            </button>
            <button className="kb-d" aria-label="Bitti" onClick={() => setAdlanan(null)}>
              <Ico n="check" s={20} />
            </button>
          </div>
        ) : (
          <div key={p.id ?? 'v'} className="kb-asat">
            <button className="pr" role="menuitemradio" aria-checked={s.ay.profil === p.id} onClick={() => d({ t: 'profil', id: p.id })}>
              <Ico n="circle-user" s={20} />
              <span className="n">{p.ad}</span>
              {tik(s.ay.profil === p.id)}
            </button>
            {p.id && (
              <button className="kb-d" aria-label={`${p.ad}: düzenle`} onClick={() => setAdlanan(p.id!)}>
                <Ico n="sliders-horizontal" s={20} />
              </button>
            )}
          </div>
        ),
      )}
      <button className="pr" onClick={() => setAdlanan(profilEkle())}>
        <Ico n="user-plus" s={20} />
        <span className="n">Yeni profil</span>
      </button>
      <div className="kb-bas">Yeni açılan siteler seçili profilin girişleriyle gelir</div>
    </>
  )
}

/** ARAMA KISMI: aramada ne çıksın ve hangi sırayla (tutamakla sıralanır), yazarken öneri gelsin mi, web araması hangi sitede yapılsın. */
export function Arama({ gizli, kom, kapat }: { gizli: boolean; kom: Komut[]; kapat: () => void }) {
  const oneri = kom.find((k) => k.id === 'oneri')
  return (
    <>
      <AraSirasi />
      <div className="kb-cizgi" />
      {oneri && <KomSatir k={oneri} kapat={kapat} hep />}
      <AraYerleri gizli={gizli} />
      <div className="kb-cizgi" />
      <Yapayzekalar gizli={gizli} kom={kom} kapat={kapat} />
    </>
  )
}

const anahtar = (on: boolean) => <span className={'sw' + (on ? ' on' : '')} />

/** Türler, sırayla. Basmak açar kapar; Projeler ve Siteler'in oku içindekileri gösterir: onlar da tek tek açılır kapanır ve kendi aralarında sıralanır. */
function AraSirasi() {
  const kb = useKabuk()
  const bolumler = useBolumler()
  const [acik, setAcik] = useState<string | null>(null)
  const hepsi = araSirala(kb.araSira)
  const acKapa = (id: string) => kabukYaz({ araKapali: kb.araKapali.includes(id) ? kb.araKapali.filter((x) => x !== id) : [...kb.araKapali, id] })
  const sirali = (l: BolumTanim[]) => icSirala(kb.araIc, l.map((b) => b.id)).map((id) => l.find((b) => b.id === id)!)
  const projeler = sirali(bolumler.filter((b) => /^(proje|arac):/.test(b.id)))
  const siteler = sirali(bolumler.filter((b) => b.id === 'genel' || b.id.startsWith('yer:')))
  /** türler kendi aralarında, içindekiler kendi listelerinde yer değiştirir */
  const tasi = (id: string, yere: string | undefined) => {
    if (!yere || yere === id) return
    if (hepsi.includes(id)) return void (hepsi.includes(yere) && kabukYaz({ araSira: yeniSira(hepsi, id, yere) }))
    const [bu, oteki] = projeler.some((b) => b.id === id) ? [projeler, siteler] : [siteler, projeler]
    if (bu.some((b) => b.id === yere)) kabukYaz({ araIc: [...yeniSira(bu.map((b) => b.id), id, yere), ...oteki.map((b) => b.id)] })
  }
  const [tutulan, setTutulan] = useTutamak(tasi)
  const ici: Record<string, () => { id: string; n: string; i: string; on: boolean; bas: () => void }[]> = {
    proje: () => [
      ...projeler.map((b) => ({ id: b.id, n: b.ad, i: b.i, on: projeAcik(kb, b.id), bas: () => kabukYaz({ araProje: { ...kb.araProje, [b.id]: !projeAcik(kb, b.id) } }) })),
      { id: '+', n: 'Yeni projeler', i: 'yeni', on: kb.araYeni, bas: () => kabukYaz(yeniProje(kb, projeler.map((b) => b.id), !kb.araYeni)) },
    ],
    site: () => siteler.map((b) => ({ id: b.id, n: b.ad, i: b.i, on: !kb.araKapali.includes(b.id), bas: () => acKapa(b.id) })),
  }
  return (
    <>
      {hepsi.map((id, i) => {
        const x = IC_YER.find((y) => y.id === id)
        const n = x?.ad ?? (id === 'yz' ? 'Yapay zekâ' : 'Web araması')
        const on = araAcik(kb, id)
        const ic = ici[id]?.()
        const eksik = ic?.filter((y) => y.id !== '+' && !y.on).length
        const ac = acik === id
        return (
          <Fragment key={id}>
            <Satir
              n={n}
              iko={x?.i ?? (id === 'yz' ? 'sparkles' : 'globe')}
              acik={ic ? ac : undefined}
              cls={(on ? '' : ' mnz') + (tutulan === id ? ' tutulu' : '')}
              sar={{ 'data-bolum': id } as object}
              deger={id === 'web' ? hazirYer(yerlerOf(kb.yerler), kb.araYer).ad : id === 'yz' ? (kb.yzYer === SOHBET_YER ? 'Sohbet' : yzHazir(kb.yzYer, yzlerOf(kb.yzler)).ad) : id === 'mac' && !masaustu ? 'Mac’te' : eksik ? `${eksik} kapalı` : undefined}
              bas={() => id !== 'web' && acKapa(id)}
              son={
                <>
                  {ic && <span className="kb-ok" onClick={(e) => (e.stopPropagation(), setAcik(ac ? null : id))}><Ico n={ac ? 'chevron-down' : 'chevron-right'} s={20} /></span>}
                  {id !== 'web' && anahtar(on)}
                </>
              }
              sag={<Tutamak ad={n} tut={() => setTutulan(id)} adim={(y) => tasi(id, hepsi[i + y])} />}
            />
            {ac && ic && (
              <div className="kb-altina">
                {ic.map((y, j) => (
                  <Satir
                    key={y.id}
                    n={y.n}
                    iko={y.i}
                    cls={(on && y.on ? '' : ' mnz') + (tutulan === y.id ? ' tutulu' : '')}
                    sar={{ 'data-bolum': y.id } as object}
                    son={anahtar(y.on)}
                    bas={y.bas}
                    sag={y.id === '+' ? <span className="kb-yer36" /> : <Tutamak ad={y.n} tut={() => setTutulan(y.id)} adim={(a) => tasi(y.id, ic[j + a]?.id)} />}
                  />
                ))}
              </div>
            )}
          </Fragment>
        )
      })}
      <div className="kb-not">Sonuçlar bu sırayla gelir; adı yazdığınla başlayan öne geçer.</div>
    </>
  )
}

/** Web aramasının siteleri: işaretli olan hazırdır. Yenisi en altta eklenir, kalem olanı değiştirir. */
function AraYerleri({ gizli }: { /** gizli alanda sitelerin logosu istenmez */ gizli: boolean }) {
  const kb = useKabuk()
  const l = yerlerOf(kb.yerler)
  const hazir = hazirYer(l, kb.araYer).id
  /** açık form: değiştirilen yer, yenisi için BOS_YER */
  const [f, setF] = useState<AraYer | null>(null)
  return (
    <>
      {l.map((x) => (
        <Satir
          key={x.id}
          n={x.ad}
          iko={<SiteIko url={gizli ? undefined : araLogo(x.id, l)} yoksa={<Ico n={x.id === 'harita' ? 'map-pin' : 'globe'} s={20} />} />}
          son={x.id === hazir && <Ico n="check" s={20} />}
          deger={kisaltmaYaz(x.k)}
          on={x.id === hazir}
          bas={() => kabukYaz({ araYer: x.id })}
          gizli
          sag={
            <>
              <button className="kb-d" aria-label={`${x.ad}: değiştir`} onClick={() => setF(x)}>
                <Ico n="pencil" s={18} />
              </button>
              {l.length > 1 && (
                <button className="kb-d" aria-label={`${x.ad}: kaldır`} onClick={() => (kabukYaz({ yerler: l.filter((y) => y.id !== x.id) }), f?.id === x.id && setF(null))}>
                  <Ico n="x" s={18} />
                </button>
              )}
            </>
          }
        />
      ))}
      {!f ? (
        <Satir n="Site ekle" iko="yeni" bas={() => setF(BOS_YER)} />
      ) : (
        <>
          <div className="kb-cizgi" />
          <YerForm key={f.id} x={f} l={l} yaz={(yerler) => (kabukYaz({ yerler }), setF(null))} />
          <Satir n="Vazgeç" iko="x" bas={() => setF(null)} />
        </>
      )}
    </>
  )
}
const BOS_YER: AraYer = { id: '', ad: '', k: '', url: '' }

/** Bir sitenin ya da yapay zekânın adresi, adı ve kısaltmaları; ikisi de aynı formla eklenir ve değişir. */
function YerForm({ x, l, yaz, yz }: { x: AraYer; l: AraYer[]; yaz: (l: AraYer[]) => void; yz?: boolean }) {
  const kb = useKabuk()
  const [f, setF] = useState(x)
  const [hata, setHata] = useState(false)
  const ayni = f.ad === x.ad && f.k === x.k && f.url === x.url
  const kaydet = () => {
    if (ayni || !f.url.trim()) return
    // değişmeyen adres olduğu gibi kalır
    const url = f.url === x.url ? f.url : (yz ? yzUrl : yerUrl)(f.url)
    if (!url) return setHata(true)
    const u = new URL(url.replaceAll('%s', ''))
    const ad = f.ad.trim() || (!yz && u.searchParams.get('q')?.replace('site:', '').trim()) || u.hostname.replace(/^www\./, '')
    const y: AraYer = { id: x.id || 'y' + Date.now().toString(36), ad, k: bosKisaltma(ad, f.k, tumSite(kb.yerler, kb.yzler), x.id), url }
    yaz(x.id ? l.map((z) => (z.id === y.id ? y : z)) : [...l, y])
  }
  const alan = (k: 'ad' | 'k' | 'url', iko: string, yer: string, ad: string) => (
    <label className="kb-mara">
      <Ico n={iko} s={20} />
      <input value={k === 'k' ? kisaltmaYaz(f.k) : f[k]} placeholder={yer} aria-label={ad} spellCheck={false} autoComplete="off" onChange={(e) => (setF({ ...f, [k]: k === 'k' && e.target.value === kisaltmaYaz(f.k).slice(0, -1) ? e.target.value.replace(/[\s,]+$/, '') : e.target.value }), setHata(false))} onKeyDown={(e) => e.key === 'Enter' && kaydet()} />
    </label>
  )
  const adres = alan('url', 'globe', yz ? 'Sitesi: gemini.google.com' : 'Site ya da arama adresi', 'Adres')
  return (
    <>
      {/* eklerken önce adres sorulur, değiştirirken en sonda durur */}
      {!x.id && adres}
      {alan('ad', 'pencil', 'Ad', 'Ad')}
      {alan('k', 'search', 'Kısaltmalar: yt, tube', 'Kısaltmalar, virgülle')}
      {x.id && adres}
      {(hata || !x.id || f.url !== x.url) && (
        <div className="kb-not" role="status">
          {hata ? 'Bu adres olmadı. example.com gibi bir site yaz.' : yz ? 'Adreste sorunun yerine %s yaz. Yalnız siteyi yazarsan soru kopyalanır, sen yapıştırırsın.' : `Sitede “${DENEME}” diye arayıp çıkan adresi yapıştır. Yalnız siteyi yazarsan Google o sitede arar.`}
        </div>
      )}
      <Satir n={x.id ? 'Kaydet' : 'Ekle'} iko={x.id ? 'check' : 'yeni'} dis={ayni || !f.url.trim()} bas={kaydet} />
    </>
  )
}

/** YAPAY ZEKÂLAR: her biri kısaltmasıyla (!gpt) ve kısayoluyla bir satır; basınca altında düzenlenir. Yapay zekâ kısmının üç noktasında ve Arama kısmında aynı liste durur. Hangisine sorulacağı Model'dedir. */
export function Yapayzekalar({ gizli, kom, kapat }: { gizli: boolean; kom: Komut[]; kapat: () => void }) {
  const kb = useKabuk()
  const l = yzlerOf(kb.yzler)
  const [ac, setAc] = useState(false)
  /** açık olanın kimliği; '+' yenisi */
  const [bu, setBu] = useState('')
  const yaz = (yzler: AraYer[]) => (kabukYaz({ yzler }), setBu(''))
  const eksik = YZ_YER.filter((x) => !l.some((y) => y.id === x.id))
  return (
    <>
      <Satir n="Yapay zekâlar" iko="sparkles" kom="yz-yerler" acik={ac} son={<AcOk acik={ac} />} bas={() => setAc(!ac)} />
      {ac && (
        <div className="kb-altina">
          {l.map((x) => (
            <Fragment key={x.id}>
              <Satir n={x.ad} iko={<SiteIko url={gizli ? undefined : araLogo(x.id, l)} yoksa={<Ico n="sparkles" s={20} />} />} kom={'yz/' + x.id} deger={kisaltmaYaz(x.k)} acik={bu === x.id} son={<AcOk acik={bu === x.id} />} bas={() => setBu(bu === x.id ? '' : x.id)} />
              {bu === x.id && (
                <div className="kb-altina">
                  <YerForm x={x} l={l} yaz={yaz} yz />
                  {tusIsleri('yz/' + x.id).map((o) => o && <Satir key={o.n} n={o.n} iko={o.i} bas={o.go} />)}
                  <Satir n="Siteyi aç" iko="external-link" bas={() => (kom.find((k) => k.id === 'yz/' + x.id)?.go(), kapat())} />
                  {l.length > 1 && <OnayliSatir n="Kaldır" iko="trash-2" bas={() => yaz(l.filter((y) => y.id !== x.id))} />}
                </div>
              )}
            </Fragment>
          ))}
          <Satir n="Yapay zekâ ekle" iko="yeni" acik={bu === '+'} bas={() => setBu(bu === '+' ? '' : '+')} />
          {bu === '+' && <div className="kb-altina"><YerForm x={BOS_YER} l={l} yaz={yaz} yz /></div>}
          {eksik.length > 0 && <Satir n="Kaldırılanları geri getir" iko="undo-2" deger={eksik.map((x) => x.ad).join(', ')} bas={() => yaz([...l, ...eksik])} />}
        </div>
      )}
    </>
  )
}
