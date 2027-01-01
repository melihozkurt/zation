// Mac uygulamalarını şeritteki yuvasında tutar (Erişilebilirlik izni ister).
// Burası yalnız yuvaların yerini ölçüp yollar; pencereyi bulmak, yerleştirmek, kabuğu hemen altına ya da üstüne almak
// ve kapanan, dışarı çekilen pencereyi fark etmek src-tauri/src/pencere.rs'in işidir (olanlar `mac-olay` ile gelir).
import { invoke } from '@tauri-apps/api/core'
import { listen } from '@tauri-apps/api/event'
import { useSyncExternalStore, type Dispatch } from 'react'
import type { Action, Pane } from './model.ts'
import { BASLANGIC, DURGUN, ICERDE, gecisAdim, gorunenOran, suzul, yerlestir, type Gecis, type Yer } from './gecis.ts'
import { kabukSimdi } from './kabuk.ts'
import { arayuzOlcek, kayiyorMu, masaustu, windows, resimOku, resimYaz } from './yerli.ts'

/** oturan: penceresi bulunmuş sekmeler (ötekilerde yer tutucu "açılıyor" yazar). ekran: Ekran Kaydı izni (görüntü için).
 *  yer: son görüntünün yuva içindeki yeri */
export type ResimYeri = { x: number; y: number; en: number; boy: number }
type Durum = { izin: boolean; ekran: boolean; oturan: ReadonlySet<string>; yer: Readonly<Record<string, ResimYeri>> }
let durum: Durum = { izin: false, ekran: false, oturan: new Set(), yer: {} }
const dinleyen = new Set<() => void>()
const yaz = (d: Partial<Durum>) => {
  durum = { ...durum, ...d }
  dinleyen.forEach((f) => f())
}
const oturanYaz = (id: string, var_: boolean) => {
  const y = new Set(durum.oturan)
  if (var_) y.add(id)
  else y.delete(id)
  yaz({ oturan: y })
}

/** İzin durumunu okur; `sor` doğruysa macOS izin penceresini gösterir (izni kullanıcı Sistem Ayarları'ndan verir). */
async function izinOku(sor = false): Promise<boolean> {
  if (!masaustu) return false
  try {
    const izin = await invoke<boolean>('ax_izin', { sor })
    if (izin !== durum.izin) yaz({ izin })
    return izin
  } catch {
    return false
  }
}

export function useMac(): Durum {
  return useSyncExternalStore(
    (f) => {
      dinleyen.add(f)
      return () => void dinleyen.delete(f)
    },
    () => durum,
  )
}

/** İzin ister ve Sistem Ayarları'nda Erişilebilirlik sayfasını açar; izni orada kullanıcı verir. */
export async function izinIste(): Promise<void> {
  if (await izinOku(true)) return
  await invoke('ax_ayar_ac').catch(() => {})
}

async function ekranOku(sor = false): Promise<boolean> {
  if (!masaustu) return false
  const ekran = await invoke<boolean>('ekran_izni', { sor }).catch(() => false)
  if (ekran !== durum.ekran) yaz({ ekran })
  return ekran
}
/** Kaydırırken görüntünün kalması için Ekran Kaydı izni ister ve o ayar sayfasını açar. */
export async function ekranIste(): Promise<void> {
  if (await ekranOku(true)) return
  await invoke('ekran_ayar_ac').catch(() => {})
}

/** Bunlardan biri görünürken kabuk öne geçer ve oturan pencereleri örter (menü altta kalmasın). */
const ORTU = '.pop, .ctx, .lsy, .kb-pop, .ovw'

