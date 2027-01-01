// BİR ŞEYİN İŞLERİ: açılan her şeyin (pencere, site, proje, uygulama, dosya…) yapılabilecekleri. İki yerde aynı liste çıkar:
// sağ tık menüsünde ve menüde o satırın içine girince (→) gelen içinde (Ic.tsx).
import { adSor } from './klasor.ts'
import { secimAc } from './secim.ts'
import type { Dispatch, MouseEvent } from 'react'
import { listeAcKapa, listeSimdi } from './kisaliste.ts'
import { ziyaretSil } from './izler.ts'
import { dokAcKapa, gorunur, seritAcKapa, seritOf, yerSabitle } from './bolumler.ts'
import { bolgesi, bolgeyeKoy, konur, parcaMi } from './dizilim.ts'
import { asilKom, boylar, cubugaOlur, cubukCikar, cubukEkle, cubuktaMi, kabukSimdi, kabukYaz } from './kabuk.ts'
import { bosListe, kisimAd } from './kisim.ts'
import { KISIMLAR_YER, ONERI_YER, SABIT_AD, VAZGECILMEZ } from './kalip.ts'
import { kayitAc } from './kayit.ts'
import type { Komut } from './komut.ts'
import { BASLA, WI, WN, vis, type Action, type State } from './model.ts'
import { GECMIS_ON, genelAnahtar } from './ogeler.ts'
import { useSerit, type MenuOge } from './ortam.ts'
import { anahtarKom, hedefAnahtar, paneHedef } from './tekrar.ts'
import { tusSil, tusYazi, tuslariOf } from './tus.ts'
import { grubaAcKapa, gruptaMi } from './yerimi.ts'

