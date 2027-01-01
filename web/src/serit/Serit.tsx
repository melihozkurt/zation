import { arkaYaz, durumYaz, malzemeYaz, useArka, useMalzeme, yeniMi, yeniPanel } from './durum.ts'
// Zation · Şerit. Açılan her şey TEK bir şeritte yan yana duran bir panodur.
// Üst çubuk Safari düzenindedir (Ust.tsx): geri / ileri, adres alanı (nerede olduğun; basınca açık panolar ve aç), düzenlenebilir düğmeler, ⋯ menü.
// Şeridin tek bir ölçeği vardır: Tam ekran → Şerit → Izgara → Liste. Adres alanındaki görünüm düğmesi, ⌥− / ⌥= ya da kıstırarak değişir.
// Kurallar model.ts içindedir; burası onları çizer.
import { canliMi } from './canli/sahne.ts'
import { Iz } from './canli/Iz.tsx'
import { termTemizle } from './Terminal.tsx'
import { Canli } from './canli/Canli.tsx'
import { KucukVideo } from './KucukVideo.tsx'
import { boslukGecis, boslukYaz, useBosluk } from './bosluk.ts'
import { useCallback, useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState, type CSSProperties, type MouseEvent, useSyncExternalStore } from 'react'
import type { Core } from '../core/wasm'
import { durumAc, durumSakla, loadBoy, saveAyar, saveBoy, type Boy } from './ayar.ts'
import { CtxMenu, type MenuAt } from './CtxMenu.tsx'
import { FIRMS } from './data.ts'
import { gorunenDurum, info, kilitliMi, reduce, tumPanolar, type Action } from './model.ts'
import { cubukYeri, macDinle, macSekmeler } from './macPencere.ts'
import { SeritOrtam, type Menu, FirmOrtam } from './ortam.ts'
import { Overview } from './Overview.tsx'
import { Strip } from './Strip.tsx'
import { Ust } from './Ust.tsx'
import { Kabuk } from './Kabuk.tsx'
import { useKabuk, kabukSimdi, cubukBoy } from './kabuk.ts'
import { Kilit } from './Kilit.tsx'
import type { Tema } from './tema.ts'
import { ayriSatirMi, ustSatirMi, telefonMu } from './cubukboy.ts'
import { medyaDinle } from './medyaOlay.ts'
import { arayuzYakin, cssOlcek, masaustu, webDinle, webTemizle } from './yerli.ts'
import { useSurukle } from './surukle.ts'

// Tam ekran → Şerit → Izgara → Liste: görünüm düğmesine bastıkça küçülür, son adımda sekme listesi açılır.
const SEVIYE: Boy[] = ['tam', 'serit', 'izgara', 'liste']

// Safari motoru (Mac uygulaması): bazı kurallar ona göre (Izgara'da çerçevelerin küçülmesi)
if (typeof navigator !== 'undefined' && /AppleWebKit/.test(navigator.userAgent) && !/Chrome|Chromium|Edg/.test(navigator.userAgent))
  document.documentElement.classList.add('webkit')
let sonAdim = 0

