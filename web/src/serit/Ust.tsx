import { PanoIko } from './PanoIko.tsx'
import { ARKA_AD } from './tema.ts'
import { type Arka, arkaYaz, etiketYaz, genelAcKapa, genelSimdi, malzemeYaz, useMalzeme, useArka, yanYaz, genelTasi, katla, useEtiket, useGenel, useKatli, yeniBitir, yeniMi, yeniPanel } from './durum.ts'
// ÜST ÇUBUK (Safari düzeni): tek, sade bir çubuk.
//   Solda: geri / ileri.
//   Ortada: adres alanı. Nerede olduğunu yazar ("Pin · Stüdyo"). Basınca (ya da "+" ile) arama kutusu olur; altında
//           en üstte sabitlenenler (bütün alanlardan), sonra alan seçici (Stüdyo · Atölye · Hesap) ve seçilen alanın
//           açık panoları ve açılabilecek şeyleri çıkar. Alanın solundaki ikon, iOS Safari'deki sayfa menüsü gibi tek bir
//           menü açar: bağlantı ve paylaş, yakınlaştırma, sayfa araçları, pano eylemleri, gizlilik ve izinler, kapat.
//   Sağda: kullanıcının düzenlediği düğmeler (boşluk ve esnek boşluk dahil) ve ⋯ menü (görünüm, ikonlu kısayollar, renk).
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type DragEvent, type KeyboardEvent as TusOlayi, type ReactNode } from 'react'
import { SAYFA_OLAYI } from './ayar.ts'
import {
  KILITLI,
  OGELER,
  cikar,
  dizi,
  duzenSifirla,
  duzenYaz,
  fareDegistir,
  grupEkle,
  grupOf,
  grupSil,
  seffafDegistir,
  tasi,
  temizle,
  duzenSimdi,
  cubugaEkle,
  cubuktanCikar,
  ekliMi,
  kisaKok,
  useEkli,
  useDuzen,
  vardir,
  type Duzen,
  type Grup,
  type Oge,
  type Taraf,
  type Yer,
} from './cubuk.ts'
import { FIRMS, T, PT } from './data.ts'
import { Ico } from './Ico.tsx'
import { useTusKip } from './kayit.ts'
import { AcOk, Satir } from './Liste.tsx'
import { AdGir } from './YerListe.tsx'
import { adSoruldu } from './klasor.ts'
import { alanKapali, tabItems, BASLA, MODS, SEARCH, WI, WN, YAPIS_AD, YAPIS_IC, bolOf, cmdItems, devOf, host, info, vis, type Action, type Pane, type State } from './model.ts'
import { useSerit, type MenuOge } from './ortam.ts'
import { Sq } from './parca.tsx'
import { PickBody } from './Picker.tsx'
import { bolumGorSifirla } from './bolum.ts'
import { Indirilenler } from './Izler.tsx'
import { Tarayici } from './Tarayici.tsx'
import { boylar, kabukYaz } from './kabuk.ts'
import { CEVIRI, linkOf, sayfadaBul, yazdirSayfa, yenile, yenilenir } from './sayfa.ts'
import { Uygulamalar } from './Uygulamalar.tsx'
import { uygAc, useUygulamalar } from './uygulamalar.ts'
import { yerAdi, ONERI, grubaAcKapa, gruptaMi, useYerimi, yerimindeMi } from './yerimi.ts'
import { geriGit, geriOlur, ileriGit, ileriOlur, useGecmis } from './gecmis.ts'
import { cssOlcek, resimAbone, resimOku, yapisEylem } from './yerli.ts'
import qrcode from 'qrcode-generator'

type Acik = 'sayfa' | 'duzen' | null
export type Durum = { mik: boolean; kam: boolean; konum: boolean; cerez: boolean; acilir: boolean }
const KAPALI: Durum = { mik: false, kam: false, konum: false, cerez: true, acilir: false }
// izin göstergesinde sayılmayan site ayarları
const SITE_AYAR: [keyof Durum, string, string][] = [
  ['cerez', 'cerez', 'Çerezler'],
  ['acilir', 'external-link', 'Açılır pencereler'],
]
// seçili sekmenin boyutları; "Tam" boyut yok, ekranı doldurmak görünümün işi (Tam ekran)
const DURUM: [keyof Durum, string, string][] = [
  ['mik', 'mic', 'Mikrofon'],
  ['kam', 'camera', 'Kamera'],
  ['konum', 'map-pin', 'Konum'],
]

/** Şeridin ölçeği, büyükten küçüğe: Tam ekran, Şerit, Izgara, Liste. İlk üçü aynı şerittir. */
const OLCEK: [string, string][] = [
  ['gor-tam', 'Tek sayfa'],
  ['gor-serit', 'Yan yana'],
  ['gor-izgara', 'Hepsi'],
  ['gor-ana', 'Ana sayfa'],
]
const LISTE = 3

type UstProps = { s: State; seviye: number; olcek: (n: number) => void }

export function Ust({ s, seviye, olcek }: UstProps) {
  const { d } = useSerit()
  // görünüm değişince ad yazılmaz: düğmenin ikonu zaten değişiyor
  const [secik, setAcik] = useState<Acik>(null)
  // sayfa menüsü bir pano etiketinden açıldıysa onun altında durur; adres alanından açıldıysa null
  const [konum, setKonum] = useState<{ x: number; y: number } | null>(null)
  // izinler pano başınadır: adres alanında açık panonunkiler görünür
  const [izin, setIzin] = useState<Record<string, Durum>>({})
  const [not, setNot] = useState('')
  const st = s.st
  const cur = st.panes.find((p) => p.id === st.act)
  const gz = s.pk || s.cmd
  // adres listesi, yardımcı ya da genel bakış açılınca menüler kapanmış sayılır (araç çubuğu düzeni hariç)
  const acik: Acik = (gz || s.ask || s.ov) && secik !== 'duzen' ? null : secik
  const durum = (cur && izin[cur.id]) || KAPALI

  // menülerden biri açılınca adres listesi kapanır; adres listesi açılınca menüler kapanır
  const ac = (x: Acik) => {
    if (gz || s.ask) d({ t: 'dismiss' })
    setKonum(null)
    setAcik(acik === x ? null : x)
  }
  const kapat = () => setAcik(null)
  // dışarı tıklanınca ve Esc ile menüler kapanır
  useEffect(() => {
    if (!acik) return
    const click = (e: MouseEvent) => {
      // basılan öğe o sırada listeden kalkmış olabilir (eklenen düğme gibi): o zaman dışarı tıklama sayılmaz
      if (e.target instanceof Element && e.target.isConnected && !e.target.closest('.ustp,[data-ac]')) setAcik(null)
    }
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setAcik(null)
    document.addEventListener('click', click)
    document.addEventListener('keydown', key)
    return () => {
      document.removeEventListener('click', click)
      document.removeEventListener('keydown', key)
    }
  }, [acik])
  // pano etiketinden gelen istek: sayfa menüsü etiketin altında açılır (ekrandan taşmasın)
  useEffect(() => {
    const ac2 = (e: Event) => {
      const { x, y } = (e as CustomEvent<{ x: number; y: number }>).detail
      d({ t: 'dismiss' })
      const z = cssOlcek()
      setKonum({ x: Math.max(8, Math.min(x / z, window.innerWidth / z - 350)), y: Math.max(8, Math.min(y / z, window.innerHeight / z - 320)) })
      setAcik('sayfa')
    }
    window.addEventListener(SAYFA_OLAYI, ac2)
    return () => window.removeEventListener(SAYFA_OLAYI, ac2)
  }, [d])
  useEffect(() => {
    if (!not) return
    const t = setTimeout(() => setNot(''), 1800)
    return () => clearTimeout(t)
  }, [not])

  const kopyala = async (url: string, ne = 'Bağlantı') => {
    try {
      await navigator.clipboard.writeText(url)
      setNot(ne + ' kopyalandı')
    } catch {
      setNot('Kopyalanamadı: ' + url)
    }
  }
  /** Paylaş: tarayıcı paylaşma penceresi varsa o açılır, yoksa bağlantı kopyalanır. */
  const paylas = async (p: Pane) => {
    const url = linkOf(p)
    const nav = navigator as Navigator & {
      share?: (d: { title?: string; url?: string }) => Promise<void>
    }
    if (nav.share && /^https?:/.test(url)) {
      try {
        await nav.share({ title: info(p).n, url })
        return
      } catch {
        /* vazgeçildi ya da olmadı: kopyala */
      }
    }
    await kopyala(url)
  }
  return (
    <header className={'bar ust' + (acik === 'duzen' ? ' duz' : '')} data-tauri-drag-region>
      {/* sol boş kalır: adres alanı ortada dursun diye. İleri/geri adres alanının içinde. */}
      <div className="usol">
        {/* yan panel kalktı: uygulamanın sol menüsünü adadaki düğme açıp kapatır */}
      </div>

      <Adres
        s={s}
        seviye={seviye}
        olcek={olcek}
        cur={cur}
        durum={durum}
        setDurum={(x) => cur && setIzin({ ...izin, [cur.id]: x })}
        acik={acik}
        konum={konum}
        ac={ac}
        paylas={paylas}
        kopyala={kopyala}
        kapat={kapat}
        duzenle={() => ac('duzen')}
      />

      <div className="usag" />

      {seviye === LISTE && (
        // Liste görünümü: açık sekmelerin listesi (önizleme, ad, ×). Birine basınca Şerit'e dönülür, o sekme ortada
        <div className="lsy" role="region" aria-label="Açık pencereler">
          <SekmeListesi s={s} sec={() => olcek(1)} />
        </div>
      )}
      {acik === 'duzen' && <DuzenEditor s={s} kapat={kapat} />}
      {s.ask && <AskBox />}
      {not && (
        <div className="toast" role="status">
          {not}
        </div>
      )}
    </header>
  )
}

// ---- Adres alanı

type AdresProps = {
  s: State
  seviye: number
  olcek: (n: number) => void
  cur?: Pane
  durum: Durum
  setDurum: (x: Durum) => void
  acik: Acik
  ac: (x: Acik) => void
  paylas: (p: Pane) => Promise<void>
  kopyala: (u: string, ne?: string) => Promise<void>
  kapat: () => void
  konum: { x: number; y: number } | null
  duzenle: () => void
}