export const kisayolOge = (id: string): MenuOge => ({ i: 'command', n: 'Kısayol ver', kisa: 'Kısayol', go: () => kayitAc(asilKom(id)) })
/** SABİTLEMEK: bir şeyin durabileceği yerler. Her menüde aynı: Sabitle, henüz durmadığı yerleri; Çıkar, yalnız durduklarını açar */
type Yeri = { ad: string; i: string; var_: boolean; degis: () => void }
type Ne = { /** kısayol anahtarı (durum.ts) */ anahtar?: string; url?: string; ad?: string }
function yerleri(ham: string | undefined, { anahtar, url, ad = '' }: Ne): Yeri[] {
  const kb = kabukSimdi()
  // Öneriler'deki kopyanın kimliği sabitlemesiyle birlikte gider: çubuğa kalıcı olanı konur
  const id = ham?.startsWith('oneri/') ? anahtarKom(ham.slice(6)) : ham && !cubugaOlur(ham) && anahtar ? anahtarKom(anahtar) : ham
  const kisim = id?.startsWith('b:') ? id.slice(2) : undefined
  const olur = !!id && cubugaOlur(id)
  const oneri = kisim !== undefined ? (parcaMi(kisim) || kisim === KISIMLAR_YER ? undefined : kisim) : (anahtar ?? (olur ? 'is:' + id : undefined))
  const y: Yeri[] = []
  if (oneri) y.push({ ad: SABIT_AD[ONERI_YER][0], i: SABIT_AD[ONERI_YER][1], var_: kb.yerSabit.includes(oneri), degis: () => yerSabitle(kabukSimdi(), oneri) })
  if (anahtar) for (const [l, n, i] of [[VAZGECILMEZ, ...SABIT_AD[VAZGECILMEZ]], ...kb.listeler.filter((x) => !bosListe(x)).map((x) => ['oz:' + x.id, kisimAd(x), 'list'])]) y.push({ ad: n, i, var_: listeSimdi(l).includes(anahtar), degis: () => listeAcKapa(l, anahtar) })
  if (url) y.push({ ad: 'Yer imleri', i: 'star', var_: gruptaMi(url, 'sik'), degis: () => grubaAcKapa(url, ad, 'sik') })
  if (kisim && konur(kisim) && !parcaMi(kisim))
    for (const [b, n, i] of [['ust', 'Menüde üstte', 'arrow-up'], ['alt', 'Menüde altta', 'arrow-down']] as const) {
      const var_ = bolgesi(kb.dizilim, kisim) === b
      y.push({ ad: n, i, var_, degis: () => kabukYaz({ dizilim: bolgeyeKoy(kabukSimdi().dizilim, kisim, var_ ? 'yok' : b) }) })
    }
  if (olur && !kisim) y.push({ ad: 'Pencerelerin altı', i: 'panel-top', var_: seritOf(kb).includes('is:' + id), degis: () => seritAcKapa(kabukSimdi(), 'is:' + id) })
  if (olur) y.push({ ad: 'Çubuk', i: 'panel-bottom', var_: cubuktaMi(id), degis: () => (cubuktaMi(id) ? cubukCikar(id) : cubukEkle(id)) })
  return y
}
export function sabitIsleri(id: string | undefined, ne: Ne = {}): MenuOge[] {
  const l = yerleri(id, ne)
  const oge = (var_: boolean) => l.filter((x) => x.var_ === var_).map((x) => ({ i: x.i, n: x.ad, go: x.degis }))
  const [yok, var_] = [oge(false), oge(true)]
  return [
    ...(yok.length ? [{ i: 'pin', n: 'Sabitle', go: () => {}, alt: yok }] : []),
    ...(var_.length === 1 ? [{ i: 'minus', n: `Çıkar: ${var_[0].n}`, go: var_[0].go }] : var_.length ? [{ i: 'minus', n: 'Çıkar', go: () => {}, alt: var_ }] : []),
  ]
}
/** Kısayol ver ve verilmişleri kaldır */
export const tusIsleri = (id: string): MenuOge[] => [kisayolOge(id), ...[...new Set([asilKom(id), id])].flatMap(tuslariOf).map((t) => ({ i: 'x', n: `${tusYazi(t)} kısayolunu kaldır`, go: () => tusSil(t) }))]
/** Aramada çıkan proje: Projeler'de gizlendiyse oradan geri gelir */
const projeGoster = (id: string): MenuOge[] => {
  const [, fm, ref] = /^is\/([^/]+)\/proj\/([^/]+)$/.exec(id) ?? []
  const kisim = `proje:${fm}:${ref}`
  return ref && !gorunur(kabukSimdi(), kisim) ? [{ i: 'eye', n: 'Projelerde göster', go: () => dokAcKapa(kisim) }] : []
}
/** Kısayol ver, sabitle ya da çıkar, verilmiş kısayolları kaldır. */
export const kisayolIsleri = (ham: string): MenuOge[] => {
  const id = ham === 'yz-mod' ? 'b:yz' : ham
  const [ver, ...eski] = tusIsleri(id)
  const kisim = id.startsWith('b:') && !id.startsWith('b:kg:') && !parcaMi(id.slice(2)) ? id.slice(2) : undefined
  const yok = kisim !== undefined && !gorunur(kabukSimdi(), kisim)
  return [ver, ...sabitIsleri(id), ...(kisim ? [{ i: yok ? 'eye' : 'eye-off', n: kisim.startsWith('proje:') ? (yok ? 'Projelerde göster' : 'Projelerde gösterme') : yok ? 'Kısımlarda göster' : 'Kısımlarda gösterme', go: () => dokAcKapa(kisim) }] : projeGoster(id)), ...eski]
}

/** Bir pencerenin işleri. */
export function pencereIsleri(s: State, id: string, d: Dispatch<Action>): MenuOge[] {
  const st = s.st
  const p = st.panes.find((x) => x.id === id)
  if (!p) return []
  const is = (a: Action, i: string, n: string, o: { secili?: boolean; sil?: boolean; kisa?: string } = {}): MenuOge => ({ i, n, go: () => d(a), ...o })
  const anahtar = p.gizli || p.ref === BASLA ? undefined : p.kind === 'web' ? 'web:' + p.ref : hedefAnahtar(paneHedef(p))
  const digerleri = vis(st).filter((x) => x.id !== id && !x.pin)
  return [
    is({ t: 'focus', id }, 'arrow-right', p.min ? 'Geri getir' : 'Öne getir', { kisa: 'Öne' }),
    is({ t: 'pin', id }, 'pin', p.pin ? 'Başta sabit durmasın' : 'Başta sabitle', { kisa: 'Başta sabit', secili: p.pin }),
    ...(vis(st).length > 1 ? [{ i: 'square-check', n: 'Seç', go: () => secimAc([id]) }] : []),
    is({ t: 'bol', id, yon: 'alt' }, 'bol-alt', 'Ekranı böl', { kisa: 'Böl' }),
    ...(p.pin ? [] : [is({ t: 'close', id }, 'x', 'Pencereyi kapat', { kisa: 'Kapat' })]),
    null,
    ...boylar().map((w) => is({ t: 'ws', id, w }, WI[w], WN[w], { secili: p.w === w, kisa: WN[w] })),
    null,
    ...sabitIsleri(anahtar && anahtarKom(anahtar), { anahtar, url: p.kind === 'web' && anahtar ? (p.ref ?? undefined) : undefined, ad: p.baslik }),
    null,
    ...(p.grp ? [is({ t: 'grp', id, to: 'none' }, 'folder', 'Klasörden çıkar')] : [{ i: 'folder-plus', n: 'Yeni klasöre al', go: () => (adSor(), d({ t: 'grp', id, to: 'new' })) }, ...st.groups.map((g) => is({ t: 'grp', id, to: g.id }, 'folder', g.n + ' klasörüne al'))]),
    ...s.alanlar.filter((x) => x.id !== s.alan).map((x) => is({ t: 'alanTasi', id, alan: x.id }, 'arrow-right', `Taşı: ${x.ad}`)),
    null,
    ...(digerleri.length ? [{ i: 'pencereler', n: 'Diğerlerini kapat', sil: true, go: () => digerleri.forEach((x) => d({ t: 'close', id: x.id })) }] : []),
  ]
}

