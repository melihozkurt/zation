// SOHBET: yapay zekâyla Zation'ın içinde konuşma. Kullanıcının kendi API anahtarıyla doğrudan Claude'a, ChatGPT'ye ya da Gemini'ye gider (saglayici.ts), arada bizim sunucumuz yoktur.
// Sohbetler bu bilgisayarda durur (yedeğe girmez). Anahtarlar yalnız bu oturumda tutulur, diske yazılmaz; Mac uygulamasında Anahtar Zinciri'ne girecekler.
import { useSyncExternalStore } from 'react'
import { SOHBET_YER, yzHazir, yzlerOf, type AraYer } from './arayer.ts'
import { kabukSimdi, kabukYaz, type KabukAyar } from './kabuk.ts'
import type { Action } from './model.ts'
import { SIRKET, SIRKETLER, UZUN, YARIM, hataYaz, istek, modelOf, modeller, sseBol, type Sirket } from './saglayici.ts'
import { soyle } from './ses.ts'
import { adYap, istekOf, sohbetOku, type Mesaj, type Sohbet } from './sohbetyazi.ts'

const KEY = 'zation-sohbet'
const ANAHTAR = 'zation-yz-anahtar'
/** kullanıcının dilinde, kısa; değişmez: konuşma önbellekten okunabilsin */
const SISTEM = 'Zation adlı masaüstü uygulamasının sohbet penceresindesin. Kullanıcının yazdığı dilde, açık ve kısa yanıt ver. Biçim için yalnız basit Markdown kullan.'

/** Adresi soruyu taşımayan yapay zekâ: soru panoya konur, kullanıcı sitede yapıştırır */
export const soruTasi = (x: AraYer, q: string): void => {
  if (q && !x.url.includes('%s')) navigator.clipboard?.writeText(q).then(() => soyle('Soru kopyalandı'), () => {})
}
/** MODEL: soruyu kim yanıtlasın. Sohbetin modelleri burada, siteler kendi penceresinde yanıtlar. Tek seçimdir; üç noktada, sohbetin yazı alanında ve kısayollarda aynı liste durur */
export const yzModeller = (kb: KabukAyar): { id: string; ad: string; site: boolean; secili: boolean; sec: () => void }[] => {
  const burada = kb.yzYer === SOHBET_YER
  const l = yzlerOf(kb.yzler)
  return [
    ...modeller(anahtarli()).map(({ id, ad }) => ({ id, ad, site: false, secili: burada && id === modelOf(kb.yzModel, anahtarli()).id, sec: () => kabukYaz({ yzYer: SOHBET_YER, yzModel: id }) })),
    ...l.map((x) => ({ id: x.id, ad: `${x.ad} sitesi`, site: true, secili: !burada && x.id === yzHazir(kb.yzYer, l).id, sec: () => kabukYaz({ yzYer: x.id }) })),
  ]
}

/** akan: şu an yazılan cevaplar */
type Durum = { l: Sohbet[]; akan: Record<string, string>; /** anahtarı eklenmiş şirketler, virgülle; yoksa boş */ anahtar: string }
const anahtar: Partial<Record<Sirket, string>> = {}
const anahtarli = (): Sirket[] => SIRKETLER.filter((x) => anahtar[x])
/** Claude'unki ilk yazıldığı adla durur */
const kasa = (x: Sirket): string => (x === 'claude' ? ANAHTAR : `${ANAHTAR}-${x}`)
let d0: Durum = { l: [], akan: {}, anahtar: '' }
try {
  d0.l = sohbetOku(JSON.parse(localStorage.getItem(KEY) || '[]'))
  for (const x of SIRKETLER) anahtar[x] = sessionStorage.getItem(kasa(x)) ?? ''
  d0.anahtar = anahtarli().join()
} catch {
  /* boş başlar */
}
const dinle = new Set<() => void>()
const koy = (x: Partial<Durum>) => {
  d0 = { ...d0, ...x }
  dinle.forEach((f) => f())
}
const yaz = (l: Sohbet[]) => {
  koy({ l })
  try {
    localStorage.setItem(KEY, JSON.stringify(l.filter((x) => !x.gizli)))
  } catch {
    /* yer kalmadı: bu oturumda durur */
  }
}
const abone = (f: () => void) => {
  dinle.add(f)
  return () => void dinle.delete(f)
}
export const useSohbet = (): Durum => useSyncExternalStore(abone, () => d0)
/** Yalnız liste: cevap akarken değişmez, çubuk ve menü boşuna yeniden çizilmez */
export const useSohbetler = (): Sohbet[] => useSyncExternalStore(abone, () => d0.l)
/** Anahtarı eklenmiş şirketler, virgülle; hiç yoksa boş */
export const useAnahtar = (): string => useSyncExternalStore(abone, () => d0.anahtar)

