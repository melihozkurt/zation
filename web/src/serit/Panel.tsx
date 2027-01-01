// PANEL: menü. Bir başlık satırı ve tek uzun sayfa.
// Başlık: solda bulunulan yerin ikonu, ortada yazı alanı, sağda o yerin düğmeleri ve üç noktası. Soldaki ikon Kısımlar'ı açar, bir daha basınca gelinen yere döner.
// Uğranan kısımlarda (Bu pencere, Görünüm, Arama, Emoji…) aynı ikon geri götürür; bunlar son açılan kısım sayılmaz. Hangi kısmın böyle olduğu kısmın kendi anahtarıdır; ikonun görünüşü değişmez.
// Yazarken üç noktanın yerinde nerede arandığı durur (web sonucunun üstündeyken Google…) ve oradan değiştirilir (arayer.ts); Tab sıradakine geçer.
// Sayfa: alanlar · bulunulan alanın pencereleri (menü burada açılır) · kısayollar · öneriler · son açılan kısmın içi. Kısmın içindeyken sıra yukarıda, görünmez kalır.
// KISIM: açılan her yer (Geçmiş, bir proje, Görünüm…). Ad böyle ki açık pencereler ve kapatılanlarla karışmasın.
// Bir şeyin sayfasına girince (pencere, alan, düzenleme ekranı) üste sağdan gelir; geri bırakılan yere döner.
// Klavye: ↑ ↓ gezer, ↩ altına açar ya da çalıştırır, → sayfasına girer, ← ve esc geri.
// Arama ve adres yazı alanındadır, bütün menüyü tarar. Düzenle açıkken satıra basmak kısayol verir; ⌘↩ her zaman verir.
import { ProjeSatirlari } from './Sekmeler.tsx'
import { createPortal, flushSync } from 'react-dom'
import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent as Tuslama, type MouseEvent as ReactMouseEvent, type ReactNode } from 'react'
import { useAra } from './ara.ts'
import { adlarSigar } from './cubukboy.ts'
import { morfKapan, morfTemizle } from './morf.ts'
import { IC_YER, SOHBET_YER, araLogo, araYerAdi, bangOku, butunYerler, kisaltmaYaz, tumSite, yzHazir, yzlerOf, yzMi } from './arayer.ts'
import { sonGorunum } from './bolum.ts'
import { bitisikMi, islevMi, ugrakOf, useBolumler, ondekiKisim, sonKisim, yerAyar, yerAyarYaz, secinceOf, yerBilgi, yerBul, yerSabitle, yerSecili, gorunur, gorBak } from './bolumler.ts'
import { PencereSec } from './Secim.tsx'
import { AdVer, Profiller, VeriSil, YedekYukle } from './Ekranlar.tsx'
import { Ico } from './Ico.tsx'
import { tamAdres } from './cihaz.ts'
import { OK_MOD, kabukSimdi, kabukYaz, useKabuk } from './kabuk.ts'
import { GorunumSayfa } from './GorunumSayfa.tsx'
import { gorAd, gorIko, olcuStil, sonrakiGor, type Gor } from './gorunumler.ts'
import { konanlar, parcaMi } from './dizilim.ts'
import { FIRMS } from './data.ts'
import { ALANLAR_YER, GR, KISIMLAR_YER, ONERI_YER, kalipOf, VAZGECILMEZ } from './kalip.ts'
import { bolAnahtar, bolMu } from './yerayar.ts'
import { useYaprak } from './yaprak.ts'
import { YerSayfa } from './YerSayfa.tsx'
import { OK_AD, OK_IKO, siraAd } from './komut.ts'
import { kilitliMi, vis, type State } from './model.ts'
import { useSerit } from './ortam.ts'
import { SiteIko } from './PanoIko.tsx'
import { linkOf } from './sayfa.ts'
import { SolDuzen } from './Cubuk.tsx'
import { KisimDuzen } from './Kisimlar.tsx'
import { KENAR, kenarCek, panelStil } from './panelboy.ts'
import { AlanSatirlari, AlanSayfa, Kisayollar, Pencereler, Vazgecilmezler, Yerler } from './Alanlar.tsx'
import { EkleSec, EkliListe } from './Ekle.tsx'
import { geriKoy, type Yer } from './geri.ts'
import { listeYeni } from './kisaliste.ts'
import { Onizleme } from './Onizleme.tsx'
import { KomutIci, icKimlik, icKomut } from './Ic.tsx'
import { Satir, YerBas, YerCizgi } from './Liste.tsx'
import { Ac, Oneriler, type Ortak, Konan } from './Sekmeler.tsx'
import { useSes } from './ses.ts'
import { useSonuclar } from './Sonuclar.tsx'
import { Tarayici } from './Tarayici.tsx'
import { ListeDuzen } from './ListeDuzen.tsx'
import { genelSimdi, katla, katlaHepsi } from './durum.ts'
import { RENKLI } from './tema.ts'
import { DuzenKip, OndeKip, SecinceKip, kayitAc, kayitBirak, useKayit } from './kayit.ts'
import { kisayolIsleri } from './ogemenu.ts'
import { tusSil, tusYazi, useTuslar } from './tus.ts'
import { IzinSayfa, SiteSayfa } from './IzinSayfa.tsx'
import { QrKod } from './Ust.tsx'
import { cssOlcek } from './yerli.ts'