/** Listenin kendi işleri (ad değiştir, klasöre taşı, kaldır), o an çizili olan satırlar için. */
export const EKLER = new Map<string, () => MenuOge[]>()

/** Açılan bir şeyin işleri. ek: o listenin kendi işleri. */
export function ogeIsleri(k: Komut, kapat: () => void, ek: MenuOge[] = EKLER.get(k.id)?.() ?? []): MenuOge[] {
  const url = /^(yer|yz|gecmis|kapali|(genel|oneri|oz\/[^/]+)\/web:)/.test(k.id) ? k.ara : undefined
  const anahtar = genelAnahtar(k) ?? ((url && 'web:' + url) || (k.hedef && !k.id.startsWith('kapali/') ? undefined : k.hedef && hedefAnahtar(k.hedef)))
  const ac = (go: () => void) => () => (go(), !k.ekran && kapat())
  const kendi = k.id.startsWith('oneri/') ? anahtarKom(k.id.slice(6)) : k.id
  // yalnız kısayol: nerede duracağı aşağıda, hepsi bir arada
  const [kisayol, ...eskiler] = k.id.startsWith('~') ? [null] : k.id.startsWith('b:') ? kisayolIsleri(k.id) : cubugaOlur(kendi) ? tusIsleri(kendi) : [null]
  return [
    { i: k.i, n: k.id.startsWith('kapali/') ? 'Geri aç' : k.id.startsWith('indir/') ? "Finder'da göster" : k.burada ? 'Yeni pencerede aç' : 'Aç', kisa: 'Aç', go: ac(k.go) },
    ...(k.burada ? [{ i: 'arrow-down', n: 'Öndeki pencerede aç', kisa: 'Öndekinde', go: ac(k.burada) }] : []),
    ...(k.ayrica ? [{ i: 'pencereler', n: 'Bir pencere daha aç', go: ac(k.ayrica) }] : []),
    ...(url ? [{ i: 'copy', n: 'Bağlantıyı kopyala', kisa: 'Kopyala', go: () => void navigator.clipboard?.writeText(url).catch(() => {}) }] : []),
    ...(kisayol ? [kisayol] : []),
    null,
    ...(k.id.startsWith('b:') || k.id.startsWith('~') ? [] : sabitIsleri(k.id, { anahtar, url: k.id.startsWith('yer/') ? undefined : url, ad: k.n })),
    ...eskiler,
    ...projeGoster(k.id),
    null,
    ...ek,
    ...(k.id.startsWith(GECMIS_ON) && url ? [null, { i: 'x', n: 'Geçmişten sil', sil: true, go: () => ziyaretSil(url) }] : []),
  ]
}
/** Çizgiler: baştaki, sondaki ve art arda gelen çizilmez. */
export const sadeMenu = (l: MenuOge[]): MenuOge[] => l.filter((x, i) => x || (i > 0 && l[i - 1] && l.slice(i + 1).some(Boolean)))

export function useOgeMenu(kapat: () => void): (e: MouseEvent, k: Komut, ek?: MenuOge[]) => void {
  const { menu } = useSerit()
  return (e, k, ek) => menu(e, k.pane ? { t: 'pane', id: k.pane } : { t: 'liste', l: ogeIsleri(k, kapat, ek) })
}