type Yuva = { id: string; yol: string; x: number; y: number; en: number; boy: number; gorunur: boolean; /** kaydırırken gelen örtü: oranı ve yatay yeri (görünen kısım) */ ortu: number; bx: number; ben: number }
/** bütün alanlardaki Mac sekmeleri: kimlik → uygulama yolu */
let sekmeler = new Map<string, string>()
/** bizim kapatmadıklarımız: pencere zaten gitti ya da dışarı çıktı, kapatma isteği yollanmaz */
const biten = new Set<string>()
const sonYer = new Map<string, Yuva>()
const gecis = new Map<string, Gecis>()
/** pencerenin durduğu yer: kaydırırken değişmez, şerit durunca sekmesine süzülür */
const konan = new Map<string, Yer>()
/** şu an süzülenler: pencere bir iki kare geriden gelir, zemindeki delik o sırada kapalı durur */
const suzulen = new Set<string>()
/** sekmenin son ölçülen yeri, o karenin ve son kıpırdamanın zamanı */
const iz = new Map<string, { yer: Yer; t: number; oynama: number }>()
/** gerçekten önde olan pencereler (Mac tarafından) */
const onde = new Set<string>()
/** zeminde deliği olabilecekler: bir kez öne geldiği görülmüş, hâlâ açık duranlar */
const delikli = new Set<string>()
/** kullanıcı uygulamayı kendi kenarından boyutlandırdı: bu ana kadar sekme ona uyarken solma yok */
const serbest = new Map<string, number>()
const uzak = (a: Yer, b: Yer) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y), Math.abs(a.en - b.en), Math.abs(a.boy - b.boy))
let sonRenk = ''
let sonYollanan = '[]'
let sonAlan = 'null'
let sonIzin = 0
let sonEkran = 0
let sonGoruntu = false

/** Durum değişince çağrılır: kapanan sekmenin penceresi de kapanır. */
export function macSekmeler(panolar: Pane[]): void {
  if (!masaustu) return
  const yeni = new Map(panolar.filter((p) => p.kind === 'mac' && p.ref).map((p) => [p.id, p.ref as string]))
  for (const id of sekmeler.keys())
    if (!yeni.has(id)) {
      if (!biten.delete(id)) void invoke('ax_birak', { id, kapat: true }).catch(() => {})
      sonYer.delete(id)
      gecis.delete(id)
      konan.delete(id)
      suzulen.delete(id)
      iz.delete(id)
      onde.delete(id)
      delikli.delete(id)
      serbest.delete(id)
      pencereYeri.delete(id)
      resimYaz(id, null)
      oturanYaz(id, false)
    }
  sekmeler = yeni
}

/** Uygulamayı dışarı çıkarır: sekme gider, pencere açık kalır. */
export function macCikar(id: string, d: Dispatch<Action>): void {
  biten.add(id)
  void invoke('ax_birak', { id, kapat: false }).catch(() => {})
  d({ t: 'close', id, iz: false })
}

/** Oturan uygulamanın kendi menüsündeki ⌘ kısayollu komutu çalıştırır (v yapıştır, c kopyala, k temizle, f bul, z geri al). */
export const macKomut = (id: string, harf: 'v' | 'c' | 'k' | 'f' | 'z'): void => {
  if (masaustu) void invoke('ax_komut', { id, harf }).catch((e) => console.warn('komut:', e))
}