/** Bulunulan alan: gizliyse sohbet saklanmaz, kilitliyse yalnız orada listelenir */
let yer: { id: string; gizli: boolean; kilitli: boolean } = { id: '', gizli: false, kilitli: false }
export const sohbetYeri = (x: typeof yer): void => void (yer = x)
export const sohbetYeriAl = (): string => yer.id
/** Listelenenler, en yenisi başta. Gizli sohbet yalnız kendi alanındayken görünür */
export const gorunen = (l: Sohbet[], alan: string): Sohbet[] => l.filter((x) => !x.alan || x.alan === alan).sort((a, b) => b.t - a.t)

export function anahtarYaz(x: Sirket, v: string): void {
  const y = v.trim()
  anahtar[x] = y
  try {
    if (y) sessionStorage.setItem(kasa(x), y)
    else sessionStorage.removeItem(kasa(x))
  } catch {
    /* sayfa açık kaldıkça durur */
  }
  koy({ anahtar: anahtarli().join() })
  // anahtarı ekleyen onunla, burada konuşmak istiyordur
  if (y) kabukYaz({ yzYer: SOHBET_YER, yzModel: SIRKET[x].ilk })
}

/** Öndeki sohbet penceresinin yazı alanı hazır olsun; pencere çizilip menü kapanınca */
const yazmaAc = (): void => void setTimeout(() => document.querySelector<HTMLElement>('.pane.act .sb-yazi')?.focus({ preventScroll: true }), 80)
/** Kabuktan gelenler. pencere: yapay zekâ sitesinin penceresine geçer · adres: sohbete gelmeden önceki sayfa */
let kopru: { pencere?: (id: string) => void; adres?: string } = {}
export const kopruYaz = (x: typeof kopru): void => void (kopru = { ...kopru, ...x })
export const kopruAl = (): typeof kopru => kopru
/** yarım kalan mesajlar; sohbetten sohbete geçince durur */
export const taslak = new Map<string, string>()

const kesen = new Map<string, AbortController>()
export const dur = (id: string): void => kesen.get(id)?.abort()
const degistir = (id: string, f: (x: Sohbet) => Sohbet) => yaz(d0.l.map((x) => (x.id === id ? f(x) : x)))
const yeniId = (): string => Date.now().toString(36) + Math.random().toString(36).slice(2, 6)

/** Sohbetin penceresine geçer (verilmezse yeni sohbet) ve yazı alanını açar */
export function sohbetAc(d: (a: Action) => void, x?: Pick<Sohbet, 'id' | 'ad'>, ayrica?: boolean): void {
  d({ t: 'sohbet', ref: x?.id ?? yeniId(), ad: x?.ad ?? 'Yeni sohbet', ayrica })
  yazmaAc()
}
export function sohbetAdla(d: (a: Action) => void, id: string, ham: string): void {
  const ad = ham.trim()
  if (!ad) return
  degistir(id, (x) => ({ ...x, ad }))
  d({ t: 'sohbetAd', ref: id, ad })
}
export function sohbetSil(d: (a: Action) => void, id: string): void {
  dur(id)
  d({ t: 'sohbetSil', ref: id, yeni: yeniId() })
  yaz(d0.l.filter((x) => x.id !== id))
}

/** Soruyu gönderir. id: süren sohbet; verilmezse yenisi başlar. Penceresi öne gelir */
export function sor(d: (a: Action) => void, q: string, id = yeniId()): void {
  const y = q.trim()
  if (!y || kesen.has(id)) return
  const m: Mesaj = { k: 'sen', y }
  const eski = d0.l.find((x) => x.id === id)
  if (eski) degistir(id, (x) => ({ ...x, t: Date.now(), m: [...x.m, m] }))
  else yaz([{ id, ad: adYap(y), t: Date.now(), m: [m], ...(yer.gizli && { gizli: true as const }), ...((yer.gizli || yer.kilitli) && { alan: yer.id }) }, ...d0.l])
  d({ t: 'sohbet', ref: id, ad: eski?.ad ?? adYap(y) })
  yazmaAc()
  void cevapla(id)
}
/** Son cevabı siler, yeniden ister */
export function yeniden(id: string): void {
  if (kesen.has(id)) return
  degistir(id, (x) => ({ ...x, m: x.m.at(-1)?.k === 'yz' ? x.m.slice(0, -1) : x.m }))
  void cevapla(id)
}