function Adres({ s, seviye, olcek, cur, durum, setDurum, acik, ac, paylas, kopyala, kapat, konum, duzenle }: AdresProps) {
  useGecmis()
  const { d } = useSerit()
  const gz = s.pk || s.cmd
  const x = cur ? info(cur) : null
  const on = DURUM.filter((k) => durum[k[0]])
  const web = cur?.kind === 'web' ? cur : null
  // panel kapanınca bir sonraki açılış yeniden bulunulan sekme içindir
  useEffect(() => {
    if (!gz) yeniBitir()
  }, [gz])
  const duzen = useDuzen()
  const yan = Math.max(duzen.ortaSol.length, duzen.ortaSag.length)
  const menu = cur && (
    <PanoMenu s={s} p={cur} durum={durum} setDurum={setDurum} paylas={paylas} kopyala={kopyala} kapat={kapat} seviye={seviye} olcek={olcek} duzenle={duzenle} />
  )
  const menuBtn = (
    <button
      key="menu"
      className={'adm' + (acik === 'sayfa' ? ' on' : '')}
      data-ac
      onClick={() => ac('sayfa')}
      disabled={!cur}
      aria-label="Sayfa menüsü"
      aria-expanded={acik === 'sayfa'}
    >
      {/* Safari'deki gibi iki çizgi: biri uzun, biri kısa */}
      <Ico n="cizgi-2" s={18} />
    </button>
  )
  /** Düzendeki bir öğeyi düğme olarak çizer. Mobilde yalnız geri, ≡, yenile ve "+" kalır (gerisi ≡ menüsünde). */
  const oge = (o: Oge, i: number) => {
    const k = o.k
    const sinif = 'adp' + (o.fare ? ' ad-hover' : '') + (['geri', 'menu', 'yenile', 'yeni'].includes(k) ? '' : ' m-gizle')
    if (k === 'menu') return menuBtn
    if (k === 'bosluk') return <span key={'b' + i} className="ad-bosluk" aria-hidden />
    const dugme = (n: string, ic: string, go: () => void, dis = false, ek = '') => (
      <button key={k} className={sinif + ek} disabled={dis} onClick={go} aria-label={n}>
        <Ico n={ic} s={18} />
      </button>
    )
    if (k.startsWith('kisa:')) {
      const [, kind, id] = k.split(':') as [string, 'tool' | 'proj', string, string?]
      const it = kisaOgesi(s, kind, id)
      if (!it) return null
      return dugme(it.n, it.i, () => d({ t: 'open', kind, ref: id }), false, it.open ? ' acik-kisa' : '')
    }
    switch (k) {
      case 'geri':
        return dugme('Geri', 'chevron-left', () => web && geriGit(web, d), !web || !geriOlur(web))
      case 'ileri':
        return dugme('İleri', 'chevron-right', () => web && ileriGit(web, d), !web || !ileriOlur(web))
      case 'boyut':
        return dugme(
          cur ? `Pencere boyutu: ${WN[cur.w]}` : 'Pencere boyutu',
          cur ? WI[cur.w] : 'square',
          () => cur && d({ t: 'ws', id: cur.id, w: boylar()[(boylar().indexOf(cur.w) + 1) % boylar().length] }),
          !cur,
          ' boy-yuva',
        )
      case 'bol': {
        // basıldıkça: altına yeni sekme → yan yana → bölmeyi kaldır (eski hâline döner)
        const b = cur ? bolOf(s.st, cur.id) : undefined
        const n = !b ? 'Yandakiyle alt alta' : b.yon === 'alt' ? 'Yan yana diz' : 'Bölmeyi kaldır'
        return dugme(n, !b ? 'bol-alt' : b.yon === 'alt' ? 'bol-yan' : 'bol-yok', () => cur && d(b?.yon === 'yan' ? { t: 'ayir', id: cur.id } : { t: 'bol', id: cur.id, yon: b ? 'yan' : 'alt' }), !cur)
      }
      case 'yapis':
        // kayarken solda ya da sağda durur (bölmedeyse kutu): sola → sağa → kaldır
        return dugme(YAPIS_AD[cur?.yapis ?? ''], YAPIS_IC[cur?.yapis ?? ''], () => cur && d(yapisEylem(cur.id)), !cur, cur?.yapis ? ' on' : '')
      case 'solmenu': {
        // yalnız uygulamalarda (araç, proje) bir anlamı var; ötekilerde görünmez
        if (!cur || (cur.kind !== 'tool' && cur.kind !== 'proj')) return null
        const ad = cur.menu === 'dar' ? 'Menüyü gizle' : cur.menu === 'gizli' ? 'Menüyü aç' : 'Menüyü daralt'
        return dugme(ad, cur.menu ? 'panel-left-dar' : 'panel-left', () => d({ t: 'menu', id: cur.id }))
      }
      case 'kapat':
        return dugme('Pencereyi kapat', 'x', () => cur && d({ t: 'close', id: cur.id }), !cur || cur.pin)
      case 'yenile':
        return dugme('Sayfayı yenile', 'rotate-cw', () => cur && yenile(cur), !cur || !yenilenir(cur))
      case 'gorunum':
        return dugme(`Görünüm: ${(OLCEK[seviye] ?? OLCEK[1])[1]}`, (OLCEK[seviye] ?? OLCEK[1])[0], () => olcek((seviye + 1) % OLCEK.length))
      case 'yeni':
        return (
          <button key={k} onClick={() => yeniPanel(d, gz)} className={sinif + ' yeni-halka'} aria-label="Yeni pencere">
            <Ico n="plus" s={18} />
          </button>
        )
      case 'paylas':
        return dugme('Paylaş', 'share', () => cur && void paylas(cur), !cur)
      case 'yardimci':
        return dugme('Yardımcı', 'sparkles', () => d({ t: 'ask' }))
      case 'geriac':
        return dugme('Kapatılanı geri aç', 'undo-2', () => d({ t: 'geriac' }), !alanKapali(s).length)
      case 'ana':
        return dugme('Ana sayfa', 'gor-ana', () => olcek(LISTE))
      case 'onceki':
      case 'sonraki': {
        // görünen sekmeler arasında bir sola / sağa
        const gorunen = s.st.panes.filter((p) => !p.min)
        const sira = gorunen.findIndex((p) => p.id === cur?.id)
        const hedef = gorunen[sira + (k === 'onceki' ? -1 : 1)]
        return dugme(OGELER[k].n, OGELER[k].i, () => hedef && d({ t: 'focus', id: hedef.id }), !hedef)
      }
    }
    return null
  }
  /** Bir yan grup: kendi cam hapı; şeffafsa camsız (boşluk gibi). Boş grup çizilmez. */
  // şeffaf grup camsızdır; boşsa yalnız bir boşluk (48) bırakır
  const grup = (g: Grup) =>
    (g.ogeler.length > 0 || g.seffaf) && (
      <div key={g.id} className={'ada-yan' + (g.seffaf ? ' seffaf' : ' cam') + (g.ogeler.length ? '' : ' bos')} aria-hidden={!g.ogeler.length || undefined}>
        {g.ogeler.map((o, i) => oge(o, i))}
      </div>
    )
  return (
    <>
    {/* çubuk düzenden çizilir (cubuk.ts): [sol] [ortaSol · ad · ortaSag] [sag]. Düzen editöründe sürükle-bırak ile değişir.
        Ortanın iki yanı eşit genişlikte tutulur: ad hep ortada kalır. "fare" öğeler yalnız fare çubuktayken görünür. */}
    {!gz && duzen.sol.map(grup)}
    <div className={'adr cam' + (gz ? ' on' : '')} style={{ '--yan': `${yan * 44}px` } as CSSProperties}>
      {!gz && <span className="orta-yan sol">{duzen.ortaSol.map((o, i) => oge(o, i))}</span>}
      {gz && menuBtn}
      {gz ? (
        <AdresListe s={s} cur={cur} kapat={kapat} kopyala={kopyala} />
      ) : (
        <button className="adt" onClick={() => d({ t: 'cmd' })} aria-label="Ara, adres yaz ya da bir şey aç (⌘K)">
          {x && cur ? (
            <>
              <span className="n">{x.n}</span>
              <span className="f">{alanAdi(cur) && `· ${alanAdi(cur)}`}</span>
            </>
          ) : (
            <span className="f">Ara ya da bir şey aç</span>
          )}
        </button>
      )}
      {on.length > 0 && (
        <span className="adz" aria-label={on.map((k) => k[2] + ' açık').join(', ')}>
          {on.map((k) => (
            <Ico key={k[0]} n={k[1]} s={14} />
          ))}
        </span>
      )}
      {!gz && (
        <span className="orta-yan sag">
          {duzen.ortaSag.map((o, i) => oge(o, i))}
          <button className="adp m-sekme" onClick={() => olcek(seviye === 2 ? 0 : 2)} aria-label={seviye === 2 ? 'Pencereye dön' : 'Tüm pencereler'}>
            <Ico n="copy" s={18} />
          </button>
        </span>
      )}
      {acik === 'sayfa' &&
        cur &&
        (konum ? (
          <div className="sayfa-yer" style={{ left: konum.x, top: konum.y, maxHeight: `calc(100vh - ${konum.y + 8}px)` }}>
            {menu}
          </div>
        ) : (
          menu
        ))}
    </div>
    {!gz && duzen.sag.map(grup)}
    </>
  )
}

type Satir = { k: string; i: string; resim?: string; n: string; sub: string; go: () => void }



/** Adres alanı açıkken: yazı kutusu ve altında liste.
 *  Boşken: sabitlenenler (bütün alanlardan), alan seçici, seçilen alanın açık panoları ve açılabilecek şeyleri.
 *  Yazınca: adres, arama ve eşleşen pano, araç, eylem. */
function AdresListe({ s, cur, kapat, kopyala }: { s: State; cur?: Pane; kapat: () => void; kopyala: (u: string) => Promise<void> }) {
  const { d, core } = useSerit()
  const [sec, setSec] = useState(0)
  const web = cur?.kind === 'web' && !yeniMi() ? cur : null
  // Safari gibi: açılınca bulunduğun yerin adresi ya da adı yazılı ve seçili gelir. Yazınca yerine geçer;
  // değiştirilmediği sürece arama sayılmaz, panel görünür.
  const [ilk] = useState(() => (web?.ref && web.ref !== BASLA ? web.ref : cur && !yeniMi() ? [info(cur).n, alanAdi(cur)].filter(Boolean).join(' · ') : ''))
  const girdi = useRef<HTMLInputElement>(null)
  const secildi = useRef(false)
  useEffect(() => {
    if (ilk) d({ t: 'q', q: ilk })
  }, [ilk, d])
  // yazı alana girdikten sonra bir kez seçilir
  useEffect(() => {
    if (!ilk || secildi.current || s.q !== ilk) return
    secildi.current = true
    girdi.current?.select()
  }, [s.q, ilk])
  const q = s.q === ilk ? '' : s.q.trim()
  const yer = useYerimi()
  const uygl = useUygulamalar()
  const satirlar = useMemo<Satir[]>(() => {
    if (!q) return []
    // yer imi bulunulan sekmenin yerine açılır (Safari gibi)
    const git = (url: string) => d({ t: 'yerine', kind: 'web', ref: url })
    const kind = core.classify(q)
    const o: Satir[] = []
    if (kind === 'url')
      o.push({
        k: 'url',
        i: 'globe',
        n: q,
        sub: yeniMi() ? 'Yeni sekmede aç' : 'Bu sekmede aç',
        go: () => git(q),
      })
    if (kind === 'internal') {
      const g = /^zation:g(o|ö)rev/i.test(q)
      o.push({
        k: 'int',
        i: g ? 'clipboard-list' : 'notebook-pen',
        n: g ? 'Görev listesi' : 'Not',
        sub: 'Yeni pano',
        go: () => d({ t: g ? 'tasks' : 'note' }),
      })
    }
    cmdItems(s).forEach((x, i) => o.push({ k: 'c' + i, i: x.i, n: x.n, sub: x.s, go: () => d(x.a) }))
    // Mac'teki uygulamalar: adın başından eşleşenler önce, en çok altı
    const kucuk = q.toLocaleLowerCase('tr')
    const basta = (n: string) => (n.toLocaleLowerCase('tr').startsWith(kucuk) ? 0 : 1)
    uygl.liste
      .filter((x) => x.ad.toLocaleLowerCase('tr').includes(kucuk))
      .sort((a, b) => basta(a.ad) - basta(b.ad))
      .slice(0, 6)
      .forEach((x) =>
        o.push({
          k: 'uyg' + x.yol,
          i: 'app-window',
          resim: x.ikon,
          n: x.ad,
          sub: uygl.acik.has(x.yol) ? 'Mac · açık' : 'Mac uygulaması',
          go: () => {
            uygAc(x.yol)
            kapat()
            d({ t: 'esc' })
          },
        }),
      )
    // Tarayıcı kısayolları: açıksa o sekmeye geçilir, değilse yeni sekmede açılır (aynı şey iki kez görünmez)
    const ql = q.toLocaleLowerCase('tr')
    const sade = (u: string) => u.replace(/\/+$/, '')
    for (const g of yer)
      for (const y of g.ogeler) {
        if (!y.n.toLocaleLowerCase('tr').includes(ql) && !y.url.toLowerCase().includes(ql)) continue
        const acik = s.st.panes.find((p) => p.kind === 'web' && p.ref && sade(p.ref) === sade(y.url))
        o.push({
          k: 'y' + y.id,
          i: 'star',
          n: y.n,
          sub: acik ? 'Açık · ona geç' : 'Tarayıcı · ' + g.ad,
          go: () => (acik ? d({ t: 'focus', id: acik.id }) : d({ t: 'web', url: y.url })),
        })
      }
    // geçmiş: açık olmayan, kısayol olmayan, daha önce gezilmiş adresler (gizli sekmeler hariç)
    const gorulen = new Set(o.map((x) => x.k))
    for (const p of [...s.st.panes, ...(s.kapali ?? [])])
      if (p.kind === 'web' && !p.gizli)
        for (const u of [...p.hist].reverse()) {
          if (!u || u === BASLA || gorulen.has('g' + u) || yerimindeMi(u) || !u.toLowerCase().includes(ql)) continue
          if (s.st.panes.some((x) => x.kind === 'web' && x.ref === u)) continue
          gorulen.add('g' + u)
          o.push({ k: 'g' + u, i: 'history', n: host(u).replace(/^www\./, ''), sub: 'Geçmiş · ' + u.replace(/^https?:\/\//, ''), go: () => d({ t: 'web', url: u }) })
        }
    // hazır site listesinden eşleşenler (kısayol değilse)
    for (const x of ONERI) {
      if (!x.n.toLocaleLowerCase('tr').includes(ql) || yerimindeMi(x.url)) continue
      o.push({ k: 'o' + x.url, i: 'globe', n: x.n, sub: 'Site · ' + x.d, go: () => d({ t: 'web', url: x.url }) })
    }
    // bulunduğun sayfanın komutları: "ekle", "gizli", "tam ekran"… yazınca çıkar
    if (cur)
      for (const x of sayfaKomutlari(s, cur, d, kopyala))
        if (x.n.toLocaleLowerCase('tr').includes(ql)) o.push({ k: 'sk' + x.n, i: x.i, n: x.n, sub: 'Bu sayfa · ' + info(cur).n, go: x.go })
    if (kind === 'search')
      o.push({
        k: 'ara',
        i: 'search',
        n: `“${q}” için ara`,
        sub: yeniMi() ? 'Google · yeni sekmede' : 'Google · bu sekmede',
        go: () => git(SEARCH + encodeURIComponent(q)),
      })
    return o
  }, [q, s, core, d, yer, cur, kopyala, uygl, kapat])
  const sel = Math.min(sec, Math.max(0, satirlar.length - 1))

  return (
    <>
      <input
        ref={girdi}
        className="adi"
        autoFocus
        value={s.q}
        placeholder={yeniMi() ? 'Yeni sekme: ara ya da adres yaz' : web?.ref && web.ref !== BASLA ? web.ref : 'Ara, adres yaz ya da bir şey aç'}
        aria-label="Ara ya da adres yaz"
        spellCheck={false}
        autoComplete="off"
        onChange={(e) => {
          setSec(0)
          d({ t: 'q', q: e.target.value })
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault()
            setSec((i) => Math.max(0, Math.min(satirlar.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1))))
          } else if (e.key === 'Enter') {
            e.preventDefault()
            satirlar[sel]?.go()
          }
        }}
      />
      {s.q && (
        <button
          className="adi-sil"
          aria-label="Temizle"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            d({ t: 'q', q: '' })
            girdi.current?.focus()
          }}
        >
          <Ico n="x" s={18} />
        </button>
      )}
      <div className="pop ustp gz" role="dialog" aria-label="Ara ve aç">
        {q ? (
          satirlar.length ? (
            satirlar.map((x, i) => (
              <button key={x.k} className={'pr' + (i === sel ? ' sel' : '')} onClick={x.go} onMouseEnter={() => setSec(i)}>
                {x.resim ? <img className="uyg-ik" src={x.resim} width={24} height={24} alt="" /> : <Ico n={x.i} s={18} />}
                <span className="n">{x.n}</span>
                <span className="s">{x.sub}</span>
              </button>
            ))
          ) : (
            <div className="note">Eşleşen bir şey yok.</div>
          )
        ) : (
          <Panel s={s} cur={cur} kapat={() => (kapat(), d({ t: 'esc' }))} />
        )}
      </div>
    </>
  )
}