function olc(): Yuva[] {
  const ortulu = !!document.querySelector(ORTU) || document.body.classList.contains('rzing')
  const kayiyor = kayiyorMu()
  const el = new Map([...document.querySelectorAll<HTMLElement>('.strip .mac-yuva[data-id]')].map((e) => [e.dataset.id, e]))
  return [...sekmeler].map(([id, yol]) => {
    const e = el.get(id)
    const r = e?.getBoundingClientRect()
    const once = sonYer.get(id)
    // sekme ekranda değil (başka alan, gizli, kaydırılmış): son yerinde örtülü bekler
    if (!e || !r || e.closest('.app.izgara, .app.liste')) return { ...(once ?? { id, yol, x: 80, y: 80, en: 800, boy: 600, bx: 0, ben: 0 }), gorunur: false, ortu: 0 }
    const s = e.closest('.strip')?.getBoundingClientRect()
    const tam = !s || (r.left >= Math.max(s.left, 0) - 2 && r.right <= Math.min(s.right, window.innerWidth) + 2)
    // Olağan hâl: şerit kayarken uygulama olduğu yerde durur, şerit durunca sekmesine süzülür, sekmesi çıkınca solar (gecis.ts).
    // Görüntü seçilmişse: kaydırırken pencere örtülür, yerinde görüntüsü kayar; durunca canlısı oturur.
    const goruntu = kabukSimdi().goruntu && durum.ekran && !!resimOku(id)
    const kenarSol = Math.max(s?.left ?? 0, 0)
    const kenarSag = Math.min(s?.right ?? window.innerWidth, window.innerWidth)
    const simdi = performance.now()
    const yer: Yer = { x: r.left, y: r.top, en: r.width, boy: r.height }
    const o = iz.get(id)
    const oynama = !o || uzak(o.yer, yer) >= 0.5 ? simdi : o.oynama
    iz.set(id, { yer, t: simdi, oynama })
    const uyuyor = (serbest.get(id) ?? 0) > simdi
    const durgun = simdi - oynama >= DURGUN
    // Sabitlenen sekmelerin altından geçen uygulama onları örtmesin: alan, sabitlenenlerin arasında kalan yerdir
    const sabit = !!e.closest('.yapis-sol, .yapis-sag')
    let [sol, sag] = [kenarSol, kenarSag]
    if (!sabit)
      for (const n of e.closest('.strip')?.querySelectorAll<HTMLElement>(':scope > .yapis-sol, :scope > .yapis-sag') ?? []) {
        const q = n.getBoundingClientRect()
        if (n.classList.contains('yapis-sol')) sol = Math.max(sol, q.right)
        else sag = Math.min(sag, q.left)
      }
    const hedef = sabit ? yer : yerlestir(yer, sol, sag, kabukSimdi().alt ? 20 : 14)
    const gorunen = gorunenOran(yer, sol, sag)
    const dt = o ? (simdi - o.t) / 16.7 : 1
    const eski = gecis.get(id) ?? BASLANGIC
    if (uyuyor || !konan.has(id)) konan.set(id, hedef)
    const g = gecisAdim(eski, { icerde: gorunen >= ICERDE, durgun, onde: onde.has(id), bagli: durum.oturan.has(id), dt })
    gecis.set(id, g)
    // örtünün altındayken doğrudan yerine konur; görünürken yalnız şerit durunca, süzülerek
    if (g.hal === 'aciliyor' && g.oran === 1 && durgun) konan.set(id, hedef)
    const suzuluyor = g.hal === 'acik' && durgun && konan.get(id) !== hedef
    if (suzuluyor) konan.set(id, suzul(konan.get(id) as Yer, hedef, dt))
    if (suzuluyor && uzak(konan.get(id) as Yer, hedef) > 0) suzulen.add(id)
    else suzulen.delete(id)
    if (g.hal !== 'acik') delikli.delete(id)
    else if (onde.has(id)) delikli.add(id)
    const k = goruntu ? yer : (konan.get(id) as Yer)
    // ikon ve ad, sekme alana girdikçe belirir, çıktıkça solar
    e.style.setProperty('--gor', String(Math.round(Math.max(0, Math.min(1, gorunen * 1.25 - 0.15)) * 50) / 50))
    const bx = Math.max(k.x, kenarSol)
    const y: Yuva = {
      id,
      yol,
      x: Math.round(k.x),
      y: Math.round(k.y),
      en: Math.round(k.en),
      boy: Math.round(k.boy),
      gorunur: !ortulu && (goruntu ? tam && !kayiyor : g.hal !== 'gizli') && k.en >= 200 && k.boy >= 150,
      ortu: goruntu || ortulu ? 0 : Math.round(g.oran * 50) / 50,
      bx: Math.round(bx),
      ben: Math.max(0, Math.round(Math.min(k.x + k.en, kenarSag) - bx)),
    }
    if (!y.gorunur) onde.delete(id)
    if (y.gorunur || !once) sonYer.set(id, y)
    return y.gorunur ? y : { ...(sonYer.get(id) ?? y), gorunur: false, ortu: y.ortu, bx: y.bx, ben: y.ben }
  })
}