type Yaz = (parca: string) => void
/** Claude: kendi paketiyle. İlk soruda yüklenir, açılışı ağırlaştırmaz */
async function claudeSor(model: string, gizli: string, m: Mesaj[], signal: AbortSignal, ekle: Yaz): Promise<string | undefined> {
  const { default: Anthropic } = await import('@anthropic-ai/sdk').catch(() => ({ default: null }))
  if (!Anthropic) return 'Sohbet paketi yüklenemedi.'
  try {
    // anahtar kullanıcının kendisinindir ve bu bilgisayardan çıkmaz: tarayıcıdan doğrudan sorulabilir
    const akis = new Anthropic({ apiKey: gizli, dangerouslyAllowBrowser: true }).beta.messages.stream(
      {
        model,
        max_tokens: 64000,
        output_config: { effort: 'medium' },
        cache_control: { type: 'ephemeral' },
        system: SISTEM,
        messages: istekOf(m),
        // reddedilen soruyu aynı istekte uygun bir model yanıtlar
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default',
      },
      { signal },
    )
    akis.on('text', ekle)
    const son = await akis.finalMessage()
    return son.stop_reason === 'refusal' ? 'Claude bu soruyu yanıtlamadı.' : son.stop_reason === 'max_tokens' ? UZUN : undefined
  } catch (e) {
    if (e instanceof Anthropic.APIUserAbortError) return 'Durduruldu.'
    if (e instanceof Anthropic.APIConnectionError) return 'Bağlantı kurulamadı.'
    return e instanceof Anthropic.APIError && e.status ? hataYaz('claude', e.status, e.error) : YARIM
  }
}
/** ChatGPT ve Gemini: istek ve akışın okunması saglayici.ts'te */
async function digerSor(x: Exclude<Sirket, 'claude'>, model: string, gizli: string, m: Mesaj[], signal: AbortSignal, ekle: Yaz): Promise<string | undefined> {
  const i = istek(x, model, gizli, SISTEM, istekOf(m))
  let geldi = false
  try {
    const r = await fetch(i.url, { method: 'POST', headers: { 'content-type': 'application/json', ...i.baslik }, body: JSON.stringify(i.govde), signal, referrerPolicy: 'no-referrer', credentials: 'omit' })
    if (!r.ok || !r.body) return hataYaz(x, r.status, await r.json().catch(() => null))
    geldi = true
    const oku = r.body.getReader()
    const coz = new TextDecoder()
    let kalan = ''
    for (;;) {
      const { done, value } = await oku.read()
      // sonda satır başı gelmeyebilir
      const b = sseBol(kalan + (done ? coz.decode() + '\n' : coz.decode(value, { stream: true })))
      kalan = b.kalan
      for (const olay of b.olay) {
        const y = i.oku(olay)
        if (y.metin) ekle(y.metin)
        if (y.hata || y.son) return void oku.cancel().catch(() => {}), y.hata
      }
      if (done) return YARIM
    }
  } catch {
    return signal.aborted ? 'Durduruldu.' : geldi ? YARIM : 'Bağlantı kurulamadı.'
  }
}

async function cevapla(id: string): Promise<void> {
  const bitir = (y: string, hata?: string) => degistir(id, (x) => ({ ...x, t: Date.now(), m: [...x.m, { k: 'yz', y, ...(hata && { hata }) }] }))
  const x = d0.l.find((y) => y.id === id)
  if (!x) return
  const model = modelOf(kabukSimdi().yzModel, anahtarli())
  const gizli = anahtar[model.s]
  if (!gizli) return bitir('', 'Cevap için bir API anahtarı gerekiyor.')
  const c = new AbortController()
  kesen.set(id, c)
  let metin = ''
  let bekleyen = 0
  const goster = () => {
    bekleyen = 0
    if (kesen.get(id) === c) koy({ akan: { ...d0.akan, [id]: metin } })
  }
  goster()
  const ekle: Yaz = (y) => {
    metin += y
    bekleyen ||= window.setTimeout(goster, 40)
  }
  const hata = await (model.s === 'claude' ? claudeSor(model.id, gizli, x.m, c.signal, ekle) : digerSor(model.s, model.id, gizli, x.m, c.signal, ekle))
  clearTimeout(bekleyen)
  kesen.delete(id)
  const akan = { ...d0.akan }
  delete akan[id]
  koy({ akan })
  bitir(metin, hata ?? (metin ? undefined : 'Boş cevap geldi.'))
}