/** Panoların düz listesi: basınca oraya gidilir; sağda durumu ve kapat. `alanli`: alan adı soluk yazılır. */
type SekGor = 'k' | 'l' | 'i'
const SEK_GOR: SekGor[] = ['k', 'l', 'i']
const SEK_GOR_AD = { k: ['Kart', 'gor-izgara'], l: ['Liste', 'gor-liste'], i: ['İkon', 'gor-ikon'] } as const

/** Kart görünümünde bir sekme: üstte ikon, ad ve ×; altında sayfanın son görüntüsü (yoksa büyük ikon). */
function SekmeKart({ p, on, alanli, cls, satir }: { p: Pane; on: boolean; alanli?: boolean; cls: string; satir: ReturnType<ReturnType<typeof useSirala>['satir']> }) {
  const { d } = useSerit()
  const x = info(p)
  const foto = useSyncExternalStore(resimAbone, () => resimOku(p.id))
  return (
    <div className={'skart' + (on ? ' on' : '') + (p.min ? ' mnz' : '') + cls} style={{ '--acc': FIRMS[p.fm].c } as CSSProperties} {...satir}>
      <div className="skart-bas">
        <Ico n={x.i} s={16} />
        <span className="n">{x.n}</span>
        {alanli && alanAdi(p) && <span className="alan">{alanAdi(p)}</span>}
        {!p.pin && (
          <button className="skart-x" onClick={() => d({ t: 'close', id: p.id })} aria-label={`${x.n} kapat`}>
            <Ico n="x" s={14} />
          </button>
        )}
      </div>
      <button className="skart-on" onClick={() => d({ t: 'focus', id: p.id })} aria-label={`${x.n} penceresine geç`}>
        {foto ? <img src={foto} alt="" draggable={false} /> : <Ico n={x.i} s={40} />}
      </button>
    </div>
  )
}

/** Liste görünümü: bütün açık sekmeler alt alta. Solda sayfanın küçük görüntüsü, yanında ad ve bölüm, sağda ×.
 *  Sürükleyerek sıralanır; en altta yeni sekme. */
export function SekmeListesi({ s, sec, yeniYok, secisiz, dar, gizle }: { /** başka yerde duran pencereler: burada yazılmaz */ gizle?: Set<string>; /** ikili görünüm: yalnız ikon ve ad */ dar?: boolean; s: State; sec: () => void; /** menüde: yalnız satırlar, menünün kendi kalıbıyla */ yeniYok?: boolean; /** öndeki pencere kalın yazılmaz (Yeni pencere seçili) */ secisiz?: boolean }) {
  const { d } = useSerit()
  const { satir, cls } = useSirala()
  const panes = vis(s.st)
  // "Yeni sekme" satırı ötekilerle aynı kalıpta
  const yeniDugme = (
    <button
      className="sl-yeni"
      onClick={() => {
        sec()
        yeniPanel(d, false)
      }}
    >
      <span className="sl-on">
        <Ico n="plus" s={22} />
      </span>
      <span className="sl-ad">
        <span className="n">Yeni pencere</span>
        <span className="alan">Site, uygulama, not…</span>
      </span>
    </button>
  )
  const satirlar = panes.map((p, i) => gizle?.has(p.id) ? null : <SekmeSatir key={p.id} p={p} sira={i + 1} on={!secisiz && p.id === s.st.act} cls={cls(p.id)} satir={satir(p.id)} sec={sec} sade={yeniYok} dar={dar} />)
  if (yeniYok) return s.st.groups.length ? <KlasorluListe s={s} satirlar={satirlar} /> : satirlar
  return (
    <div className="lsi sl">
      <div className="sl-bas">
        <b>Açık pencereler</b>
        <span className="c">{panes.length}</span>
      </div>
      <div className="sl-grp">
        {satirlar}
        {yeniDugme}
      </div>
    </div>
  )
}

/** Klasörün işleri: sağ tık */
// oxlint-disable-next-line react/only-export-components
export const klasorIsleri = (s: State, id: string, d: (a: Action) => void, adla?: () => void): MenuOge[] => {
  const uye = s.st.panes.filter((p) => p.grp === id && !p.pin)
  return [
    ...(adla ? [{ i: 'pencil', n: 'Adını değiştir', go: adla }] : []),
    { i: 'x', n: 'Klasörü dağıt (pencereler kalır)', go: () => d({ t: 'gx', g: id }) },
    null,
    { i: 'trash-2', n: 'İçindekileri kapat', sil: true, go: () => uye.forEach((p) => d({ t: 'close', id: p.id })) },
  ]
}
/** adı yazılan klasör; az önce açılanın adı kendiliğinden sorulur */
// oxlint-disable-next-line react/only-export-components
export function useKlasorAd(s: State): [string | null, (id: string | null) => void] {
  const [adla, setAdla] = useState<string | null>(null)
  useEffect(() => {
    // klasör az önce açıldı: adı bir kez sorulur
    // oxlint-disable-next-line react/set-state-in-effect
    if (adSoruldu()) setAdla('g' + s.st.gn)
  }, [s.st.gn])
  return [adla, setAdla]
}
/** PENCERE KLASÖRLERİ: adına basınca açılır ya da toplanır (toplanan pencereler şeritte de görünmez). Pencere satırı üstüne bırakılırsa içine girer. Yeni klasörün adı hemen yazılır */
function KlasorluListe({ s, satirlar }: { s: State; satirlar: ReactNode[] }) {
  const { d, menu } = useSerit()
  const [ustunde, setUstunde] = useState<string | null>(null)
  const [adla, setAdla] = useKlasorAd(s)
  const gorunen = vis(s.st)
  const satirOf = (p: Pane) => satirlar[gorunen.indexOf(p)] ?? null
  return tabItems(s.st).map((x) => {
    if (x.t === 'pane') return satirOf(x.p)
    const { g, ms } = x
    return [
      adla === g.id ? (
        <AdGir key={g.id} ad={g.n} i="folder" yaz={(ad) => d({ t: 'gad', g: g.id, ad })} bitti={() => setAdla(null)} />
      ) : (
        <Satir
          key={g.id}
          n={g.n}
          iko="folder"
          deger={String(ms.length)}
          acik={g.open}
          son={<AcOk acik={g.open} />}
          cls={ustunde === g.id ? ' tutulu' : ''}
          bas={() => d({ t: 'gt', g: g.id })}
          sar={{
            onContextMenu: (e) => menu(e, { t: 'liste', l: klasorIsleri(s, g.id, d, () => setAdla(g.id)) }),
            onDragOver: (e) => suruklenen() && (e.preventDefault(), setUstunde(g.id)),
            onDragLeave: () => setUstunde(null),
            onDrop: (e) => {
              e.preventDefault()
              setUstunde(null)
              const id = suruklenen()
              if (id) d({ t: 'grp', id, to: g.id })
            },
          }}
        />
      ),
      g.open && <div key={g.id + '/ic'} className="kb-kl" role="group" aria-label={g.n}>{ms.map(satirOf)}</div>,
    ]
  })
}
/** ADSIZ GÖRÜNÜMDE PENCEREYE BASMAK: ilk basış öne getirir, öndekine bir daha basmak kapatır; ayrıca çarpı yoktur. Sabit olan kapanmaz.
 *  Çift tıklama tek basış sayılır: seçerken yanlışlıkla kapanmaz, kapanınca yerine gelen de onunla gitmez. */
let sonBasis = 0
// oxlint-disable-next-line react/only-export-components
export function adsizBas(d: (a: Action) => void, p: Pane, on: boolean): void {
  const t = performance.now()
  const cift = t - sonBasis < 400
  sonBasis = t
  if (!on) d({ t: 'focus', id: p.id })
  else if (!p.pin && !cift) d({ t: 'close', id: p.id })
}
function SekmeSatir({ p, sira, on, cls, satir, sec, sade, dar }: { dar?: boolean; p: Pane; /** menüde: önizleme yerine ikon, öteki satırlarla aynı hizada */ sade?: boolean; /** soldan kaçıncı: kısayolu sıranındır */ sira: number; on: boolean; cls: string; satir: ReturnType<ReturnType<typeof useSirala>['satir']>; sec: () => void }) {
  const { d, menu } = useSerit()
  const x = info(p)
  const foto = useSyncExternalStore(resimAbone, () => resimOku(p.id))
  const duzen = useTusKip()
  if (sade)
    return (
      <Satir
        n={pencereAdi(p)}
        iko={<PanoIko p={p} boy={20} yoksa={(n) => <Ico n={n} s={20} />} />}
        deger={dar ? undefined : alanAdi(p)}
        kom={'sekme/' + sira}
        on={on}
        cls={(p.min ? ' mnz' : '') + cls}
        // sağ tık: favori, klasör, boyut, kapat
        sar={{ ...satir, onContextMenu: (e) => menu(e, { t: 'pane', id: p.id }), onAuxClick: (e) => e.button === 1 && !p.pin && d({ t: 'close', id: p.id }) }}
        bas={() => (d({ t: 'focus', id: p.id }), sec())}
        gizli
        sag={!p.pin && !duzen && (
          <button className="kb-d" onClick={() => d({ t: 'close', id: p.id })} aria-label={`${x.n} kapat`}>
            <Ico n="x" s={18} />
          </button>
        )}
      />
    )
  return (
    <div className={'sl-satir' + (on ? ' on' : '') + (p.min ? ' mnz' : '') + cls} style={{ '--acc': FIRMS[p.fm].c } as CSSProperties} {...satir}>
      <button
        className="sl-ac"
        data-kom={'sekme/' + sira}
        onClick={() => {
          d({ t: 'focus', id: p.id })
          sec()
        }}
      >
        <span className="sl-on">{foto ? <img src={foto} alt="" draggable={false} /> : <PanoIko p={p} boy={32} yoksa={(n) => <Ico n={n} s={22} />} />}</span>
        <span className="sl-ad">
          <span className="n">{pencereAdi(p)}</span>
          <span className="alan">{alanAdi(p)}</span>
        </span>
      </button>
      {!p.pin && (
        <button className="sl-x" onClick={() => d({ t: 'close', id: p.id })} aria-label={`${x.n} kapat`}>
          <Ico n="x" s={18} />
        </button>
      )}
    </div>
  )
}

function PanoListe({ s, panes, alanli, gor }: { s: State; panes: Pane[]; alanli?: boolean; gor: SekGor }) {
  const ikon = gor === 'i'
  const { d } = useSerit()
  const { satir, cls } = useSirala()
  if (!panes.length) return null
  return (
    <div className="pks">
      {gor === 'k' && (
        <div className="sk-kart">
          {panes.map((p) => (
            <SekmeKart key={p.id} p={p} on={p.id === s.st.act} alanli={alanli} cls={cls(p.id)} satir={satir(p.id)} />
          ))}
        </div>
      )}
      {ikon && (
        <div className="sk-ik">
          {panes.map((p) => {
            const x = info(p)
            return (
              <div key={p.id} className={'ski' + (p.id === s.st.act ? ' on' : '') + (p.min ? ' mnz' : '') + cls(p.id)} {...satir(p.id)}>
                <button className="skb" onClick={() => d({ t: 'focus', id: p.id })} aria-label={x.n}>
                  <Ico n={x.i} s={18} />
                  <span>{x.n}</span>
                </button>
                {!p.pin && (
                  <button className="skx" onClick={() => d({ t: 'close', id: p.id })} aria-label={`${x.n} kapat`}>
                    <Ico n="x" s={11} />
                  </button>
                )}
              </div>
            )
          })}
        </div>
      )}
      {gor === 'l' && panes.map((p) => {
        const x = info(p)
        const g = s.st.groups.find((y) => y.id === p.grp)
        return (
          <div key={p.id} className={'pr acr skr' + (p.id === s.st.act ? ' on' : '') + (p.min ? ' mnz' : '') + cls(p.id)} {...satir(p.id)}>
            <button className="acb" onClick={() => d({ t: 'focus', id: p.id })}>
              <Ico n={x.i} s={18} />
              <span className="n">{x.n}</span>
              {alanli && alanAdi(p) && <span className="alan">{alanAdi(p)}</span>}
            </button>
            <span className="s">{[g?.n, p.min && 'gizli'].filter(Boolean).join(' · ')}</span>
            {/* sekme kontrolleri: satırın üzerine gelince çıkar (⋯ menüsündekilerle aynı) */}
            <span className="skk">
              <button
                className="hb"
                onClick={() =>
                  d({
                    t: 'ws',
                    id: p.id,
                    w: boylar()[(boylar().indexOf(p.w) + 1) % boylar().length],
                  })
                }
                aria-label={`${x.n} boyutu: ${WN[p.w]}`}
              >
                <Ico n={WI[p.w]} s={18} />
              </button>
              <button
                className={'hb' + (p.pin ? ' on' : '')}
                onClick={() => d({ t: 'pin', id: p.id })}
                aria-label={`${x.n} ${p.pin ? 'favorilerden çıkar' : 'favorilere ekle'}`}
                aria-pressed={p.pin}
              >
                <Ico n="heart" s={18} />
              </button>
              {!p.pin && (
                <button className="hb" onClick={() => d({ t: 'close', id: p.id })} aria-label={`${x.n} panosunu kapat`}>
                  <Ico n="x" s={18} />
                </button>
              )}
            </span>
          </div>
        )
      })}
    </div>
  )
}