/** Uygulamaların pencerelerinin yuva içindeki gerçek yeri (Mac tarafından; ortalanan küçük pencerede yuvadan küçüktür). */
const pencereYeri = new Map<string, ResimYeri>()
let sonDelik = ''
/** Köşe: Mac pencerelerinin köşesinden biraz yuvarlak, delikten masaüstü görünmesin. */
const DELIK_KOSE = 18

/** Oturan uygulamaların durduğu yerleri zeminden keser. Yalnız uygulama gerçekten öndeyken: yoksa delikten arkadaki başka uygulama görünür. */
function delikAc(): void {
  const zemin = document.querySelector<HTMLElement>('.zemin')
  if (!zemin) return
  let yol = ''
  const goruntu = kabukSimdi().goruntu && durum.ekran
  const kayiyor = kayiyorMu() || document.body.classList.contains('rzing')
  for (const e of document.querySelectorAll<HTMLElement>('.strip .mac-yuva[data-id]')) {
    const id = e.dataset.id as string
    const k = pencereYeri.get(id)
    const r = e.getBoundingClientRect()
    const s = e.closest('.strip')?.getBoundingClientRect()
    const acik = !!k && durum.oturan.has(id) && (goruntu ? !kayiyor && !!s && r.left >= s.left - 2 && r.right <= s.right + 2 : delikli.has(id)) && !e.closest('.app.izgara, .app.liste, .app.bosluk')
    if (acik !== 'delik' in e.dataset) {
      if (acik) e.dataset.delik = '1'
      else delete e.dataset.delik
    }
    if (!acik || suzulen.has(id)) continue
    // delik pencerenin durduğu yerdedir (kaydırırken sekmesi altından kayar); yuvadan taşan kısım kesilmez
    const t = goruntu ? { x: r.left, y: r.top, en: r.width, boy: r.height } : konan.get(id)
    if (!t) continue
    const x1 = Math.max(t.x, t.x + k.x), y1 = Math.max(t.y, t.y + k.y)
    const x2 = Math.min(t.x + t.en, t.x + k.x + k.en), y2 = Math.min(t.y + t.boy, t.y + k.y + k.boy)
    const q = DELIK_KOSE
    if (x2 - x1 < 2 * q || y2 - y1 < 2 * q) continue
    yol += `M${x1 + q} ${y1}H${x2 - q}Q${x2} ${y1} ${x2} ${y1 + q}V${y2 - q}Q${x2} ${y2} ${x2 - q} ${y2}H${x1 + q}Q${x1} ${y2} ${x1} ${y2 - q}V${y1 + q}Q${x1} ${y1} ${x1 + q} ${y1}Z`
  }
  const kes = yol ? `path(evenodd,"M0 0H${window.innerWidth}V${window.innerHeight}H0Z${yol}")` : ''
  if (kes === sonDelik) return
  sonDelik = kes
  zemin.style.clipPath = kes
}

