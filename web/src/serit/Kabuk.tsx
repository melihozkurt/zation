// KABUK (PLAN.md). Çubuk:  [uygulamanın kısayolları]  [uygulama ↻ ad × liste]  [‹ ›]
// Çubuk hiç büyümez, küçülmez; menü onun üstünde aynı genişlikte açılır ve yazı alanı menünün en üstündedir.
// Tek menü (Panel.tsx), üç sayfası ve üç kapısı var: iki çizgi Yap'ı (⌘⇧P), ad Pencereler'i (⌘K), sağdaki düğme Aç'ı (⌘N) açar.
// Sağdaki ikon okların neyin arasında gezdiğini gösterir (uygulamanın içine basınca onun sayfaları, boş yere basınca pencereler, boş alanda alanlar); tek basış yeni pencere açar, üstünde bekleyince okların işi değişir ve yeni adı bir an görünür. İşlevler komut.ts'te, açılan şeyler ogeler.ts'te.
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type TouchEvent as ReactTouch, type WheelEvent as ReactWheel } from 'react'
import { flushSync } from 'react-dom'
import { Bul } from './Bul.tsx'
import { icte, islevYer, ugrakOf, useBolumler, yerSecili } from './bolumler.ts'
import { AlanIsaret } from './Alanlar.tsx'
import { Bos } from './Bos.tsx'
import { komlarYaz } from './komlar.ts'
import { useCubugaCek } from './cek.ts'
import { siganlar } from './duzenek.ts'
import { acikOlan } from './genelkisa.ts'
import { VAZGECILMEZ } from './kalip.ts'
import { cubukNitelik } from './tema.ts'
import { alanBoy } from './gorunumler.ts'
import { ARAC_ISLEV, sagaMi } from './islevyer.ts'
import { kisayolIsleri } from './ogemenu.ts'
import { buyut, kucukMu, useKucul } from './kucul.ts'
import { morfOlc } from './morf.ts'
import { katlaHepsi, yeniBitir, yeniPanel } from './durum.ts'
import { geriGit, geriOlur, ileriGit, ileriOlur, useGecmis } from './gecmis.ts'
import { Ico, YaziIko } from './Ico.tsx'
import { kopruYaz, sohbetAc, sohbetYeri, useAnahtar } from './sohbet.ts'
import { GECMIS_ON, useOgeler } from './ogeler.ts'
import { AYAR } from './islevyer.ts'
import { IC_GRUP, OK_AD, OK_IKO, araYaz, komutlarOf, type Komut } from './komut.ts'
import { ciftBasim, fareBasim, tusBul, useTuslar } from './tus.ts'
import { SOHBET_YER, yzOf, yzlerOf } from './arayer.ts'
import { ayriSatirMi, ustSatirMi } from './cubukboy.ts'
import { useKendiArka } from './kendiarka.ts'
import { adEn, adlarSigar, PEN_DUGME, cubukBoy, cubukEkle, cubukHedef, cubuktaMi, kabukSimdi, kabukYaz, seciliKisa, useKabuk, type OkMod } from './kabuk.ts'
import { ziyaretIsle } from './izler.ts'
import { secimBagla } from './secim.ts'
import { tamAdres } from './cihaz.ts'
import { medyaSec } from './medya.ts'
import { boslukYaz, useBosluk } from './bosluk.ts'
import { useHazir, useMedya } from './medyaOlay.ts'
import { calanaGit, BASLA, info, kilitliMi, siteAdi, tumPanolar, vis, yandaki, type Pane, type State } from './model.ts'
import { useSerit } from './ortam.ts'
import { BU_PENCERE, Panel, type PanelAlt } from './Panel.tsx'
import { Alternatif } from '../alternatifler/Alternatif.tsx'
import { useYerimi, yerAdi } from './yerimi.ts'
import type { Ortak } from './Sekmeler.tsx'
import { yenilenir } from './sayfa.ts'
import { sayfalarOf, uygKey } from './sayfalar.ts'
import { sesleYaz, useSes } from './ses.ts'
import { KomIko, PanoIko, SiteIko } from './PanoIko.tsx'
import { alanAdi, pencereAdi } from './Ust.tsx'
import type { Tema } from './tema.ts'
import { macCikar, pencereDugme } from './macPencere.ts'
import { cercevede, useSunum } from './sunumOlay.ts'
import { masaustu, windows, arayuzOdak, cssOlcek, tuslariBildir, tuslariDinle } from './yerli.ts'

/** Eski tam menüden kabuğa alınan, tarayıcıya ait işlemler (sekmenin işleri komut listesinde). */
/** fare okun üstünde bu kadar durunca bir adım gidilir; sağdaki ikonda bu kadar durunca okların işi değişir (ms).
 *  Düğme daha yavaştır: basmaya giderken kendiliğinden değişmesin. */
const BEKLE = 900
const BEKLE_MOD = 2000

/** Okların kendi biçimi (işin ikonu komut.ts'te: OK_IKO).
 *  Sekmeler yan yana dizilir, alanlar alt alta: ikonları ve okları da öyle. */
const OK: Record<OkMod, [sol: string, sag: string]> = {
  sekme: ['arrow-left', 'arrow-right'],
  sayfa: ['chevron-left', 'chevron-right'],
  alan: ['arrow-up', 'arrow-down'],
  kisa: ['arrow-left', 'arrow-right'],
}

/** seçili sekme satırın dışında kalmışsa görünür yere kayar */
const gorunsun = (e: HTMLElement | null): void => e?.scrollIntoView({ block: 'nearest', inline: 'nearest' })

/** Windows'un üç düğmesi: simge durumuna küçült, ekranı kapla, kapat */
const WinDugme = () =>
  ([['kucult', 'Simge durumuna küçült', 'M0 5.5h10'], ['buyut', 'Ekranı kapla', 'M.5.5h9v9h-9z'], ['kapat', 'Kapat', 'M0 0l10 10M10 0L0 10']] as const).map(([k, n, p]) => (
    <button key={k} className={k} onClick={() => pencereDugme(k)} aria-label={n}>
      <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" aria-hidden><path d={p} /></svg>
    </button>
  ))