/** Üste gelen ekranlar */
type Ekranlar = 'ad' | 'toplu' | 'sil' | 'yedek' | 'profil' | 'panel' | 'serit' | 'serit-p' | 'sayfa' | 'izin' | 'qr' | 'd-site' | 'menu'
/** `alan:` alan, `ic:` bir satırın içi */
/** pencerelerin üç noktası ve iki çizgi: öndekinin işlevleri, pencere ayarları */
// oxlint-disable-next-line react/only-export-components
export const BU_PENCERE = 'kis:sekme'
export type PanelAlt = Ekranlar | `gor:${Gor}` | `alan:${string}` | `ic:${string}` | `sol:${string}` | `d-liste:${string}` | `kis:${string}` | `yg:${string}` | `yk:${string}` | `d-ekle:${string}` | null
const EKRAN_AD: Record<Ekranlar, string> = { ad: 'Pencerenin adı', toplu: 'Pencereleri seç', sil: 'Göz atma verilerini sil', yedek: 'Yedekten geri yükle', profil: 'Profiller', panel: 'Geçiş düğmesini düzenle', serit: 'Kısımları düzenle', 'serit-p': 'Kısayollar', sayfa: 'Site ayarları', izin: 'Site izinleri', qr: 'QR kodu', 'd-site': 'Siteler', menu: 'Menü' }
/** okla gezilen satırlar */
const GEZILEN = '.pr,.pi,.kb-basl .kb-basd,.kb-secim button,.kb-secenek button'
/** yan yana duranlar: ← → aralarında gezer */
const KUTUCUK = '.pi,.kb-onay .pr,.kb-g:not(.kb-g-l)>.kb-asat>.pr,.kb-g:not(.kb-g-l)>.pr,.kb-gorsec .pr,.kb-secim button,.kb-secenek button'
const SIRA = '.pig,.kb-onay,.kb-g:not(.kb-g-l),.kb-gorsec,.kb-secim,.kb-secenek'
/** Kısımlar'da gelinen yerin satırı */
const BURADAKI = '.kb-acalt>[data-hepsi] .on:is(.kb-asat,.pi)'
/** menü kapanırken kalınan yer: sonra çubuktan bir kısım açılırsa geri oraya döner (geri.ts) */
let sonKalan: Yer | undefined
/** iki kat: uzun sayfa ve üstüne gelen */
const TABAN = 1
const UST = 3
/** öndeki pencerenin satırı ya da ikonu */
const ONDEKI = '.kb-gel .on:is(.kb-asat,.pi):is(:has(>[data-kom^="sekme/"]),[data-kom^="sekme/"])'
/** sayfanın başından uzaklığı. Yerleşimden okunur: yeni çizilen kısım kayarak gelirken de doğrudur */
const ustten = (x: HTMLElement, sc: HTMLElement): number => {
  let y = 0
  for (let e: HTMLElement | null = x; e && e !== sc; e = e.offsetParent as HTMLElement | null) y += e.offsetTop
  return y
}
/** parçanın çizgisi ve başlığı kadar boy */
const basi = (x: Element): number => {
  const b = x.querySelector('.kb-basl')
  return b ? (b.getBoundingClientRect().bottom - x.getBoundingClientRect().top) / cssOlcek() : 0
}
/** sayfanın başındaki parça: başlık, ikon ve üç nokta onundur. `y`: kaydırma oraya varınca */
const bakilanYer = (sc: Element, y = sc.scrollTop): string => {
  const ust = (x: Element) => (x.getBoundingClientRect().top - sc.getBoundingClientRect().top) / cssOlcek() + sc.scrollTop - y
  const p = sc.querySelector('[data-sekme]')
  const hepsi = [...sc.querySelectorAll<HTMLElement>('[data-yer]')]
  // en üstteki alanlar: yarısı göründüyse onlarındır, tek sıra olsalar da
  const alanda = !!p && ust(p) > Math.min(60, (ust(p) + y) / 2) && hepsi.some((x) => !p.contains(x))
  const l = hepsi.filter((x) => !!p?.contains(x) !== alanda)
  // kendi başlığı yukarı kayınca adını en üstteki söyler: aynı ad iki kez yazmaz
  return (l.findLast((x) => ust(x) + basi(x) < 8) ?? l[0])?.dataset.yer ?? 'sekme'
}
const yumusak = (): ScrollBehavior => (matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth')

type Props = Ortak & {
  sayfa: string
  /** çubuktaki bir ikona elle basıldı ya da parmakla kaydırıldı */
  setSayfa: (k: string, elle?: boolean) => void
  alt: PanelAlt
  setAlt: (k: PanelAlt) => void
  /** üst satırda menünün işlevlerinin çizildiği yer ve eni; üst satır yoksa işlevler yazı alanının yanındadır */
  yuva: HTMLElement | null
  yuvaEn: number
  /** Pencereler'de yazı alanında duran: sitenin tam bağlantısı */
  simdi: string
  /** seçilen ve yazılan yeni pencerede açılır (sayfa 'ac'); yoksa öndeki pencereyi değiştirir */
  yeni: boolean
  /** alanda duran yazı (seçili yazıyı ara) */
  ilkYazi: string
  /** her artışında son açılan yerin içine gidilir: onu bir komut ya da çubuk açtı */
  acGit: number
  /** menü o yerin içiyle açılıyor */
  acYer: boolean
  /** uğranan kısım: bir ayar ya da emoji için girildi, geri gelinen yere döner (kisim.ts) */
  ugrak: string | null
  setUgrak: (id: string | null) => void
}

export function Panel({ sayfa, setSayfa, alt: altHam, setAlt, yuva, yuvaEn, simdi, yeni, ilkYazi, acGit, acYer, ugrak, setUgrak, ...o }: Props) {
  const { d, menu } = useSerit()
  const { s, cur, kom, kapat } = o
  const kb = useKabuk()
  const hepsi = useBolumler()
  // içine girilen şey bu arada kapandıysa içi de kapanır
  const icK = altHam?.startsWith('ic:') ? icKomut(altHam.slice(3), kom) : undefined
  const alt = altHam?.startsWith('ic:') && !icK ? null : altHam

  // son açılan ana kısım (liste, proje); uğranan kısım onun yerinde durur ama adı sıraya yazılmaz
  // aşağıda öndeki pencerenin kendi kısmı durur; bu açılışta bir kısma girildiyse o kalır
  const [ilkSon] = useState(kb.yerSon)
  const ana = (kb.asagi === 'onde' && !yeni && !acYer && kb.yerSon === ilkSon ? ondekiKisim(kb, hepsi, cur) : undefined) ?? sonKisim(kb, hepsi, yeni)
  const secili = (ugrak ? yerBul(hepsi, ugrak) : undefined) ?? ana
  // Yeni pencere seçili (sayfa 'ac'): seçilen yeni pencerede açılır
  const yeniSec = yeni && !!cur
  // uzun sayfada bakılan yer: yukarısı (alanlar ve pencereler) ya da altındaki yerler
  const [durak, setDurak] = useState<'sekme' | 'ac'>(yeni || acYer ? 'ac' : 'sekme')
  // en üste, alanlara kaydırıldı
  /** uzun sayfada pencerelerin yanındaki hangi parçaya bakılıyor: başlık, görünüm düğmesi ve üç nokta onun olur (Alanlar, Pencereler, Öneriler) */
  const [bakHam, setBakilan] = useState('sekme')
  // hızlı erişim boşaldıysa ya da gizlendiyse yerini pencereler alır
  const bakilan = !konanlar(kb.dizilim).includes(bakHam) || !gorunur(kb, bakHam) || (bakHam === VAZGECILMEZ && !genelSimdi().length) ? 'sekme' : bakHam
  /** menü açılınca durulan yer: adres burada yazılır */
  const parcalar = konanlar(kb.dizilim)
  // alanlar pencerelerin üstündeyse sayfanın görünmeyen başıdır: menü onların altından açılır, yukarı kaydırınca gelir
  const [alanSira, pencereSira] = [parcalar.indexOf(ALANLAR_YER), parcalar.indexOf('sekme')]
  const enUst = alanSira < pencereSira ? parcalar.slice(0, alanSira + 1) : []
  const ustte = enUst.includes(bakilan)
  const basta = !ustte && parcalar.indexOf(bakilan) <= pencereSira
  // önerilerin altında duran: son açılan kısmın içi ya da bütün kısımlar
  const [tumu, setTum] = useState(false)
  // kilitli alanda listelerin içi görünmez, işlevlerinki görünür
  const kapaliIci = !secili || (kilitliMi(s, s.alan) && !islevMi(secili.id))
  const tum = tumu || kapaliIci
  const icinde = durak === 'ac' && !tum ? secili : undefined
  const ugrakta = !!icinde && !!ugrak
  const yapta = !!icinde && islevMi(icinde.id)
  const listede = durak === 'ac' && tum
  /** Kısımlar'a hangi kısımdan gelindi: orada seçili durur */
  const [nereden, setNereden] = useState('sekme')
  // klavyenin gezdiği kat: uzun sayfa ya da üste gelen
  const kol = alt ? UST : TABAN
  // kapanan kat kayıp gidene kadar çizili kalır
  const [sonAlt, setSonAlt] = useState<PanelAlt>(null)
  if (alt && alt !== sonAlt) setSonAlt(alt)
  // içe içe girilenler: geri, bir öncekine döner (Yer imleri › Google › …)
  const [yol, setYol] = useState<PanelAlt[]>([])
  if (!alt && yol.length) setYol([])
  if (alt && yol.at(-1) !== alt) setYol(yol.includes(alt) ? yol.slice(0, yol.indexOf(alt) + 1) : [...yol, alt])

  // ---- arama: her bölümde aynı arama. Düzenle'deyken işlevler önce gelir ve bulunana kısayol verilir
  const [q, setQ] = useState(ilkYazi)
  const [duzen, setDuzen] = useState(false)
  const kayit = useKayit()
  const tuslar = useTuslar()
  useEffect(() => kayitBirak, [])
  // yazılana kadar alanda bulunulan yer yazar (seçili gelir: yazmak onu siler)
  const [elde, setElde] = useState(false)
  const [araYeri, setAraYeri] = useState<string | null>(null)
  const duran = elde || altHam || yeniSec || araYeri || !basta || durak === 'ac' ? '' : simdi
  // nerede aransın: seçilen ya da yazıdaki !kısaltma; seçilmediyse işlevlerin içinde işlevler, ötekilerde hepsi
  const siteler = tumSite(kb.yerler, kb.yzler)
  const yzler = yzlerOf(kb.yzler)
  const bang = bangOku(q, siteler)
  const araYer = bang?.yer ?? araYeri ?? (yapta ? 'islev' : icinde?.id === 'yz' ? (kb.yzYer === SOHBET_YER ? SOHBET_YER : yzHazir(kb.yzYer, yzler).id) : 'hepsi')
  const girdi = useRef<HTMLInputElement>(null)
  // gizli ve şifreli alanda yazılan hiçbir siteye önceden sorulmaz
  const alanS = s.alanlar.find((x) => x.id === s.alan)
  const gizli = !!alanS?.gizli || !!alanS?.kilitli || !!cur?.gizli
  const klavye = useRef(false)
  const l = useSonuclar(useAra({ kom, q: alt === 'menu' || alt?.startsWith('d-ekle:') ? '' : q, kapat, temizle: () => setQ(''), yaz: (y) => (setQ(y), odak()), ayni: !yeni, yalniz: duzen, yer: araYer, gizli }), { duzen, onde: !yeni })
  // Ekle sayfasında aynı yazı alanı eklenecek şeyi bulur
  const ekleme = !!alt?.startsWith('d-ekle:')
  // üç noktada yazılan onun satırlarını süzer; oradan başka ekrana geçince yazı kalmaz
  const menude = alt === 'menu'
  const [onceAlt, setOnceAlt] = useState(alt)
  if (alt !== onceAlt) {
    setOnceAlt(alt)
    if (onceAlt === 'menu' && alt && q) setQ('')
  }
  // Emoji kısmında yazılan orada süzer
  const emojide = icinde?.id === 'emoji' && !alt && !araYeri && !bang
  const ara = !!q.trim() && !ekleme && !menude && !emojide
  const yerde = ara && !duzen
  // arama yerinin işaretine (solda) basıldı: arama yerlerinin listesi
  const [yerlerAcik, setYerlerAcik] = useState(false)
  if (yerlerAcik && !ara && !araYeri) setYerlerAcik(false)
  // yazmak ve oklar hemen çalışsın (dokunmatikte klavye açılmaz)
  const odak = () => {
    const e = girdi.current
    if (!e || !matchMedia('(hover:hover)').matches) return
    e.focus({ preventScroll: true })
    if (duran) e.select()
  }
  // klavyeyle satırlarda gezerken odak alınmaz
  useEffect(() => {
    // açılan ekranın önce sorduğu bir şey varsa (yeni listenin adı) oraya yazılır
    const ilk = document.querySelector<HTMLElement>('.kb-panel .kb-sy:not([inert]) [data-ilk]')
    if (ilk) ilk.focus({ preventScroll: true })
    else if (!klavye.current) odak()
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [sayfa, alt, duran])
  // panel açıkken yazmaya başlamak aramadır
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if (e.key.length !== 1 || e.key === ' ' || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.target instanceof HTMLElement && e.target.closest('input,textarea,select,[contenteditable]')) return
      girdi.current?.focus({ preventScroll: true })
    }
    document.addEventListener('keydown', f)
    return () => document.removeEventListener('keydown', f)
  }, [])

  const kutu = useRef<HTMLDivElement | null>(null)
  const [kutuEl, setKutuEl] = useState<HTMLElement | null>(null)
  // menü kalkarken görüntüsü çubuğa iner
  useLayoutEffect(() => {
    morfTemizle()
    const t = performance.now()
    // kalkarken duran kutu gerekir
    // oxlint-disable-next-line react-hooks/exhaustive-deps
    return () => morfKapan(kutu.current, t)
  }, [])
  const kutuBagla = useCallback((e: HTMLDivElement | null) => ((kutu.current = e), setKutuEl(e)), [])
  const kolon = (n: number) => kutu.current?.querySelector<HTMLElement>(`.kb-sy[data-k="${n}"]`)
  /** Uzun sayfada pencerelere, yerlere ya da en üste (alanlar) kaydırır. Başlık hemen oraya geçer; kayarken geçilen yerler yanıp sönmez */
  const kayan = useRef(0)
  /** son kaydırmanın sırası: elle kaydırınca ya da yenisi başlayınca eskisi bırakılır */
  const kayNo = useRef(0)
  useEffect(() => {
    const birak = () => void kayNo.current++
    const l = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const
    for (const t of l) document.addEventListener(t, birak, { capture: true, passive: true })
    return () => l.forEach((t) => document.removeEventListener(t, birak, { capture: true }))
  }, [])
  /** geri basınca sırayla dönülecek yerler, en yenisi sonda (geri.ts). Pencerelere dönünce boşalır */
  const yigin = useRef<Yer[]>(acYer ? geriKoy([], sonKalan, secili && { t: 'kisim', id: secili.id, y: 0 }) : [])
  const kaydir = (yere: 'ust' | 'sekme' | 'ac', nasil: ScrollBehavior = yumusak()) => {
    const sc = kolon(TABAN)?.querySelector<HTMLElement>('.kb-sy-ic')
    kayan.current = Date.now() + 500
    setDurak(yere === 'ac' ? 'ac' : 'sekme')
    if (yere !== 'ac') {
      setUgrak(null)
      yigin.current = []
    }
    if (yere === 'ac' || !sc) setBakilan('sekme')
    if (!sc) return
    const hedef = sc.querySelector<HTMLElement>(yere === 'ac' ? '.kb-acalt' : '[data-sekme]')
    const ust = (x: HTMLElement) => ustten(x, sc)
    let y = yere === 'ust' || !hedef ? 0 : ust(hedef)
    // uzun pencere listesinde öndeki pencere görünür gelir
    const on = yere === 'sekme' && hedef?.querySelector<HTMLElement>(ONDEKI)
    if (on && ust(on) + on.offsetHeight > y + sc.clientHeight) y = ust(on) - 120
    // menü açılınca bakılan pencerelerdir (üstünde Hızlı erişim dursa da): üç nokta ve ikon öndeki pencereyi gösterir, kaydırınca o yerinki olur
    if (yere !== 'ac') setBakilan(yere === 'sekme' ? 'sekme' : bakilanYer(sc, y))
    sc.scrollTo({ top: y, behavior: nasil })
    const no = ++kayNo.current
    // yumuşak kayma başlamadıysa ya da yolda kesildiyse (Safari'de içerik kısalınca kesilir) doğrudan gidilir; başlık ile sayfa ayrı yerde kalmaz
    if (nasil !== 'smooth') return
    let son = -1
    const bak = () => {
      if (no !== kayNo.current || !sc.isConnected) return
      const hedefY = Math.min(y, sc.scrollHeight - sc.clientHeight)
      if (Math.abs(sc.scrollTop - hedefY) < 2) return
      if (sc.scrollTop === son) return sc.scrollTo({ top: y })
      son = sc.scrollTop
      setTimeout(bak, 120)
    }
    setTimeout(bak, 120)
  }
  /** sayfanın kaydırması, Yer.y ölçüsüyle */
  const kaymaOku = (t: Yer['t']) => {
    const sc = kolon(TABAN)?.querySelector<HTMLElement>('.kb-sy-ic')
    const ac = t !== 'sekme' && sc?.querySelector<HTMLElement>('.kb-acalt')
    return sc ? Math.max(0, Math.round(ac ? sc.scrollTop - ustten(ac, sc) : sc.scrollTop)) : undefined
  }
  const yereKaydir = (y: Yer) => {
    const sc = kolon(TABAN)?.querySelector<HTMLElement>('.kb-sy-ic')
    if (!sc) return
    const ac = y.t !== 'sekme' && sc.querySelector<HTMLElement>('.kb-acalt')
    sc.scrollTop = y.y + (ac ? ustten(ac, sc) : 0)
    if (y.t === 'sekme') setBakilan(bakilanYer(sc))
  }
  /** son çizilende kalınan yer: bir yer dışarıdan açılınca (komut, çubuk) nereden gidildiği buradan bilinir. Kaydırması kaydırdıkça yazılır (yerBak) */
  const kalinan = useRef<Yer | undefined>(undefined)
  const onceAc = useRef(acGit)
  // çizilince ve arama silinince (sayfa yeniden kurulur) bulunulan yerde durur. Aramadan bir kısım açıldıysa oraya aşağıdaki gider: burası ayarları bırakmasın
  useLayoutEffect(() => {
    if (!ara && onceAc.current === acGit) {
      const y = kalinan.current
      // oxlint-disable-next-line react/set-state-in-effect
      kaydir(durak, 'auto')
      if (y) yereKaydir(y)
    }
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [ara])
  // sayfayı çubuk ya da Yeni pencere değiştirdi: oraya kayar. Menünün kendi içindeki geçişler (yerinde) kaymayı kendisi yapar
  const onceSayfa = useRef(sayfa)
  const yerinde = useRef(false)
  const sayfaYaz = (k: string) => {
    if (k === sayfa) return
    yerinde.current = true
    setSayfa(k, true)
  }
  useLayoutEffect(() => {
    if (onceSayfa.current === sayfa) return
    onceSayfa.current = sayfa
    if (yerinde.current) return void (yerinde.current = false)
    if (sayfa === 'sayfak') return
    // oxlint-disable-next-line react/set-state-in-effect
    setTum(false)
    kaydir(yeni ? 'ac' : 'sekme')
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [sayfa])
  /** bulunulan yer; uğranan kısım kalınan yer değildir */
  const buYer: Pick<Yer, 't' | 'id' | 'ustte'> | undefined = ugrakta ? undefined : icinde ? { t: 'kisim', id: icinde.id } : listede ? { t: 'hepsi' } : { t: 'sekme', ustte }
  useEffect(() => {
    kalinan.current = buYer && { ...buYer, y: kaymaOku(buYer.t) ?? kalinan.current?.y ?? 0 }
  })
  useEffect(() => () => void (sonKalan = kalinan.current ?? yigin.current.at(-1)), [])
  /** bir yere geçilmeden önce: bulunulan yer yığına konur */
  const birak = (hedef: Pick<Yer, 't' | 'id'>, ek?: Partial<Yer>) => {
    yigin.current = geriKoy(yigin.current, kalinan.current && { ...kalinan.current, ...ek }, { ...hedef, y: 0 })
  }
  useLayoutEffect(() => {
    if (onceAc.current === acGit) return
    onceAc.current = acGit
    if (secili) birak({ t: 'kisim', id: secili.id })
    // oxlint-disable-next-line react/set-state-in-effect
    setQ('')
    setTum(false)
    kaydir('ac', 'auto')
  // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [acGit])

  const ortak: Ortak = {
    ...o,
    git: (k, a = null) => {
      setQ('')
      o.git(k, a)
    },
  }
  // üst üste sayfalar: geri dönülen, bırakıldığı kaydırmayla gelir
  const ustKay = useRef<Record<string, number>>({})
  const donuyor = useRef(false)
  useLayoutEffect(() => {
    const y = (alt && donuyor.current && ustKay.current[alt]) || 0
    if (alt) kolon(UST)?.querySelector('.kb-sy-ic')?.scrollTo(0, y)
    donuyor.current = false
  }, [alt])
  const geri = () => {
    donuyor.current = true
    if (alt === 'd-site') d({ t: 'pkv', v: sonGorunum('d') })
    flushSync(() => (setQ(''), setAlt(yol.at(-2) ?? null)))
  }
  const yeniListe = () => {
    const id = listeYeni()
    kabukYaz(yerSecili(kb, id))
    setAlt(`d-liste:${id}`)
  }
  const altEkran = (alt: PanelAlt) => {
    const k = alt?.startsWith('ic:') ? icKomut(alt.slice(3), kom) : undefined
    // düzenleme görünümünü başka bir şey değiştirdiyse de bu ekran düzenlemedir
    const ds: State = { ...s, ay: { ...s.ay, pkv: 'd' } }
    return (
      <>
        {k && <KomutIci k={k} kom={kom} s={s} kapat={kapat} />}
        {alt === 'panel' && <PanelDuzen />}
        {alt?.startsWith('gor:') && <GorunumSayfa ilk={alt.slice(4) as Gor} />}
        {alt === 'serit' && <KisimDuzen kom={kom} gir={(id) => setAlt(`kis:${id}`)} yeni={yeniListe} />}
        {alt === 'serit-p' && <EkliListe id={alt} kom={kom} ekle={() => setAlt(`d-ekle:${alt}`)} />}
        {alt?.startsWith('d-ekle:') && <EkleSec id={alt.slice(7)} kom={kom} q={q} />}
        {alt === 'menu' && yerSayfasi()}
        {alt?.startsWith('kis:') && yerSayfasi(alt.slice(4))}
        {alt?.startsWith('yg:') && yerSayfasi(alt.slice(3), 'gorunum')}
        {alt?.startsWith('yk:') && yerSayfasi(alt.slice(3), 'kisim')}
        {alt === 'ad' && cur && <AdVer key={cur.id} p={cur} bitti={kapat} />}
        {alt === 'toplu' && <PencereSec s={s} />}
        {alt === 'sil' && <VeriSil profil={s.ay.profil} />}
        {alt === 'yedek' && <YedekYukle />}
        {alt === 'profil' && <Profiller s={s} />}
        {alt === 'sayfa' && cur?.kind === 'web' && <SiteSayfa p={cur} />}
        {alt === 'izin' && <IzinSayfa />}
        {alt === 'qr' && cur && (
          <div className="qr-kutu">
            <QrKod metin={linkOf(cur)} />
            <span className="s">{linkOf(cur)}</span>
          </div>
        )}
        {alt?.startsWith('alan:') && <AlanSayfa s={s} id={alt.slice(5)} kapat={kapat} bitti={() => setAlt(null)} />}
        {alt?.startsWith('sol:') && <SolDuzen k={alt.slice(4)} />}
        {alt === 'd-site' && <Tarayici s={ds} />}
        {alt?.startsWith('d-liste:') && <ListeDuzen id={alt.slice(8)} s={s} kom={kom} ekle={() => setAlt(`d-ekle:${alt.slice(8)}`)} gir={(id) => setAlt(`d-liste:${id}`)} />}
      </>
    )
  }
  const duzenDegis = () => (kayitBirak(), setDuzen(!duzen))
  // Düzenle'yi bir işlev açar (Görünüm › Menüyü düzenle, başlığa sağ tık)
  useEffect(() => {
    katlaHepsi.set('duzen', duzenDegis)
    return () => void katlaHepsi.delete('duzen')
  })
  const aramaYerleri = butunYerler(siteler).map((x) => x.id)
  /** arama yeri seçildi: yazıdaki !kısaltmanın yerine geçer */
  const yerSec = (id: string) => {
    if (bang) setQ(bang.kalan || q)
    setAraYeri(id)
    // burada seçilen yapay zekâ sohbet penceresinde de seçilidir
    if (yzMi(id, yzler)) kabukYaz({ yzYer: id })
    setYerlerAcik(false)
    setAlt(null)
    l.basa()
    odak()
  }
  // yarım kalan arama geri dönünce yerindedir
  const araDuzenle = () => yereGir('ara', { q })
  const sonrakiYer = (y: -1 | 1) => aramaYerleri[(aramaYerleri.indexOf(araYer) + y + aramaYerleri.length) % aramaYerleri.length]
  const yerIko = (id: string) => IC_YER.find((x) => x.id === id)?.i ?? (id === 'harita' ? 'map-pin' : yzMi(id, yzler) ? 'sparkles' : 'globe')
  // gizli alanda sitelerin logosu istenmez
  const yerLogo = (id: string) => (gizli ? undefined : araLogo(id, siteler))

  // ---- KLAVYE: ↑ ↓ satır · ↩ altına açar ya da çalıştırır · → ayrı sayfasına girer · ← ve esc geri. İlk satırdan yukarısı yazı alanıdır.
  // Yazarken oklar arama sonuçlarındadır.
  const [klavyede, setKlavyede] = useState(false)
  const satirlar = (n: number) => [...(kolon(n)?.querySelectorAll<HTMLElement>(GEZILEN) ?? [])].filter((x) => !x.matches(':disabled,div.pr') && !x.closest('.kb-ornek') && x.offsetParent)
  const kolOf = (x: Element) => Number(x.closest<HTMLElement>('.kb-sy')?.dataset.k ?? -1)
  // her katta en son durulan satır hatırlanır
  const kalan = useRef<(HTMLElement | undefined)[]>([])
  const dur = (x: HTMLElement | undefined) => {
    if (!x) return
    kalan.current[kolOf(x)] = x
    // üstünde durulan satırın işareti; React'in çizdiğine karışmaz
    for (const y of kutu.current?.querySelectorAll('[data-oda]') ?? []) y.removeAttribute('data-oda')
    x.setAttribute('data-oda', '')
    x.focus({ preventScroll: true })
    x.scrollIntoView({ block: 'nearest' })
  }
  const kolonaGec = (n: number, yere = durak) => {
    const l = satirlar(n)
    const son = kalan.current[n]
    if (son && l.includes(son)) return dur(son)
    if (n === TABAN && yere === 'ac') return acSatiri()
    // uzun sayfada öndeki pencereden, yoksa pencerelerin ilk satırından başlanır
    dur((n === TABAN ? (l.find((x) => x.closest(ONDEKI)) ?? l.find((x) => x.closest('[data-sekme]>.kb-gel'))) : undefined) ?? l[0])
  }
  /** Kısmın içindeki ilk satırda durulur; kayması bozulmasın diye ayrıca kaydırılmaz */
  const acSatiri = () => {
    const l = satirlar(TABAN)
    // Kısımlar'da gelinen kısımdan başlanır
    const ilk = l.find((x) => x.closest('.kb-acalt') && x.closest(BURADAKI)) ?? l.find((x) => x.closest('.kb-acalt>.kb-gel'))
    if (!ilk) return yaziya()
    kalan.current[TABAN] = ilk
    for (const x of kutu.current?.querySelectorAll('[data-oda]') ?? []) x.removeAttribute('data-oda')
    ilk.setAttribute('data-oda', '')
    ilk.focus({ preventScroll: true })
  }
  /** odak satırlardaysa yeni yerin satırına geçer, yazı alanındaysa orada kalır */
  const satirda = () => klavye.current && document.activeElement !== girdi.current
  /** yukarı: pencereler (ust: en üstteki alanlar). Yeni pencere seçimi bırakılır */
  const yukari = (yere: 'ust' | 'sekme' = 'sekme', nasil?: ScrollBehavior) => {
    const k = satirda()
    flushSync(() => {
      setAlt(null)
      setAraYeri(null)
      sayfaYaz('sekme')
    })
    kalan.current[TABAN] = undefined
    // uğranan kısımdan çıkmak yukarı kaydırmakla aynıdır; altta önceki yer kalır
    const cik = !!ugrak
    if (cik) flushSync(ugraktanCik)
    kaydir(yere, nasil)
    if (!cik) flushSync(() => setTum(false))
    if (!k) return odak()
    if (yere === 'ust') dur(satirlar(TABAN)[0])
    else kolonaGec(TABAN, 'sekme')
  }
  /** yukarı kaydırarak bırakılan ayarlardan önce durulan kısım, kaydırmasıyla */
  const biraktigi = useRef<Yer | undefined>(undefined)
  /** uğranan kısımdan geri tuşuna basılmadan çıkıldı: altta, girmeden önce kalınan yer durur. Arama ya da çubukla girildiyse o da menüde en son kalınan yerdir */
  const ugraktanCik = () => {
    const y = yigin.current.findLast((x) => x.t !== 'sekme')
    biraktigi.current = y
    yigin.current = yigin.current.filter((x) => x !== y)
    if (y?.t === 'hepsi') setNereden(ugrak!)
    if (y?.t === 'kisim' && y.id !== ana?.id) kabukYaz(yerSecili(kabukSimdi(), y.id!))
    setTum(y?.t === 'hepsi')
    setUgrak(null)
  }
  /** pencerelerin altındaki parçaya iner, başlık onun olur; o an çizilmiyorsa (boş, gizli) ayarı açılır */
  const parcayaGit = (id: string) => {
    if (!kolon(TABAN)?.querySelector(`[data-yer="${id}"]`) && (id === ONERI_YER || !gorunur(kb, id))) return setAlt(`kis:${id}`)
    yukari('sekme', 'auto')
    const sc = kolon(TABAN)?.querySelector<HTMLElement>('.kb-sy-ic')
    const x = sc?.querySelector<HTMLElement>(`[data-yer="${id}"]`)
    if (!sc || !x) return
    sc.scrollTop = ustten(x, sc) + basi(x)
    setBakilan(id)
  }
  /** aşağı: öneriler ve son açılan kısmın içi; bırakıldığı yerden */
  const asagi = () => {
    const k = satirda()
    const y = biraktigi.current
    biraktigi.current = undefined
    flushSync(() => (setAlt(null), setAraYeri(null)))
    const kalan = !!y?.y && (y.t === 'hepsi' ? tum : y.id === secili?.id)
    kaydir('ac', kalan ? 'auto' : undefined)
    if (y && kalan) yereKaydir(y)
    if (k) acSatiri()
    else odak()
  }
  /** Bütün kısımlar. Sırası hiç değişmez ve hep baştan açılır; gelinen kısım seçili durur, ekrana sığmıyorsa görünecek kadar kaydırılır */
  const tumAc = () => {
    const k = satirda()
    birak({ t: 'hepsi' })
    flushSync(() => (setAlt(null), setAraYeri(null), setTum(true), setNereden(icinde?.id ?? '')))
    kaydir('ac', durak === 'ac' ? 'auto' : undefined)
    const sc = kolon(TABAN)?.querySelector<HTMLElement>('.kb-sy-ic')
    const x = durak === 'ac' && sc?.querySelector<HTMLElement>(BURADAKI)
    if (sc && x) sc.scrollTop = Math.max(sc.scrollTop, ustten(x, sc) + x.offsetHeight + 60 - sc.clientHeight)
    if (k) acSatiri()
    else odak()
  }
  /** bir kısım açılır */
  const yereGir = (id: string, ek?: Partial<Yer>) => {
    const k = satirda()
    birak({ t: 'kisim', id }, ek)
    const kayarak = durak === 'sekme'
    flushSync(() => {
      setAlt(null)
      setAraYeri(null)
      setQ('')
      setTum(false)
      sayfaYaz(islevMi(id) ? 'sayfak' : sayfa === 'sayfak' ? 'sekme' : sayfa)
      if (ugrakOf(kb, id)) {
        setUgrak(id)
      } else {
        setUgrak(null)
        kabukYaz({ ...yerSecili(kb, id), ...(id === 'indir' && { indirBakildi: Date.now() }) })
      }
    })
    kaydir('ac', kayarak ? undefined : 'auto')
    if (k) acSatiri()
    else odak()
  }
  /** GERİ: son kalınan yere, kaydırmasına kadar; yoksa pencerelere */
  const kismiBirak = () => {
    const y = yigin.current.at(-1)
    if (!y) return yukari()
    const k = satirda()
    const kalanlar = yigin.current.slice(0, -1)
    flushSync(() => {
      setAlt(null)
      setAraYeri(null)
      setElde(!!y.q)
      setQ(y.q ?? '')
      setTum(y.t === 'hepsi')
      if (y.t === 'hepsi' && icinde) setNereden(icinde.id)
      setUgrak(null)
      if (y.t === 'kisim' && y.id !== ana?.id) kabukYaz(yerSecili(kabukSimdi(), y.id!))
      if (sayfa === 'sayfak' || y.t === 'sekme') sayfaYaz('sekme')
    })
    kalan.current[TABAN] = undefined
    kaydir(y.t !== 'sekme' ? 'ac' : y.ustte ? 'ust' : 'sekme', 'auto')
    yigin.current = kalanlar
    yereKaydir(y)
    kalinan.current = y
    if (!k || y.q) odak()
    else if (y.t === 'sekme') kolonaGec(TABAN, 'sekme')
    else acSatiri()
  }
  /** sol üstteki ikon: Kısımlar'ı açar; orada ve uğranan kısımda gelinen yere döner. Yazarken aramayı bırakır */
  const ikonBas = () => {
    if (ara || araYeri) return void (setQ(''), setAraYeri(null), setElde(false), odak())
    if (listede || ugrakta) return kismiBirak()
    tumAc()
  }
  /** Tab: pencereler → son açılan kısım → Kısımlar → pencereler */
  const siradakiYer = () => {
    if (ustte || listede) return yukari()
    if (durak !== 'ac') return asagi()
    tumAc()
  }
  // hangi satırdan girildiği, derinliğe göre: geri dönünce o satırda durulur
  const izler = useRef<(string | undefined)[]>([])
  const izi = (x: HTMLElement) => x.dataset.gir ?? x.dataset.kom
  /** satırın oku: içindekileri altına açar (Projeler › tek tek) */
  const oku = (x: HTMLElement, acikMi: boolean) => {
    const ok = x.getAttribute('aria-expanded') === String(acikMi) && (x.matches('.kb-acar') ? x : x.querySelector<HTMLElement>('.kb-ok'))
    if (ok) flushSync(() => ok.click())
    return !!ok
  }
  const gir = (x: HTMLElement) => {
    if (oku(x, false)) return gorunsun(x)
    // kendi sayfası olan satır
    if (x.dataset.gir) {
      izler.current[yol.length] = izi(x)
      flushSync(() => x.click())
      kalan.current[UST] = undefined
      return dur(satirlar(UST)[0])
    }
    const k = x.dataset.kom ? kom.find((y) => y.id === x.dataset.kom) : undefined
    if (k?.id === 'bos') return x.click()
    // alanın kendi sayfası
    const alan = x.dataset.kom?.match(/^alan\/(\d+)$/)
    if (alan && s.alanlar[Number(alan[1]) - 1]) {
      izler.current[yol.length] = izi(x)
      flushSync(() => setAlt(`alan:${s.alanlar[Number(alan[1]) - 1].id}`))
      kalan.current[UST] = undefined
      return dur(satirlar(UST)[0])
    }
    if (!k || k.secenek) return
    izler.current[yol.length] = izi(x)
    if (k.ekran && !k.oge) flushSync(() => x.click())
    else flushSync(() => setAlt(`ic:${icKimlik(k)}`))
    kalan.current[UST] = undefined
    // seçenekliyse seçili olandan, değilse baştan başlar
    const ust = kolon(UST)
    if (ust && !ust.inert) dur((kom.some((y) => y.secenek === k.id) && satirlar(UST).find((y) => y.matches('.on>.pr'))) || satirlar(UST)[0])
  }
  /** altına açılan görünür kalsın: sığdığı kadar yukarı kayar, satırın kendisi menüden çıkmaz */
  const gorunsun = (x: HTMLElement) => {
    const sat = x.closest<HTMLElement>('.kb-asat')
    const ic = sat?.nextElementSibling
    const sc = x.closest<HTMLElement>('.kb-sy-ic')
    if (!sat || !ic || !sc || x.getAttribute('aria-expanded') !== 'true') return
    const [a, b, k] = [sat.getBoundingClientRect(), ic.getBoundingClientRect(), sc.getBoundingClientRect()]
    const y = Math.min(b.bottom - k.bottom, a.top - k.top) / cssOlcek()
    if (y > 0) sc.scrollBy({ top: y, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' })
  }
  /** bir önceki yere döner ve girilen satırda durur */
  const donus = () => {
    const n = yol.length > 1 ? UST : TABAN
    const iz = izler.current[yol.length - 1]
    geri()
    const x = iz && satirlar(n).find((y) => izi(y) === iz)
    return x ? dur(x) : kolonaGec(n)
  }
  const cik = (x: HTMLElement) => {
    const n = kolOf(x)
    // satırın altına açılmış seçenekten satıra; açık satırda kapatır
    const sahip = x.closest<HTMLElement>('[data-sahip]')
    if (sahip) return dur(satirlar(n).find((y) => y.dataset.kom === sahip.dataset.sahip))
    if (oku(x, true)) return
    const usteki = x.closest('.kb-altina')?.previousElementSibling?.querySelector<HTMLElement>('.pr')
    if (usteki) return dur(usteki)
    if (x.dataset.kom && x.getAttribute('aria-expanded') === 'true') return katla('sec:' + x.dataset.kom)
    if (n === UST) return donus()
    if (durak === 'ac') kismiBirak()
  }
  const yaziya = () => {
    for (const y of kutu.current?.querySelectorAll('[data-oda]') ?? []) y.removeAttribute('data-oda')
    girdi.current?.focus({ preventScroll: true })
  }
  const gez = (e: Tuslama<HTMLElement>) => {
    const t = e.target as HTMLElement
    const girdide = t === girdi.current
    // farenin üstünde durduğu satır: klavyeyle oradan devam edilir
    const alttaki = () => (klavyede ? undefined : [...e.currentTarget.querySelectorAll<HTMLElement>('.kb-sy:not([inert]) :is(' + GEZILEN + ')')].find((x) => x.matches(':hover')))
    // ⌥↑ ⌥↓: sıralanabilen satırı taşır (tutamağın klavyedeki karşılığı)
    if (e.altKey && !e.metaKey && !ara && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      const tut = t.closest('.kb-asat')?.querySelector<HTMLElement>('.kb-tutamak')
      if (tut && t !== tut) {
        e.preventDefault()
        flushSync(() => tut.dispatchEvent(new KeyboardEvent('keydown', { key: e.key, bubbles: true, cancelable: true })))
        t.scrollIntoView({ block: 'nearest' })
      }
      return
    }
    if (e.metaKey || e.ctrlKey || e.altKey) {
      if (ara) return girdide ? l.tusla(e) : undefined
      // odaktaki, yoksa farenin üstünde durduğu satıra kısayol verilir
      const satir = e.key === 'Enter' && (t.closest<HTMLElement>('[data-kom]') ?? alttaki()?.closest<HTMLElement>('[data-kom]'))
      if (satir) {
        e.preventDefault()
        kayitAc(satir.dataset.kom!)
      }
      return
    }
    if (!girdide && t.matches('input,textarea,select')) return
    if (duzen && !q && e.key === 'Escape') {
      e.nativeEvent.stopImmediatePropagation()
      return setDuzen(false)
    }
    if (girdide && q && e.key === 'Escape') {
      // ilk Esc yazıyı siler, ikincisi paneli kapatır
      e.nativeEvent.stopImmediatePropagation()
      setElde(false)
      return setQ('')
    }
    // arama yeri seçilmiş ama yazılmamış: önce o bırakılır
    if (e.key === 'Escape' && araYeri && !alt) {
      e.nativeEvent.stopImmediatePropagation()
      setAraYeri(null)
      return odak()
    }
    // esc: bir şeyin içindeyken geri; değilse menüyü kapatır (Kabuk.tsx)
    if (e.key === 'Escape' && alt && !ara) {
      e.nativeEvent.stopImmediatePropagation()
      return girdide ? geri() : donus()
    }
    // kısımdan pencerelere
    if (e.key === 'Escape' && durak === 'ac' && !ara) {
      e.nativeEvent.stopImmediatePropagation()
      return kismiBirak()
    }
    // yazarken Tab: sıradaki arama yeri
    if (e.key === 'Tab' && yerde) {
      e.preventDefault()
      return yerSec(sonrakiYer(e.shiftKey ? -1 : 1))
    }
    // Tab: pencereler, kısım, Kısımlar; ⇧Tab tersine. Üste gelen sayfada alanlar arasında gezer (ad yazma gibi)
    if (e.key === 'Tab' && !alt) {
      e.preventDefault()
      if (!e.shiftKey) return siradakiYer()
      return durak !== 'ac' ? tumAc() : kismiBirak()
    }
    if (ara) return girdide ? l.tusla(e) : undefined
    const basta = !girdide && t.closest('.kb-yaz')
    const satir = t.closest<HTMLElement>(GEZILEN)
    if (e.key === 'Enter' && girdide && emojide && q.trim()) return satirlar(TABAN).find((x) => x.closest('.kb-emo'))?.click()
    if (e.key === 'Enter' && girdide && (ekleme || menude) && q.trim()) return satirlar(UST)[0]?.click()
    if (e.key === 'Enter' && satir && !duzen && !e.shiftKey) {
      // kendi sayfası olan satır (Kısımları düzenle'deki kısımlar): içine geçilir
      if (satir.matches('[data-gir]')) {
        e.preventDefault()
        izler.current[yol.length] = izi(satir)
        flushSync(() => satir.click())
        kalan.current[UST] = undefined
        const ust = kolon(UST)
        return ust && !ust.inert ? dur(satirlar(UST)[0]) : undefined
      }
      // seçenekli işlevde altına (dörtlüde yer yok, sayfasına) açar; ötekiler kendi işini yapar (başlık açılır, pencere öne gelir)
      if (!RENKLI.includes(satir.dataset.kom ?? '') && kom.some((k) => k.secenek && k.secenek === satir.dataset.kom)) {
        e.preventDefault()
        if (satir.matches(KUTUCUK)) return gir(satir)
        flushSync(() => katla('sec:' + satir.dataset.kom))
        return gorunsun(satir)
      }
      return
    }
    // üstünde durulan pencereyi ⌫ kapatır (farede × ya da dışarı sürüklemek); sıradaki satırda durulur
    const no_ = !girdide && (e.key === 'Backspace' || e.key === 'Delete') && Number(satir?.dataset.kom?.match(/^sekme\/(\d+)$/)?.[1])
    if (no_) {
      const p = vis(s.st)[no_ - 1]
      if (!p || p.pin) return
      e.preventDefault()
      const l = satirlar(kolOf(satir!))
      const j = l.indexOf(satir!)
      flushSync(() => d({ t: 'close', id: p.id }))
      return dur(satirlar(kol)[Math.min(j, satirlar(kol).length - 1)])
    }
    // düzenleme listesinde ⌫ satırın sonundaki düğmedir: gizle ya da çıkar
    const sonda = !girdide && (e.key === 'Backspace' || e.key === 'Delete') && satir?.closest('.kb-bolsat')?.querySelector<HTMLElement>(':scope>.kb-d:last-child')
    if (sonda) {
      e.preventDefault()
      const j = satirlar(kolOf(satir!)).indexOf(satir!)
      flushSync(() => sonda.click())
      const l = satirlar(kol)
      return dur(l[Math.min(j, l.length - 1)])
    }
    const yatay = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0
    const dikey = e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0
    if (!yatay && !dikey) return
    if (yatay && girdide && (q || duran) && !alttaki()) return
    e.preventDefault()
    const x = satir ?? (basta ? undefined : alttaki())
    klavye.current = true
    setKlavyede(true)
    const ikonlar = [...e.currentTarget.querySelectorAll<HTMLElement>('.kb-yaz button:not(:disabled)')]
    if (basta) {
      if (yatay) return dur(ikonlar[ikonlar.indexOf(t.closest('button')!) + yatay]) ?? (yatay < 0 ? yaziya() : undefined)
      return dikey > 0 ? dur(satirlar(kol)[0]) : undefined
    }
    if (!x) {
      // yazı alanından: ↓ bulunulan satıra (yerlerdeyken onların ilk satırına), ↑ yanındaki ikonlara
      return dikey < 0 ? dur(ikonlar.at(-1)) : kol === TABAN && durak === 'ac' ? acSatiri() : kolonaGec(kol)
    }
    if (yatay) {
      const kutucuk = x.closest<HTMLElement>(KUTUCUK)
      if (kutucuk) {
        const hep = [...kutucuk.closest(SIRA)!.querySelectorAll<HTMLElement>(KUTUCUK)]
        const y = hep[hep.indexOf(kutucuk) + yatay]
        if (y) return dur(y)
      }
      return yatay > 0 ? gir(x) : cik(x)
    }
    // o yönde en yakın satır; ızgarada altındaki / üstündeki kutucuk
    const simdi = x.getBoundingClientRect()
    let en: HTMLElement | undefined
    let uzak = Infinity
    // bir yerin içindeyken onun dışına çıkılmaz: ilk satırının üstü yazı alanıdır. Pencerelerden aşağı, kısım sırasından sonra kısmın içine girilir
    const kis = !alt && dikey > 0 && x.closest('.kb-kis')
    if (kis && !satirlar(TABAN).some((y) => !y.closest('.kb-acalt') && y.getBoundingClientRect().top > simdi.top + 8)) return asagi()
    for (const y of satirlar(kolOf(x)).filter((y) => alt || (durak === 'ac') === !!y.closest('.kb-acalt'))) {
      const r = y.getBoundingClientRect()
      const dy = (r.top + r.height / 2 - simdi.top - simdi.height / 2) * dikey
      if (dy < 8) continue
      const u = dy * 10 + (y.matches(KUTUCUK) ? Math.abs(r.left - simdi.left) : 0)
      if (u < uzak) [en, uzak] = [y, u]
    }
    if (en) return dur(en)
    if (!alt && dikey > 0 && durak !== 'ac') return asagi()
    // ilk satırın üstü yazı alanı
    if (dikey < 0) yaziya()
  }

  const komAd = (id: string) => siraAd(id) ?? kom.find((k) => k.id === id)?.n
  const eskiAd = kayit?.eski && (komAd(kayit.eski) ?? 'eski yeri')
  // Düzenle açıkken satıra basmak tuş verir
  const tusBas = (e: ReactMouseEvent) => {
    const y = e.target as Element
    // ok yine açar kapar
    const x = duzen && !y.closest('.kb-ok') && y.closest<HTMLElement>('[data-kom]')
    if (!x) return
    e.preventDefault()
    e.stopPropagation()
    kayitAc(x.dataset.kom!)
  }
  // sağ tık: kendi menüsü olmayan satırda (işlevler, ayarlar) kısayol verilir ve silinir
  const sagTik = (e: ReactMouseEvent) => {
    if (e.defaultPrevented || (e.target as Element).closest('input,textarea')) return
    e.preventDefault()
    const id = (e.target as Element).closest<HTMLElement>('[data-kom]')?.dataset.kom
    if (id) menu(e, { t: 'liste', l: kisayolIsleri(id) })
  }
  // kaydırdıkça nerede olunduğu
  const yerBak = () => {
    // adı ekrandan okunur: basınca çalışan gecikmeli bakış yeni sayfayı eskisi sanmasın
    const kat = kolon(UST)
    if (kat?.dataset.alt) ustKay.current[kat.dataset.alt] = kat.querySelector('.kb-sy-ic')?.scrollTop ?? 0
    const sc = kolon(TABAN)?.querySelector('.kb-sy-ic')
    const yerler = sc?.querySelector('.kb-acalt')
    if (kalinan.current && buYer?.t === kalinan.current.t) kalinan.current.y = kaymaOku(buYer.t) ?? kalinan.current.y
    if (!sc || !yerler || alt || (emojide && q) || Date.now() <= kayan.current) return
    const ust = (yerler.getBoundingClientRect().top - sc.getBoundingClientRect().top) / cssOlcek()
    // öneriler görününce pencerelere dönülmüştür: başlık ile sıra aynı adı birlikte yazmaz
    const y = ust < 32 ? 'ac' : 'sekme'
    const pencereler = sc.querySelector('[data-sekme]')
    setBakilan(y === 'sekme' ? bakilanYer(sc) : 'sekme')
    // YUKARI KAYDIRMAK GERİDİR: uğranan kısım (ayarlar, Emoji) bırakılır, altta ondan önce durulan yer kalır (Kısımlar'dan girildiyse Kısımlar). Az kaydırmak bırakmaz: içi ekranın altına inince ya da pencerelerin başına varılınca
    if (y === 'sekme' && ugrak && (ust > sc.clientHeight * 0.6 || (pencereler instanceof HTMLElement && sc.scrollTop <= ustten(pencereler, sc as HTMLElement) + 8))) {
      ugraktanCik()
    }
    if (y === durak) return
    setDurak(y)
    // az yukarı çıkılıp inildi: ayarlar kaldığı gibi durur
    if (y === 'ac') biraktigi.current = undefined
    if (y === 'ac') return void (ugrak && islevMi(ugrak) && sayfa === 'sekme' && sayfaYaz('sayfak'))
    if (sayfa === 'sayfak') sayfaYaz('sekme')
  }
  /** alana geçilir (null: yeni) ve pencereleri gelir */
  const alanaGit = (id: string | null) => {
    d(id ? { t: 'alan', id } : { t: 'alanYeni' })
    requestAnimationFrame(() => yukari('sekme', 'auto'))
  }
  const listeDuzenle = (id: string) => ortak.git(id, `d-liste:${id}`)
  /** seçilen nerede açılsın: bulunulan yerde kalınır */
  const nereAc = (v: boolean) => sayfaYaz(v ? 'ac' : 'sekme')
  /** Yeni pencere: yerlere iner; bir daha basınca bırakılır ve başa döner */
  const yeniBas = () => {
    if (yeni) return yukari()
    const k = satirda()
    flushSync(() => setSayfa('ac', true))
    if (k) acSatiri()
    else odak()
  }
  // görünüm neyi çevirir: işlevler (dörtlü, ikili, satır) · pencereler · yerler listesi · bulunulan liste
  const gorIdS = durak !== 'ac' ? bakilan : tum ? KISIMLAR_YER : (secili?.id ?? 'kapali')
  /** bakılan yerin kalıbı: başlıktaki düğme ve üç nokta buna göre kurulur */
  const kalip = kalipOf(gorIdS)
  const kisAd = (id: string) => ((bolMu(id) ? 'Grubu düzenle' : (yerBilgi(kb, hepsi, id, kom)?.ad ?? '')))
  /** bakılan yerin adı: üç noktanın başlığı */
  const yerAdi = icinde ? icinde.ad : listede ? 'Kısımlar' : kisAd(bakilan)
  /** yazı alanının yanındaki görünüm düğmesi: bakılan kısmın görünümü, bastıkça sıradakine geçer. Üç nokta gibi bir tanedir, parçaların başlığında ayrıca yoktur */
  const gorSec = !!kalip.gor && !(kapaliIci && gorIdS === 'sekme')
  const gorSimdi = yerAyar(kb, gorIdS).gor
  useEffect(() => {
    if (gorSec) gorBak(gorIdS)
  }, [gorSec, gorIdS])
  const altAd = icK ? icK.n : alt === 'menu' ? yerAdi : alt === BU_PENCERE && cur ? 'Bu pencere' : alt?.startsWith('kis:') ? kisAd(alt.slice(4)) : alt?.startsWith('gor:') ? 'Görünüm ayarları' : alt?.startsWith('yg:') ? 'Görünüm' : alt === 'yk:sekme' ? 'Pencere ayarları' : alt?.startsWith('yk:') ? (bolMu(alt.slice(3)) ? 'Grup ayarları' : 'Kısım ayarları') : alt?.startsWith('alan:') ? 'Alanı düzenle' : alt?.startsWith('sol:') ? 'Çubuktaki ikonlar' : ekleme ? 'Eklenecek şeyi ara' : alt?.startsWith('d-liste:') ? kisAd(alt.slice(8)) || 'Yeni liste' : alt ? EKRAN_AD[alt as Ekranlar] : ''
  /** yazı alanı nerede olduğunu da söyler: boşken içinde bulunulan sayfanın adı durur */
  const yer = altAd || (duzen ? 'İşlev ara' : araYeri ? `${araYerAdi(araYeri, siteler)} içinde ara` : emojide ? 'Emoji ara' : icinde ? icinde.ad + (icinde.id.startsWith('proje:') ? ` · ${FIRMS[icinde.id.split(':')[1]]?.n ?? ''}` : '') : listede ? 'Kısımlar' : !basta ? kisAd(bakilan) : 'Ara')
  /** "İkonu geri götürsün" değişti (kısımda ya da bölümünde): içinde bulunulan kısım uğranan mı, yeniden bakılır */
  const ugrakBak = () => {
    if (!icinde) return
    const v = ugrakOf(kabukSimdi(), icinde.id)
    if (!v && ugrak) kabukYaz(yerSecili(kabukSimdi(), icinde.id))
    setUgrak(v ? icinde.id : null)
  }
  /** birleşik grubun sayfası grubun sayfasıdır */
  const sayfaKim = (id: string) => (id.startsWith(GR) ? bolAnahtar(id.slice(GR.length)) : id)
  /** ÜÇ NOKTA ve Kısımları düzenle'den açılan sayfa: her yerde aynı (YerSayfa.tsx) */
  const yerSayfasi = (baska?: string, sayfa?: 'gorunum' | 'kisim') => (
    <YerSayfa key={baska ?? gorIdS} sayfa={sayfa} id={sayfaKim(baska ?? gorIdS)} baska={!!baska} s={s} cur={cur} kom={kom} q={q} her={() => (setAlt(null), odak())} kapat={kapat} yeni={yeni} nereAc={nereAc} duzenle={() => (setAlt(null), duzenDegis())} git={setAlt} geri={geri} ugrakBak={ugrakBak} />
  )
  /** SEÇİNCE: bir seçenek seçildikten sonra menü ne yapsın. Üç noktadan açılan sayfada o kısmın, kısmın içinde kendisinin ayarı geçer */
  const secinceYer = alt === BU_PENCERE ? 'kg:bu' : alt?.startsWith('kis:') ? alt.slice(4) : alt?.startsWith('yg:') || alt?.startsWith('yk:') ? alt.slice(3) : icinde && !alt ? icinde.id : gorIdS
  const secince = () => {
    const v = bolMu(secinceYer) ? kabukSimdi().secince : secinceOf(kabukSimdi(), secinceYer)
    if (v === 'kapat') kapat()
    else if (v === 'geri') {
      if (alt) geri()
      else if (durak === 'ac' && !tum) kismiBirak()
    }
  }
  const ayari = (id: string) => setAlt(`kis:${id}`)
  /** Kısımlar'da basılan: menünün kendi parçasıysa oraya kayar, değilse içine girilir */
  const kisimSec = (id: string) => {
    if (!parcaMi(id)) return yereGir(id)
    if (id === VAZGECILMEZ && gorunur(kb, id) && !genelSimdi().length) return setAlt('d-ekle:genel')
    if (enUst.includes(id)) return yukari('ust')
    parcayaGit(id)
  }
  /** Menüde duran parça. Her birinin çizgisi kendi başındadır; içi boşsa hiçbiri yer tutmaz */
  // öneriler pencerelerle aynı görünümdeyse onların kabında sürer: arada ne boşluk ne yarım sıra kalır
  const oneriDevam = !kilitliMi(s, s.alan) && vis(s.st).length > 0 && bitisikMi(kb, ONERI_YER) === 'sekme'
  const oneriler = (bitisik?: boolean) => <Oneriler key={ONERI_YER} bitisik={bitisik} s={s} logo={!alanS?.gizli} kom={kom} simdi={tum ? undefined : ana?.id} kapat={kapat} sayfasi={ayari} />
  const parcaCiz = (id: string): ReactNode => {
    const kilit = kilitliMi(s, s.alan)
    const logo = !alanS?.gizli
    if (id === ALANLAR_YER)
      return (
        <div key={id} data-yer={id}>
          <YerCizgi id={id} />
          <YerBas id={id} ad="Alanlar" sayfasi={ayari} />
          <AlanSatirlari s={s} cur={cur} sec={alanaGit} sayfasi={(x) => setAlt(`alan:${x}`)} />
        </div>
      )
    if (id === 'sekme')
      return (
        <Fragment key={id}>
          <div data-yer={id}>
            {(kilit || vis(s.st).length > 0) && <YerCizgi id={id} />}
            <YerBas id={id} ad="Pencereler" sayfasi={ayari} />
            <Pencereler s={s} kom={kom} kapat={kapat} yeni={yeniSec} yeniBas={yeniBas} devami={oneriDevam && oneriler(true)} />
          </div>
          {!kilit && <Kisayollar kom={kom} yeni={yeni} kapat={kapat} />}
          {!kilit && (
            <div role="group" aria-label="Projeler">
              <YerCizgi id="~projeler" />
              <ProjeSatirlari s={s} kom={kom} kapat={kapat} />
            </div>
          )}
        </Fragment>
      )
    if (kilit && !islevMi(id)) return null
    if (id === VAZGECILMEZ) return <Vazgecilmezler key={id} s={s} kom={kom} kapat={kapat} sayfasi={ayari} duzenle={() => setAlt('d-liste:genel')} />
    if (id === ONERI_YER) return oneriDevam ? null : oneriler()
    return <OndeKip key={id} value={!yeni}><Konan {...ortak} id={id} logo={logo} sec={yereGir} sayfasi={ayari} /></OndeKip>
  }
  const ses = useSes()
  const sesle = kom.find((k) => k.id === 'ses')
  const yerIkonu = (id: string, boy = 20) => <SiteIko key={id} url={yerLogo(id)} yoksa={<Ico n={yerIko(id)} s={boy} />} />
  /** ararken solda, yazının başında duran: nerede arandığı; basınca değişir. Sohbetin yazı alanıyla aynı düzen (SohbetGir.tsx). Hepsi'nde arama işaretidir, web sonucunun üstündeyken o sitenin logosu olur */
  const aranan = araYer === 'hepsi' && ara && !duzen ? (l.yer ?? 'hepsi') : araYer
  /** soldaki ikon: nerede olunduğu */
  const solIko = icinde ? <Ico n={icinde.i} s={20} /> : listede ? <Ico n="library" s={20} /> : <Ico n={yerBilgi(kb, hepsi, bakilan, kom)?.i ?? 'pencereler'} s={20} />
  // parmakla ve iki parmakla kaydırmak: geri
  const kaydi = useRef(0)
  const yana = (y: number) => {
    if (Date.now() - kaydi.current < 420) return
    kaydi.current = Date.now()
    if (y > 0) return
    if (alt) geri()
    else if (durak === 'ac') kismiBirak()
  }
  const dokun = useRef<{ x: number; y: number } | null>(null)
  const yaprak = useYaprak(kapat)
  // panel farenin altında açılır: fare gerçekten oynayana kadar altındaki ikon üstüne gelinmiş gibi yanmaz
  const [fare, setFare] = useState(false)
  // satırların basınca yaptıkları kaymayı ve odağı kullanır; çizerken hiçbiri okunmaz
  // oxlint-disable-next-line react/refs
  const ustEkran = altEkran(alt ?? sonAlt)
  // çubuğu düzenlerken iki yanı da görünür kalır
  const cubukGorunur = duzen || !!kayit || icinde?.id === 'kg:cubuk' || !!alt?.endsWith('kg:cubuk') || !!alt?.startsWith('sol:')
  /** ÜST SATIRDA menünün işlevleri: bakılan kısmın görünümü, sabitlemesi, düzenlemesi. Üst satır kapalıysa yazı alanının yanındadırlar */
  const ustIsler = !yuva || duzen || alt || ara ? [] : [
    ...(gorSec && yerAyar(kb, gorIdS).dugme ? [{ n: gorAd(gorSimdi), i: gorIko(gorSimdi), ad: `${yerAdi}, görünüm: ${gorAd(gorSimdi)}`, on: undefined, go: () => yerAyarYaz(gorIdS, { gor: sonrakiGor(gorSimdi) }) }] : []),
    ...(icinde && !ugrakta ? [{ n: 'Sabitle', i: 'pin', ad: `${icinde.ad}: Öneriler’de sabit`, on: kb.yerSabit.includes(icinde.id), go: () => yerSabitle(kb, icinde.id) }] : []),
    { n: 'Düzenle', i: 'pencil', ad: 'Menüyü düzenle', on: undefined, go: duzenDegis },
  ]
  const ustAdli = kb.kisaYazi && adlarSigar(ustIsler.map((x) => x.n), yuvaEn - 44 * ustIsler.length)
  return (
    <DuzenKip value={duzen}>
    <SecinceKip value={secince}>
    {yuva && createPortal(
      ustIsler.map((x) => (
        <button key={x.i === 'pin' || x.i === 'pencil' ? x.i : 'gor'} className={'kb-d' + (ustAdli ? ' kb-adli' : '') + (x.on ? ' secik' : '')} aria-label={x.ad} aria-pressed={x.on} onMouseDown={(e) => e.preventDefault()} onClick={x.go} data-ac>
          <Ico n={x.i} s={20} />
          {ustAdli && <span>{x.n}</span>}
        </button>
      )),
      yuva,
    )}
    <div style={{ ...olcuStil('l', kb.gorunum.o.l), ...(kb.menuOlcu && panelStil(kb.menuOlcu)) } as CSSProperties} className={'kb-pop cam kb-panel kb-sabit' + (kb.menuOlcu ? ' olculu' : '') + (fare ? ' fare' : '') + (yerde ? ' arar' : '') + (klavyede ? ' klavye' : '')} role="dialog" data-cubuk={cubukGorunur || undefined} aria-label={hepsi.find((b) => b.id === durak)?.ad} onKeyDown={gez} ref={kutuBagla} onClickCapture={(e) => (tusBas(e), requestAnimationFrame(yerBak))} onScrollCapture={yerBak} onContextMenu={sagTik} onPointerMove={fare && !klavyede ? undefined : (e) => {
      if (!e.movementX && !e.movementY) return
      setFare(true)
      setKlavyede(false)
      klavye.current = false
    }}>
      {KENAR.map((k) => <span key={k} className={'kb-kenar ' + k} aria-hidden onPointerDown={(e) => kenarCek(e, k)} onDoubleClick={() => kabukYaz({ menuOlcu: undefined })} />)}
      {/* dar ekranda menü alttan gelen yapraktır: tutamacı aşağı çekmek ya da ona basmak kapatır */}
      <button className="kb-yaprak-tut" aria-label="Menüyü kapat" {...yaprak} />
      {/* yazı alanı: geri ya da arama işareti · yazı · görünüm. Zemini yalnız üstüne gelince ve yazarken görünür */}
      <div className={'kb-yaz' + (q ? ' yazi' : '')}>
        {alt && !ara ? (
          <button className="kb-d" aria-label={`${altAd}: geri dön`} onClick={geri}>
            <Ico n="chevron-left" s={20} />
          </button>
        ) : yerde || (araYeri && !alt) ? (
          <button className="kb-d" aria-label={`${araYerAdi(aranan, siteler)} içinde aranıyor: değiştir`} aria-expanded={yerlerAcik} onMouseDown={(e) => e.preventDefault()} onClick={() => (setYerlerAcik(!yerlerAcik), odak())}>
            {yerIkonu(aranan)}
          </button>
        ) : (
          <button
            className="kb-d kb-nerede"
            aria-label={ara ? 'Aramayı bırak' : listede ? 'Kısımları kapat' : ugrakta ? 'Geri dön' : 'Kısımlar'}
            aria-pressed={listede && !ara}
            onMouseDown={(e) => e.preventDefault()}
            onClick={ikonBas}
          >
            {solIko}
          </button>
        )}
        <input
          ref={girdi}
          className={'kb-girdi' + (duran ? ' duran' : '') + (alt ? ' yer' : '')}
          value={duran ? tamAdres(duran) : q}
          onChange={(e) => {
            l.basa()
            setElde(true)
            const y = e.target.value
            // başa yazılan ">": işlevlerde arar
            if (y.startsWith('>') && !ekleme) {
              if (menude) setAlt(null)
              setAraYeri('islev')
              setQ(y.slice(1))
            } else setQ(y)
          }}
          // adrese basınca düzeltilir: altında öneriler gelir
          onClick={() => {
            if (!duran) return
            flushSync(() => (setElde(true), setQ(duran)))
            girdi.current?.select()
          }}
          placeholder={yer}
          aria-label={yer}
          spellCheck={false}
          autoComplete="off"
        />
        {duzen && <button className="kb-bitti" onClick={() => (duzenDegis(), odak())}>Bitti</button>}
        {q || (araYeri && !alt) ? (
          <button className="kb-d" aria-label={q ? 'Yazıyı sil' : 'Aramayı bırak'} onClick={() => (q ? setQ('') : setAraYeri(null), odak())}>
            <Ico n="x" s={20} />
          </button>
        ) : (
          !alt && (
            <>
            {/* kısmın içinde iğne: Öneriler'de hep dursun. Pencerelerde mikrofon */}
            {!yuva && !duzen && icinde && !ugrakta && (
              <button className={'kb-d' + (kb.yerSabit.includes(icinde.id) ? ' secik' : '')} aria-label={`${icinde.ad}: Öneriler’de sabit`} aria-pressed={kb.yerSabit.includes(icinde.id)} onClick={() => yerSabitle(kb, icinde.id)}>
                <Ico n="pin" s={20} />
              </button>
            )}
            {!yuva && !duzen && gorSec && yerAyar(kb, gorIdS).dugme && (
              <button className="kb-d" aria-label={`${yerAdi}, görünüm: ${gorAd(gorSimdi)}`} onClick={() => yerAyarYaz(gorIdS, { gor: sonrakiGor(gorSimdi) })}>
                <Ico n={gorIko(gorSimdi)} s={20} />
              </button>
            )}
            {/* hep üç noktanın yanında: kısma göre çıkanlar solunda belirir, mikrofon oynamaz. Çubuktaki menü açıkken çekilir */}
            {!duzen && !(icinde && !ugrakta) && sesle && !sesle.dis && (
              <button className={'kb-d' + (ses.dinliyor ? ' on' : '')} aria-label="Sesle ara" aria-pressed={ses.dinliyor} onMouseDown={(e) => e.preventDefault()} onClick={() => (odak(), sesle.go())}>
                <Ico n="mic" s={20} />
              </button>
            )}
            <button className="kb-d kb-uc" aria-label={`${yerAdi}: menü`} onClick={() => setAlt(gorIdS === 'sekme' ? BU_PENCERE : 'menu')}>
              <Ico n="uc-nokta" s={20} />
            </button>
            </>
          )
        )}
        {/* Bu pencere: işlevlerin sayfasında da üç nokta aynı yerde durur, ayarları açar */}
        {alt === BU_PENCERE && !!cur && !q && !duzen && (
          <button className="kb-d kb-uc" aria-label="Pencere ayarları" onClick={() => setAlt('yk:sekme')}>
            <Ico n="uc-nokta" s={20} />
          </button>
        )}
      </div>
      <div className="kb-on">
        {kayit && (
          <div className="kb-kayit cam" role="status">
            <b>{komAd(kayit.id)}</b>
            {(tuslar[kayit.id] ?? []).map((t) => (
              <button key={tusYazi(t)} className="kb-tus" onClick={() => tusSil(t)} aria-label={`${tusYazi(t)}: kaldır`}>
                {tusYazi(t)}
                {!kayit.bitti && <Ico n="x" s={12} />}
              </button>
            ))}
            <span className="n">{kayit.bitti ? (eskiAd ? `Artık “${eskiAd}” için çalışmaz` : '') : kayit.not || 'Tuşa, fare düğmesine ya da bir ikona iki kez bas'}</span>
            {!kayit.bitti && <button onClick={kayitBirak}>Bitti <kbd className="kb-tus">esc</kbd></button>}
          </div>
        )}
        {ara || yerlerAcik ? (
          <div className="kb-bulunan">
            {yerlerAcik ? (
              <>
                {butunYerler(siteler).map((x) => (
                  <Fragment key={x.id}>
                    {[siteler[0].id, yzler[0].id, IC_YER[1].id].includes(x.id) && <div className="kb-cizgi" />}
                    <Satir n={x.ad} iko={yerIkonu(x.id)} on={x.id === araYer} deger={kisaltmaYaz(x.k)} bas={() => yerSec(x.id)} />
                  </Fragment>
                ))}
                <div className="kb-cizgi" />
                <Satir n="Aramayı düzenle" iko="sliders-horizontal" bas={araDuzenle} />
              </>
            ) : l.liste}
          </div>
        ) : (
          <div
            className="kb-kolonlar"
            onWheel={(e) => Math.abs(e.deltaX) > 24 && Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.5 && yana(e.deltaX)}
            onTouchStart={(e) => void (dokun.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
            onTouchEnd={(e) => {
              const b = dokun.current
              dokun.current = null
              if (!b) return
              const dx = b.x - e.changedTouches[0].clientX
              if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(b.y - e.changedTouches[0].clientY) * 1.5) yana(dx)
            }}
          >
            <div className="kb-kolon-ic" style={{ '--kay': alt ? 1 : 0 } as CSSProperties} onTransitionEnd={(e) => e.target === e.currentTarget && !alt && setSonAlt(null)}>
              <section className="kb-sy" data-k={TABAN} aria-label="Alanlar, pencereler ve kısımlar" inert={!!alt}>
                <div className="kb-sy-ic">
                  {enUst.map(parcaCiz)}
                  {enUst.length > 0 && <div className="kb-cizgi bos" />}
                  {/* menü açılınca buradan başlar. Alana bağlı olmayan parçalar alan değişince yerinden oynamaz */}
                  <div data-sekme="">
                  {parcalar.slice(enUst.length, pencereSira).map(parcaCiz)}
                  <div key={s.alan} className="kb-gel">
                    {parcalar.slice(pencereSira).map(parcaCiz)}
                    <OndeKip value={!yeni}>
                      <Ac
                        {...ortak}
                        sec={yereGir}
                        yazi={emojide ? q : ''}
                        id={secili?.id ?? 'kapali'}
                        // altındaki içeriğin adı; içine inince sayfanın başlığı aynı şeyi söyler, bu yukarıda kalır
                        sira={<><div className="kb-cizgi" />{!tum && secili && <YerBas id={secili.id} ad={secili.ad} sayfasi={ayari} />}</>}
                        hepsi={tum && <Yerler s={s} kom={kom} nerede={nereden} sec={kisimSec} kapat={kapat} duzenle={listeDuzenle} sayfasi={ayari} />}
                      />
                    </OndeKip>
                  </div>
                  </div>
                </div>
              </section>
              <section className="kb-sy" data-k={UST} data-alt={alt ?? undefined} aria-label={altAd} inert={!alt}>
                <div className="kb-sy-ic">{(alt ?? sonAlt) && <div key={alt ?? sonAlt} className="kb-gel"><OndeKip value={!yeni}>{ustEkran}</OndeKip></div>}</div>
              </section>
            </div>
          </div>
        )}
      </div>
    </div>
    </SecinceKip>
    {kb.onizle && !ara && !alt && !yapta && <Onizleme s={s} kutu={kutuEl} yan={kb.onizleYan} />}
    </DuzenKip>
  )
}

const tik = (on: boolean) => <span className={'kb-tik' + (on ? ' on' : '')}>{on && <Ico n="check" s={14} />}</span>

// ---- Geçiş düğmesini düzenle
function PanelDuzen() {
  const kb = useKabuk()
  return (
    <>
      {/* liste düğmesinde bekleyince sırayla bunlara geçilir; oklar da onların arasında gezer */}
      <div className="kb-bas">Geçiş düğmesinde dönsün</div>
      {OK_MOD.map((m) => {
        const on = kb.oklar.includes(m)
        return (
          <button
            key={m}
            className="pr"
            role="menuitemcheckbox"
            aria-checked={on}
            disabled={on && kb.oklar.length === 1}
            onClick={() => {
              const y = OK_MOD.filter((x) => (x === m ? !on : kb.oklar.includes(x)))
              kabukYaz({ oklar: y, ok: y.includes(kb.ok) ? kb.ok : y[0] })
            }}
          >
            <Ico n={OK_IKO[m]} s={20} />
            <span className="n">{OK_AD[m]}</span>
            {tik(on)}
          </button>
        )
      })}
    </>
  )
}