function kare() {
  // izin yokken iki saniyede bir bakılır: kullanıcı izni verince kendiliğinden başlasın
  if (sekmeler.size && !durum.izin && performance.now() - sonIzin > 2000) {
    sonIzin = performance.now()
    void izinOku()
  }
  // görüntü kullanımı seçmeli: açıksa izin durumu ara ara okunur, kapalıysa hiç dokunulmaz
  const gor = kabukSimdi().goruntu
  if (gor !== sonGoruntu) {
    sonGoruntu = gor
    void invoke('goruntu_ac', { acik: gor }).catch(() => {})
    if (!gor) for (const id of sekmeler.keys()) resimYaz(id, null)
  }
  if (gor && !durum.ekran && performance.now() - sonEkran > 3000) {
    sonEkran = performance.now()
    void ekranOku()
  }
  delikAc()
  // örtü zeminle aynı renkte olsun
  const zr = getComputedStyle(document.querySelector('.zemin') ?? document.body).backgroundColor
  if (zr !== sonRenk) {
    sonRenk = zr
    const [kr, kg, kb2] = (zr.match(/[\d.]+/g) ?? []).map(Number)
    if ([kr, kg, kb2].every((v) => v >= 0 && v <= 255)) void invoke('ortu_renk', { r: Math.round(kr), g: Math.round(kg), b: Math.round(kb2) }).catch(() => {})
  }
  const z = arayuzOlcek()
  const y = z === 1 ? olc() : olc().map((v) => ({ ...v, x: Math.round(v.x * z), y: Math.round(v.y * z), en: Math.round(v.en * z), boy: Math.round(v.boy * z), bx: Math.round(v.bx * z), ben: Math.round(v.ben * z) }))
  const a = JSON.stringify(y)
  if (a !== sonYollanan) {
    sonYollanan = a
    void invoke('ax_yuvalar', { yuvalar: y }).catch((e) => console.warn('yuvalar:', e))
  }
  // dışarıdan pencere bırakılabilecek yer: şeridin kendisi (Liste görünümünde ve ayar kapalıyken yok)
  const kb = kabukSimdi()
  const s = kb.acik && kb.yuvala ? document.querySelector('.app:not(.liste) .strip')?.getBoundingClientRect() : undefined
  const alan = s ? { x: Math.round(s.left * z), y: Math.round(s.top * z), en: Math.round(s.width * z), boy: Math.round(s.height * z) } : null
  const b = JSON.stringify(alan)
  if (b !== sonAlan) {
    sonAlan = b
    void invoke('ax_alan', { yer: alan }).catch((e) => console.warn('alan:', e))
  }
  requestAnimationFrame(kare)
}

/** Kabuğun içindeki x'in altındaki sekme ve hangi yarısı (bırakılan pencere oraya girer). */
function yerBul(x: number): { id: string; sonra: boolean } | undefined {
  for (const e of document.querySelectorAll<HTMLElement>('.strip .pane[data-id]')) {
    const r = e.getBoundingClientRect()
    if (x >= r.left && x <= r.right && e.dataset.id) return { id: e.dataset.id, sonra: x > r.left + r.width / 2 }
  }
}

/** Mac'in ölçüsünden arayüzün ölçüsüne (arayüz yakınlaştırılmışsa farklıdır). */
const icOlcu = (y: ResimYeri): ResimYeri => {
  const z = arayuzOlcek()
  return { x: y.x / z, y: y.y / z, en: y.en / z, boy: y.boy / z }
}