/** Sekme listelerinde sürükleyerek sıralama: satır tutulup başka bir satırın üstüne ya da altına bırakılır.
 *  Sıra yalnız aynı bölümün içinde değişir (sabitlenenler kendi aralarında). */
let tasinan: string | null = null
/** O an sürüklenen pencere (alan şeridi oraya bırakılanı taşır). */
// oxlint-disable-next-line react/only-export-components
export const suruklenen = (): string | null => tasinan
function useSirala() {
  const { d } = useSerit()
  const [tut, setTut] = useState<string | null>(null)
  const [hedef, setHedef] = useState<{ id: string; after: boolean } | null>(null)
  const [disarda, setDisarda] = useState(false)
  // menünün dışına bırakılan pencere kapanır. Esc ile vazgeçilince bırakma olmaz, bir şey kapanmaz.
  // Sürüklerken siteler fareyi yutmasın (kabuk.css: html.tasiyor)
  useEffect(() => {
    if (!tut) return
    const kok = document.documentElement
    const disi = (e: globalThis.DragEvent) => !!document.querySelector('.kb-panel') && !(e.target instanceof Element && e.target.closest('.kb-panel,.kbu'))
    const ustunde = (e: globalThis.DragEvent) => {
      const x = disi(e)
      setDisarda(x)
      if (x) e.preventDefault()
    }
    const birak = (e: globalThis.DragEvent) => {
      if (!disi(e)) return
      e.preventDefault()
      e.stopPropagation()
      d({ t: 'close', id: tut })
    }
    kok.classList.add('tasiyor')
    document.addEventListener('dragover', ustunde, true)
    document.addEventListener('drop', birak, true)
    return () => {
      kok.classList.remove('tasiyor')
      document.removeEventListener('dragover', ustunde, true)
      document.removeEventListener('drop', birak, true)
    }
  }, [tut, d])
  const bitir = () => {
    tasinan = null
    setTut(null)
    setHedef(null)
    setDisarda(false)
  }
  const satir = (id: string) => ({
    draggable: true,
    onDragStart: (e: DragEvent) => {
      setTut((tasinan = id))
      e.dataTransfer.effectAllowed = 'move'
      e.dataTransfer.setData('text/plain', id)
    },
    onDragOver: (e: DragEvent) => {
      if (!tut || tut === id) return
      e.preventDefault()
      const r = (e.currentTarget as HTMLElement).getBoundingClientRect()
      const yatay = !!(e.currentTarget as HTMLElement).closest('.kb-g:not(.kb-g-l)')
      const after = yatay ? e.clientX > r.left + r.width / 2 : e.clientY > r.top + r.height / 2
      if (hedef?.id !== id || hedef.after !== after) setHedef({ id, after })
    },
    onDrop: (e: DragEvent) => {
      e.preventDefault()
      if (tut && hedef && tut !== hedef.id) d({ t: 'mv', id: tut, ref: hedef.id, after: hedef.after })
      bitir()
    },
    onDragEnd: bitir,
  })
  const cls = (id: string) => (tut === id ? ' tutulan' + (disarda ? ' atilacak' : '') : '') + (hedef?.id === id && !disarda ? (hedef.after ? ' dr-alt' : ' dr-ust') : '')
  return { satir, cls }
}


/** Hesap: profil ve hesapla ilgili ayarlar (örnek). */
/** Projenin açık sayfası: aynı projenin iki penceresi birbirinden ayrılsın. */
const sayfaAdi = (p: Pane): string => (p.pa !== undefined && PT[p.pt]?.[2][p.pa]) || PT[p.pt]?.[0] || FIRMS[p.fm].n
/** Bir panonun bağlı olduğu yer: web sayfaları bir bölüme değil tarayıcıya aittir. */
// oxlint-disable-next-line react/only-export-components
const projeAdi = (p: Pane): string => info({ ...p, ad: undefined }).n
/** Pencerenin satırda solda yazan adı: projede açık sayfası (Yayın), proje sağda (Pin); verilen ad hep önce gelir. Başlığı henüz gelmemiş sitede yer imindeki adı. */
// oxlint-disable-next-line react/only-export-components
export const pencereAdi = (p: Pane): string => (p.kind === 'proj' && !p.ad ? sayfaAdi(p) || projeAdi(p) : (p.kind === 'web' && p.ref && p.ref !== BASLA && !p.ad && !p.baslik?.trim() && yerAdi(p.ref)) || info(p).n)
/** Yanında yazan: hangi projenin ya da firmanın olduğu. Site, uygulama, terminal ve notun yalnız kendi adı yazar. */
// oxlint-disable-next-line react/only-export-components
export const alanAdi = (p: Pane): string => (p.ref === BASLA ? '' : p.kind === 'proj' ? projeAdi(p) : ['web', 'mac', 'term', 'note', 'ai', 'sohbet'].includes(p.kind) ? '' : FIRMS[p.fm].n)

/** Sekmelerin altında her zaman duran iki satır: "Yeni sekme aç" (soluk, üzerine gelince belirginleşir) ve "Kısayollar".
 *  Kısayollar'a basınca açılır: üstte Stüdyo · Atölye · Hesap, altında seçilenin kısayolları (düzenlemesiyle) ya da hesap satırları.
 *  Kapalıyken göze batmaz. Adres listesinde de Liste görünümünde de aynıdır. */
/** Kısayollar bölümü: hangi bölümün kısayolları gösterilir. Seçim tarayıcıda saklanır. */
type Bolum = 'genel' | 'uyg' | 'alan' | 'tarayici' | 'terminal' | 'hesap'

/** Ada basınca açılan panel. iOS Safari'deki gibi üstte bölüm seçici: seçili bölüm yazılı hap, ötekiler yuvarlak.
 *  Altında o bölümün açık sekmeleri (tek ad), sonra bölümün kendi içeriği; en altta 4 görünüm düğmesi. */

/** Ada basınca açılan panel. Üstte bölüm seçici: yalnız ikonlar, hep aynı yerde (seçili olanın zemini dolu).
 *  Sabit alanlar: üstte sabit boyda kısayollar, altında o bölümün sekmeleri ve en sonda "yeni …" satırları.
 *  En altta kısayolların görünümü (basıldıkça değişir) ve Düzenle. */
export function Panel({ s, cur, duzenle, kapat }: { s: State; cur?: Pane; duzenle?: () => void; kapat?: () => void }) {
  const { d } = useSerit()
  const [bolum, setBolum] = useState<Bolum>(() => (cur?.kind === 'web' && !yeniMi() ? 'tarayici' : 'alan'))
  const [kapAcik, setKapAcik] = useState(false)
  const etiket = useEtiket()
  const arka = useArka()
  // sekmelerin görünümü kısayollardan ayrı: Kart (önizlemeli, varsayılan) → Liste → İkon
  const [sekGor, setSekGorRaw] = useState<SekGor>(() => {
    const v = localStorage.getItem('zation-sekme')
    return v === 'l' || v === 'i' ? v : 'k'
  })
  const setSekGor = (v: SekGor) => {
    setSekGorRaw(v)
    try {
      localStorage.setItem('zation-sekme', v)
    } catch {
      /* bu oturumda kalır */
    }
  }
  const alanSec = (k: string) => {
    setBolum('alan')
    if (s.firm !== k) d({ t: 'firm', k })
  }
  const buBolum = (p: Pane) => (bolum === 'tarayici' ? p.kind === 'web' : bolum === 'alan' ? p.kind !== 'web' && p.fm === s.firm : false)
  // alt kart üstteki seçimden bağımsız: açık olan her şey, yanında alanı
  void buBolum
  const panes = [...s.st.panes.filter((p) => p.pin), ...s.st.panes.filter((p) => !p.pin)]
  const kapali = alanKapali(s)
  const hesap = bolum === 'hesap'
  const terminal = bolum === 'terminal'
  const uyg = bolum === 'uyg'
  const duzenMi = s.ay.pkv === 'd' && !uyg

  // kısayolların görünümü: tek düğme, basıldıkça sıradakine geçer
  const GOR = [
    { k: 'l', ic: 'gor-liste', n: 'Liste' },
    { k: 'i', ic: 'gor-ikon', n: 'İkon' },
    { k: 'k', ic: 'gor-kart', n: 'Kart' },
  ] as const
  const gi = Math.max(0, GOR.findIndex((g) => g.k === s.ay.pkv))
  const gorDegistir = () => {
    bolumGorSifirla(bolum === 'tarayici' ? 'tarayici' : s.firm)
    d({ t: 'pkv', v: GOR[(gi + 1) % GOR.length].k })
  }
  // boş sekme açılmaz: panel "yeni sekme" hâline geçer, yazılan ya da seçilen şey yeni sekmede açılır
  const yeniWeb = () => {
    yeniPanel(d, true)
    d({ t: 'q', q: '' })
    document.querySelector<HTMLInputElement>('.adi')?.focus()
  }

  const ikonu = (on: boolean, n: string, simge: ReactNode, go: () => void) => (
    <button key={n} className={'bsec-yuv' + (on ? ' on' : '')} aria-label={n} aria-pressed={on} onClick={go}>
      {simge}
    </button>
  )

  return (
    <div className={'panel-b' + (duzenMi || hesap ? ' tek' : '')}>
      <div className="pn-kart pn-ust">
      <div className="bsec" role="group" aria-label="Bölüm">
        {/* hepsini içeren Genel en başta */}
        {ikonu(bolum === 'genel', 'Genel kısayollar', <Ico n="star" s={20} />, () => setBolum('genel'))}
        {ikonu(uyg, 'Uygulamalar', <Ico n="layout-grid" s={20} />, () => setBolum('uyg'))}
        {Object.keys(FIRMS).map((k) => ikonu(bolum === 'alan' && s.firm === k, FIRMS[k].n, <Sq k={k} />, () => alanSec(k)))}
        {ikonu(bolum === 'tarayici', 'Tarayıcı', <Ico n="globe" s={20} />, () => setBolum('tarayici'))}
        {ikonu(terminal, 'Terminal', <Ico n="terminal" s={20} />, () => setBolum('terminal'))}
        <span className="bsec-bos" />
        {/* kısayolların ayarları Hesap'ın yanında: görünüm (basıldıkça değişir) ve Düzenle */}
        {!hesap && !terminal && !duzenMi && (
          <button className="bsec-yuv" onClick={gorDegistir} aria-label={`Kısayol görünümü: ${GOR[gi].n}`}>
            <Ico n={GOR[gi].ic} s={20} />
          </button>
        )}
        {!hesap && !terminal && !uyg && (
          <button className={'bsec-yuv' + (duzenMi ? ' on' : '')} aria-pressed={duzenMi} aria-label={duzenMi ? 'Bitti' : 'Düzenle'} onClick={() => d({ t: 'pkv', v: duzenMi ? 'l' : 'd' })}>
            <Ico n={duzenMi ? 'check' : 'sliders-horizontal'} s={20} />
          </button>
        )}
        {ikonu(hesap, 'Hesap', <Ico n="circle-user" s={20} />, () => setBolum('hesap'))}
      </div>

      <div className="pn-kisa">
        {bolum === 'genel' ? (
          <Genel s={s} cur={cur} gor={duzenMi ? 'd' : s.ay.pkv === 'l' ? 'l' : 'i'} />
        ) : uyg ? (
          <Uygulamalar liste={s.ay.pkv === 'l'} kapat={kapat} />
        ) : hesap ? (
          <>
            <HesapListe />
            <div className="pks">
              <button className="pr" onClick={() => kabukYaz({ acik: true })}>
                <Ico n="sparkles" s={18} />
                <span className="n">Yeni kabuğu dene</span>
                <Ico n="chevron-right" s={18} />
              </button>
            </div>
            {/* üst çubuk ayarları: Çubuğu düzenle ve sekme etiketinde ne görünsün */}
            <div className="pks">
              <div className="bbas">
                <span>Üst çubuk</span>
                <i />
              </div>
              {duzenle && (
                <button className="pr" onClick={duzenle}>
                  <Ico n="rectangle-horizontal" s={18} />
                  <span className="n">Çubuğu düzenle</span>
                  <Ico n="chevron-right" s={18} />
                </button>
              )}
              {(
                [
                  ['ad', 'tag', 'Pencere adını göster'],
                  ['kapat', 'x', 'Kapat düğmesini göster'],
                  ['boyut', 'gor-serit', 'Boyut düğmesini göster'],
                ] as const
              ).map(([k, ic, n]) => (
                <div className="pr" key={k}>
                  <Ico n={ic} s={18} />
                  <span className="n">{n}</span>
                  <button className={'sw' + (etiket[k] ? ' on' : '')} aria-pressed={etiket[k]} aria-label={n} onClick={() => etiketYaz({ [k]: !etiket[k] })} />
                </div>
              ))}
            </div>
            <div className="pks">
              <div className="bbas">
                <span>Arka plan</span>
                <i />
              </div>
              <div className="arka-sec" role="radiogroup" aria-label="Arka plan">
                {ARKALAR.map(([v, n]) => (
                  <button key={v} className={'arka-o arka-' + v + (arka === v ? ' on' : '')} role="radio" aria-checked={arka === v} onClick={() => arkaYaz(v)}>
                    <span className="arka-ornek" />
                    <span>{n}</span>
                  </button>
                ))}
              </div>
            </div>
          </>
        ) : terminal ? (
          <div className="pks">
            <div className="term-bos">
              <Ico n="terminal" s={28} />
              <b>Terminal</b>
              <span>Komut satırı masaüstü sürümünde açılacak: proje klasöründe, pencere olarak. Kaydettiğin komutlar burada kısayol olur.</span>
            </div>
          </div>
        ) : bolum === 'tarayici' ? (
          <>
            <Tarayici s={s} />
            {!duzenMi && <Gecmis s={s} />}
          </>
        ) : (
          <PickBody s={s} />
        )}
      </div>

      </div>
      {/* alt kart: yalnız bu bölümde açık olanlar; en sonda yeni … ve sağında görünüm */}
      {!hesap && !duzenMi && (
        <div className="pn-kart pn-sekme">
          <PanoListe s={s} panes={panes} gor={sekGor} alanli />
          {kapali.length > 0 && (
            <>
              <button className={'pr kisa-satir' + (kapAcik ? ' acik' : '')} onClick={() => setKapAcik(!kapAcik)} aria-expanded={kapAcik}>
                <Ico n="undo-2" s={18} />
                <span className="n">Son kapatılanlar</span>
                <span className="s">{kapali.length}</span>
                <Ico n="chevron-down" s={18} />
              </button>
              {kapAcik &&
                kapali.map((p) => {
                  const x = info(p)
                  return (
                    <button key={p.id} className="pr kapali-oge" onClick={() => d({ t: 'geriac', id: p.id })}>
                      <Ico n={x.i} s={18} />
                      <span className="n">{x.n}</span>
                      <span className="alan">{alanAdi(p)}</span>
                    </button>
                  )
                })}
            </>
          )}
          <div className="yeni-sira">
            <button className="pr yeni-satir" onClick={yeniWeb}>
              <Ico n="plus" s={18} />
              <span className="n">Yeni pencere aç</span>
            </button>
            {/* yanında öteki "yeni"ler ikon olarak: not ve terminal */}
            <button className="hb" onClick={() => d({ t: 'note' })} aria-label="Yeni not">
              <Ico n="notebook-pen" s={20} />
            </button>
            <button className="hb" onClick={() => d({ t: 'term' })} aria-label="Yeni terminal">
              <Ico n="terminal" s={20} />
            </button>
            {panes.length > 0 && (
              <button className="hb" onClick={() => setSekGor(SEK_GOR[(SEK_GOR.indexOf(sekGor) + 1) % SEK_GOR.length])} aria-label={`Açık olanların görünümü: ${SEK_GOR_AD[sekGor][0]}`}>
                <Ico n={SEK_GOR_AD[sekGor][1]} s={20} />
              </button>
            )}
          </div>
        </div>
      )}

    </div>
  )
}