export function Kabuk({ s, tema, temaYaz }: { s: State; tema: Tema; temaYaz: (x: Partial<Tema>) => void }) {
  const { d, menu } = useSerit()
  useGecmis()
  const ayar = useKabuk()
  const [secik, setAcik] = useState(false)
  /** telefonda çubuğun iki ucundaki düğmelerin açtığı satır: solda pencerenin işlevleri, sağda kısayollar */
  const [cekmeceSecik, setCekmeceSecik] = useState<{ yan: 'sol' | 'sag'; k: string } | null>(null)
  const bolumler = useBolumler()
  const [sayfa, setSayfaHam] = useState('sekme')
  // seçili yazıyı ara: menü bu yazıyla açılır. acGit: bir yer dışarıdan açıldı (komut, çubuk)
  const [ilkYazi, setIlkYazi] = useState('')
  const [acGit, setAcGit] = useState(0)
  // menü bir yerin içiyle mi açılsın
  const [acYer, setAcYer] = useState(false)
  // uğranan kısım (Bu pencere, Görünüm, Arama, Emoji…): menüyle birlikte unutulur, son açılan kısmın yerini almaz
  const [ugrak, setUgrak] = useState<string | null>(null)
  const setSayfa = (k: string, elle?: boolean) => {
    setSayfaHam(k)
    // elle Sekmeler'e geçince oklar da sekmeler arasında gezer (alanlar arasındaysa öyle kalır: ikisi aynı yerde)
    if (elle && k === 'sekme' && ayar.ok !== 'sekme' && ayar.ok !== 'alan' && ayar.oklar.includes('sekme')) kabukYaz({ ok: 'sekme' })
  }
  const [alt, setAlt] = useState<PanelAlt>(null)
  // kutunun paneli çubuğun dışına çizilir: cam içinde cam bulanıklaşmaz
  const [kok, setKok] = useState<HTMLElement | null>(null)
  // üst satırda menünün işlevlerinin yeri (Panel.tsx oraya çizer)
  const [yuva, setYuva] = useState<HTMLElement | null>(null)
  // site izinleri sekme başınadır (tam sayfa menüsü kullanır)
  const cur = s.st.panes.find((p) => p.id === s.st.act)
  const web = cur?.kind === 'web' ? cur : null
  const acik = secik

  // şifre isteyen alanda gezilenler geçmişe düşmez: geçmiş her alandan görünür
  const sifreli = !!s.alanlar.find((y) => y.id === s.alan)?.kilitli
  useEffect(() => ziyaretIsle(s.st.panes, s.kapali ?? [], ayar.gecmisTut && !sifreli), [s.st.panes, s.kapali, sifreli, ayar.gecmisTut])

  // Yeni pencere: seçilen yeni pencerede açılır (açıksa ona geçilir); ötekilerde öndeki pencereyi değiştirir
  const yeni = sayfa === 'ac'
  useEffect(() => {
    if (acik && yeni) yeniPanel(d, true)
    else yeniBitir()
  }, [acik, yeni, d])
  // menü adanın hemen üstünde, onunla aynı genişlikte
  useLayoutEffect(() => {
    const el = acik && document.querySelector<HTMLElement>('[data-kb="menu"]')
    if (!el || !kok) return
    const yerlestir = () => {
      const r = el.getBoundingClientRect()
      const k = kok.getBoundingClientRect()
      const z = cssOlcek()
      kok.style.setProperty('--en', `${r.width / z}px`)
      kok.style.setProperty('--sol', `${r.left / z}px`)
      // altta menü çubuğun kendisidir: alt kenarları birdir (morf.ts). Üstteki çubukta altına açılır
      kok.style.setProperty('--py', `${ayar.alt ? (k.bottom - r.bottom) / z : Math.round((r.bottom - k.top) / z + 8)}px`)
      morfOlc(kok.querySelector<HTMLElement>('.kb-panel:not(.gidiyor)'), r)
    }
    yerlestir()
    // açıkken pencere büyür, küçülür ya da çubuğun yanındaki düğmeler değişirse menü adayla birlikte kayar
    const g = new ResizeObserver(yerlestir)
    for (const x of [kok, el, ...(el.parentElement?.children ?? [])]) g.observe(x)
    return () => g.disconnect()
  }, [acik, ayar.alt, ayar.yakin, kok])
  // adanın iki yanında ne kadar yer var: sığmayan bölümler çizilmez
  const [yanEn, setYanEn] = useState(0)
  const [tumEn, setTumEn] = useState(0)
  useLayoutEffect(() => {
    const el = kok?.querySelector<HTMLElement>('.kb-yan')
    if (!kok || !el) return
    const olc = () => (setYanEn(el.clientWidth - parseFloat(getComputedStyle(el).paddingLeft)), setTumEn(kok.clientWidth))
    olc()
    const g = new ResizeObserver(olc)
    g.observe(el)
    g.observe(kok)
    return () => g.disconnect()
  }, [kok])
  // yazı alanı boş gelir (Pencere ara); pencerelerden aşağıda her zaman boştur
  const [bos, setBos] = useState(false)
  // sayfada bul: hangi sekmede açık; başka sekmeye geçince kapanır
  const [bulAcik, setBulAcik] = useState<string | null>(null)
  const kapat = () => setAcik(false)
  // alanda hiçbir şey yok: arama ortada durur; çubuk aynı kalır, pencerenin adı yerinde alanınki yazar
  const bosAlan = !s.st.panes.length && !acik
  const alanSimdi = s.alanlar.find((y) => y.id === s.alan)
  /** Menüyü açar: pencereler, yerler (yeni pencere için) ya da bir yerin içi. sayfak: Bu pencere. a: üste gelecek ekran */
  const panelAc = (k0: string, a0: PanelAlt = null, yeni = false) => {
    // iki çizgi, pencerelerin üç noktasıyla aynı sayfadır: öndekinin işlevleri ve pencere ayarları
    const bu = k0 === 'sayfak' && !a0
    const k = bu ? 'sekme' : k0
    const a: PanelAlt = bu ? BU_PENCERE : a0
    const yer = a || k === VAZGECILMEZ ? null : k === 'sayfak' ? 'kg:bu' : !icte(k) ? null : k === 'uyg' ? 'mac' : k
    if (yer) {
      if (ugrakOf(ayar, yer)) setUgrak(yer)
      else {
        setUgrak(null)
        kabukYaz({ ...yerSecili(ayar, yer), ...(yer === 'indir' && { indirBakildi: Date.now() }) })
      }
      setAcGit((x) => x + 1)
    } else if (!a || !acik) setUgrak(null)
    // açık kısım, Bu pencere ile Yeni pencere arasında geçince de durur
    setAcYer(!!yer || (acik && !a && acYer && (k === 'ac' || k === 'sekme')))
    // bir yer nasıl açılırsa açılsın seçilen öndeki pencerede açılır, Yeni pencere kendiliğinden seçilmez; ekran yalnız başına açıldıysa altında pencereler durur
    setSayfa(a ? (acik ? sayfa : 'sekme') : !icte(k) ? k : acik && sayfa === 'ac' ? 'ac' : 'sekme', acik)
    setAlt(a)
    setIlkYazi('')
    if (!acik || yeni) setBos(yeni)
    setBulAcik(null)
    setAcik(true)
  }
  /** Yeni pencere boş pencere açmaz: Aç sayfasını getirir, seçilen ya da yazılan yeni pencerede açılır */
  // yeni pencere yer imleriyle değil Projeler'le karşılar
  const yeniAc = () => {
    kabukYaz(yerSecili(ayar, 'projeler'))
    setUgrak(null)
    panelAc('ac', null, true)
  }
  /** Çubuktaki düğmenin kendi bölümü: menü ondaysa kapatır, değilse onu açar. */
  const bolumde = (k: string) => acik && (k === 'sayfak' ? alt === BU_PENCERE : !alt && sayfa === k)
  const bolumAc = (k: string) => () => (bolumde(k) ? kapat() : panelAc(k))
  // ⌘K, ⌘L ve şeridin "yeni" düğmeleri: ada basmakla aynı
  const adAc = useRef(() => {})
  useEffect(() => {
    adAc.current = bolumAc('sekme')
  })
  useEffect(() => {
    if (!s.cmd) return
    d({ t: 'esc' })
    adAc.current()
  }, [s.cmd, d])
  useEffect(() => {
    if (!acik) return
    // menüyü açan tıklamanın kendisi buraya da ulaşır: "dışarı basıldı" sayılmaz
    const acildi = performance.now()
    const click = (e: MouseEvent) => {
      if (e.timeStamp <= acildi) return
      if (!(e.target instanceof Element) || !e.target.isConnected || e.target.closest('.kb-pop,.ctx,[data-kb],.ustp,[data-ac]')) return
      setAcik(false)
    }
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setAcik(false)
    document.addEventListener('click', click)
    document.addEventListener('keydown', key)
    return () => {
      document.removeEventListener('click', click)
      document.removeEventListener('keydown', key)
    }
  }, [acik])

  // Fare bir okun üstünde bekleyince o yöne geçilir ve fare durdukça ilerler; sağdaki ikonda bekleyince okların işi değişir.
  const sayac = useRef(0)
  const gecis = useRef<(k: -1 | 1 | 'mod') => boolean>(() => false)
  useEffect(() => () => clearInterval(sayac.current), [])
  const birakBekle = () => clearInterval(sayac.current)
  const bekle = (k: -1 | 1 | 'mod') => ({
    onPointerEnter: (e: { pointerType: string }) => {
      clearInterval(sayac.current)
      // bir liste açıkken ve dokunmatikte çalışmaz
      if (!ayar.bekle || acik || e.pointerType !== 'mouse') return
      sayac.current = window.setInterval(() => gecis.current(k) || birakBekle(), k === 'mod' ? BEKLE_MOD : BEKLE)
    },
    onPointerLeave: birakBekle,
    onPointerDown: birakBekle,
  })

  // menü açıkken delikten görünen uygulamaya tıklamak odağı ona verir: açık menü kapanır
  useEffect(() => {
    if (!masaustu || !acik) return
    const kapan = () => setAcik(false)
    window.addEventListener('blur', kapan)
    return () => window.removeEventListener('blur', kapan)
  }, [acik])

  const dg = (n: string, ic: string, go: () => void, o: { dis?: boolean; on?: boolean; bekle?: -1 | 1 } = {}) => (
    <button key={n} className={'kb-d' + (o.on ? ' on' : '')} disabled={o.dis} onClick={go} aria-label={n} aria-pressed={o.on || undefined} {...(o.bekle && bekle(o.bekle))}>
      <Ico n={ic} s={20} />
    </button>
  )

  const [onceki, sonrakiS] = ([-1, 1] as const).map((n) => yandaki(s.st, n, ayar.okSira === 'sutun'))
  // Okların işi en son basılan yere uyar: uygulamanın içi → onun kendi sayfaları (sitede geri ve ileri), boş yer → pencereler.
  // Kendi sayfası olmayanın içi de pencereler demektir. Dar ekranda oklar yoktur, çubuk kaydırılır: orada içine basmak hep pencerelerdir.
  // Boş alanda gezilecek pencere yoktur: orada hep alanlar. Elle değiştirmek (sağdaki düğmede bekle, dokunmatikte basılı tut) sonraki basışa kadar sürer.
  // telefonda çubuğu kaydırmak hep pencereden pencereye geçirir
  const telefon = tumEn > 0 && tumEn <= 760
  const ok: OkMod = !s.st.panes.length ? 'alan' : telefon ? 'sekme' : ayar.ok
  useEffect(() => {
    const sec = (m: OkMod) => ayar.oklar.includes(m) && ayar.ok !== m && kabukYaz({ ok: m })
    const indi = (e: PointerEvent) => {
      const t = e.target
      if (!(t instanceof Element) || t.closest('.kbu,.ctx,.pop,.kb-pop,.kilit,.etk,.dz')) return
      const id = t.closest<HTMLElement>('.pane')?.dataset.id
      const p = s.st.panes.find((y) => y.id === id)
      if (p) sec(innerWidth > 760 && ((p.kind === 'web' && p.ref !== BASLA) || ((p.kind === 'proj' || p.kind === 'tool') && sayfalarOf(p, d).length > 1)) ? 'sayfa' : 'sekme')
      else if (t.closest('.app') && !t.closest('button,input,a')) sec('sekme')
    }
    // sitenin içi ayrı bir belgedir: basınca bizim pencere odağı ona verir
    const odakGitti = () => setTimeout(() => document.activeElement?.matches('.pane iframe') && sec(innerWidth > 760 ? 'sayfa' : 'sekme'), 0)
    document.addEventListener('pointerdown', indi, true)
    window.addEventListener('blur', odakGitti)
    return () => {
      document.removeEventListener('pointerdown', indi, true)
      window.removeEventListener('blur', odakGitti)
    }
  }, [ayar.ok, ayar.oklar, s.st.panes, d])
  // Tek çift ok, seçilen işler: sekmeler arasında, sık kullanılan siteler arasında, sayfanın içinde (sitede geçmiş, projede ve araçta önceki / sonraki sayfa), alanlar arasında
  const sik = useYerimi().find((g) => g.id === 'sik')?.ogeler ?? []
  const okGit = (yon: -1 | 1): (() => void) | undefined => {
    if (ok === 'alan') {
      const x = s.alanlar[s.alanlar.findIndex((y) => y.id === s.alan) + yon]
      return x && (() => d({ t: 'alan', id: x.id }))
    }
    if (ok === 'sayfa') {
      if (web) return (yon < 0 ? geriOlur(web) : ileriOlur(web)) ? () => (yon < 0 ? geriGit(web, d) : ileriGit(web, d)) : undefined
      if (cur?.kind !== 'proj' && cur?.kind !== 'tool') return undefined
      const l = sayfalarOf(cur, d)
      const i = l.findIndex((y) => y.on)
      return i < 0 ? undefined : l[i + yon]?.go
    }
    if (ok === 'kisa') {
      const i = sik.findIndex((y) => web?.ref && y.url.replace(/\/+$/, '') === web.ref.replace(/\/+$/, ''))
      const y = i < 0 ? sik[yon > 0 ? 0 : sik.length - 1] : sik[i + yon]
      return y && (() => d({ t: 'yerine', kind: 'web', ref: y.url, yeni: true }))
    }
    const x = yon < 0 ? onceki : sonrakiS
    return x && (() => d({ t: 'focus', id: x.id }))
  }
  const okIko = OK_IKO[ok]
  const [okSol, okSag] = OK[ok]
  const okAd = OK_AD[ok]
  const okGeri = okGit(-1)
  const okIleri = okGit(1)
  // okların işi değişince yeni adı bir an adada yazar (düğmenin yanında yer kaplamaz, hiçbir şey kaymaz)
  const [okYaz, setOkYaz] = useState(false)
  useEffect(() => {
    if (!okYaz) return
    const t = setTimeout(() => setOkYaz(false), 1100)
    return () => clearTimeout(t)
  }, [okYaz, ayar.ok])
  const okDegis = () => {
    if (!s.st.panes.length) return
    kabukYaz({ ok: ayar.oklar[(ayar.oklar.indexOf(ok) + 1) % ayar.oklar.length] })
    setOkYaz(true)
  }
  useEffect(() => {
    gecis.current = (k) => {
      if (k === 'mod') return ayar.oklar.length > 1 && s.st.panes.length > 0 && (okDegis(), true)
      // sitenin geçmişinde ve sık kullanılanlarda yalnız basınca gidilir: beklemek sayfayı kaybettirmesin, sekme yığmasın
      const f = ok === 'kisa' || (ok === 'sayfa' && web) ? undefined : okGit(k)
      f?.()
      return !!f
    }
  })
  // çubuğu yana kaydırmak okların işidir; pencerelerin sonuna gelince komşu alana geçer
  /** bir projenin ya da Stüdyo, Atölye'nin penceresi (site ve Mac uygulaması değil) */
  const projede = (p: Pane) => p.kind !== 'web' && p.kind !== 'mac'
  const barAdi = (p: Pane) => (ayar.tamAdres && p.kind === 'web' && p.ref && p.ref !== BASLA ? tamAdres(p.ref) : p.kind === 'web' && p.ref && p.ref !== BASLA ? (p.ad ?? yerAdi(p.ref) ?? siteAdi(p.ref)) : pencereAdi(p))
  const komsu = (yon: -1 | 1): { ad: string; go: () => void } | undefined => {
    const y = s.alanlar[s.alanlar.findIndex((z) => z.id === s.alan) + yon]
    const p = yon < 0 ? onceki : sonrakiS
    const f = okGit(yon)
    if (f) return { ad: ok === 'sekme' && p ? barAdi(p) : ok === 'alan' && y ? y.ad : yon < 0 ? 'Geri' : 'İleri', go: f }
    return ok === 'sekme' && y ? { ad: y.ad, go: () => d({ t: 'alan', id: y.id }) } : undefined
  }
  const kaydi = useRef(0)
  const kaydir = (yon: -1 | 1) => {
    if (acik || Date.now() - kaydi.current < 420) return
    kaydi.current = Date.now()
    komsu(yon)?.go()
  }
  // Dokunmatikte ad parmağı izler, yandan sıradakinin adı girer. Bırakınca ya geçer ya yerine döner; gidecek yer yoksa az esner.
  const parca = useRef<HTMLDivElement>(null)
  const dokun = useRef<{ x: number; y: number; yatay?: boolean } | null>(null)
  const cek = (x: number, yumusak: boolean) => {
    parca.current?.classList.toggle('birak', yumusak)
    parca.current?.style.setProperty('--cek', `${x / cssOlcek()}px`)
  }
  const kaydirma = {
    onWheel: (e: ReactWheel) => Math.abs(e.deltaX) > 24 && Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.5 && kaydir(e.deltaX > 0 ? 1 : -1),
    onTouchStart: (e: ReactTouch) => void (dokun.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }),
    onTouchMove: (e: ReactTouch) => {
      const b = dokun.current
      if (!b || acik) return
      const dx = e.touches[0].clientX - b.x
      b.yatay ??= Math.abs(dx) > 8 ? Math.abs(dx) > Math.abs(e.touches[0].clientY - b.y) : undefined
      if (b.yatay) cek(komsu(dx < 0 ? 1 : -1) ? dx : dx / 5, false)
    },
    onTouchCancel: () => ((dokun.current = null), cek(0, true)),
    onTouchEnd: (e: ReactTouch) => {
      const b = dokun.current
      dokun.current = null
      if (!b?.yatay) return
      const dx = e.changedTouches[0].clientX - b.x
      const k = Math.abs(dx) > 48 ? komsu(dx < 0 ? 1 : -1) : undefined
      if (!k) return cek(0, true)
      cek(Math.sign(dx) * (parca.current?.clientWidth ?? 0) * cssOlcek(), true)
      setTimeout(() => (flushSync(k.go), cek(0, false)), 160)
    },
  }
  // dokunmatikte bekleme yoktur: sağdaki düğmeyi basılı tutmak okların işini değiştirir
  const basili = useRef(0)
  const uzun = useRef(false)
  const basiliTut = {
    onTouchStart: () => {
      uzun.current = false
      basili.current = window.setTimeout(() => {
        uzun.current = true
        gecis.current('mod')
      }, 500)
    },
    onTouchEnd: () => clearTimeout(basili.current),
    onTouchMove: () => clearTimeout(basili.current),
    onContextMenu: (e: { preventDefault: () => void }) => e.preventDefault(),
  }
  // Mac uygulamasında adı basılı tutup çubuktan uzağa bırakınca uygulama dışarı çıkar
  const cekBasla = (e: { clientX: number; clientY: number }, id: string) => {
    const { clientX: x, clientY: y } = e
    window.addEventListener('pointerup', (u) => Math.hypot(u.clientX - x, u.clientY - y) > 90 && macCikar(id, d), { once: true })
  }

  // çubuğun iki yanı bölümlerdir (Cubuk.tsx): solda her yerde aynı duranlar, sağda öndeki pencereye göre çalışanlar; kisalar öndeki uygulamanın kendi sayfaları. Mobilde çıkmaz.
  // sayfada video belirince düğmesi de belirir (sayfalar.ts)
  useHazir()
  const bosluk = useBosluk()
  const sayfalar = sayfalarOf(cur, d)
  const ada = (k: string) => !ayar.adaGizli.includes(k)
  const boy = cubukBoy(ayar)
  /** öndekinin işlevleri kendi satırında (cubukboy.ts): çubuğun sağında yalnız oklar kalır */
  const ustte = ayriSatirMi(ayar)
  /** o satır ekranın üstünde: menü açılınca menünün işlevlerini gösterir. Çubuğun üstündeyken menü onun yerine büyür, işlevleri kendi başlığındadır */
  const enUstte = ustSatirMi(ayar)
  // MEDYA: bir şey çalarken dört ikon: önceki, başlat ya da durdur, sonraki ve hepsinin görüldüğü Medya kısmı. Yalnız ikon oldukları için çubuktadırlar, okların dışında: gelip gidince hiçbir şey kaymaz. Dar ekranda çubukta yan yoktur, ikinci satıra girerler
  const calan = medyaSec(useMedya(), new Set(tumPanolar(s).map((p) => p.id)))
  const medyada = !!calan && ayar.medyaDugme
  const dar = tumEn <= 760
  /** TELEFON: tek satır. İkinci satırdakiler soldaki, çubuğun kısayolları sağdaki düğmenin altındadır; basınca çubuğun üstünde açılır, yana kaydırılır */
  const cekmeceli = dar && ustte && !enUstte
  // Medya'nın düğmesi sağda hep durur; bir şey çalınca ötekiler onun sağında açılır, hiçbir şey kaymaz. Dar ekranda yalnız çalarken gelir
  const medyaIds = !ayar.medyaDugme || (dar && !cekmeceli && !medyada) ? [] : [...(cubuktaMi('b:muzik') ? [] : ['b:muzik']), ...(medyada ? ['medya/onceki', 'medya/oynat', 'medya/sonraki'] : [])]
  const medyaEn = medyaIds.length ? 12 + medyaIds.length * boy.boy : 0
  const oklarEn = !ustte && ada('gecis') ? 12 + 2 * boy.boy : 0
  // solunda yazılı sekmeler varsa satır ikiye bölünür
  const sekmeli = ustte && ayar.ustSekme !== 'yok'
  const sagEn = (sekmeli ? tumEn * 0.5 : ustte ? tumEn - 40 : yanEn) - oklarEn - (!ustte || dar ? medyaEn : 0)
  /** kullanıcının sağa koydukları yalnız ikondur: ikinci satır yazılıdır, onlar çubukta okların yanında durur */
  const sagAltta = ustte && !enUstte
  const gruplar = sagAltta ? 0 : ayar.cubukBol.filter((g) => g.sag && g.l.length).reduce((n, g) => n + 12 + boy.boy * g.l.filter((id) => !ayar.cubukFare.includes(id)).length, 0)
  // PENCERENİN DÜĞMELERİ: ikinci satırda, öndekinin işlevleriyle tek parçada, solda ve yalnız ikon. Sığmazsa bunlar çekilir, işlevler kalır
  const penIds = ustte && ayar.penDugme && cur ? PEN_DUGME.filter((id) => !cubuktaMi(id) && (id !== 'yanmenu' || cur.kind === 'tool' || cur.kind === 'proj')) : []
  const penEn = penIds.length * boy.boy
  const penSigar = !dar && sagEn - gruplar - penEn > 4 * boy.boy
  const kisalar: ReactNode[] = []
  /** sağda çizilenlerin toplam eni */
  let kisaEn = 0
  if (cur && ayar.kisa && !ayar.gizli.includes(uygKey(cur))) {
    // cihaz görünümünde sağda önizlemenin denetimleri durur: cihaz, yakınlık, dışarıda aç
    const sec = seciliKisa(ayar, cur.cihaz ? 'web-cihaz' : uygKey(cur), sayfalar.map((x) => x.id))
    // seçili sayfa burada ayrıca yanmaz: hangi sayfada olduğun uygulamanın kendi yan menüsünde belli
    // dar pencerede adanın yanına sığdığı kadarı
    const kalan = cekmeceli ? 1e5 : sagEn - 12 - (penSigar ? penEn : 0)
    const l = sayfalar.filter((x) => sec.includes(x.id)).slice(0, Math.max(0, Math.floor(kalan / boy.boy)))
    const adli = l.filter((x) => !x.yazi).map((x) => x.kn ?? x.n)
    const adlar = ayar.kisaYazi && adlarSigar(adli, kalan - gruplar - boy.boy * l.length)
    kisaEn = l.length ? 12 + boy.boy * l.length + (adlar ? adli.reduce((n, x) => n + adEn(x), 0) : 0) : 0
    for (const x of l)
      kisalar.push(
        <button key={x.id} className={'kb-d' + (x.yazi ? ' kb-sayi' : adlar ? ' kb-adli' : '')} onClick={x.go} aria-label={x.n}>
          {x.yazi ?? <Ico n={x.ic} s={20} />}
          {adlar && !x.yazi && <span>{x.kn ?? x.n}</span>}
        </button>,
      )
  }

  if (cur?.cihaz && kisalar.length)
    kisalar.push(
      <button key="~cik" className={'kb-d' + (ayar.kisaYazi && tumEn > 760 ? ' kb-adli' : '')} onClick={() => d({ t: 'cihaz', id: cur.id, v: undefined })} aria-label="Önizlemeden çık">
        <Ico n="x" s={20} />
        {ayar.kisaYazi && tumEn > 760 && <span>Çık</span>}
      </button>,
    )

  const id0 = cur?.id ?? null
  // pencere ya da alan değişince, menü açılınca, dışına ya da sitenin içine basınca çekmece kapanır
  const cekmeceK = `${id0}|${s.alan}`
  if (acik && cekmeceSecik) setCekmeceSecik(null)
  const cekmece = cekmeceli && cekmeceSecik?.k === cekmeceK ? cekmeceSecik.yan : null
  useEffect(() => {
    if (!cekmece) return
    const kapa = () => setCekmeceSecik(null)
    const dis = (e: PointerEvent) => e.target instanceof Element && !e.target.closest('.kb-cekme,.kb-cekmece,.ctx') && kapa()
    const tus = (e: KeyboardEvent) => e.key === 'Escape' && kapa()
    document.addEventListener('pointerdown', dis, true)
    document.addEventListener('keydown', tus)
    window.addEventListener('blur', kapa)
    return () => {
      document.removeEventListener('pointerdown', dis, true)
      document.removeEventListener('keydown', tus)
      window.removeEventListener('blur', kapa)
    }
  }, [cekmece])
  useKucul(acik, id0)
  // önde duranlar, en yenisi başta: genel kısayol ikinci basışta geri döner
  const ondeki = useRef<string[]>([])
  useEffect(() => {
    if (id0) ondeki.current = [id0, ...ondeki.current.filter((x) => x !== id0)].slice(0, 8)
  }, [id0])
  const bulda = !!cur && bulAcik === cur.id
  const yzde = cur?.kind === 'sohbet'
  /** bir önceki pencere: ikinci basış oraya döner */
  const oncekiPencere = () => ondeki.current.find((id) => id !== cur?.id && vis(s.st).some((y) => y.id === id))
  const x = cur ? info(cur) : null

  // kabuğun bütün komutları (öndeki uygulamanınkiler dahil) ve kısayol tuşları
  const tuslar = useTuslar()
  useKendiArka()
  // önceki pencereler yalnız basılınca okunur
  // oxlint-disable-next-line react/refs
  const kom = komutlarOf({
    s,
    calan,
    d,
    ayar,
    tema,
    temaYaz,
    // sitenin komutları zaten Sayfa grubunda; burada uygulamanın kendi sayfaları ve komutları
    // yenilemek her pencerenin işidir, orada bir daha yazmaz
    sayfalar: cur && !web ? sayfalar.filter((y) => y.id !== 'yenile' || !yenilenir(cur)).map((y) => ({ id: `${uygKey(cur)}/${y.id}`, grup: IC_GRUP + info(cur).n, alt: y.alt, n: y.n, i: y.ic, val: y.on ? 'Açık' : undefined, go: y.go })) : [],
    ekran: (e) => {
      if (e === 'ara' || e === 'yeni') yeniAc()
      else if (e === 'sec-ara') {
        const y = getSelection()?.toString().replace(/\s+/g, ' ').trim().slice(0, 200) ?? ''
        // açık menü o yazıyla baştan açılır
        kapat()
        requestAnimationFrame(() => (yeniAc(), setIlkYazi(y)))
      }
      else if (e === 'pencereler') panelAc('sekme')
      else if (e === 'pencere') panelAc('sekme', null, true)
      else if (e === 'indir') panelAc('indir')
      else if (e === 'emoji' || e === 'muzik') panelAc(e)
      else if (e === 'yz-mod') {
        kapat()
        // ekran zaten öndeyse geldiği pencereye döner
        const donus = yzde && oncekiPencere()
        // birden çoksa en son bakılan
        const l = vis(s.st).filter((y) => y.kind === 'sohbet')
        const p = l.find((y) => y.id === ondeki.current.find((id) => l.some((z) => z.id === id))) ?? l[0]
        if (donus) d({ t: 'focus', id: donus })
        else if (!p) sohbetAc(d)
        else if (!yzde) sohbetAc(d, { id: p.ref!, ad: p.title })
      }
      else if (e === 'cubuk') panelAc('kg:cubuk')
      else if (e === 'ses') sesleYaz({ gizli: !!alanSimdi?.gizli || !!alanSimdi?.kilitli || !!cur?.gizli, ara: () => panelAc('sekme', null, true) })
      else if (e === 'sol') panelAc('sayfak', cur ? `sol:${uygKey(cur)}` : null)
      else if (e === 'bul') {
        kapat()
        setBulAcik(id0)
      }
      // ekran, basıldığı bölümün içinde açılır: geri düğmesi oraya döner
      else panelAc('sekme', e)
    },
  })
  // her bölüm de bir komuttur: aranır, kısayol tuşu alır, basınca listesi açılır
  for (const b of [...bolumler.filter((x) => !x.uzak), ...islevYer()])
    kom.push({ id: 'b:' + b.id, ara: b.ara ?? araYaz('b:' + b.id), ...(icte(b.id) ? { grup: 'Listeler' } : { grup: AYAR, alt: 'Menü' }), n: b.ad, i: b.i, ekran: true, go: () => panelAc(b.id) })
  kom.push({ id: 'menu-duzen', ara: araYaz('menu-duzen'), grup: AYAR, alt: 'Menü', n: 'Menüyü düzenle', i: 'pencil', kal: true, go: () => (acik ? katlaHepsi.get('duzen')?.() : (panelAc('sekme'), setTimeout(() => katlaHepsi.get('duzen')?.(), 60))) })
  // açılan her şey: sekmeler, siteler, projeler, uygulamalar, geçmiş…
  kom.push(...useOgeler(s, d))
  useEffect(() => komlarYaz(kom))
  useEffect(() => secimBagla(() => panelAc('sekme', 'toplu')))
  // açıksa penceresine geçer; zaten öndeyse bir önceki pencereye döner
  const genelBas = (k: Komut) => {
    const p = acikOlan(k, s)
    const donus = oncekiPencere()
    if (p && p.id === cur?.id) return void (donus && d({ t: 'focus', id: donus }))
    if (p) return calanaGit(s, p.id, d)
    k.go()
  }
  /** Yapay zekânın penceresi: bu alanda açıksa ona geçer, değilse açar */
  const yzPencere = (id: string) => {
    const p = vis(s.st).find((y) => y.kind === 'web' && yzOf(y.ref, yzlerOf(ayar.yzler))?.id === id)
    if (p) d({ t: 'focus', id: p.id })
    else kom.find((k) => k.id === 'yz/' + id)?.go()
  }
  // soru son kullanılan yapay zekâya gider: Claude'un penceresine geçince Claude'a. Elle seçilen, başka birinin penceresine geçene kadar kalır
  const anahtarli = useAnahtar()
  const yzOnde = yzde ? (anahtarli ? SOHBET_YER : undefined) : web?.gizli ? undefined : yzOf(web?.ref, yzlerOf(ayar.yzler))?.id
  useEffect(() => {
    if (yzOnde && kabukSimdi().yzYer !== yzOnde) kabukYaz({ yzYer: yzOnde })
  }, [yzOnde, cur?.id])
  // sohbet nerede başladığını bilir (gizli alanda saklanmaz); sohbet penceresi önceki sayfayı ve yapay zekâ sitelerinin pencerelerini buradan bilir
  useEffect(() => sohbetYeri({ id: s.alan, gizli: !!alanSimdi?.gizli, kilitli: !!alanSimdi?.kilitli }), [s.alan, alanSimdi?.gizli, alanSimdi?.kilitli])
  useEffect(() => kopruYaz({ pencere: yzPencere, ...(!yzde && { adres: web?.ref && web.ref !== BASLA ? web.ref : undefined }) }))
  const ses = useSes()
  const logosuz = !!alanSimdi?.gizli || !!alanSimdi?.kilitli
  const cubukDugme = (id: string, sag: boolean, /** adın yanında: gizlenen yer kaplamaya devam eder, ad oynamaz */ adada = false) => {
    const k = kom.find((y) => y.id === id)
    // burada çalışmayan araç (tarayıcıda ekran görüntüsü) çizilmez, Çubuk kısmında görünür
    if (!k || (k.dis && ARAC_ISLEV.includes(id))) return []
    const on = id === 'ses' ? ses.dinliyor : id === 'yz-mod' ? yzde : sag && k.secili
    const gizli = ayar.cubukFare.includes(id) ? (adada ? ' kb-fare' : ' kb-fareyle') : ''
    return [
      // basınca imleç yerinden oynamaz: ses ve emoji oraya yazılır
      <button key={id} className={'kb-d' + (on ? ' on' : '') + gizli} disabled={k.dis || (!!k.oge && kilitliMi(s, s.alan))} onMouseDown={(e) => e.preventDefault()} onClick={() => (k.oge ? genelBas(k) : k.go())} onContextMenu={(e) => menu(e, { t: 'liste', l: kisayolIsleri(id) })} aria-label={k.val && !k.oge ? `${k.n}: ${k.val}` : k.n} aria-pressed={on || undefined} data-ac>
        <KomIko k={k} i={ayar.ikonlar[id]} logosuz={logosuz} />
      </button>,
    ]
  }
  const { tam: tamEkranda } = useSunum()
  const ceken = useCubugaCek(cubukEkle)
  const cekilen = ceken && kom.find((y) => y.id === ceken.id)
  /** Bir yanın bölümleri, adaya yakından uzağa; sığmayan dıştakiler çizilmez. Fareyle görünenler bölümün dış ucundadır: açılınca ötekiler oynamaz */
  const yanBolum = (sag: boolean) => {
    // tam ekranda ve sunumda düğmesi kendiliğinden gelir: çıkış hep elinin altında
    const sunumlu = (cercevede || tamEkranda) && !cubuktaMi('b:sunum') ? cubukHedef('b:sunum') : undefined
    const hepsi = ayar.cubukBol.map((g) => (g.id === sunumlu ? { ...g, l: [...g.l, 'b:sunum'] } : g)).filter((g) => !!g.sag === sag).map((g) => ({ id: g.id, l: g.l.flatMap((id) => cubukDugme(id, sag).map((el) => ({ el, fare: ayar.cubukFare.includes(id) }))) }))
    // sürüklenen satır kendi yanındaki son bölüme girer
    const al = ceken && sagaMi(ceken.id) === sag && !cubuktaMi(ceken.id)
    const hedef = al ? cubukHedef(ceken.id) : undefined
    const l = hepsi.filter((g) => g.l.length || (al && g.id === hedef))
    if (al && !l.some((g) => g.id === hedef)) l.push({ id: 'yeni', l: [] })
    const yakin = sag ? l : [...l].reverse()
    const en = yakin.map((g) => 4 + boy.boy * Math.max(1, g.l.filter((x) => !x.fare).length))
    const cizilen = yakin.slice(0, cekmeceli ? yakin.length : siganlar(en, sagAltta && sag ? yanEn - medyaEn - (ada('gecis') ? 12 + 2 * boy.boy : 0) : sag ? sagEn - kisaEn : yanEn)).map((g) => {
      const acik = g.l.filter((x) => !x.fare).map((x) => x.el)
      const gizli = g.l.filter((x) => x.fare).map((x) => x.el)
      const birak = al && (g.id === hedef || g.id === 'yeni')
      const nokta = !acik.length && gizli.length > 0 && <span key="~" className="kb-d kb-toplu" aria-hidden><Ico n="ellipsis" s={20} /></span>
      return (
        <div key={g.id} className={'kb-yigin cam kb-kisa' + (birak && ceken.ustunde ? ' al' : '')} data-bol={g.id}>
          {!sag && gizli}
          {acik}
          {nokta}
          {birak && <span className="kb-d kb-birak" aria-hidden><Ico n="plus" s={20} /></span>}
          {sag && gizli}
        </div>
      )
    })
    return sag ? cizilen : cizilen.reverse()
  }
  const ortak: Ortak = { s, cur, kom, kapat, git: panelAc }
  // kısayollar: klavye, farenin yan düğmeleri, bir ikona iki kez basmak
  type Basim = Parameters<typeof tusBul>[1]
  const kisaGit = useRef<(b: Basim, e: Event) => void>(() => {})
  useEffect(() => {
    kisaGit.current = (b, e) => {
      const id = tusBul(tuslar, b)
      const k = kom.find((y) => y.id === id)
      if (!k) {
        // geçmiş listesinden düşen siteye verilen kısayol yine açar
        if (!id?.startsWith(GECMIS_ON)) return
        e.preventDefault()
        d({ t: 'yerine', kind: 'web', ref: id.slice(GECMIS_ON.length), yeni: true })
        return
      }
      e.preventDefault()
      if (k.dis) return
      k.go()
      if (k.oge || (e.type === 'dblclick' && !k.kal && !k.ekran)) setAcik(false)
    }
  })
  // önde bir site varken de çalışsınlar (Mac sürümü)
  useEffect(() => tuslariBildir(Object.values(tuslar).flat()), [tuslar])
  useEffect(tuslariDinle, [])
  useEffect(() => {
    if (acik) arayuzOdak()
  }, [acik])
  useEffect(() => {
    const tus = (e: KeyboardEvent) => kisaGit.current(e, e)
    const fare = (e: MouseEvent) => {
      const b = fareBasim(e)
      if (b) kisaGit.current(b, e)
    }
    const cift = (e: MouseEvent) => {
      const x = e.target instanceof Element ? e.target.closest<HTMLElement>('[data-cift]') : null
      if (x) kisaGit.current(ciftBasim(x.dataset.cift!), e)
    }
    document.addEventListener('keydown', tus)
    document.addEventListener('mousedown', fare)
    document.addEventListener('dblclick', cift)
    return () => {
      document.removeEventListener('keydown', tus)
      document.removeEventListener('mousedown', fare)
      document.removeEventListener('dblclick', cift)
    }
  }, [])

  // seçilen alternatif düzen çubuğun yerine geçer; menü ve sayfada bulma asıl arayüzdedir
  if (ayar.alternatif && !acik && !bulda) return <Alternatif id={ayar.alternatif} s={s} kom={kom} eski={() => kabukYaz({ alternatif: '' })} menu={() => panelAc('sekme')} />

  const stil = { '--mn-ik': ayar.gorunum.o.l.boy + 'px', '--mn-alan': alanBoy(ayar.gorunum.o.l) + 'px', '--cb-ik': boy.ikon + 'px', '--cb-yz': boy.yazi + 'px' } as CSSProperties
  const pen = (kisalar.length && !penSigar && !cekmeceli ? [] : penIds).flatMap((id) => kom.find((y) => y.id === id) ?? []).map((k) => (
    <button key={k.id} className={'kb-d' + (k.secili ? ' on' : '')} disabled={k.dis} onClick={() => k.go()} onContextMenu={(e) => menu(e, { t: 'liste', l: kisayolIsleri(k.id) })} aria-label={k.val ? `${k.n}: ${k.val}` : k.n} aria-pressed={k.secili}>
      <Ico n={k.i} s={20} />
    </button>
  ))
  const orta = [...pen, ...(pen.length && kisalar.length ? [<i key="~" className="kb-dik" aria-hidden />] : []), ...kisalar]
  const medya = medyaIds.length > 0 && (
    <div className="kb-yigin cam kb-kisa kb-medya" role="group" aria-label={calan?.baslik || 'Medya'}>
      {medyaIds.flatMap((id) => kom.find((k) => k.id === id) ?? []).map((k) => (
        <button key={k.id} className="kb-d" disabled={k.dis} onMouseDown={(e) => e.preventDefault()} onClick={() => k.go()} onContextMenu={(e) => menu(e, { t: 'liste', l: [{ i: 'music', n: 'Çalan pencereye git', go: () => kom.find((y) => y.id === 'medya/git')?.go() }, ...kisayolIsleri(k.id)] })} aria-label={k.n}>
          <Ico n={k.i} s={20} />
        </button>
      ))}
    </div>
  )
  const islevler = (
    <>
      {/* iki kısım: önde ne varsa onun işlevleri (pencere, açıksa menü), yanında kullanıcının koydukları. İkincisi yerinden oynamaz */}
      {/* boşlukta işlevlerin yanında arka planın kısayolu da durur (bosluk.ts) */}
      {acik && enUstte ? <div className="kb-yigin cam kb-kisa" ref={setYuva} /> : (orta.length > 0 || bosluk) && (
        <div className="kb-yigin cam kb-kisa">
          {orta}
          {bosluk && (
            <button className="kb-d kb-adli kb-arkakisa" onClick={() => panelAc('kg:arka')}>
              <Ico n="image" s={18} />
              <span>Arka plan</span>
            </button>
          )}
        </div>
      )}
      {!sagAltta && yanBolum(true)}
      {ustte && dar && medya}
    </>
  )
  /* telefonda ok düğmeleri yoktur: pencere de çubuk da parmakla kaydırılır */
  const oklar = ada('gecis') && !telefon && (
    <div className="kb-yigin cam">
      {/* en soldaki pencereden bir adım daha: yalnız arka plan (bosluk.ts) */}
      {dg('Geri', okSol, () => (okGeri ? okGeri() : boslukYaz(true)), { dis: !okGeri && !(ok === 'sekme' && cur), bekle: okGeri ? -1 : undefined })}
      {/* son pencerede ok aynı kalır: bir daha basınca yenisi açılır (beklemek açmaz) */}
      {ok === 'sekme' && cur && !sonrakiS ? dg('Yeni pencere', okSag, yeniAc) : dg('İleri', okSag, () => okIleri?.(), { dis: !okIleri, bekle: 1 })}
    </div>
  )
  const cekmeceDugme = (yan: 'sol' | 'sag', n: string, i: string) =>
    cekmeceli && !acik && !bulda && (
      <div className="kb-yigin cam kb-cekmece">
        <button className="kb-d" aria-label={n} aria-expanded={cekmece === yan} onClick={() => setCekmeceSecik(cekmece === yan ? null : { yan, k: cekmeceK })}>
          <Ico n={i} s={20} />
        </button>
      </div>
    )
  return (
    <>
    {/* Windows'ta pencere düğmeleri klasik yerinde, sağ üstte; fare gelince belirir */}
    {windows && <div className="win-ust"><WinDugme /></div>}
    {/* İKİNCİ SATIR: öndeki pencerenin işlevleri, çubuğun hemen üstünde ortalı ya da ekranın üstünde sağda. Kutusuzken sayfanın renginde, kutuluyken çubuğun rengindedir */}
    {cekmeceli && cekmece && !acik && (
      <div className="kbu kb-ust kb-iki kb-cekme k-grup" {...cubukNitelik(ayar.cubukRenk)} style={stil} role="toolbar" aria-label={cekmece === 'sol' ? 'Pencerenin işlevleri' : 'Kısayollar'} data-yan={cekmece}>
        {cekmece === 'sol' ? (orta.length > 0 ? <div className="kb-yigin cam kb-kisa">{orta}</div> : null) : <>{yanBolum(false)}{yanBolum(true)}{oklar}{medya}</>}
      </div>
    )}
    {ustte && !cekmeceli && (
      <div className={'kbu kb-ust k-' + ayar.islevKutu + (acik ? ' menude' : '') + (enUstte ? '' : ' kb-iki') + (ceken ? ' ceker' : '') + (sekmeli ? ' sekmeli' : '') + (masaustu ? ' masa' : '')} {...(ayar.islevKutu !== 'yok' && cubukNitelik(ayar.cubukRenk))} style={stil} role="toolbar" aria-label={acik ? 'Menünün işlevleri' : 'Pencerenin işlevleri'}>
        <div className="kb-iki-yan">
        {sekmeli && (
          <nav className={'kb-ust-sol' + (enUstte ? '' : ' kb-yigin cam')} aria-label={ayar.ustSekme === 'alan' ? 'Alanlar' : 'Pencereler'}>
            {(ayar.ustSekme === 'alan' ? s.alanlar.map((y) => ({ id: y.id, ad: y.ad, on: y.id === s.alan, go: () => d({ t: 'alan', id: y.id }) })) : kilitliMi(s, s.alan) ? [] : vis(s.st).map((p) => ({ id: p.id, ad: barAdi(p), on: p.id === s.st.act, go: () => d({ t: 'focus', id: p.id }) }))).map((y) => (
              <button key={y.id} aria-current={y.on || undefined} onClick={y.go} ref={y.on ? gorunsun : undefined}>{y.ad}</button>
            ))}
          </nav>
        )}
        </div>
        {islevler}
      </div>
    )}
    <header ref={setKok} {...cubukNitelik(ayar.cubukRenk)} className={'kbu' + (masaustu ? ' masa' : '') + (ceken ? ' ceker' : '')} style={stil} data-tauri-drag-region>
      {/* kabuğun kendi penceresi: çubukla aynı hizada, sol kenarda; yalnız fare oraya gelince belirir. Mac'inkiler de sol üstte (mac.rs) */}
      {masaustu && ayar.alt && (
        <div className={'kb-isik cam' + (windows ? ' win' : '')}>
          {windows ? <WinDugme /> : ([['kapat', 'Pencereyi kapat'], ['kucult', 'Küçült'], ['buyut', 'Tam ekran']] as const).map(([k, n]) => (
            <button key={k} className={k} onClick={() => pencereDugme(k)} aria-label={n} />
          ))}
        </div>
      )}
      {/* sol: her yerde aynı duranlar */}
      <div className="kb-yan">
        {yanBolum(false)}
      </div>
      {ceken && cekilen && (
        <div className="kb-cek cam" style={{ left: ceken.x / cssOlcek(), top: ceken.y / cssOlcek() }}>
          <KomIko k={cekilen} i={ayar.ikonlar[cekilen.id]} logosuz={logosuz} />
          <span>{cekilen.n}</span>
        </div>
      )}

      {cekmeceDugme('sol', 'Pencerenin işlevleri', 'sliders-horizontal')}

      {/* orta, tek parça: yenile · ad · kapat · liste. Kapat ve yenile fare gelince; yerleri hep ayrılı, ad kaymaz */}
      <div className={'kb-orta cam' + (bulda ? ' on' : '')} data-kb="menu" {...kaydirma} onClickCapture={(e) => kucukMu() && (e.stopPropagation(), buyut())}>
        {bulda ? (
          <Bul key={cur.id} p={cur} kapat={() => setBulAcik(null)} />
        ) : acik && cur && !ses.yazi ? (
          // MENÜ AÇIKKEN: adı zaten listede ve yazı alanındadır; burada yalnız seçilenin nerede açılacağı durur. Seçili olana basmak menüyü kapatır
          <div className="kb-yersec" role="radiogroup" aria-label="Nerede açılsın">
            <button role="radio" aria-checked={!yeni} onClick={() => (yeni ? panelAc('sekme') : kapat())} aria-label="Bu pencere">Bu</button>
            <button role="radio" aria-checked={yeni} onClick={() => (yeni ? kapat() : yeniAc())} aria-label="Yeni pencere">Yeni</button>
          </div>
        ) : (
          <>
            {/* sol: öndeki uygulamanın görünümü ve kendi işlevleri. Yeri hep durur: ad adanın ortasında kalır */}
            <div className="kb-son">
              {ada('uyg') ? (
                <button className="kb-d" onClick={bolumAc('sayfak')} aria-label="Bu pencere" aria-expanded={bolumde('sayfak')} data-kb="uyg" data-cift="uyg" data-cift-ad="İki çizgi">
                  <Ico n="cizgi-2" s={20} />
                </button>
              ) : (
                <span className="kb-yer" />
              )}
            </div>
            {/* sekme tek parçadır: yenile · ad · kapat. Menü açılınca da değişmez: yazı alanı menünün üstündedir (Panel.tsx) */}
            <div className="kb-parca" ref={parca} style={{ '--yan': cur ? `${44 * Math.max(ayar.adaSol.length, ayar.adaSag.length)}px` : '0px' } as CSSProperties}>
              {cur && <span className="kb-adyan">{ayar.adaSol.map((id) => cubukDugme(id, true, true))}</span>}
              <button className="kb-ad" onClick={bolumAc('sekme')} onPointerDown={cur?.kind === 'mac' ? (e) => cekBasla(e, cur.id) : undefined} aria-label="Ara, adres yaz ya da bir şey aç (⌘K)" aria-expanded={bolumde('sekme')} data-cift="sekme" data-cift-ad="Pencerenin adı">
                {ses.yazi ? (
                  <span className="n" role="status">{ses.yazi}</span>
                ) : okYaz ? (
                  <span className="n" role="status">{okAd}</span>
                ) : cur && x ? (
                  <>
                    {/* ikon ve firmanın adı ayardan: Görünüm › Çubuk */}
                    {(ayar.ikon === 'hep' || (ayar.ikon === 'proje' && projede(cur))) && (cur.kind === 'web' && !cur.gizli ? <SiteIko key={cur.ref} url={cur.ref} yoksa={<YaziIko n="globe" />} /> : <PanoIko p={cur} boy={20} yoksa={(n) => <YaziIko n={n} />} />)}
                    <span className={'kb-adlar f-' + ayar.firmaYer}>
                      <span className="n">{barAdi(cur)}</span>
                      {ayar.firmaYer !== 'yok' && alanAdi(cur) && alanAdi(cur) !== barAdi(cur) && <span className="kb-ait">{alanAdi(cur)}</span>}
                    </span>
                    {cur.gizli && <YaziIko n="gizli" />}
                    {ayar.sayi && <span className="kb-say">{s.st.panes.length}</span>}
                  </>
                ) : (
                  alanSimdi && (
                    <>
                      <AlanIsaret s={s} x={alanSimdi} />
                      <span className="n">{alanSimdi.ad}</span>
                    </>
                  )
                )}
              </button>
              {cur && <span className="kb-adyan sag">{ayar.adaSag.map((id) => cubukDugme(id, true, true))}</span>}
              <span className="kb-komsu sol" aria-hidden>{komsu(-1)?.ad}</span>
              <span className="kb-komsu sag" aria-hidden>{komsu(1)?.ad}</span>
            </div>
            <div className="kb-son">
              <button className="kb-d" onClick={() => (uzun.current ? (uzun.current = false) : bolumde('ac') ? kapat() : yeniAc())} aria-expanded={bolumde('ac')} aria-label={`Aç: yeni pencere. Oklar: ${okAd}`} data-kb="ac" {...bekle('mod')} {...basiliTut}>
                {/* okların neyin arasında gezdiği; menüde Yeni pencere seçiliyken artı */}
                <Ico n={acik ? 'yeni' : okIko} s={20} />
              </button>
            </div>
          </>
        )}
      </div>

      {cekmeceDugme('sag', 'Kısayollar', 'layout-grid')}

      {/* sağ: tek çift ok ; üstünde bekleyince o yöne kayar · sekmenin kısayolları (yeri değişmez, uymayan soluk durur) */}
      <div className="kb-yan sag">
        {oklar}
        {sagAltta && yanBolum(true)}
        {!ustte && islevler}
        {medya}
      </div>

      {acik && (
        <Panel
          {...ortak}
          sayfa={sayfa}
          yeni={yeni}
          ilkYazi={ilkYazi}
          acGit={acGit}
          acYer={acYer}
          ugrak={ugrak}
          setUgrak={setUgrak}
          setSayfa={setSayfa}
          alt={alt}
          setAlt={setAlt}
          yuva={enUstte ? yuva : null}
          yuvaEn={sagEn - gruplar - 12}
          simdi={!bos && sayfa === 'sekme' && web?.ref && web.ref !== BASLA ? web.ref : ''}
        />
      )}

      {/* alanda hiçbir şey yokken ortada arama */}
      {bosAlan && <div className="kb-bos" key={s.alan}><Bos kom={kom} odakla gizli={s.alanlar.some((x) => x.id === s.alan && (x.gizli || x.kilitli))} /></div>}
    </header>
    </>
  )
}
