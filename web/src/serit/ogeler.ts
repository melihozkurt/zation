// ÖĞELER: açık sekmeler, siteler, projeler, uygulamalar, geçmiş… her biri de bir komuttur: Tümü'de kendi grubunda durur,
// aranır ve kısayol tuşu alır. Kimlikleri kalıcıdır (adres, yol, sıra), böylece verilen tuş sonra da çalışır.
import { useMemo } from 'react'
import { yzKok, yzlerOf } from './arayer.ts'
import { projeIko } from './bolumler.ts'
import { FIRMS, PT, T } from './data.ts'
import { useEk } from './ekfirma.ts'
import { GENEL_HAZIR, useGenel } from './durum.ts'
import { eslesir } from './esles.ts'
import { dosyaAdi, useIndirilen, useZiyaret } from './izler.ts'
import { ikiliOku } from './ikili.ts'
import { useKabuk } from './kabuk.ts'
import type { Komut } from './komut.ts'
import { alanKapali, devOf, host, siteAdi, info, vis, type Action, type State } from './model.ts'
import { macAc, useUygulamalar } from './uygulamalar.ts'
import { alanAdi, pencereAdi } from './Ust.tsx'
import { anahtarMi, kisaHedef, paneHedef } from './tekrar.ts'
import { sohbetAc, gorunen, useSohbetler } from './sohbet.ts'
import { useYerimi } from './yerimi.ts'
import { dosyaGoster } from './yerli.ts'

/** geçmişten bu kadarı listelenir; gerisi Geçmiş bölümünde */
const GECMIS_SON = 20
const kisaHost = (u: string) => host(u).replace(/^www\./, '')
/** adı yoksa ya da adresin kendisiyse sitenin adı yazılır */
const adYaz = (n: string | undefined, u: string) => (!n || n === kisaHost(u) ? siteAdi(u) : n)

/** Ne kadar önce: "3 saat önce" */
export function once(t: number): string {
  const dk = Math.floor((Date.now() - t) / 6e4)
  return dk < 1 ? 'Az önce' : dk < 60 ? `${dk} dk önce` : dk < 1440 ? `${Math.floor(dk / 60)} saat önce` : `${Math.floor(dk / 1440)} gün önce`
}