/** Genel kısayollar: bölüm satırındaki ★ ikonu. Hiçbir bölüme bağlı değil; her birinin yanında yeri yazar.
 *  Liste ya da İkon; Düzenle'de sürükleyerek sıralanır, − ile çıkar, açık sayfa + ile eklenir. */
export function Genel({ s, cur, gor }: { s: State; cur?: Pane; gor: 'l' | 'i' | 'd' }) {
  const { d } = useSerit()
  const liste = useGenel()
  const [surukle, setSurukle] = useState<string | null>(null)
  const oge = (k: string) => {
    if (k.startsWith('web:')) {
      const url = k.slice(4)
      const acik = s.st.panes.find((p) => p.kind === 'web' && p.ref === url)
      // kısayol bulunulan sekmenin yerine açılır; sekmeler arası geçiş alttaki listeden
      return { n: host(url).replace(/^www\./, ''), i: 'globe', yer: 'Tarayıcı', acik: !!acik, go: () => d({ t: 'yerine', kind: 'web', ref: url }) }
    }
    const [, kind, id, fm] = k.split(':') as [string, 'tool' | 'proj', string, string]
    const it = kisaOgesi(s, kind, id)
    if (!it) return null
    return {
      n: it.n,
      i: it.i,
      yer: FIRMS[fm]?.n ?? '',
      acik: it.open,
      go: () => {
        if (fm && FIRMS[fm] && s.firm !== fm) d({ t: 'firm', k: fm })
        d({ t: 'yerine', kind, ref: id })
      },
    }
  }
  const curKey = cur ? (cur.kind === 'web' && cur.ref && cur.ref !== BASLA ? 'web:' + cur.ref : cur.kind === 'tool' || cur.kind === 'proj' ? `kisa:${cur.kind}:${cur.ref}:${cur.fm}` : '') : ''
  const ogeler = liste.map((k) => [k, oge(k)] as const).filter((x): x is readonly [string, NonNullable<ReturnType<typeof oge>>] => !!x[1])

  if (gor === 'd')
    return (
      <div className="pks">
        <button className="pr" disabled={!curKey || liste.includes(curKey)} onClick={() => curKey && genelAcKapa(curKey)}>
          <Ico n="plus" s={18} />
          <span className="n">{!curKey ? 'Açık sayfa eklenemez' : liste.includes(curKey) ? 'Açık sayfa ekli' : 'Açık sayfayı ekle'}</span>
          {cur && curKey && <span className="s">{info(cur).n}</span>}
        </button>
        {ogeler.map(([k, x]) => (
          <div
            key={k}
            className={'pr srk' + (surukle === k ? ' surukle' : '')}
            draggable
            onDragStart={(e) => {
              setSurukle(k)
              e.dataTransfer.effectAllowed = 'move'
            }}
            onDragEnd={() => setSurukle(null)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault()
              const r = e.currentTarget.getBoundingClientRect()
              if (surukle) genelTasi(surukle, k, e.clientY > r.top + r.height / 2)
              setSurukle(null)
            }}
          >
            <Ico n={x.i} s={18} />
            <span className="n">{x.n}</span>
            <span className="alan">{x.yer}</span>
            <button className="hb" onClick={() => genelAcKapa(k)} aria-label={`${x.n} çıkar`}>
              <Ico n="minus" s={18} />
            </button>
          </div>
        ))}
      </div>
    )

  if (!ogeler.length)
    return (
      <div className="pks">
        <div className="pr bos">
          <span className="n">Henüz genel kısayol yok. Düzenle'den ya da sayfa menüsünden ekle.</span>
        </div>
      </div>
    )

  if (gor === 'l')
    return (
      <div className="pks">
        {ogeler.map(([k, x]) => (
          <button key={k} className="pr" onClick={x.go}>
            <Ico n={x.i} s={18} />
            <span className="n">{x.n}</span>
            <span className="alan">{x.yer}</span>
            {x.acik && <span className="acik-nokta" aria-label="açık" />}
          </button>
        ))}
      </div>
    )

  return (
    <div className="pig genel-ikon">
      {ogeler.map(([k, x]) => (
        <button key={k} className={'pi' + (x.acik ? ' acik-oge' : '')} onClick={x.go} aria-label={`${x.n} · ${x.yer}`}>
          <span className="pi-k">
            <Ico n={x.i} s={20} />
          </span>
          <span>{x.n}</span>
          <span className="alan">{x.yer}</span>
        </button>
      ))}
    </div>
  )
}

/** Tarayıcı bölümünde geçmiş: açık ve kapatılmış web sekmelerinde gezilen adresler, en yenisi üstte. */
function Gecmis({ s }: { s: State }) {
  const { d } = useSerit()
  const gor = new Set<string>()
  const liste: string[] = []
  for (const p of [...s.st.panes, ...(s.kapali ?? [])])
    if (p.kind === 'web' && !p.gizli)
      for (const u of [...p.hist].reverse())
        if (u && u !== BASLA && !gor.has(u)) {
          gor.add(u)
          liste.push(u)
        }
  const katlilar = useKatli()
  if (!liste.length) return null
  const kapali = katlilar.includes('tar:Geçmiş')
  return (
    <div className="pks">
      <button className={'pr katla' + (kapali ? ' kapali' : '')} onClick={() => katla('tar:Geçmiş')} aria-expanded={!kapali}>
        <span className="n">Geçmiş</span>
        <Ico n="chevron-down" s={16} />
      </button>
      {!kapali && liste.slice(0, 8).map((u) => (
        <button key={u} className="pr" onClick={() => d({ t: 'web', url: u })}>
          <Ico n="history" s={18} />
          <span className="n">{host(u).replace(/^www\./, '')}</span>
        </button>
      ))}
    </div>
  )
}

export function HesapListe() {
  const ornek = (ic: string, n: string) => (
    <button className="pr" key={n} aria-label="Örnek: henüz çalışmıyor">
      <Ico n={ic} s={18} />
      <span>{n}</span>
      <span className="s">örnek</span>
    </button>
  )
  return (
    <div className="pks">
      {ornek('circle-user', 'Profil')}
      {ornek('sliders-horizontal', 'Hesap ayarları')}
      {ornek('bell', 'Bildirimler')}
      {ornek('shield-check', 'Gizlilik ve güvenlik')}
    </div>
  )
}

// ---- Sayfa menüsü (adres alanının solundaki ikon). iOS 26 Safari'deki sayfa menüsünün sırasıyla;
//   en üstte panonun kendisi: kapat, gizle, sabitle. Boyut adres alanındaki düğmededir.

type PanoMenuProps = {
  s: State
  p: Pane
  durum: Durum
  setDurum: (x: Durum) => void
  paylas: (p: Pane) => Promise<void>
  kopyala: (u: string, ne?: string) => Promise<void>
  kapat: () => void
  seviye: number
  olcek: (n: number) => void
  duzenle?: () => void
  /** yalnız bu anahtarlar gösterilir (kabuk: tarayıcıya ait olanlar) */
  yalniz?: readonly string[]
  /** ada göre süz (kabuk menüsündeki arama) */
  ara?: string
}

// Sayfa menüsü veriden üretilir: her öğe aynı tanımdan hem satır (Liste) hem kutucuk (İkon) olarak çizilir.
// Görünüm en alttaki Düzenle'den seçilir ve saklanır. "›" öğeleri alt menü açar; alt menü kendi grubunun altında açılır.
type AltK = 'qr' | 'kaydet' | 'sboy' | 'bol' | 'gor' | 'boyut' | 'tasarim' | 'yeni' | 'pano' | 'ekle' | 'site' | 'indir' | 'eklenti' | 'bul'

type Tanima = { lang: string; interimResults: boolean; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void; start: () => void }
const tanimaSinifi = (): (new () => Tanima) | undefined => {
  const w = window as unknown as { SpeechRecognition?: new () => Tanima; webkitSpeechRecognition?: new () => Tanima }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition
}
const sesVar = () => !!tanimaSinifi()
/** Adres alanını açar ve söylenenleri içine yazar. */
function sesleAra(d: (a: Action) => void): void {
  const S = tanimaSinifi()
  if (!S) return
  const r = new S()
  r.lang = 'tr-TR'
  r.interimResults = true
  r.onresult = (e) => d({ t: 'q', q: Array.from(e.results, (x) => x[0].transcript).join('') })
  d({ t: 'cmd' })
  r.start()
}

/** Bağlantının QR kodu: telefondan okutulup açılır. */
export function QrKod({ metin }: { metin: string }) {
  const q = qrcode(0, 'M')
  q.addData(metin)
  q.make()
  const n = q.getModuleCount()
  let yol = ''
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) yol += `M${c} ${r}h1v1h-1z`
  return (
    <svg className="qr" viewBox={`-2 -2 ${n + 4} ${n + 4}`} role="img" aria-label="QR kodu" shapeRendering="crispEdges">
      <rect x={-2} y={-2} width={n + 4} height={n + 4} fill="#fff" />
      <path d={yol} fill="#000" />
    </svg>
  )
}

/** Panoyu tarayıcının tam ekranına alır. */
const tamEkran = (pid: string) => void document.querySelector<HTMLElement>(`.pane[data-id="${pid}"]`)?.requestFullscreen?.().catch(() => {})


/** Adres alanında aranabilen sayfa komutları: yazınca bulunur (ör. "ekle", "gizli", "tam"). */
function sayfaKomutlari(s: State, p: Pane, d: (a: Action) => void, kopyala: (u: string) => Promise<void>): { n: string; i: string; go: () => void }[] {
  const web = p.kind === 'web' && !!p.ref && p.ref !== BASLA
  const ad = web && p.ref ? host(p.ref).replace(/^www\./, '') : info(p).n
  const kisa = (p.kind === 'tool' || p.kind === 'proj') && p.ref && p.fm === s.firm ? p.ref : null
  const genelKey = web ? 'web:' + p.ref : p.kind === 'tool' || p.kind === 'proj' ? `kisa:${p.kind}:${p.ref}:${p.fm}` : null
  const fav = kisa ? !!s.firms[p.fm]?.fav.includes(kisa) : false
  const o: { n: string; i: string; go: () => void }[] = [
    { n: 'Yeni gizli sekme', i: 'gizli', go: () => (d({ t: 'web', gizli: true }), d({ t: 'cmd' })) },
    { n: p.pin ? 'Favorilerden çıkar' : 'Favorilere ekle', i: 'heart', go: () => d({ t: 'pin', id: p.id }) },
    { n: 'Tam ekran', i: 'tam-ekran', go: () => tamEkran(p.id) },
    { n: 'Bağlantıyı kopyala', i: 'copy', go: () => void kopyala(linkOf(p)) },
    { n: 'Yana sabitle', i: 'yana-sabitle', go: () => yanYaz('acik') },
    { n: 'PDF olarak kaydet', i: 'file-text', go: () => yazdirSayfa(p.id) },
  ]
  if (!p.pin) o.push({ n: 'Pencereyi kapat', i: 'x', go: () => d({ t: 'close', id: p.id }) })
  if (alanKapali(s).length) o.push({ n: 'Kapatılanı geri aç', i: 'undo-2', go: () => d({ t: 'geriac' }) })
  if (kisa) o.push({ n: fav ? 'Kısayollardan çıkar' : 'Kısayollara ekle', i: 'star', go: () => d({ t: 'fav', ref: kisa }) })
  if (web && p.ref) {
    const u = p.ref
    o.push({ n: gruptaMi(u, 'sik') ? 'Kısayollardan çıkar' : 'Kısayollara ekle', i: 'star', go: () => grubaAcKapa(u, ad, 'sik') })
    o.push({ n: gruptaMi(u, 'oku') ? 'Okuma listesinden çıkar' : 'Okuma listesine ekle', i: 'book-open', go: () => grubaAcKapa(u, ad, 'oku') })
  }
  if (!web) o.push({ n: p.okuma ? 'Okuma modundan çık' : 'Okuma modu', i: 'okuma', go: () => d({ t: 'okuma', id: p.id }) })
  if (web && p.ref) {
    const u = p.ref
    o.push({ n: 'Türkçeye çevir', i: 'languages', go: () => d({ t: 'web', url: CEVIRI + encodeURIComponent(u) }) })
  }
  if (genelKey) {
    const k = genelKey
    o.push({ n: genelSimdi().includes(k) ? 'Ana sayfadan çıkar' : 'Ana sayfaya ekle', i: 'gor-ana', go: () => genelAcKapa(k) })
  }
  return o
}

