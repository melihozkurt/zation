// EKLİ OLANLAR ve EKLE. Seçilerek dolan her yer aynı iki ekranla düzenlenir: birincisi yalnız eklenmiş olanları gösterir (sürükle, çıkar),
// ikincisi her yerden bulup ekletir. Kimlikler: `genel` ve `oz:<liste>` (kısayol listeleri), `serit-p` (pencerelerin altındaki kısayollar). `cubuk:<bölüm>` yalnız ekletir; çubuğun düzeni Cubuk.tsx'tedir.
import { useState } from 'react'
import { icte, seritAcKapa, seritOf, projeIko, takimIko } from './bolumler.ts'
import { FIRMS } from './data.ts'
import { useGenel } from './durum.ts'
import { eslesir } from './esles.ts'
import { Ico } from './Ico.tsx'
import { cubugaOlur, cubukCikar, cubukEkle, cubuktaMi, kabukYaz, useKabuk } from './kabuk.ts'
import { ARAC_ISLEV } from './islevyer.ts'
import { listeAcKapa, listeTasi } from './kisaliste.ts'
import type { Komut } from './komut.ts'
import { Satir } from './Liste.tsx'
import { menuTasi } from './menu.ts'
import { genelAnahtar } from './ogeler.ts'
import { Tutamak, useTutamak } from './tutamak.tsx'

type Oge = { k: string; n: string; i: string; resim?: string; /** nereden */ val?: string; /** kaynağının içindeyken: kaynağın adı yinelenmez */ ic?: string; ara?: string }
type Kaynak = { ad: string; i: string; l: Oge[] }
type Liste = { olan: Oge[]; varMi: (k: string) => boolean; acKapa: (k: string) => void; tasi: (k: string, yere: string) => void; kaynaklar: Kaynak[]; /** aranınca bakılanlar */ tum: Oge[] }

/** Pencerelerin altına konabilecek işlevlerden öne çıkanlar; gerisi aranınca bulunur */
const ONERILEN = ['bol', 'yanmenu', 'boyut', 'sabitle', 'favori', 'web/okuma', 'bul', 'geriac', 'terminal', 'ekran-al']