export function useOgeler(s: State, gonder: (a: Action) => void): Komut[] {
  const yer = useYerimi()
  const genel = useGenel()
  const { listeler, yzler, yerSabit } = useKabuk()
  const uygl = useUygulamalar()
  const ziyaret = useZiyaret()
  const inen = useIndirilen()
  const sohbetler = useSohbetler()
  const { st, kapali, firm, firms, alan, alanlar } = s
  const ek = useEk()
  // ek: firma ve proje tablosu (FIRMS) değişince yeniden kurulur
  return useMemo(() => {
    const o: Komut[] = []
    // ikilide iki kısayolun yapacağı tek harekette toplanır
    let toplanan: Action[] | null = null
    const d = (a: Action) => void (toplanan ? toplanan.push(a) : gonder(a))
    const topla = (go: () => void): Action[] => {
      const l: Action[] = (toplanan = [])
      go()
      toplanan = null
      return l
    }
    const site = (id: string, grup: string, n: string, url: string, i = 'globe'): Komut => ({
      id, grup, alt: grup === 'Geçmiş' ? 'Son gezilenler' : 'Siteler', n: adYaz(n, url), i, oge: true, ara: url, val: kisaHost(url),
      go: () => d({ t: 'yerine', kind: 'web', ref: url, yeni: true }),
      burada: () => d({ t: 'yerine', kind: 'web', ref: url, yeni: false }),
      ...(st.panes.some((p) => p.kind === 'web' && p.ref === url) && { ayrica: () => d({ t: 'yerine', kind: 'web', ref: url, ayrica: true }) }),
    })
    const is = (id: string, grup: string, alt: string, fm: string, kind: 'tool' | 'proj', ref: string): Komut | null => {
      const x = kind === 'tool' ? T[ref] : FIRMS[fm]?.devs.find((y) => y.id === ref)
      if (!x) return null
      const git = (yeni: boolean, ayrica?: boolean) => () => {
        if (firm !== fm) d({ t: 'firm', k: fm })
        d({ t: 'yerine', kind, ref, yeni, ayrica })
      }
      const acik = st.panes.some((p) => p.fm === fm && p.kind === kind && p.ref === ref)
      return { id, grup, alt, n: x.n, i: kind === 'proj' ? projeIko(fm, ref) : x.i, oge: true, val: FIRMS[fm]?.n, go: git(true), burada: git(false), ...(acik && { ayrica: git(true, true) }) }
    }
    vis(st).forEach((p, i) => {
      const x = info(p)
      o.push({ id: `sekme/${i + 1}`, pane: p.id, grup: 'Pencere', alt: 'Sıradaki pencere', n: pencereAdi(p), i: p.kind === 'proj' && p.ref ? projeIko(p.fm, p.ref) : x.i, oge: true, ara: p.kind === 'web' ? (p.ref ?? undefined) : undefined, resim: p.kind === 'mac' ? uygl.liste.find((y) => y.yol === p.ref)?.ikon : undefined, val: p.id === st.act ? 'Öndeki' : alanAdi(p), go: () => d({ t: 'focus', id: p.id }) })
    })
    // tarayıcının pencereleri kendi içinde de sayılır: ⌥⌘1 soldan ilk site
    vis(st).filter((p) => p.kind === 'web').forEach((p, i) => o.push({ id: `site/${i + 1}`, grup: 'Tarayıcı', n: info(p).n, i: 'globe', oge: true, go: () => d({ t: 'focus', id: p.id }) }))
    const sayfa = (id: string, grup: string, fm: string, ref: string, pt: number, alt?: number): Komut | null => {
      const x = FIRMS[fm]?.devs.find((y) => y.id === ref)
      const git = (yeni: boolean, ayrica?: boolean) => () => d({ t: 'projSayfa', fm, ref, i: pt, alt, yeni, ayrica })
      const acik = st.panes.some((p) => p.fm === fm && p.kind === 'proj' && p.ref === ref)
      const n = alt === undefined ? PT[pt]?.[0] : PT[pt]?.[2][alt]
      return x && n ? { id, grup, alt: x.n, n, i: PT[pt][1], ara: x.n, oge: true, ic: alt !== undefined, val: alt === undefined ? x.n : `${x.n} › ${PT[pt][0]}`, go: git(true), burada: git(false), ...(acik && { ayrica: git(true, true) }) } : null
    }
    // Hızlı erişim ve kullanıcının kendi listeleri
    const kisa = (k: string, id: string, grup: string): Komut | null => {
      if (k.startsWith('web:')) return site(id, grup, yer.flatMap((g) => g.ogeler).find((y) => y.url === k.slice(4))?.n || GENEL_HAZIR.find(([u]) => u === k.slice(4))?.[1] || ziyaret.find((x) => x.u === k.slice(4))?.n || kisaHost(k.slice(4)), k.slice(4))
      const iki = ikiliOku(k)
      if (iki) {
        const [x, y] = iki.l.map((z) => (z.startsWith('mac:') || z.startsWith('ikili:') ? null : kisa(z, id, grup)))
        return x && y ? { id, grup, n: `${x.n} ve ${y.n}`, i: iki.yon === 'yan' ? 'bol-yan' : 'bol-alt', oge: true, go: () => gonder({ t: 'ikili', a: topla(x.go), b: topla(y.go), yon: iki.yon }) } : null
      }
      if (k.startsWith('mac:')) {
        const x = uygl.liste.find((y) => y.yol === k.slice(4))
        return x ? { id, grup, alt: 'Uygulamalar', n: x.ad, i: 'app-window', resim: x.ikon || undefined, oge: true, go: () => macAc(x.yol, x.ad, d) } : null
      }
      const [, kind, ref, fm, pt, alt] = k.split(':')
      return pt ? sayfa(id, grup, fm, ref, Number(pt), alt ? Number(alt) : undefined) : is(id, grup, 'Siteler', fm || firm, kind as 'tool' | 'proj', ref)
    }
    for (const k of genel) o.push(...[kisa(k, 'genel/' + k, 'Hızlı erişim') ?? []].flat())
    for (const x of listeler) for (const k of x.l) o.push(...[kisa(k, `oz/${x.id}/${k}`, 'Listelerim') ?? []].flat())
    // Öneriler'de sabitlenen site, proje ve uygulamalar
    for (const k of yerSabit.filter(anahtarMi)) o.push(...[kisa(k, 'oneri/' + k, 'Öneriler') ?? []].flat())
    for (const g of yer) for (const y of g.ogeler) o.push({ ...site(`yer/${g.id}/${y.id}`, g.ad, y.n, y.url), kl: y.kl })
    for (const x of yzlerOf(yzler)) o.push(site(`yz/${x.id}`, 'Yapay zekâ', x.ad, yzKok(x), 'sparkles'))
    for (const x of gorunen(sohbetler, alan)) o.push({ id: SOHBET_ON + x.id, hedef: 'sohbet:' + x.id, grup: 'Yapay zekâ', alt: 'Sohbetler', n: x.ad, i: 'message-circle', oge: true, val: once(x.t), go: () => sohbetAc(d, x), ...(st.panes.some((p) => p.kind === 'sohbet') && { ayrica: () => sohbetAc(d, x, true) }) })
    for (const [fm, f] of Object.entries(FIRMS)) {
      for (const y of f.devs) {
        o.push(is(`is/${fm}/proj/${y.id}`, 'Projeler', y.n, fm, 'proj', y.id)!)
        PT.forEach((t, i) => {
          o.push(sayfa(`is/${fm}/proj/${y.id}/${i}`, 'Projeler', fm, y.id, i)!)
          t[2].forEach((_, j) => o.push(sayfa(`is/${fm}/proj/${y.id}/${i}/${j}`, 'Projeler', fm, y.id, i, j)!))
        })
      }
      // alanda açık olan araçlar (sonradan açılanlar da)
      for (const k of firms[fm]?.tools ?? f.tools) {
        const x = is(`is/${fm}/tool/${k}`, 'Araçlar', f.n, fm, 'tool', k)
        if (x) o.push(x)
      }
    }
    // açık olanlar önde
    const mac = (acik: boolean) => uygl.liste.filter((x) => uygl.acik.has(x.yol) === acik).map((x): Komut => ({ id: 'mac/' + x.yol, grup: 'Bilgisayar uygulamaları', alt: acik ? 'Açık' : 'Ötekiler', val: acik ? 'Açık' : undefined, n: x.ad, i: 'app-window', resim: x.ikon, oge: true, go: () => macAc(x.yol, x.ad, d) }))
    o.push(...mac(true), ...mac(false))
    for (const x of ziyaret.slice(0, GECMIS_SON)) o.push({ ...site(GECMIS_ON + x.u, 'Geçmiş', x.n || kisaHost(x.u), x.u, 'history'), hedef: kisaHedef('web:' + x.u, '') })
    for (const x of inen) if (x.hal === 'tamam') o.push({ id: 'indir/' + x.yol, grup: 'İndirilenler', alt: 'Dosyalar', val: "Finder'da göster", n: dosyaAdi(x.yol), i: 'arrow-down', oge: true, go: () => dosyaGoster(x.yol) })
    for (const p of alanKapali({ kapali, alan, alanlar }).filter((x) => x.kind !== 'proj' || devOf(x.fm, x.ref))) o.push({ id: 'kapali/' + p.id, hedef: paneHedef(p), grup: 'Son kapatılanlar', alt: 'Pencereler', val: p.kapandi ? once(p.kapandi) : alanAdi(p), n: pencereAdi(p), i: info(p).i, oge: true, ara: p.kind === 'web' && !p.gizli ? (p.ref ?? undefined) : undefined, go: () => d({ t: 'geriac', id: p.id }) })
    // aynı dosya iki kez indirildiyse, aynı site iki kez eklendiyse bir satır yeter
    const var_ = new Set<string>()
    return o.filter((k) => !var_.has(k.id) && var_.add(k.id))
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [st, kapali, alanlar, firm, firms, yer, genel, yzler, yerSabit, listeler, uygl, ziyaret, inen, sohbetler, alan, gonder, ek])
}

/** Sohbetlerin komutları */
export const SOHBET_ON = 'sohbet/'
/** Geçmişteki bir siteye verilen tuş, site listeden düşse de çalışır. */
export const GECMIS_ON = 'gecmis/'

/** Aramada geçmişin tamamı taranır, listedeki son yirmi değil. */
export function useOgeAra(q: string, d: (a: Action) => void): Komut[] {
  const ziyaret = useZiyaret()
  const yaz = q.trim()
  if (!yaz) return []
  const git = (ref: string, yeni: boolean) => () => d({ t: 'yerine', kind: 'web', ref, yeni })
  return ziyaret
    .filter((x) => eslesir(yaz, x.n) || x.u.toLowerCase().includes(yaz.toLowerCase()))
    .map((x) => ({ id: GECMIS_ON + x.u, grup: 'Geçmiş', n: adYaz(x.n, x.u), i: 'history', oge: true, ara: x.u, val: kisaHost(x.u), go: git(x.u, true), burada: git(x.u, false) }))
}

/** Öğenin kısayol listelerindeki anahtarı (durum.ts); oraya konamayanda yok. */
export function genelAnahtar(k: Pick<Komut, 'id' | 'ara'>): string | undefined {
  // listedeki kısayolun kendisi: genel/<anahtar> · oneri/<anahtar> · oz/<liste>/<anahtar>
  const kendi = /^(?:genel|oneri|oz\/[^/]+)\/(.+)$/.exec(k.id)
  if (kendi) return kendi[1]
  if (k.id.startsWith('yer/')) return 'web:' + k.ara
  if (k.id.startsWith('mac/')) return 'mac:' + k.id.slice(4)
  const [is, fm, kind, ref, ...yer] = k.id.split('/')
  return is === 'is' ? ['kisa', kind, ref, fm, ...yer].join(':') : undefined
}