type MOge = { k: string; ic: string; n: string; go?: () => void; val?: string; alt?: AltK; ornek?: boolean; dis?: boolean; red?: boolean; on?: boolean }
const MGOR_KEY = 'zation-sayfa-gor'

const ARKALAR = Object.entries(ARKA_AD) as [Arka, string][]

export function PanoMenu({ s, p, durum, setDurum, paylas, kopyala, kapat, seviye, olcek, duzenle, yalniz, ara }: PanoMenuProps) {
  const arka = useArka()
  const malzeme = useMalzeme()
  useGecmis()
  useYerimi()
  useEkli()
  // çubuğa eklenecek kısayolun anahtarı: türü, kimliği ve hangi alanda (Stüdyo, Atölye…) olduğu
  const cubukKey = (p.kind === 'tool' || p.kind === 'proj') && p.ref ? `kisa:${p.kind}:${p.ref}:${p.fm}` : null
  const { d } = useSerit()
  const [alt, setAlt] = useState<AltK | null>(null)
  const [gor, setGorRaw] = useState<'l' | 'i'>(() => (localStorage.getItem(MGOR_KEY) === 'i' ? 'i' : 'l'))
  const setGor = (v: 'l' | 'i') => {
    setGorRaw(v)
    try {
      localStorage.setItem(MGOR_KEY, v)
    } catch {
      /* bu oturumda kalır */
    }
  }
  const x = info(p)
  const id = p.id
  const link = linkOf(p)
  const genelListe = useGenel()
  const genelKey = p.kind === 'web' && p.ref ? 'web:' + p.ref : p.kind === 'tool' || p.kind === 'proj' ? `kisa:${p.kind}:${p.ref}:${p.fm}` : 'web:'
  const web = p.kind === 'web'
  const kisa = (p.kind === 'tool' || p.kind === 'proj') && p.ref && p.fm === s.firm ? p.ref : null
  // bölme: bu sekmenin bölmesi ve onunla bölünebilecek öteki açık sekmeler (ilk altı)
  const bolum = bolOf(s.st, id)
  const bolAday = vis(s.st)
    .filter((q) => q.id !== id && !bolOf(s.st, q.id))
    .slice(0, 6)
  const f = s.firms[p.fm]
  const kap = (go: () => void) => () => {
    kapat()
    go()
  }
  const acikIzin = DURUM.filter((k) => durum[k[0]]).length
  const gorAd = (OLCEK[seviye] ?? OLCEK[1])[1]
  // sekmeler arası: şeritteki sıraya göre önceki / sonraki
  const gorunen = vis(s.st)
  const sira = gorunen.findIndex((x) => x.id === id)

  const ad = web && p.ref ? host(p.ref).replace(/^www\./, '') : x.n
  // eklenebileceği yerler: kısayollar (alan ya da tarayıcı), okuma listesi, ana sayfa (Genel), üst çubuk
  const genelOlur = (web && !!p.ref && p.ref !== BASLA) || p.kind === 'tool' || p.kind === 'proj'
  const ekliYer = [
    kisa ? !!f?.fav.includes(kisa) : web && p.ref ? gruptaMi(p.ref, 'sik') : false,
    web && p.ref ? gruptaMi(p.ref, 'oku') : false,
    genelOlur && genelListe.includes(genelKey),
    !!cubukKey && ekliMi(cubukKey),
  ].filter(Boolean).length
  const [bulYazi, setBulYazi] = useState('')
  const [bulSay, setBulSay] = useState<number | null>(null)
  const grupAdi = p.grp ? s.st.groups.find((g) => g.id === p.grp)?.n : undefined

  // Safari'nin sırası: sekme → sekmenin yeri → paylaş ve ekle → sayfa → site ve tarayıcı → ayarlar
  const ham: (MOge | null)[][] = [
    [
      { k: 'yeni', ic: 'yeni', n: 'Yeni pencere', go: kap(() => yeniPanel(d, false)) },
      { k: 'gizli', ic: 'gizli', n: 'Yeni gizli sekme', go: kap(() => (d({ t: 'web', gizli: true }), d({ t: 'cmd' }))) },
      { k: 'kapat', ic: 'x', n: 'Pencereyi kapat', dis: p.pin, go: kap(() => d({ t: 'close', id })) },
      { k: 'geri', ic: 'chevron-left', n: 'Geri', dis: !geriOlur(p), go: () => geriGit(p, d) },
      { k: 'ileri', ic: 'chevron-right', n: 'İleri', dis: !ileriOlur(p), go: () => ileriGit(p, d) },
      { k: 'yenile', ic: 'rotate-cw', n: 'Sayfayı yenile', dis: !yenilenir(p), go: kap(() => yenile(p)) },
    ],
    [
      { k: 'sboy', ic: WI[p.w], n: 'Pencere boyutu', val: WN[p.w], alt: 'sboy' },
      p.kind === 'tool' || p.kind === 'proj'
        ? { k: 'solm', ic: p.menu ? 'panel-left-dar' : 'panel-left', n: 'Sol menü', val: p.menu === 'dar' ? 'Dar' : p.menu === 'gizli' ? 'Gizli' : 'Açık', go: () => d({ t: 'menu', id }) }
        : null,
      { k: 'yapis', ic: YAPIS_IC[p.yapis ?? ''], n: 'Sabitle', val: p.yapis === 'sol' ? 'Solda' : p.yapis === 'sag' ? 'Sağda' : undefined, on: !!p.yapis, go: () => d(yapisEylem(id)) },
      { k: 'bol', ic: bolum?.yon === 'alt' ? 'bol-alt' : 'bol-yan', n: 'Ekranı böl', val: bolum ? (bolum.yon === 'yan' ? 'Yan yana' : 'Alt alta') : undefined, on: !!bolum, alt: 'bol' },
      { k: 'gor', ic: (OLCEK[seviye] ?? OLCEK[1])[0], n: 'Görünüm', val: gorAd, alt: 'gor' },
      { k: 'tam', ic: 'tam-ekran', n: 'Tam ekran', go: kap(() => tamEkran(id)) },
      { k: 'pin', ic: 'heart', n: p.pin ? 'Favorilerden çıkar' : 'Favorilere ekle', on: p.pin, go: () => d({ t: 'pin', id }) },
      { k: 'pano', ic: 'folder', n: p.grp ? 'Klasör' : 'Klasöre taşı', val: grupAdi, alt: 'pano' },
      { k: 'onceki', ic: 'arrow-left', n: 'Önceki pencere', dis: sira <= 0, go: () => d({ t: 'focus', id: gorunen[sira - 1].id }) },
      { k: 'sonraki', ic: 'arrow-right', n: 'Sonraki pencere', dis: sira < 0 || sira >= gorunen.length - 1, go: () => d({ t: 'focus', id: gorunen[sira + 1].id }) },
      { k: 'geriac', ic: 'undo-2', n: 'Kapatılanı geri aç', val: s.kapali?.length ? String(s.kapali.length) : undefined, dis: !s.kapali?.length, go: kap(() => d({ t: 'geriac' })) },
    ],
    [
      { k: 'sor', ic: 'sparkles', n: 'Yardımcıya sor', go: kap(() => d({ t: 'ask' })) },
      { k: 'paylas', ic: 'share', n: 'Paylaş', go: kap(() => void paylas(p)) },
      { k: 'qr', ic: 'qr', n: 'QR kodu', alt: 'qr' },
      { k: 'kopya', ic: 'copy', n: 'Bağlantıyı kopyala', go: kap(() => void kopyala(link)) },
      { k: 'ekle', ic: 'star', n: 'Ekle', val: ekliYer ? `${ekliYer} yerde` : undefined, on: ekliYer > 0, alt: 'ekle' },
    ],
    [
      web ? { k: 'bul', ic: 'search', n: 'Sayfada bul', ornek: true } : { k: 'bul', ic: 'search', n: 'Sayfada bul', val: bulSay !== null ? `${bulSay} sonuç` : undefined, alt: 'bul' },
      web ? { k: 'okuma', ic: 'okuma', n: 'Okuma modu', ornek: true } : { k: 'okuma', ic: 'okuma', n: p.okuma ? 'Okuma modundan çık' : 'Okuma modu', on: !!p.okuma, go: kap(() => d({ t: 'okuma', id })) },
      web && p.ref && p.ref !== BASLA
        ? { k: 'cevir', ic: 'languages', n: 'Türkçeye çevir', go: kap(() => p.ref && d({ t: 'web', url: CEVIRI + encodeURIComponent(p.ref) })) }
        : null,
      { k: 'kaydet', ic: 'arrow-down', n: 'Kaydet', alt: 'kaydet' },
      { k: 'ses', ic: 'mic', n: 'Sesle ara', dis: !sesVar(), go: kap(() => sesleAra(d)) },
      { k: 'boyut', ic: 'zoom-in', n: 'Sayfa boyutu', val: `%${Math.round(p.zoom * 100)}`, alt: 'boyut' },
      { k: 'dikkat', ic: 'eye-off', n: 'Dikkat dağıtanları gizle', ornek: true },
      { k: 'haber', ic: 'bell', n: 'Bana haber ver', ornek: true },
      ...(web ? [{ k: 'masa', ic: 'laptop', n: 'Masaüstü sitesini iste', ornek: true }] : []),
    ],
    [
      { k: 'site', ic: 'shield', n: 'Site ayarları', val: acikIzin ? `${acikIzin} izin açık` : undefined, alt: 'site' },
      { k: 'indir', ic: 'arrow-down', n: 'İndirilenler', alt: 'indir' },
      { k: 'eklenti', ic: 'eklenti', n: 'Eklentiler', alt: 'eklenti' },
    ],
    [
      { k: 'tasarim', ic: 'layers', n: 'Tasarım', val: `${MODS.find((m) => m[0] === s.ay.mod)?.[1] ?? ''} · ${ARKALAR.find((a) => a[0] === arka)?.[1] ?? ''}`, alt: 'tasarim' },
      { k: 'yeniay', ic: 'yeni', n: 'Yeni açılan', val: s.ay.yeni === 'g' ? 'Google' : 'Başlangıç', alt: 'yeni' },
      { k: 'arac', ic: 'rectangle-horizontal', n: 'Çubuğu düzenle', dis: !duzenle, go: () => duzenle?.() },
      { k: 'sorun', ic: 'message-square-text', n: 'Sorun bildir', go: kap(() => d({ t: 'note', title: 'Sorun: ' + ad, text: `Sayfa: ${link}\nNe oldu:\n\nNe bekliyordum:\n` })) },
    ],
  ]

  // olmayan satırlar (ör. bizim sayfalarda Çevir) düşer
  const araK = (ara ?? '').trim().toLocaleLowerCase('tr')
  const gruplar = ham
    .map((g) => g.filter((o): o is MOge => !!o && (!yalniz || yalniz.includes(o.k)) && (!araK || String(o.n).toLocaleLowerCase('tr').includes(araK))))
    .filter((g) => g.length > 0)
  const bas = (o: MOge) => (o.alt ? setAlt(alt === o.alt ? null : o.alt) : o.go?.())
  const sinif = (o: MOge) => (o.red ? ' kirmizi' : '') + (o.alt ? ' alt' + (alt === o.alt ? ' on' : '') : '') + (o.on ? ' secili' : '')
  const satir = (o: MOge) => (
    <button key={o.k} className={'pr' + sinif(o)} disabled={o.dis} onClick={() => bas(o)} aria-label={o.ornek ? 'Örnek: henüz çalışmıyor' : undefined} aria-expanded={o.alt ? alt === o.alt : undefined}>
      <Ico n={o.ic} s={18} />
      <span className="n">{o.n}</span>
      {(o.val || o.ornek) && <span className="s">{o.ornek ? 'örnek' : o.val}</span>}
      {/* sondaki yuva her satırda var: değerler aynı çizgide durur, › olmayan satırda boş kalır */}
      <span className="mz">{o.alt && <Ico n="chevron-right" s={18} />}</span>
    </button>
  )
  const kutu = (o: MOge) => (
    <button key={o.k} className={'mk' + sinif(o) + (o.ornek ? ' ornek' : '')} disabled={o.dis} onClick={() => bas(o)} aria-label={o.n}>
      <Ico n={o.ic} s={18} />
      <span>{o.val && o.alt ? o.val : o.n}</span>
    </button>
  )
  const ciz = (o: MOge) => (gor === 'i' ? kutu(o) : satir(o))
  const etk = useEtiket()
  const secenek = (on: boolean, go: () => void, n: string, ic?: string) => (
    <button key={n} className="pr" onClick={go} aria-pressed={on}>
      {ic && <Ico n={ic} s={18} />}
      <span className="n">{n}</span>
      {on && <Ico n="check" s={18} />}
    </button>
  )
  const altIcerik = (k: AltK) => (
    <div className="altm">
      {k === 'sboy' && boylar().map((w) => secenek(p.w === w, () => d({ t: 'ws', id, w }), WN[w], WI[w]))}
      {/* böl: bölmede değilse yanına ya da altına yeni sekme ya da açık bir sekme; bölmedeyse yön ve kaldır */}
      {k === 'bol' &&
        (bolum ? (
          <>
            {secenek(bolum.yon === 'yan', () => d({ t: 'bol', id, yon: 'yan' }), 'Yan yana', 'bol-yan')}
            {secenek(bolum.yon === 'alt', () => d({ t: 'bol', id, yon: 'alt' }), 'Alt alta', 'bol-alt')}
            <div className="psep" />
            <button className="pr" onClick={() => d({ t: 'ayir', id })}>
              <Ico n="rectangle-horizontal" s={18} />
              <span className="n">Bölmeyi kaldır</span>
            </button>
          </>
        ) : (
          <>
            {secenek(false, () => d({ t: 'bol', id, yon: 'yan' }), 'Yandakiyle yan yana', 'bol-yan')}
            {secenek(false, () => d({ t: 'bol', id, yon: 'alt' }), 'Yandakiyle alt alta', 'bol-alt')}
            {bolAday.length > 0 && <div className="plab">Şununla yan yana</div>}
            {bolAday.map((q) => secenek(false, () => d({ t: 'bol', id, yon: 'yan', ile: q.id }), info(q).n, info(q).i))}
          </>
        ))}
      {/* küçükten büyüğe: Izgara, Şerit, Tam ekran */}
      {k === 'gor' && [...OLCEK.keys()].reverse().map((i) => secenek(seviye === i, () => olcek(i), OLCEK[i][1], OLCEK[i][0]))}
      {/* panonun üst kenarındaki etikette ne görünsün (Tam ekranda yalnız çarpı) */}
      {k === 'gor' && (
        <>
          <div className="psep" />
          {secenek(etk.ad, () => etiketYaz({ ad: !etk.ad }), 'Adı göster', 'tag')}
          {secenek(etk.kapat, () => etiketYaz({ kapat: !etk.kapat }), 'Kapat düğmesini göster', 'x')}
          {secenek(etk.boyut, () => etiketYaz({ boyut: !etk.boyut }), 'Boyut düğmesini göster', 'gen-h')}
        </>
      )}
      {k === 'boyut' && (
        <>
          <button className="pr" disabled={p.zoom >= 2} onClick={() => d({ t: 'zoom', id, z: p.zoom + 0.1 })}>
            <Ico n="plus" s={18} />
            <span className="n">Sayfayı büyüt</span>
          </button>
          <button className="pr" disabled={p.zoom <= 0.5} onClick={() => d({ t: 'zoom', id, z: p.zoom - 0.1 })}>
            <Ico n="minus" s={18} />
            <span className="n">Sayfayı küçült</span>
          </button>
          <button className="pr" disabled={p.zoom === 1} onClick={() => d({ t: 'zoom', id, z: 1 })}>
            <Ico n="undo-2" s={18} />
            <span className="n">Gerçek boyut</span>
            <span className="s">%100</span>
          </button>
        </>
      )}
      {k === 'tasarim' && (
        <>
          <div className="plab">Renk</div>
          {MODS.map(([v, n]) => secenek(s.ay.mod === v, () => d({ t: 'mod', v }), n))}
          <div className="plab">Arka plan</div>
          {ARKALAR.map(([v, n]) => secenek(arka === v, () => arkaYaz(v), n))}
          <div className="plab">Malzeme</div>
          {(
            [
              ['cam', 'Cam'],
              ['duz', 'Düz'],
            ] as const
          ).map(([v, n]) => secenek(malzeme === v, () => malzemeYaz(v), n))}
        </>
      )}
      {k === 'ekle' && (
        <>
          <div className="plab">{ad} nerede dursun</div>
          {kisa && secenek(!!f?.fav.includes(kisa), () => d({ t: 'fav', ref: kisa }), 'Kısayollar · ' + (FIRMS[p.fm]?.n ?? ''), 'star')}
          {web && p.ref && p.ref !== BASLA && secenek(gruptaMi(p.ref, 'sik'), () => p.ref && grubaAcKapa(p.ref, ad, 'sik'), 'Kısayollar · Tarayıcı', 'star')}
          {web && p.ref && p.ref !== BASLA && secenek(gruptaMi(p.ref, 'oku'), () => p.ref && grubaAcKapa(p.ref, ad, 'oku'), 'Okuma listesi', 'book-open')}
          {genelOlur && secenek(genelListe.includes(genelKey), () => genelAcKapa(genelKey), 'Ana sayfa · Genel kısayollar', 'gor-ana')}
          {cubukKey && secenek(ekliMi(cubukKey), () => (ekliMi(cubukKey) ? cubuktanCikar(cubukKey) : cubugaEkle(cubukKey)), 'Üst çubuk', 'rectangle-horizontal')}
          {!kisa && !genelOlur && <div className="note">Bu sayfa bir yere eklenemez.</div>}
        </>
      )}
      {k === 'bul' && (
        <div className="pr bul-sat">
          <Ico n="search" s={18} />
          <input
            className="bul-g"
            autoFocus
            value={bulYazi}
            placeholder="Sayfada ara"
            aria-label="Sayfada ara"
            onChange={(e) => {
              setBulYazi(e.target.value)
              setBulSay(e.target.value ? sayfadaBul(id, e.target.value) : (sayfadaBul(id, ''), null))
            }}
          />
          {bulSay !== null && <span className="s">{bulSay}</span>}
        </div>
      )}
      {k === 'site' && (
        <>
          <div className="plab">{ad}</div>
          {web && p.ref && (
            <div className="pr">
              <Ico n={p.ref.startsWith('https:') ? 'shield-check' : 'shield'} s={18} />
              <span className="n">{p.ref.startsWith('https:') ? 'Bağlantı güvenli' : 'Bağlantı güvenli değil'}</span>
            </div>
          )}
          {[...DURUM, ...SITE_AYAR].map(([dk, ic, n]) => (
            <div className="pr" key={dk}>
              <Ico n={ic} s={18} />
              <span className="n">{n}</span>
              <button className={'sw' + (durum[dk] ? ' on' : '')} onClick={() => setDurum({ ...durum, [dk]: !durum[dk] })} aria-label={`${n} izni`} aria-pressed={durum[dk]} />
            </div>
          ))}
          <button className="pr" aria-label="Örnek: henüz çalışmıyor">
            <Ico n="shield-check" s={18} />
            <span className="n">Gizlilik raporu</span>
            <span className="s">örnek</span>
          </button>
          <button className="pr kirmizi" aria-label="Örnek: henüz çalışmıyor">
            <Ico n="trash-2" s={18} />
            <span className="n">Site verilerini sil</span>
            <span className="s">örnek</span>
          </button>
        </>
      )}
      {k === 'indir' && <Indirilenler />}
      {k === 'qr' && (
        <div className="qr-kutu">
          <QrKod metin={link} />
          <span className="s">{link}</span>
        </div>
      )}
      {k === 'kaydet' && (
        <>
          <button className="pr" disabled={web} onClick={() => yazdirSayfa(id)} aria-label={web ? 'Başka bir sitenin sayfası buradan yazdırılamaz' : undefined}>
            <Ico n="file-text" s={18} />
            <span className="n">PDF olarak kaydet</span>
            {web && <span className="s">bu sitede olmaz</span>}
          </button>
          <button className="pr" aria-label="Örnek: henüz çalışmıyor">
            <Ico n="camera" s={18} />
            <span className="n">Ekran görüntüsü</span>
            <span className="s">örnek</span>
          </button>
          <button className="pr" aria-label="Örnek: henüz çalışmıyor">
            <Ico n="arrow-down" s={18} />
            <span className="n">Sayfayı kaydet</span>
            <span className="s">örnek</span>
          </button>
        </>
      )}
      {k === 'eklenti' && (
        <>
          <div className="note">Yüklü eklenti yok.</div>
          <button className="pr" aria-label="Örnek: henüz çalışmıyor">
            <Ico n="plus" s={18} />
            <span className="n">Eklenti ekle</span>
            <span className="s">örnek</span>
          </button>
        </>
      )}
      {k === 'yeni' &&
        (
          [
            ['b', 'Başlangıç sayfası'],
            ['g', 'Google'],
          ] as const
        ).map(([v, n]) => secenek(s.ay.yeni === v, () => d({ t: 'yeniAyar', v }), n))}
      {k === 'pano' && (
        <>
          {web && secenek(false, () => p.ref && window.open(p.ref, '_blank', 'noopener'), 'Ayrı pencerede aç', 'external-link')}
          {p.grp
            ? secenek(false, () => d({ t: 'grp', id, to: 'none' }), 'Klasörden çıkar', 'folder')
            : [
                secenek(false, () => d({ t: 'grp', id, to: 'new' }), 'Yeni klasöre al', 'folder'),
                ...s.st.groups.map((g) => secenek(false, () => d({ t: 'grp', id, to: g.id }), g.n + ' klasörüne al', 'folder')),
              ]}
        </>
      )}
    </div>
  )

  return (
    <div className={'pop ustp sm' + (gor === 'i' ? ' ikonlu' : '')} role="menu" aria-label="Sayfa menüsü">
      {gruplar.map((g, gi) => (
        <div className="mgrup" key={gi}>
          {gi > 0 && <div className="psep" />}
          {gor === 'i' ? <div className="mgrid">{g.map(ciz)}</div> : g.map(ciz)}
          {alt && g.some((o) => o.alt === alt) && altIcerik(alt)}
        </div>
      ))}
      <div className="psep" />
      {/* en altta: menünün görünümü (Kısayollar'daki düğmelerle aynı tip; seçili olan beyaz) */}
      {(
        <div className="seg kisa-sec mduz" role="group" aria-label="Menü görünümü">
          <button className={gor === 'l' ? 'on' : ''} aria-pressed={gor === 'l'} onClick={() => setGor('l')}>
            <Ico n="gor-liste" s={18} />
            Liste
          </button>
          <button className={gor === 'i' ? 'on' : ''} aria-pressed={gor === 'i'} onClick={() => setGor('i')}>
            <Ico n="gor-ikon" s={18} />
            İkon
          </button>
        </div>
      )}
    </div>
  )
}