/** Açılabilen her şey, geldiği yere göre: her proje (bölümleri ve ekranlarıyla), alanların araçları, siteler, uygulamalar. */
function kaynaklarOf(kom: Komut[], anahtar: (k: Komut) => string | undefined): Kaynak[] {
  const y = new Map<string, Kaynak>()
  const gorulen = new Set<string>()
  for (const k of kom) {
    if (!/^(is|yer|mac|yz)\//.test(k.id)) continue
    const key = anahtar(k)
    if (!key || gorulen.has(key)) continue
    gorulen.add(key)
    const [tur, fm, kind, ref] = k.id.split('/')
    const proje = tur === 'is' && kind === 'proj' ? FIRMS[fm]?.devs.find((x) => x.id === ref) : undefined
    const [ad, i] = proje ? [proje.n, projeIko(fm, ref)] : tur === 'is' ? [FIRMS[fm]?.n ?? k.grup, takimIko(fm)] : [k.grup, tur === 'mac' ? 'laptop' : tur === 'yz' ? 'sparkles' : fm === 'sik' ? 'star' : 'bookmark']
    if (!y.has(ad)) y.set(ad, { ad, i, l: [] })
    y.get(ad)!.l.push({ k: key, n: k.n, i: k.i, resim: k.resim, val: k.val === k.n ? undefined : k.val, ic: proje ? (k.n === ad ? 'Proje' : k.val?.split(' › ')[1]) : tur === 'yer' ? k.val : undefined, ara: k.ara })
  }
  return [...y.values()]
}

function useListe(id: string, kom: Komut[]): Liste {
  const kb = useKabuk()
  const genel = useGenel()
  const oge = (k: Komut, key: string): Oge => ({ k: key, n: k.n, i: k.i, resim: k.resim, val: k.oge ? k.val : undefined, ara: k.ara })
  // çubuk: işlevler, kısımlar ve açılan her şey, seçilen bölüme
  if (id.startsWith('cubuk:')) {
    const islev = kom.filter((k) => !k.oge && cubugaOlur(k.id) && !k.id.startsWith('b:'))
    const kisim = kom.filter((k) => k.id.startsWith('b:') && icte(k.id.slice(2)))
    const kaynak = [{ ad: 'Kısımlar', i: 'library', l: kisim.map((k) => oge(k, k.id)) }, ...kaynaklarOf(kom, (k) => k.id)]
    return {
      olan: [],
      varMi: cubuktaMi,
      acKapa: (k) => (cubuktaMi(k) ? cubukCikar(k) : cubukEkle(k, id.slice(6))),
      tasi: () => {},
      kaynaklar: [{ ad: 'İşlevler', i: 'cizgi-2', l: [...(id.startsWith('cubuk:ada-') ? ['yenile', 'kapat', 'geri', 'ileri', 'web/yerimi', 'web/kopya'] : [...ARAC_ISLEV, 'yz-mod', 'emoji']), ...ONERILEN.filter((x) => !ARAC_ISLEV.includes(x))].flatMap((x) => islev.filter((k) => k.id === x).map((k) => oge(k, k.id))) }, ...kaynak],
      tum: [...islev.map((k) => oge(k, k.id)), ...kaynak.flatMap((x) => x.l)],
    }
  }
  if (id === 'serit-p') {
    const l = seritOf(kb)
    const islev = kom.filter((k) => !k.oge && cubugaOlur(k.id) && !k.id.startsWith('b:'))
    const kaynak = kaynaklarOf(kom, (k) => 'is:' + k.id)
    return {
      olan: l.flatMap((key) => kom.filter((k) => 'is:' + k.id === key).slice(0, 1).map((k) => oge(k, key))),
      varMi: (k) => l.includes(k),
      acKapa: (k) => seritAcKapa(kb, k),
      tasi: (k, yere) => kabukYaz({ serit: menuTasi(l, k, yere) }),
      kaynaklar: [{ ad: 'İşlevler', i: 'cizgi-2', l: ONERILEN.flatMap((x) => islev.filter((k) => k.id === x).map((k) => oge(k, 'is:' + k.id))) }, ...kaynak],
      tum: [...islev.map((k) => oge(k, 'is:' + k.id)), ...kaynak.flatMap((x) => x.l)],
    }
  }
  const l = id === 'genel' ? genel : (kb.listeler.find((x) => 'oz:' + x.id === id)?.l ?? [])
  const kok = id === 'genel' ? 'genel/' : `oz/${id.slice(3)}/`
  const kaynaklar = kaynaklarOf(kom, genelAnahtar)
  return {
    olan: l.flatMap((key) => kom.filter((k) => k.id === kok + key).map((k) => oge(k, key))),
    varMi: (k) => l.includes(k),
    acKapa: (k) => listeAcKapa(id, k),
    tasi: (k, yere) => listeTasi(id, k, yere),
    kaynaklar,
    tum: kaynaklar.flatMap((x) => x.l),
  }
}

/** Yalnız eklenmiş olanlar. */
export function EkliListe({ id, kom, ekle }: { id: string; kom: Komut[]; /** Ekle sayfasını açar */ ekle: () => void }) {
  const { olan, acKapa, tasi } = useListe(id, kom)
  const [tutulan, setTutulan] = useTutamak((k, yere) => yere && yere !== k && olan.some((x) => x.k === yere) && tasi(k, yere))
  return (
    <>
      {olan.map((x, i) => (
        <div key={x.k} className={'kb-asat kb-duzsat' + (tutulan === x.k ? ' tutulu' : '')} data-bolum={x.k}>
          <span className="kb-ik">{x.resim ? <img src={x.resim} alt="" draggable={false} /> : <Ico n={x.i} s={20} />}</span>
          <span className="n">{x.n}</span>
          {x.val && <span className="kb-ait">{x.val}</span>}
          <Tutamak ad={x.n} tut={() => setTutulan(x.k)} adim={(y) => olan[i + y] && tasi(x.k, olan[i + y].k)} />
          <button className="kb-d" aria-label={`${x.n}: çıkar`} onClick={() => acKapa(x.k)}>
            <Ico n="x" s={20} />
          </button>
        </div>
      ))}
      <Satir n="Ekle" iko="yeni" bas={ekle} />
    </>
  )
}

/** Bulup eklemek: yazınca her yerde arar, yazmadan kaynağına girilir. Ekli olan işaretlidir, bir daha basmak çıkarır; satırlar yerinden oynamaz. */
export function EkleSec({ id, kom, q }: { id: string; kom: Komut[]; /** menünün yazı alanındaki */ q: string }) {
  const { kaynaklar, tum, varMi, acKapa } = useListe(id, kom)
  const [acik, setAcik] = useState<string | null>(null)
  const satir = (x: Oge, ic: boolean) => <Satir key={x.k} n={x.n} iko={x.i} resim={x.resim} deger={ic ? x.ic : x.val} on={varMi(x.k)} son={<Ico n={varMi(x.k) ? 'check' : 'plus'} s={20} />} bas={() => acKapa(x.k)} />
  const yaz = q.trim()
  if (yaz) {
    const bulunan = (tum.length ? tum : kaynaklar.flatMap((x) => x.l)).filter((x) => eslesir(yaz, x.n, [x.val, x.ara].filter(Boolean).join(' '))).slice(0, 40)
    return bulunan.length ? bulunan.map((x) => satir(x, false)) : <div className="kb-bas">Bulunamadı</div>
  }
  // tek kaynak: içi doğrudan
  if (kaynaklar.length === 1) return kaynaklar[0].l.map((x) => satir(x, true))
  return kaynaklar.map((x) => (
    <div key={x.ad}>
      <Satir n={x.ad} iko={x.i} acik={acik === x.ad} son={<Ico n={acik === x.ad ? 'chevron-down' : 'chevron-right'} s={20} />} bas={() => setAcik(acik === x.ad ? null : x.ad)} />
      {acik === x.ad && <div className="kb-altina">{x.l.map((y) => satir(y, true))}</div>}
    </div>
  ))
}