/** Mac tarafından gelen olayları duruma işler. Dönen işlev dinlemeyi bırakır. */
export function macDinle(d: Dispatch<Action>, yanYana: () => void): () => void {
  type Olay = { id: string; tur: 'oturdu' | 'bekliyor' | 'kapandi' | 'cikti' | 'gizlendi' | 'uzerinde' | 'ayrildi' | 'icine' | 'boyut' | 'enaz'; yol: string; ad: string; x: number }
  const bitir = listen<Olay>('mac-olay', ({ payload: { id, tur, yol, ad, x: ham } }) => {
    const x = ham / arayuzOlcek()
    // dışarıdan sürüklenen pencere: üstündeyken yer gösterilir, bırakılınca sekme olur
    if (tur === 'uzerinde' || tur === 'ayrildi') document.body.classList.toggle('mac-birak', tur === 'uzerinde')
    else if (tur === 'icine') d({ t: 'mac', yol, ad, yer: yerBul(x) })
    else if (tur === 'enaz') {
      // uygulama bundan dar olamıyor: sekmenin seçili boyu değişmez, yalnız en az genişliği olur
      const e = document.querySelector<HTMLElement>(`.strip .mac-yuva[data-id="${id}"]`)
      const kutu = e?.closest<HTMLElement>('.strip > .pane, .strip > .bolme')
      if (e && kutu && e.offsetWidth > 0) kutu.style.minWidth = Math.ceil(kutu.classList.contains('bolme') ? (kutu.offsetWidth * x) / e.offsetWidth : kutu.offsetWidth + x - e.offsetWidth) + 'px'
    } else if (tur === 'boyut') {
      // kullanıcı uygulamayı kenarından tutup boyutlandırdı: sekme onun genişliğine uyar
      const e = document.querySelector<HTMLElement>(`.strip .mac-yuva[data-id="${id}"]`)
      const pano = e?.closest<HTMLElement>('.pane')
      if (!e || !pano) return
      const tek = !!e.closest('.app.tam')
      // Tek sayfa'da genişlik hep ekran kadardır: elle küçültülünce Yan yana'ya geçilir
      if (tek && x >= e.offsetWidth - 40) return
      if (tek) yanYana()
      serbest.set(id, performance.now() + 500)
      d({ t: 'px', id, px: x + (pano.offsetWidth - e.offsetWidth) })
    } else if (tur === 'oturdu') oturanYaz(id, true)
    else if (tur === 'gizlendi') d({ t: 'min', id })
    else if (tur === 'kapandi' || tur === 'cikti') {
      // pencere zaten kapandı ya da dışarı çekildi: yalnız sekme gider
      biten.add(id)
      d({ t: 'close', id, iz: false })
    }
  })
  const resim = listen<{ id: string; url: string; yer: ResimYeri }>('mac-resim', ({ payload: { id, url, yer } }) => {
    if (!sekmeler.has(id)) return
    // önce çözülür: yeni görüntü yerine geçerken boş kare çıkmasın
    const i = new Image()
    i.src = url
    void i
      .decode()
      .catch(() => {})
      .then(() => {
        if (!sekmeler.has(id)) return
        yaz({ yer: { ...durum.yer, [id]: icOlcu(yer) } })
        resimYaz(id, url)
      })
  })
  const yerler = listen<[string, ResimYeri]>('mac-yer', ({ payload: [id, yer] }) => void pencereYeri.set(id, icOlcu(yer)))
  // pencere gerçekten öne geldi ya da artık önde değil
  const onler = listen<[string, boolean]>('mac-onde', ({ payload: [id, v] }) => void (v ? onde.add(id) : onde.delete(id)))
  return () => {
    void onler.then((f) => f())
    void yerler.then((f) => f())
    void bitir.then((f) => f())
    void resim.then((f) => f())
  }
}

/** Kabuğun kendi penceresi: kapat, küçült, tam ekran (çubuk alttayken düğmeleri kendimiz çizeriz). */
export const pencereDugme = (tur: 'kapat' | 'kucult' | 'buyut'): void => {
  if (masaustu) void invoke('pencere_dugme', { tur }).catch((e) => console.warn('pencere:', e))
}

/** Mac'in kendi pencere düğmeleri yalnız çubuk üstteyken görünür; çubuk alttayken gizlenir. */
export const cubukYeri = (alt: boolean): void => {
  if (masaustu) void invoke('cubuk_yeri', { alt }).catch(() => {})
}

if (masaustu) {
  // Windows penceresi saydam değildir, köşesini sistem yuvarlar
  if (!windows) document.documentElement.classList.add('saydam')
  // tam ekranda pencerenin köşesi yuvarlanmaz: köşelerden siyah görünmesin
  const dolu = () => document.documentElement.classList.toggle('dolu', window.innerWidth * arayuzOlcek() >= screen.width - 2 && window.innerHeight * arayuzOlcek() >= screen.height - 42)
  dolu()
  window.addEventListener('resize', dolu)
  void izinOku()
  requestAnimationFrame(kare)
}