// ---- ⋯ Daha fazla: yalnız sekmeler ve hesap. Sabitlenenlere hızlı geçiş, sekmeler (liste ya da ikon),
//   en altta "Yeni sekme" ve bölüm seçici (Stüdyo · Atölye · Hesap). Görünüm ve boyut adres alanındaki düğmelerde,
//   renk modu ve yardımcı sayfa menüsündedir.

// ---- Çubuğu düzenle: sürükle-bırak. Üstte çubuğun önizlemesi (dört bölge), altta eklenebilecekler ve sabitlenenler.
//   Sürükle: bölgeler arasında ya da bölge içinde taşır; palete geri bırakınca çıkarır. Bas: hep görünür ↔ fareyle.
//   Klavye: öğe seçiliyken ← → taşır, Sil çıkarır, Boşluk fareyle/hep arasında geçer. Gerçek çubuk da aynı anda değişir.

/** Kısayol öğesinin adı, ikonu ve açık olup olmadığı. */
function kisaOgesi(s: State, kind: 'tool' | 'proj', id: string): { n: string; i: string; open: boolean } | null {
  const open = s.st.panes.some((p) => p.kind === kind && p.ref === id)
  if (kind === 'tool') return T[id] ? { n: T[id].n, i: T[id].i, open } : null
  const dv = Object.keys(FIRMS).map((k) => devOf(k, id)).find(Boolean)
  return dv ? { n: dv.n, i: dv.i, open } : null
}

type Secim = { tur: 'oge'; yer: Yer } | { tur: 'grup'; g: string } | null