export function Serit({ core }: { core: Core }) {
  const [ham, d] = useReducer(reduce, undefined, durumAc)
  // ekrandaki her şey bunu görür: kilitli alanların içindekiler yoktur. Saklama ve sayfaların yaşaması `ham`dan
  const s = useMemo(() => gorunenDurum(ham), [ham])
  const [m, setM] = useState<MenuAt | null>(null)
  // açık sağ tık menüsünde Esc yalnız onu kapatır, altındaki menü durur
  useEffect(() => {
    if (!m) return
    const f = (e: KeyboardEvent) => e.key === 'Escape' && (e.stopImmediatePropagation(), e.preventDefault(), setM(null))
    window.addEventListener('keydown', f, true)
    return () => window.removeEventListener('keydown', f, true)
  }, [m])
  useEffect(() => durumYaz(s), [s])
  // masaüstü: web görünümlerinden gelen adres ve başlıkları al, kapanan panoların görünümlerini kapat
  useEffect(() => (masaustu ? webDinle(d) : undefined), [])
  useEffect(medyaDinle, [])
  useEffect(() => {
    // bütün alanlardaki sekmeler yaşar; yalnız gerçekten kapananların görünümü ve penceresi kapanır
    const hepsi = tumPanolar(ham)
    if (masaustu) webTemizle(new Set(hepsi.map((p) => p.id)))
    macSekmeler(hepsi)
    // yalnız sekmeler değişince
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ham.st.panes, ham.alanlar])
  // şeridin boyu: hepsi aynı şerit, yalnız ölçeği ve dizilişi değişir
  const [boyRaw, setBoyRaw] = useState<Boy>(loadBoy)
  const kb = useKabuk()
  const boy: Boy = kb.acik ? 'serit' : boyRaw
  const seviye = SEVIYE.indexOf(boy)
  const olcek = useCallback((n: number) => {
    // kabukta tek görünüm var (Yan yana): büyüklüğü sekmenin boyu belirler, bütün sekmeler Sekmeler listesindedir
    const b = kabukSimdi().acik ? 'serit' : SEVIYE[Math.max(0, Math.min(SEVIYE.length - 1, n))]
    setBoyRaw(b)
    saveBoy(b)
  }, [])
  // Mac uygulamalarından gelenler; Tek sayfa'da elle küçültülen uygulama Yan yana'ya geçirir (olcek hiç değişmez)
  useEffect(() => (masaustu ? macDinle(d, () => olcek(SEVIYE.indexOf('serit'))) : undefined), [olcek])
  const [, setYeni] = useState(0)
  const menu = useCallback((e: MouseEvent, x: Menu) => {
    e.preventDefault()
    if (e.type !== 'click') return setM({ ...x, x: e.clientX, y: e.clientY })
    // bir düğmeden açılan menü: aynı basış onu kapatmasın, düğmenin altında dursun (klavyeyle basınca fare yeri yoktur)
    e.stopPropagation()
    const r = e.currentTarget.getBoundingClientRect()
    setM({ ...x, x: r.left, y: r.bottom + 4 })
  }, [])
  // "+" ile açılan panelden seçilen her şey yeni sekmede açılır (bulunulan sekme değişmez)
  const ortam = useMemo(() => ({ d: (a: Action) => d(a.t === 'yerine' && a.yeni === undefined && yeniMi() ? { ...a, yeni: true } : a), core, menu }), [core, menu])
  useSurukle(d)

  useEffect(() => saveAyar(s.ay), [s.ay])
  // kapatılanlardan süresi dolanlar uygulama açıkken de düşer
  useEffect(() => {
    const t = setInterval(() => (d({ t: 'kapaliTemizle' }), d({ t: 'topla', simdi: Date.now() })), 6e5)
    return () => clearInterval(t)
  }, [d])
  // bakılan pencerenin zamanı yazılır, uzun süredir bakılmayanlar toplanır
  useEffect(() => d({ t: 'topla', simdi: Date.now() }), [d, s.st.act, s.alan, s.ay.toplaGun])
  // kaldığı yerden açılsın: değişiklikten kısa süre sonra ve pencere kapanırken saklanır
  const guncel = useRef(ham)
  useEffect(() => {
    guncel.current = ham
    const t = setTimeout(() => durumSakla(ham), 400)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ham.st, ham.alanlar, ham.alan, ham.firm, ham.kapali])
  useEffect(() => {
    const yaz = () => durumSakla(guncel.current)
    window.addEventListener('pagehide', yaz)
    return () => window.removeEventListener('pagehide', yaz)
  }, [])
  // tema: alanın kendi teması varsa ve ayar açıksa o, yoksa genel tema
  const arka = useArka()
  const malzeme = useMalzeme()
  const alan = s.alanlar.find((x) => x.id === s.alan)
  const alanTema = kb.alanTema ? alan?.tema : undefined
  const tema: Tema = alanTema ?? { arka, malzeme, mod: s.ay.mod }
  const temaYaz = (x: Partial<Tema>) => {
    if (alan && alanTema) return d({ t: 'alanTema', id: alan.id, tema: { ...alanTema, ...x } })
    if (x.arka) arkaYaz(x.arka)
    if (x.malzeme) malzemeYaz(x.malzeme)
    if (x.mod) d({ t: 'mod', v: x.mod })
  }
  useLayoutEffect(() => {
    document.documentElement.dataset.mod = tema.mod
  }, [tema.mod])
  useLayoutEffect(() => arayuzYakin(kb.yakin), [kb.yakin])

  // Çift tıklama: Şerit'te bir panonun adına (ya da üst bandın boş yerine) çift tıklayınca o pano tam ekran olur;
  // tam ekranda üst bandın boş yerine çift tıklayınca Şerit'e dönülür. Adanın, menülerin ve düğmelerin içi sayılmaz.
  useEffect(() => {
    const cift = (e: globalThis.MouseEvent) => {
      const t = e.target as Element
      // düğmeye art arda basmak çift tıklama sayılmaz (soldaki menü düğmesi gibi)
      if (t.closest('button,a,.adr,.usol,.usag,.pop,.kb-yigin,.kb-orta,.kb-pop,.sayfa-yer,.etk-dg,input,textarea')) return
      const ad = t.closest<HTMLElement>('.etk-ad')
      // çubuğun bandı (altta ya da üstte)
      const ust = kabukSimdi().acik && kabukSimdi().alt ? e.clientY > window.innerHeight - (cubukBoy(kabukSimdi()).boy + 20) * cssOlcek() : e.clientY < 64 * cssOlcek()
      if (boy === 'serit' && (ad || ust)) {
        const id = ad?.closest<HTMLElement>('.pane')?.dataset.id
        if (id) d({ t: 'focus', id })
        olcek(SEVIYE.indexOf('tam'))
      } else if (boy === 'tam' && ust) olcek(SEVIYE.indexOf('serit'))
    }
    window.addEventListener('dblclick', cift)
    return () => window.removeEventListener('dblclick', cift)
  }, [boy, olcek])

  const cur = s.st.panes.find((p) => p.id === s.st.act)
  const ad = cur ? info(cur).n : ''
  useEffect(() => {
    document.title = ad ? `${ad} · Zation` : 'Zation'
  }, [ad])

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const k = e.key.toLocaleLowerCase('tr')
      // ⌘K ve ⌘L adres alanını açar: ara, adres yaz, açık panolar arasında geç
      if ((e.metaKey || e.ctrlKey) && (k === 'k' || k === 'l')) {
        e.preventDefault()
        d({ t: 'cmd' })
      } else if ((e.metaKey || e.ctrlKey) && k === 'ü') {
        e.preventDefault()
        d({ t: 'ov' })
      } else if (e.key === 'Escape') {
        setM(null)
        d({ t: 'esc' })
      }
    }
    // boş bir yere tıklanınca sağ tık menüsü, seçici ve yardımcı kutusu kapanır
    const click = (e: globalThis.MouseEvent) => {
      setM(null)
      if (e.target instanceof Element && e.target.isConnected && !e.target.closest('.pop,.cbox,.ctx,.kbu,button,[role=button],input,textarea,label,a')) d({ t: 'dismiss' })
    }
    // adres listesi açıkken: listenin ve adres alanının dışına basılınca (pano içindeki bir düğme dahil) kapanır
    const bas = (e: PointerEvent) => {
      if (e.target instanceof Element && !e.target.closest('.adr,.pop,.cbox,.ctx,.sayfa-yer,.usag,.kbu')) d({ t: 'dismiss' })
    }
    // web sayfasının içine tıklamak belgeye ulaşmaz; pencere odağı sayfaya geçince de kapanır
    const odak = () => setTimeout(() => document.activeElement?.tagName === 'IFRAME' && d({ t: 'dismiss' }), 0)
    document.addEventListener('pointerdown', bas)
    window.addEventListener('blur', odak)
    // boy değişince sondaki boşluk ve seçicinin yeri yeniden hesaplanır
    const resize = () => setYeni((n) => n + 1)
    document.addEventListener('keydown', key)
    document.addEventListener('click', click)
    window.addEventListener('resize', resize)
    return () => {
      document.removeEventListener('keydown', key)
      document.removeEventListener('click', click)
      document.removeEventListener('pointerdown', bas)
      window.removeEventListener('blur', odak)
      window.removeEventListener('resize', resize)
    }
  }, [])

  // ⌥− küçültür, ⌥= büyütür; trackpad'de kıstırma da aynı işi yapar
  useEffect(() => {
    let birikim = 0
    const key = (e: KeyboardEvent) => {
      if (!e.altKey || e.metaKey || e.ctrlKey) return
      if (e.code === 'Minus') olcek(seviye + 1)
      else if (e.code === 'Equal') olcek(seviye - 1)
      else return
      e.preventDefault()
    }
    const wheel = (e: WheelEvent) => {
      // kıstırma tarayıcıya ctrl + tekerlek olarak gelir
      if (!e.ctrlKey) return
      e.preventDefault()
      // bir kıstırma bir adım: adımdan sonra kısa bir süre beklenir
      if (Date.now() - sonAdim < 450) return
      birikim += e.deltaY
      if (Math.abs(birikim) < 40) return
      olcek(seviye + (birikim > 0 ? 1 : -1))
      birikim = 0
      sonAdim = Date.now()
    }
    document.addEventListener('keydown', key)
    window.addEventListener('wheel', wheel, { passive: false })
    return () => {
      document.removeEventListener('keydown', key)
      window.removeEventListener('wheel', wheel)
    }
  }, [seviye, olcek])

  // çubuğun vurgusu açık panonun alanından gelir
  const af = FIRMS[cur ? cur.fm : s.firm]
  const kabuk = kb.acik
  const alt = kabuk && kb.alt
  const bosluk = useBosluk()
  // boşluktayken pencere değiştirmek ya da yenisini açmak pencerelere döndürür; alan değiştirmek arka planında bırakır
  const onde = useRef({ alan: s.alan, act: s.st.act })
  useEffect(() => {
    const o = onde.current
    onde.current = { alan: s.alan, act: s.st.act }
    if (o.alan !== s.alan) boslukGecis()
    else if (o.act !== s.st.act) boslukYaz(false)
  }, [s.alan, s.st.act])
  // kapanan terminal penceresinin kabuğu da biter
  useEffect(() => {
    if (masaustu) termTemizle(new Set(tumPanolar(s).map((p) => p.id)))
  }, [s])
  // telefon boyuna geçince satırın yeri değişir
  useSyncExternalStore(
    (f) => {
      const m = matchMedia('(max-width: 760px)')
      m.addEventListener('change', f)
      return () => m.removeEventListener('change', f)
    },
    telefonMu,
  )
  // Mac: pencere düğmelerinin hizası çubuğun yerine göre değişir
  useEffect(() => cubukYeri(alt), [alt])
  return (
    <SeritOrtam.Provider value={ortam}>
      <FirmOrtam.Provider value={s.firms}>
      <div className={'app ' + boy + ' arka-' + tema.arka + ' malzeme-' + tema.malzeme + (kabuk ? ' kabuk' : '') + (alt ? ' alt' : '') + (ustSatirMi(kb) ? ' ust-satir' : ayriSatirMi(kb) ? ' iki-satir' : '') + ' cubuk-' + kb.cubukBoyu + ' menu-' + kb.menuBoy + (kb.islevIkon ? ' islev-ikon' : '') + (bosluk ? ' bosluk' : '')} style={{ '--acc': af.c, '--on': af.on, '--cb-h': cubukBoy(kb).boy + 'px' } as CSSProperties}>
        {/* ilmeği olmayan arka planda boşlukta fare ışık izi bırakır */}
        <div className="zemin" aria-hidden><Canli arka={tema.arka} />{bosluk && (!canliMi(tema.arka) || tema.arka === 'kizil') && <Iz />}</div>
        <KucukVideo />
        {/* çubuk alttayken üstte ince boş şerit: pencere buradan tutulup taşınır, Mac düğmeleri burada belirir */}
        {alt && (
          <div
            className={'kb-tut' + (masaustu ? ' masa' : '')}
            data-tauri-drag-region
            onWheel={(e) => {
              // boşluktan da kaydırılır: şerit parmağı izler (dikey hareket de yana kaydırır)
              const st = document.querySelector('.strip')
              if (st && !e.ctrlKey) st.scrollLeft += Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
            }}
          />
        )}
        {kabuk ? <Kabuk s={s} tema={tema} temaYaz={temaYaz} /> : <Ust s={s} seviye={seviye} olcek={olcek} />}
        {alan && kilitliMi(s) ? <Kilit key={alan.id} alan={alan} sor={s.kilitSor ?? 0} /> : <Strip
          s={s}
          gir={(id) => {
            if (id) d({ t: 'focus', id })
            else {
              // boş sekme açılmaz: üstteki panel açılır, seçilen şey yeni sekme olur
              yeniPanel(d, false)
            }
            olcek(SEVIYE.indexOf('tam'))
          }}
        />}
        {s.ov && <Overview s={s} />}
        {m && <CtxMenu s={s} m={m} />}
      </div>
      </FirmOrtam.Provider>
    </SeritOrtam.Provider>
  )
}
