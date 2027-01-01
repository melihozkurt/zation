// ARAMA: tek arama. Alanlar, sekmeler, projeler, uygulamalar, siteler, geçmiş, indirilenler, kapatılanlar ve bütün işlevler
// aynı komut listesinden (komut.ts, ogeler.ts) bulunur; ayrıca hesap makinesi, adres ve web araması.
import { SOHBET_YER, araAcik, araSirala, araUrl, bangOku, butunYerler, hazirYer, icYer, kisaltmalar, kisaltmaYaz, projeAcik, sonucSira, tumSite, yzHazir, yzlerOf, yzMi } from './arayer.ts'
import { duz, eslesir, uyum } from './esles.ts'
import { hesapla, sayiYaz } from './hesap.ts'
import { sor, soruTasi } from './sohbet.ts'
import { GECMIS_ON, SOHBET_ON, useOgeAra } from './ogeler.ts'
import type { Komut } from './komut.ts'
import { useKabuk } from './kabuk.ts'
import { useSerit } from './ortam.ts'
import { komSonuc, type Sonuc } from './Sonuclar.tsx'
import { useOneri } from './oneri.ts'
import { vurguYeri } from './secim.ts'
import { ONERI } from './yerimi.ts'
import { masaustu } from './yerli.ts'

/** Aç'ın yerleri (listeler, projeler) komut gibi kısayol alır ama işlev değildir: aramada kendi başlığında durur. Projenin kendisi zaten Projeler'dedir. */
const yerMi = (k: Komut) => k.id.startsWith('b:') && k.grup === 'Listeler'
/** Türler: [arama yeri, başlık, hangi komutlar]. Sırasını kullanıcı verir (Arama kısmı); biri seçildiyse yalnız ona bakılır */
const GRUP: [string, string, (k: Komut) => boolean][] = [
  ['pencere', 'Pencereler', (k) => k.id.startsWith('sekme/')],
  ['alan', 'Alanlar', (k) => k.id.startsWith('alan/') && !k.dis],
  ['kisim', 'Kısımlar', (k) => yerMi(k) && !k.id.startsWith('b:proje:')],
  ['proje', 'Projeler', (k) => k.id.startsWith('is/')],
  ['mac', 'Bilgisayar', (k) => k.id.startsWith('mac/')],
  ['site', 'Siteler', (k) => k.id.startsWith('yer/') || k.id.startsWith('yz/') || k.id.startsWith('genel/web:')],
  ['gecmis', 'Geçmiş', (k) => k.id.startsWith(GECMIS_ON)],
  ['indir', 'İndirilenler', (k) => k.id.startsWith('indir/')],
  ['kapali', 'Son kapatılanlar', (k) => k.id.startsWith('kapali/')],
  ['sohbet', 'Sohbetler', (k) => k.id.startsWith(SOHBET_ON)],
]

