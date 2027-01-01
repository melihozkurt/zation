import { yeniPanel } from './durum.ts'
import { boslukCek } from './bosluk.ts'
// ŞERİT: panolar tek sırada, yan yana; üst üste binmez. Yatay kayar, bırakınca en yakın panonun başına oturur.
import { Ico } from './Ico.tsx'
import { useCallback, useEffect, useLayoutEffect, useRef } from 'react'
import { vis, type Bol, type Pane, type State } from './model.ts'
import { geriGit, geriOlur, ileriGit, ileriOlur } from './gecmis.ts'
import { useSerit } from './ortam.ts'
import { BolmeView, PaneView } from './Pane.tsx'
import { Empty } from './parca.tsx'
import { canli, kids } from './surukle.ts'
import { cssOlcek } from './yerli.ts'

/** gir: Izgara'da bir panoya (ya da "+" kutusuna) basınca tam ekrana geçilir. */
export function Strip({ s, gir }: { s: State; gir: (id: string | null) => void }) {
  const { d } = useSerit()
  const el = useRef<HTMLElement>(null)
  const sp = useRef<HTMLDivElement>(null)
  const tm = useRef(0)
  const v = vis(s.st)
  // bölmeler tek kutu olarak çizilir: a'nın yerinde a ile b, b'nin kendi yeri atlanır
  const parcalar: ({ p: Pane } | { x: Bol; a: Pane; b: Pane })[] = []
  const atla = new Set<string>()
  for (const p of v) {
    if (atla.has(p.id)) continue
    const x = s.st.bol?.find((y) => y.a === p.id)
    const b = x && v.find((q) => q.id === x.b)
    if (x && b) {
      parcalar.push({ x, a: p, b })
      atla.add(b.id)
    } else parcalar.push({ p })
  }
  // Sabitlenenler kenara toplanır: sola sabitlenenler en başa, sağa sabitlenenler en sona (kendi sıralarıyla)
  const yapisOf = (x: (typeof parcalar)[number]) => ('p' in x ? x.p : x.a).yapis
  const sirali = [...parcalar.filter((x) => yapisOf(x) === 'sol'), ...parcalar.filter((x) => !yapisOf(x)), ...parcalar.filter((x) => yapisOf(x) === 'sag')]
  const yapisAnahtar = sirali.map((x) => ('p' in x ? x.p.id + x.p.w + x.p.yapis : x.a.id + x.a.w + x.a.yapis)).join()

  // Sabitlenenler her zaman kenarda durur (sola sabitlenen solda, sağa sabitlenen sağda), öbürleri altından geçer. CSS'in sticky'si taşan şeritte yalnız ilk ekran boyunca çalışır, o yüzden
  // kaydırmayı izleyip kaydırarak (transform) tutarız. Birden çoğu yan yana durur: her biri öncekilerin genişliği kadar içeride.
  useLayoutEffect(() => {
    const st = el.current
    if (!st) return
    let kare = 0
    const diz = () => {
      kare = 0
      const sol = [...st.querySelectorAll<HTMLElement>(':scope > .yapis-sol')]
      const sag = [...st.querySelectorAll<HTMLElement>(':scope > .yapis-sag')]
      if (st.closest('.app.izgara')) {
        for (const n of [...sol, ...sag]) n.style.transform = ''
        return
      }
      const cs = getComputedStyle(st)
      const bosluk = parseFloat(cs.columnGap) || 0
      // kenar payı: şeridin iç boşluğu değil (o, ilk panonun ortaya gelebilmesi için büyük); kabukta --g, Şerit'te 14, ötekilerde 0
      const ps = st.closest('.app.serit') ? parseFloat(cs.getPropertyValue('--g')) || 14 : 0
      const pd = ps
      const sl = st.scrollLeft
      let x = ps
      for (const n of sol) {
        const dogal = n.offsetLeft - sl
        n.style.transform = dogal !== x ? `translateX(${x - dogal}px)` : ''
        x += n.offsetWidth + bosluk
      }
      x = st.clientWidth - pd
      for (const n of sag.reverse()) {
        const dogal = n.offsetLeft - sl + n.offsetWidth
        n.style.transform = dogal !== x ? `translateX(${x - dogal}px)` : ''
        x -= n.offsetWidth + bosluk
      }
    }
    const iste = () => {
      if (!kare) kare = requestAnimationFrame(diz)
    }
    diz()
    // kaydırmada beklemeden, aynı karede dizilir: bir kare geç kalırsa sabitler titrer ve içlerindeki uygulama oynamış sayılır
    st.addEventListener('scroll', diz, { passive: true })
    const ro = new ResizeObserver(iste)
    ro.observe(st)
    st.querySelectorAll(':scope > .yapis-sol, :scope > .yapis-sag').forEach((n) => ro.observe(n))
    return () => {
      st.removeEventListener('scroll', diz)
      ro.disconnect()
      cancelAnimationFrame(kare)
    }
  }, [yapisAnahtar])

  // kenarlardaki boşluk. Şerit'te panolar ortada durur: ilk ve son pano da ortaya gelebilsin diye
  // başta ve sonda yarım ekranlık boşluk kalır. Tam ekranda son pano şeridin başına oturabilsin diye sonda boşluk kalır.
  const kenar = useCallback(() => {
    const e = el.current
    if (!e || !sp.current) return
    const ps = kids(e)
    const first = ps[0]
    const last = ps[ps.length - 1]
    if (orta(e)) {
      const pad = 14
      e.style.paddingLeft = (first ? Math.max(pad, (e.clientWidth - first.offsetWidth) / 2) : pad) + 'px'
      sp.current.style.width = (last ? Math.max(0, (e.clientWidth - last.offsetWidth) / 2 - pad - 14) : 0) + 'px'
    } else {
      e.style.paddingLeft = ''
      sp.current.style.width = (last ? Math.max(0, e.clientWidth - last.offsetWidth) : 0) + 'px'
    }
  }, [])
  // şeridin gerçek boyu: Küçük ve Izgara'da panolar bu boyun küçültülmüş hâlidir (oranları korunur).
  // Panoların eni bundan gelir: kenar boşluğu hep bundan sonra ölçülür, yoksa ilk işlemde düzelir ve her şey yana kayardı
  useLayoutEffect(() => {
    const e = el.current
    if (!e) return
    const yaz = () => {
      e.style.setProperty('--vw', e.clientWidth + 'px')
      e.style.setProperty('--vh', e.clientHeight + 'px')
      kenar()
    }
    yaz()
    const ro = new ResizeObserver(yaz)
    ro.observe(e)
    return () => ro.disconnect()
  }, [kenar])
  useLayoutEffect(kenar)
  // Şerit'te pano adları üst çubuğun hizasındadır: adaya (adres alanı ve araçlar) yaklaşan ad solar, üstüne gelince kaybolur.
  // Ortadaki panonun adı zaten adanın içinde yazar.
  useEffect(() => {
    const e = el.current
    if (!e) return
    let rq = 0
    const hesap = () => {
      rq = 0
      const app = e.closest('.app')
      const etks = e.querySelectorAll<HTMLElement>('.pane .etk')
      if (!app?.classList.contains('serit')) {
        etks.forEach((x) => ['--gor', '--olay', '--kay'].forEach((k) => x.style.removeProperty(k)))
        return
      }
      const adalar = [...(app.querySelectorAll<HTMLElement>('.bar.ust > .adr, .bar.ust > .ada-yan, .bar.ust .yigin') ?? [])].map((x) => x.getBoundingClientRect()).filter((r) => r.width > 0)
      const sol = e.getBoundingClientRect().left + 12
      etks.forEach((x) => {
        // pano soldan taşınca adı ekranın kenarında tutunur (panonun sağ ucunu geçmeden)
        const kutu = x.getBoundingClientRect()
        const ad = x.querySelector<HTMLElement>('.etk-ad')
        const aw = (ad?.offsetWidth ?? 0) * cssOlcek()
        const kay = Math.max(0, Math.min(sol - kutu.left, kutu.width - aw - 100))
        x.style.setProperty('--kay', kay / cssOlcek() + 'px')
        const r0 = ad?.getBoundingClientRect() ?? kutu
        const r = { left: r0.left - (parseFloat(x.style.getPropertyValue('--kay-onceki')) || 0) + kay, right: r0.right - (parseFloat(x.style.getPropertyValue('--kay-onceki')) || 0) + kay }
        x.style.setProperty('--kay-onceki', String(kay))
        let ara = Infinity
        for (const a of adalar) ara = Math.min(ara, Math.max(a.left - r.right, r.left - a.right))
        const g = Math.max(0, Math.min(1, (ara - 4) / 40))
        x.style.setProperty('--gor', g.toFixed(2))
        x.style.setProperty('--olay', g < 0.3 ? 'none' : 'auto')
      })
    }
    const iste = () => {
      if (!rq) rq = requestAnimationFrame(hesap)
    }
    iste()
    e.addEventListener('scroll', iste, { passive: true })
    window.addEventListener('resize', iste)
    const ro = new ResizeObserver(iste)
    ro.observe(e)
    return () => {
      cancelAnimationFrame(rq)
      e.removeEventListener('scroll', iste)
      window.removeEventListener('resize', iste)
      ro.disconnect()
    }
  })
  // Şerit'te pano adları yalnız fare üst alandayken (çubuğun hizası) görünür.
  useEffect(() => {
    const app = el.current?.closest('.app')
    if (!app) return
    const hareket = (m: MouseEvent) => app.classList.toggle('ust-fare', m.clientY < 64 * cssOlcek())
    const cik = () => app.classList.remove('ust-fare')
    window.addEventListener('mousemove', hareket, { passive: true })
    document.addEventListener('mouseleave', cik)
    return () => {
      window.removeEventListener('mousemove', hareket)
      document.removeEventListener('mouseleave', cik)
    }
  }, [])
  // bir panoya gidilince şerit oraya kayar; açılışta doğrudan orada durur (panolar yerleşirken kaymak yarıda kesilir, şerit başta kalırdı)
  const acilis = useRef(true)
  useLayoutEffect(() => {
    const e = el.current
    if (!e || !s.go) return
    const n = kids(e).find((c) => c.dataset.id === s.go?.id || !!c.dataset.ids?.split(' ').includes(s.go?.id ?? ''))
    canli.lock = Date.now() + 700
    if (!n) return
    // scrollTo'nun döndürdüğü değer etkiden dönmemeli: React onu temizlik işlevi sanır
    if (!acilis.current) return void e.scrollTo({ left: hedef(e, n), behavior: 'smooth' })
    e.scrollLeft = hedef(e, n)
    const t = setTimeout(() => {
      acilis.current = false
      e.scrollLeft = hedef(e, n)
    }, 60)
    return () => clearTimeout(t)
  }, [s.go])
  useEffect(() => () => clearTimeout(tm.current), [])
  // Kaydırma hareketleri. Şerit'te: şerit serbestçe kayar; en sağa gelip YENİ bir hareketle itmeye devam edince
  // "+" düğmesindeki halka dolar ve dolunca yeni sekme açılır (kayarak sona gelen hareketin süresi sayılmaz).
  // Tam ekranda: sekmeler arası geçiş ve yeni sekme yalnız en üstteki boş şeritte (üst çubuğun hizası) çalışır,
  // bir hareket bir sekme ilerletir. Sayfanın üzerinde yana kaydırmak web sekmesinde geri/ileri yapar.
  const anlik = useRef({ act: '', ids: [] as string[], web: false, pano: undefined as (typeof v)[number] | undefined })
  useEffect(() => {
    const pano = v.find((p) => p.id === s.st.act)
    anlik.current = { act: s.st.act ?? '', ids: v.map((p) => p.id), web: pano?.kind === 'web', pano }
  })
  const cek = useRef({ v: 0, kilit: 0, t: 0, son: 0, hazir: false, adim: 0, gecmis: 0 })
  useEffect(() => {
    const e = el.current
    if (!e) return
    const root = document.documentElement
    const c = cek.current
    const yaz = (n: number) => {
      root.style.setProperty('--cek', String(n))
      root.classList.toggle('cekiyor', n > 0)
    }
    const sifirla = () => {
      c.v = 0
      c.adim = 0
      c.gecmis = 0
      yaz(0)
    }
    const yeniSekme = (now: number) => {
      c.kilit = now + 1500
      c.hazir = false
      sifirla()
      // sona varıp itince: "+" gibi üstteki yeni sekme panelini açar
      yeniPanel(d, !!document.querySelector('.adr.on'))
    }
    const halka = (dx: number, now: number) => {
      if (!c.hazir || now < c.kilit) return
      // 150 px yatay kaydırmada dolar (eskiden 420'ydi); Şerit'te ve tam ekranda aynı
      c.v = Math.min(1, c.v + dx / 150)
      yaz(c.v)
      if (c.v >= 1) yeniSekme(now)
    }
    // parmakla: şeridin en başındayken sağa çekmek boşluğa doğru kaydırır
    let parmak: number | null = null
    const indi = (t: TouchEvent) => {
      parmak = e.scrollLeft <= 1 ? t.touches[0].clientX : null
    }
    const surdu = (t: TouchEvent) => {
      if (parmak === null) return
      boslukCek(t.touches[0].clientX - parmak)
      parmak = t.touches[0].clientX
    }
    e.addEventListener('touchstart', indi, { passive: true })
    e.addEventListener('touchmove', surdu, { passive: true })
    const wheel = (w: WheelEvent) => {
      const app = e.closest('.app')
      const tam = !!app?.classList.contains('tam')
      if (!tam && !app?.classList.contains('serit')) return
      // Şerit'te yalnız şeridin kendi tekerlek olayları sayılır
      if (!tam && !e.contains(w.target as Node)) return
      const dx = Math.abs(w.deltaX) >= Math.abs(w.deltaY) ? w.deltaX : w.shiftKey ? w.deltaY : 0
      const now = Date.now()
      // yeni bir hareket: son tekerlek olayından bu yana kısa bir ara verilmiş
      const yeniHareket = now - c.son > 160
      c.son = now
      clearTimeout(c.t)
      c.t = window.setTimeout(sifirla, 350)
      if (dx === 0) return
      if (tam) {
        w.preventDefault()
        // üst alan: üst çubuğun kendisi (açık menüler hariç) ya da şeridin üstündeki boşluk
        const t = w.target as Element
        const ust = (!!t.closest('.bar.ust') && !t.closest('.pop,.sayfa-yer')) || (w.clientY - e.getBoundingClientRect().top) / cssOlcek() < parseFloat(getComputedStyle(e).paddingTop)
        const { act, ids, web, pano } = anlik.current
        if (!ust) {
          // sayfanın üzerinde: web sekmesinde geri / ileri (bir hareket bir adım)
          if (!web || !pano || now < c.kilit) return
          c.gecmis += dx
          if (Math.abs(c.gecmis) > 120) {
            if (c.gecmis > 0 && ileriOlur(pano)) ileriGit(pano, d)
            else if (c.gecmis < 0 && geriOlur(pano)) geriGit(pano, d)
            c.kilit = now + 600
            c.gecmis = 0
          }
          return
        }
        const i = ids.indexOf(act)
        const sonda = i === ids.length - 1
        if (dx < 0 && c.v) sifirla()
        if (dx < 0 && i <= 0) return boslukCek(-dx)
        if (sonda && dx > 0) {
          if (yeniHareket) c.hazir = true
          return halka(dx, now)
        }
        if (now < c.kilit) return
        c.adim += dx
        if (Math.abs(c.adim) > 60) {
          const j = Math.max(0, Math.min(ids.length - 1, i + (c.adim > 0 ? 1 : -1)))
          c.adim = 0
          c.kilit = now + 450
          c.hazir = false
          if (j !== i) d({ t: 'focus', id: ids[j] })
        }
        return
      }
      // Şerit
      const sonda = e.scrollLeft + e.clientWidth >= e.scrollWidth - 2
      if (!sonda) c.hazir = false
      if (dx < 0) {
        sifirla()
        // en soldayken kaydırmayı sürdürmek pencereleri yana çeker
        if (e.scrollLeft <= 1) {
          w.preventDefault()
          boslukCek(-dx)
        }
        return
      }
      if (!sonda) return
      if (yeniHareket) c.hazir = true
      halka(dx, now)
    }
    // üst çubuktaki hareketler de gelsin diye uygulamanın kökünde dinlenir
    const kok = e.closest('.app') ?? e
    kok.addEventListener('wheel', wheel as EventListener, { passive: false })
    return () => {
      kok.removeEventListener('wheel', wheel as EventListener)
      e.removeEventListener('touchstart', indi)
      e.removeEventListener('touchmove', surdu)
      clearTimeout(c.t)
      yaz(0)
    }
  }, [d])
  // pencere boyu değişince panoların eni de değişir; açık pano yine şeridin başında dursun
  useEffect(() => {
    const yerles = () => {
      canli.lock = Date.now() + 400
      // kenar boşluğu bir kare sonra yeniden ölçülür, ortalamak onu bekler
      requestAnimationFrame(() => requestAnimationFrame(() => {
        const e = el.current
        const n = e && kids(e).find((c) => c.classList.contains('act') || !!c.querySelector(':scope > .pane.act'))
        if (e && n) e.scrollLeft = hedef(e, n)
      }))
    }
    window.addEventListener('resize', yerles)
    return () => window.removeEventListener('resize', yerles)
  }, [])

  // şerit kaydırılınca başa oturan pano "açık pano" sayılır; sekme çubuğu ona göre işaretlenir
  const onScroll = () => {
    if (Date.now() < canli.lock || canli.dg) return
    clearTimeout(tm.current)
    tm.current = window.setTimeout(() => {
      const e = el.current
      if (!e) return
      // etkin pano: Şerit'te ortaya en yakın olan, öbür görünümlerde başa en yakın olan
      const r = e.getBoundingClientRect()
      const o = orta(e)
      const x = o ? r.left + r.width / 2 : r.left
      let best: HTMLElement | null = null
      let bd = 1e9
      for (const n of kids(e)) {
        const q = n.getBoundingClientRect()
        const dd = Math.abs((o ? q.left + q.width / 2 : q.left) - x)
        if (dd < bd) {
          bd = dd
          best = n
        }
      }
      // bölmede açık olan yarı açık kalır
      if (best?.dataset.ids?.split(' ').includes(s.st.act ?? '')) return
      if (best?.dataset.id) d({ t: 'seen', id: best.dataset.id })
    }, 90)
  }

  return (
    <main
      className="strip"
      id="strip"
      ref={el}
      onScroll={onScroll}
      onClick={(ev) => {
        // Izgara'da panonun içine değil kendisine basılır (içerik örtülü); etiketteki düğmeler kendi işini yapar
        const t = ev.target as Element
        if (!t.closest('.app.izgara') || t.closest('.etk')) return
        const n = t.closest<HTMLElement>('.pane')
        if (n?.dataset.id) gir(n.dataset.id)
      }}
    >
      {v.length === 0 && <Empty />}
      {sirali.map((x) =>
        'p' in x ? (
          <PaneView key={x.p.id} p={x.p} on={x.p.id === s.st.act} />
        ) : (
          <BolmeView key={x.a.id + '+' + x.b.id} x={x.x} a={x.a} b={x.b} act={s.st.act} />
        ),
      )}
      {/* Izgara'nın sonunda boş bir "+" kutusu: yeni sekme açar ve ona girer */}
      <button className="yeni-kutu" onClick={() => gir(null)} aria-label="Yeni pencere">
        <Ico n="plus" s={28} />
      </button>
      <div className="sp" ref={sp} />
    </main>
  )
}

/** Şerit görünümünde panolar ortada durur */
const orta = (e: HTMLElement): boolean => !!e.closest('.app.serit')
/** bir panoya gidilince şeridin kayacağı yer: Şerit'te pano ortaya, öbür görünümlerde başa gelir */
const hedef = (e: HTMLElement, n: HTMLElement): number => n.offsetLeft - e.offsetLeft - (orta(e) ? (e.clientWidth - n.offsetWidth) / 2 : 0)