function DuzenEditor({ s, kapat }: { s: State; kapat: () => void }) {
  const duzen = useDuzen()
  const [secim, setSecim] = useState<Secim>(null)
  const [hedef, setHedef] = useState<Yer | null>(null)
  const [listeUstunde, setListeUstunde] = useState(false)
  const yaz = (d: Duzen) => duzenYaz(d)
  // editör kapanınca (Bitti ya da dışarı tıklama) içi boş kalan gruplar silinir
  useEffect(() => () => duzenYaz(temizle(duzenSimdi())), [])
  const ekli = useEkli()
  const kisa = (k: string) => kisaOgesi(s, k.split(':')[1] as 'tool' | 'proj', k.split(':')[2])
  // kısayolun alanı (Stüdyo, Atölye…): adının yanında soluk yazılır
  const alanOf = (k: string) => FIRMS[k.split(':')[3] ?? '']?.n
  const ad = (k: string) => (k.startsWith('kisa:') ? (kisa(k)?.n ?? k) : (OGELER[k]?.n ?? k))
  const ikon = (k: string) => (k.startsWith('kisa:') ? (kisa(k)?.i ?? 'square') : (OGELER[k]?.i ?? 'square'))

  const veri = (e: DragEvent) => {
    try {
      return JSON.parse(e.dataTransfer.getData('text/plain')) as { k: string; from: Yer | null }
    } catch {
      return null
    }
  }
  const basla = (e: DragEvent, k: string, from: Yer | null) => {
    e.stopPropagation()
    e.dataTransfer.setData('text/plain', JSON.stringify({ k, from }))
    e.dataTransfer.effectAllowed = 'move'
  }
  /** Bırakılacak sıra: farenin altındaki öğenin soluna mı sağına mı. */
  const siraOf = (e: DragEvent, g: string): Yer => {
    const ogeler = [...(e.currentTarget as HTMLElement).querySelectorAll<HTMLElement>(':scope > .dz-oge')]
    const i = ogeler.findIndex((el) => {
      const r = el.getBoundingClientRect()
      return e.clientX < r.left + r.width / 2
    })
    return { g, i: i < 0 ? ogeler.length : i }
  }
  const birak = (e: DragEvent, g: string) => {
    e.preventDefault()
    e.stopPropagation()
    const v = veri(e)
    const h = siraOf(e, g)
    setHedef(null)
    if (!v) return
    yaz(tasi(duzen, v.from, v.k, h))
    setSecim(null)
  }
  const listeyeBirak = (e: DragEvent) => {
    e.preventDefault()
    setListeUstunde(false)
    const v = veri(e)
    if (v?.from) yaz(cikar(duzen, v.from))
    setSecim(null)
  }
  /** Sıra: bütün yerler soldan sağa (klavyeyle taşımak için). */
  const yerler = [...duzen.sol.map((g) => g.id), 'ortaSol', 'ortaSag', ...duzen.sag.map((g) => g.id)]
  const klavye = (e: TusOlayi, yer: Yer) => {
    const a = dizi(duzen, yer.g) ?? []
    if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault()
      yaz(cikar(duzen, yer))
      setSecim(null)
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault()
      const sag = e.key === 'ArrowRight'
      const yi = yerler.indexOf(yer.g)
      let hedefYer: Yer = { g: yer.g, i: sag ? yer.i + 2 : yer.i - 1 }
      // yerin kenarındaysa komşu yere geçer
      if (hedefYer.i < 0) {
        if (yi === 0) return
        const g = yerler[yi - 1]
        hedefYer = { g, i: dizi(duzen, g)?.length ?? 0 }
      } else if (hedefYer.i > a.length) {
        if (yi === yerler.length - 1) return
        hedefYer = { g: yerler[yi + 1], i: 0 }
      }
      const y = tasi(duzen, yer, a[yer.i].k, hedefYer)
      yaz(y)
      const yeniA = dizi(y, hedefYer.g) ?? []
      const yeniI = hedefYer.g === yer.g ? yer.i + (sag ? 1 : -1) : sag ? 0 : yeniA.length - 1
      setSecim({ tur: 'oge', yer: { g: hedefYer.g, i: Math.max(0, Math.min(yeniI, yeniA.length - 1)) } })
    } else if (e.key === ' ') {
      e.preventDefault()
      yaz(fareDegistir(duzen, yer))
    }
  }

  const ogeler = (g: string, a: Oge[]) =>
    a.map((o, i) => {
      const sec = secim?.tur === 'oge' && secim.yer.g === g && secim.yer.i === i
      return (
        <button
          key={o.k + i}
          className={'dz-oge' + (o.fare ? ' fare' : '') + (o.k === 'bosluk' ? ' bosluk' : '') + (sec ? ' sec' : '') + (hedef?.g === g && hedef.i === i ? ' once' : '')}
          draggable
          onDragStart={(e) => basla(e, o.k, { g, i })}
          onClick={(e) => {
            e.stopPropagation()
            if (sec) yaz(fareDegistir(duzen, { g, i }))
            else setSecim({ tur: 'oge', yer: { g, i } })
          }}
          onKeyDown={(e) => klavye(e, { g, i })}
          aria-label={`${ad(o.k)}, ${o.fare ? 'fareyle görünür' : 'hep görünür'}${KILITLI.includes(o.k) ? ', kaldırılamaz' : ''}`}
          aria-pressed={sec}
        >
          {o.k !== 'bosluk' && <Ico n={ikon(o.k)} s={18} />}
          {o.fare && <i className="dz-fare" aria-hidden />}
        </button>
      )
    })
  /** Bırakma alanı: bir grup ya da ortanın bir yanı. */
  const alan = (g: string, a: Oge[], ek: string, etiket: string) => (
    <div
      key={g}
      className={'dz-bolge' + ek + (hedef?.g === g ? ' hedef' : '') + (secim?.tur === 'grup' && secim.g === g ? ' sec' : '')}
      aria-label={etiket}
      onClick={(e) => {
        e.stopPropagation()
        if (grupOf(duzen, g)) setSecim({ tur: 'grup', g })
      }}
      onDragOver={(e) => {
        e.preventDefault()
        e.stopPropagation()
        const h = siraOf(e, g)
        if (h.g !== hedef?.g || h.i !== hedef?.i) setHedef(h)
      }}
      onDragLeave={(e) => {
        if (!(e.currentTarget as HTMLElement).contains(e.relatedTarget as Node)) setHedef(null)
      }}
      onDrop={(e) => birak(e, g)}
    >
      {ogeler(g, a)}
      {hedef?.g === g && hedef.i >= a.length && a.length > 0 && <span className="dz-son" aria-hidden />}
      {a.length === 0 && <span className="dz-bos">Buraya sürükle</span>}
    </div>
  )
  const grupAlani = (gr: Grup) => alan(gr.id, gr.ogeler, gr.seffaf ? ' seffaf' : ' cam', gr.seffaf ? 'Şeffaf grup' : 'Grup')
  const yeniGrup = (taraf: Taraf) => {
    const [y, id] = grupEkle(duzen, taraf)
    yaz(y)
    setSecim({ tur: 'grup', g: id })
  }
  /** "+" ile eklenen öğe nereye gider: seçili gruba, seçili öğenin yanına, yoksa en sağdaki gruba (yoksa yeni grup). */
  const ekle = (k: string) => {
    let d = duzen
    let yer: Yer
    if (secim?.tur === 'grup') yer = { g: secim.g, i: dizi(d, secim.g)?.length ?? 0 }
    else if (secim?.tur === 'oge') yer = { g: secim.yer.g, i: secim.yer.i + 1 }
    else {
      let g = d.sag[d.sag.length - 1]?.id
      if (!g) [d, g] = grupEkle(d, 'sag')
      yer = { g, i: dizi(d, g)?.length ?? 0 }
    }
    yaz(tasi(d, null, k, yer))
  }

  const secOge = secim?.tur === 'oge' ? dizi(duzen, secim.yer.g)?.[secim.yer.i] : undefined
  const secGrup = secim?.tur === 'grup' ? grupOf(duzen, secim.g) : undefined
  const satir = (k: string, n: string, i: string, alt: string) => {
    const var_ = vardir(duzen, k)
    return (
      <div key={k} className={'dz-satir' + (var_ ? ' var' : '')} draggable={!var_} onDragStart={(e) => basla(e, k, null)}>
        <Ico n={i} s={18} />
        <span className="n">{n}</span>
        <span className="s">{var_ ? 'Çubukta' : alt}</span>
        <button className="hb" disabled={var_} onClick={() => ekle(k)} aria-label={`${n} ekle`}>
          <Ico n={var_ ? 'check' : 'plus'} s={18} />
        </button>
      </div>
    )
  }

  return (
    <div className="pop ustp duzen dz" role="dialog" aria-label="Çubuğu düzenle" onClick={() => setSecim(null)}>
      <div className="dz-bas">
        <b>Çubuğu düzenle</b>
        <span className="s">Sürükle bırak ya da + ile ekle.</span>
      </div>

      {/* önizleme: gerçek çubuğun aynısı. İki uçta yeni grup; boş grup kapanınca silinir. */}
      <div className="dz-cubuk">
        <button className="dz-grup-ekle" onClick={(e) => (e.stopPropagation(), yeniGrup('sol'))} aria-label="Sola yeni grup">
          <Ico n="plus" s={16} />
        </button>
        {duzen.sol.map(grupAlani)}
        <div className="dz-orta cam">
          {alan('ortaSol', duzen.ortaSol, '', 'Ortanın solu')}
          <span className="dz-ad">Pencerenin adı</span>
          {alan('ortaSag', duzen.ortaSag, '', 'Ortanın sağı')}
        </div>
        {duzen.sag.map(grupAlani)}
        <button className="dz-grup-ekle" onClick={(e) => (e.stopPropagation(), yeniGrup('sag'))} aria-label="Sağa yeni grup">
          <Ico n="plus" s={16} />
        </button>
      </div>

      <div className="dz-bilgi" aria-live="polite" onClick={(e) => e.stopPropagation()}>
        {secOge && secim?.tur === 'oge' ? (
          <>
            <b>{ad(secOge.k)}</b>
            <span>{secOge.fare ? 'Fareyle görünür' : 'Hep görünür'}</span>
            <button className="dz-dugme" onClick={() => yaz(fareDegistir(duzen, secim.yer))}>
              {secOge.fare ? 'Hep göster' : 'Fareyle göster'}
            </button>
            {!KILITLI.includes(secOge.k) && (
              <button
                className="dz-dugme"
                onClick={() => {
                  yaz(cikar(duzen, secim.yer))
                  setSecim(null)
                }}
              >
                Çıkar
              </button>
            )}
          </>
        ) : secGrup ? (
          <>
            <b>Grup</b>
            <span>{secGrup.seffaf ? 'Şeffaf' : 'Cam'}</span>
            <button className="dz-dugme" onClick={() => yaz(seffafDegistir(duzen, secGrup.id))}>
              {secGrup.seffaf ? 'Cam yap' : 'Şeffaf yap'}
            </button>
            <button
              className="dz-dugme"
              disabled={secGrup.ogeler.some((o) => KILITLI.includes(o.k))}
              onClick={() => {
                yaz(grupSil(duzen, secGrup.id))
                setSecim(null)
              }}
            >
              Grubu sil
            </button>
          </>
        ) : (
          null
        )}
      </div>

      {/* eklenen kısayollar (sayfa menüsü › Çubuğa ekle): basınca çubuğa girer ya da çıkar; − listeden kaldırır */}
      {ekli.length > 0 && (
        <div className="dz-ekli" onClick={(e) => e.stopPropagation()}>
          {ekli.map((k) => {
            const x = kisa(k)
            if (!x) return null
            const var_ = vardir(duzen, k)
            const yer = (() => {
              for (const g of yerler) {
                const i = (dizi(duzen, g) ?? []).findIndex((o) => kisaKok(o.k) === kisaKok(k))
                if (i >= 0) return { g, i }
              }
              return null
            })()
            return (
              <div key={k} className={'dz-ek' + (var_ ? ' var' : '')} draggable={!var_} onDragStart={(e) => basla(e, k, null)}>
                <button className="dz-ek-ic" onClick={() => (yer ? yaz(cikar(duzen, yer)) : ekle(k))} aria-pressed={var_} aria-label={`${x.n}${var_ ? ', çubukta' : ''}`}>
                  <Ico n={x.i} s={20} />
                  {var_ && <i className="dz-tik" aria-hidden />}
                </button>
                <span className="n">{x.n}</span>
                {alanOf(k) && <span className="s">{alanOf(k)}</span>}
                <button className="dz-ek-sil" onClick={() => cubuktanCikar(k)} aria-label={`${x.n} listeden kaldır`}>
                  <Ico n="minus" s={12} />
                </button>
              </div>
            )
          })}
        </div>
      )}
      <div
        className={'dz-liste' + (listeUstunde ? ' hedef' : '')}
        onDragOver={(e) => {
          e.preventDefault()
          setListeUstunde(true)
        }}
        onDragLeave={() => setListeUstunde(false)}
        onDrop={listeyeBirak}
        onClick={(e) => e.stopPropagation()}
      >
        {/* işlevler gruplarına göre */}
        {[...new Set(Object.values(OGELER).map((o) => o.g))].map((g) => (
          <div key={g} className="dz-grup">
            <div className="bbas ys-lab">
              <span>{g}</span>
              <i />
            </div>
            {Object.keys(OGELER)
              .filter((k) => OGELER[k].g === g)
              .map((k) => satir(k, OGELER[k].n, OGELER[k].i, OGELER[k].d))}
          </div>
        ))}
      </div>

      <div className="duzf" onClick={(e) => e.stopPropagation()}>
        <button
          className="pr"
          onClick={() => {
            duzenSifirla()
            setSecim(null)
          }}
        >
          <Ico n="undo-2" s={18} />
          <span>Varsayılana dön</span>
        </button>
        <button className="aib" onClick={kapat}>
          Bitti
        </button>
      </div>
    </div>
  )
}

// ---- Yardımcı ile yeni uygulama

const ORNEK = ['Sosyal medyamı yönetecek bir şey', 'Giderlerimi takip et', 'Randevu defteri']

function AskBox() {
  const { d } = useSerit()
  const [v, setV] = useState('')
  return (
    <div className="pop r" role="dialog" aria-label="Yardımcı ile yeni uygulama">
      <div className="note">Ne lazım? Yardımcı onu sağa yeni bir pano olarak kurar.</div>
      <input
        className="cin"
        autoFocus
        value={v}
        placeholder="Örn. sosyal medyamı yönetecek bir şey"
        aria-label="İstek"
        autoComplete="off"
        onChange={(e) => setV(e.target.value)}
        onKeyDown={(e) => {
          if (e.key !== 'Enter') return
          e.preventDefault()
          d({ t: 'make', q: v })
        }}
      />
      <div className="chips">
        {ORNEK.map((x) => (
          <button key={x} onClick={() => d({ t: 'make', q: x })}>
            {x}
          </button>
        ))}
      </div>
      <button className="aib" onClick={() => d({ t: 'make', q: v })}>
        Oluştur
      </button>
    </div>
  )
}