export function useAra({ kom, q, kapat, temizle, ayni = false, yalniz = false, yer: secYer = 'hepsi', yaz: yazdir, gizli = false }: {
  kom: Komut[]
  q: string
  /** bir şey seçildi: liste kapansın */
  kapat: () => void
  /** başka bir ekran açıldı: yazı silinsin */
  temizle: () => void
  /** ↩ öndeki pencereyi değiştirir: adresin yanında öyle yazar */
  ayni?: boolean
  /** Düzenle: yalnız işlevler */
  yalniz?: boolean
  /** seçili arama yeri (arayer.ts); yazıdaki !kısaltma öne geçer */
  yer?: string
  /** yazı alanına yazar (kısaltma seçilince) */
  yaz: (q: string) => void
  /** gizli alan: yazılan siteye önceden sorulmaz */
  gizli?: boolean
}): Sonuc[] {
  const { d, core } = useSerit()
  const kb = useKabuk()
  const yerler = tumSite(kb.yerler, kb.yzler)
  const yzler = yzlerOf(kb.yzler)
  const bang = yalniz ? null : bangOku(q, yerler)
  const yaz = (bang ? bang.kalan : q).trim()
  const eski = useOgeAra(yaz, d)
  const yer = yalniz ? 'islev' : (bang?.yer ?? secYer)
  const site_ = yerler.find((x) => x.id === yer)
  // "Hepsi"de hazır arama yerine sorulur; adres ve ! ile başlayan yarım kısaltma sorulmaz
  const adres = core.classify(yaz) === 'url'
  const sorulan = site_ ? (yzMi(site_.id, yzler) ? undefined : site_) : (yer === 'hepsi' && !(bang && !bang.yer) ? hazirYer(yerler, kb.araYer) : undefined)
  const oneriler = useOneri(kb.oneri && !gizli && !adres ? sorulan : undefined, yaz)
  const git = (ref: string, yeni: boolean) => () => (d({ t: 'yerine', kind: 'web', ref, yeni }), kapat())
  // "!" ya da bilinmeyen kısaltma: arama yerleri listelenir, seçilince yazıya konur
  if (bang && (!bang.yer || !yaz))
    return butunYerler(yerler)
      .slice(1)
      .filter((x) => x.id === bang.yer || !bang.k || kisaltmalar(x.k).some((y) => y.startsWith(bang.k)) || duz(x.ad).startsWith(duz(bang.k)))
      .map((x) => ({ k: '!' + x.id, grup: 'Nerede aransın', n: x.ad, sub: kisaltmaYaz(x.k), i: 'i' in x ? x.i : yzMi(x.id, yzler) ? 'sparkles' : 'globe', go: () => yazdir(`!${kisaltmalar(x.k)[0]} ${bang.kalan}`) }))
  const islevde = yer === 'islev'
  if (!yaz) return []
  const webAra = (x = hazirYer(yerler, kb.araYer)): Sonuc => {
    const web = araUrl(x, yaz)
    if (yzMi(x.id, yzler)) return { k: 'yz', grup: 'Yapay zekâ', n: `“${yaz}” diye sor`, sub: x.ad, i: 'sparkles', yer: x.id, burada: () => (soruTasi(x, yaz), git(web, false)()), go: () => (soruTasi(x, yaz), git(web, true)()) }
    return { k: 'ara', grup: 'Web', n: `“${yaz}” için ara`, sub: x.ad, i: 'search', yer: x.id, burada: git(web, false), go: git(web, true) }
  }
  /** soru Zation'ın kendi sohbetine: yeni sohbet başlar */
  const sohbetSor: Sonuc = { k: 'yz', grup: 'Yapay zekâ', n: `“${yaz}” diye sor`, sub: 'Yeni sohbet', i: 'message-circle', go: () => (kapat(), sor(d, yaz)) }
  // yazılanın aynısı zaten "için ara" satırıdır
  const oner = oneriler
    .filter((x) => x.n.toLocaleLowerCase('tr') !== yaz.toLocaleLowerCase('tr'))
    .map((x): Sonuc => ({ k: 'on' + x.url, grup: 'Öneriler', n: x.n, vurgu: vurguYeri(x.n, yaz), doldur: () => yazdir(`${bang ? `!${bang.k} ` : ''}${x.n} `), i: 'search', yer: sorulan?.id, burada: git(x.url, false), go: git(x.url, true) }))
  if (site_) return [webAra(site_), ...oner]
  const ql = yaz.toLowerCase()
  const uyar = (k: Komut) => eslesir(yaz, k.n, k.ara) || (!!k.oge && !!k.ara?.toLowerCase().includes(ql))
  // tam sözcük önce gelir: "kapat" → Pencereyi kapat, sonra Kapatılanlar. Öğelerin eş anlamlısı adresleridir, sayılmaz
  const puanla = (k: Komut) => uyum(yaz, k.n, k.oge ? undefined : k.ara)
  // değeri değişen komutta liste açık kalır, başka ekran açanda yazı silinir
  const calis = (k: Komut) => {
    k.go()
    if (k.ekran) temizle()
    else if (!k.kal) kapat()
  }
  const diz = (l: Komut[], grup: string, n = 4): Sonuc[] =>
    komSonuc([...l].sort((a, b) => Number(!!a.dis) - Number(!!b.dis) || puanla(a) - puanla(b) || (grup === 'İşlevler' ? a.n.length - b.n.length : 0)).slice(0, n), calis).map((x) => ({ ...x, grup }))

  const o: Sonuc[] = []
  // site/1 … aynı pencerenin tarayıcıdaki sırasıdır, ikinci kez çıkmasın
  // aramadan çıkarılan proje ya da site listesi hiçbir yerde bulunmaz
  const cikan = (k: Komut) => (k.id.startsWith('is/') ? !projeAcik(kb, icYer(k.id)) : kb.araKapali.includes(icYer(k.id)))
  // tarayıcıda emoji komutu Emoji kısmını açar: kısmın kendisi zaten çıkar
  const bulunan = kom.filter((k) => uyar(k) && (masaustu || k.id !== 'emoji') && k.id !== 'yz-mod' && !k.id.startsWith('site/') && !cikan(k))
  // projeler ve site listeleri kendi aralarında kullanıcının sırasıyla (Arama kısmı); adı daha iyi uyan yine öne geçer
  const icte = (k: Komut) => (kb.araIc.indexOf(icYer(k.id)) + 1 || Infinity)
  if (kb.araIc.length) bulunan.sort((a, b) => (icte(a) === icte(b) ? 0 : icte(a) - icte(b)))
  // Zation'ın içinde tek bir yerde: sonda yine web, yarıda kalınmaz
  const icGrup = GRUP.find(([id]) => id === yer)
  if (icGrup) return [...diz(yer === 'gecmis' ? eski : bulunan.filter(icGrup[2]), icGrup[1], 99), yer === 'sohbet' ? sohbetSor : webAra()]
  // seçenekleri olan bir komut ya da seçeneklerinden biri bulunduysa hepsi, komutun adı altında birlikte çıkar (orta → Boyut: Dar, Orta, Geniş, Tam)
  const islevler = bulunan.filter((k) => !k.oge && !k.id.startsWith('alan/') && (yalniz || !yerMi(k)))
  const secenekli = new Set(kom.flatMap((k) => k.secenek ?? []))
  const ustler = [...new Set(islevler.flatMap((k) => k.secenek ?? (secenekli.has(k.id) ? k.id : [])))].map((id) => ({ k: kom.find((y) => y.id === id)!, l: kom.filter((y) => y.secenek === id) }))
  // Ayarın ya da seçeneklerinden birinin adı tam yazıldıysa 0; seçenek öyle başlıyorsa 1. Yalnız bu ikisi işlevlerin önüne geçer:
  // "yen" yazıp ↩ basan "Yeni pencerenin yeri"ni değiştirmesin, yeni pencere açsın
  const uyanSecenek = (y: Komut) => eslesir(yaz, y.n, y.ara)
  const yakinlik = (x: (typeof ustler)[number]) => {
    // "ara" Pencereler arası'nı öne almasın: seçenek yazılanla başlamalı ya da eş anlamlısı olmalı
    const l = x.l.filter(uyanSecenek).map((y) => (puanla(y) === 0 ? 0 : duz(y.n).startsWith(duz(yaz)) || uyum(yaz, '', y.ara) < 3 ? 1 : 9))
    return Math.min(puanla(x.k) === 0 ? 0 : 2 + puanla(x.k), ...l)
  }
  // genel ayar, yalnız bu alanınkinden önce ("gece" → Stil)
  const yerel = (x: (typeof ustler)[number]) => Number(x.k.id === 'alan-arka' && !kb.alanTema)
  const secim = ustler.sort((a, b) => Number(!!a.k.dis) - Number(!!b.k.dis) || yakinlik(a) - yakinlik(b) || yerel(a) - yerel(b)).slice(0, islevde ? 99 : 1)
  // ↩ yazılan seçeneği uygular ("koyu tema" → Koyu); yalnız ayarın adı yazıldıysa o anki seçim işaretli gelir, ↩ bir şey bozmaz
  const secimler = (x: (typeof secim)[number]) => {
    const l = x.l.filter(uyanSecenek).sort((a, b) => puanla(a) - puanla(b))
    const isaret = l[0] ?? x.l.find((y) => y.secili)
    // uzun listede (arka planlar, stiller) uyanlar başa gelir, gerisi sırasını korur
    const sirali = x.l.length > 8 ? [...l, ...x.l.filter((y) => !l.includes(y))] : x.l
    return komSonuc(sirali, calis).map((y) => ({ ...y, grup: x.k.n, uyan: y.kom === isaret }))
  }
  const islev = [
    ...secim.filter((x) => yakinlik(x) < 2).flatMap(secimler),
    ...diz(islevler.filter((k) => !k.secenek && !secenekli.has(k.id)), 'İşlevler', islevde ? 99 : 3),
    ...secim.filter((x) => yakinlik(x) >= 2).flatMap(secimler),
  ]
  if (yalniz) return islev
  // işlev ararken de yarıda kalınmaz: bulunanların sonunda web, hiç yoksa bütün arama
  if (islevde && islev.length) return [...islev, webAra()]
  const v = hesapla(yaz)
  if (v !== null) o.push({ k: 'hesap', grup: 'Hesap makinesi', n: sayiYaz(v), sub: 'Kopyala', i: 'calculator', go: () => (void navigator.clipboard?.writeText(String(v)).catch(() => {}), kapat()) })
  if (adres) o.push({ k: 'url', grup: 'Adres', n: yaz, sub: ayni ? 'Bu pencerede' : 'Yeni pencerede', i: 'globe', burada: git(yaz, false), go: git(yaz, true) })

  // aynı site hem kayıtlı hem geçmişte olabilir: bir kez
  const gorulen = new Set<string>()
  const site = (u?: string) => u?.replace(/^https?:\/\/(www\.)?/, '').replace(/\/+$/, '') ?? ''
  // aynı ad ve aynı site (vikipedi › anasayfa) tek satırdır
  const yeniMi = (n: string, u?: string) => {
    const l = [site(u), `${duz(n)}|${site(u).split('/')[0]}`]
    const var_ = l.some((x) => gorulen.has(x))
    l.forEach((x) => gorulen.add(x))
    return !var_
  }
  // hangi türler, hangi sırayla: Arama kısmındaki ayar. Aynı site iki türdeyse önce gelende durur
  const sira = araSirala(kb.araSira)
  const turler = new Map<string, Sonuc[]>()
  for (const id of sira) {
    const tur = GRUP.find((x) => x[0] === id)
    if (!tur || !araAcik(kb, id)) continue
    const l = (id === 'gecmis' ? eski : bulunan.filter(tur[2])).filter((k) => !['site', 'gecmis'].includes(id) || !k.ara || yeniMi(k.n, k.ara))
    const y = diz(l, tur[1])
    if (id === 'site' && kb.oneri && l.length < 4)
      for (const x of ONERI.filter((z) => eslesir(yaz, z.n) && !gorulen.has(site(z.url))).slice(0, 4 - l.length)) y.push({ k: 'o' + x.url, grup: tur[1], n: x.n, sub: x.d, i: 'globe', burada: git(x.url, false), go: git(x.url, true) })
    turler.set(id, y)
  }
  if (araAcik(kb, 'islev')) turler.set('islev', islev)
  // adres yazılıyken de aranabilir; öneri yalnız sözcüklere gelir
  turler.set('web', [webAra(), ...oner])
  if (araAcik(kb, 'yz')) turler.set('yz', [kb.yzYer === SOHBET_YER ? sohbetSor : webAra(yzHazir(kb.yzYer, yzler))])
  // yazılana en iyi uyan tür öne geçer (orta → Boyut: Orta; Cihaz ve ortam sonra), eşitlerde kullanıcının sırası
  const turPuan = (id: string) => {
    const l = id === 'islev' ? islevler.filter((k) => !k.dis && !k.secenek && !secenekli.has(k.id)).map(puanla) : (turler.get(id) ?? []).map((x) => (x.kom ? puanla(x.kom) : uyum(yaz, x.n)))
    if (id === 'islev') l.push(...secim.filter((x) => !x.k.dis).map((x) => Math.min(3, yakinlik(x))))
    return Math.min(3, ...l)
  }
  for (const id of sonucSira(sira, turPuan)) o.push(...(turler.get(id) ?? []))
  return o
}
