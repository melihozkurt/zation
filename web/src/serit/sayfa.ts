// Sekmenin sayfasıyla ilgili ortak yardımcılar: yenile, bağlantısı.
import { FIRMS } from './data.ts'
import { BASLA, info, type Action, type Pane } from './model.ts'
import { macKomut } from './macPencere.ts'
import { disAc, masaustu, yerliGorunum, webIs, webYenile } from './yerli.ts'

/** İçinde sayfa olan sekmeler yenilenir: web sayfası ve canlı uygulama (ör. Pin'in Board'u); başlangıç sayfası değil. */
export const yenilenir = (p: Pane) => p.ref !== BASLA && (p.kind === 'web' || p.kind === 'proj')
export const yenile = (p: Pane) => {
  if (masaustu && p.kind === 'web') return webYenile(p.id)
  const f = document.querySelector<HTMLIFrameElement>(`.pane[data-id="${p.id}"] iframe`)
  f?.setAttribute('src', f.getAttribute('src') ?? '')
}

/** Açık panonun adresi: web panosunda gerçek adres, ötekilerde Zation içi adres. */
// iç bağlantı alanı da taşır: zation:stüdyo/görevler gibi, neyin görevleri olduğu belli olsun
export const linkOf = (p: Pane): string =>
  p.kind === 'web' && p.ref ? p.ref : `zation:${(FIRMS[p.fm]?.n ?? p.fm).toLocaleLowerCase('tr')}/${info(p).n.toLocaleLowerCase('tr').replace(/\s+/g, '-')}`

/** Paylaş: sistemin paylaşma penceresi; yoksa bağlantı kopyalanır. */
export const paylas = (p: Pane): void => {
  const url = linkOf(p)
  if (navigator.share) void navigator.share({ title: info(p).n, url }).catch(() => {})
  else void navigator.clipboard?.writeText(url).catch(() => {})
}
export const CEVIRI = 'https://translate.google.com/translate?sl=auto&tl=tr&u='
/** Başka bir sitenin sayfasına yalnız Mac uygulamasında dokunulur (tarayıcı önizlemesinde yasak). */
const siteMi = (p: Pane) => p.kind === 'web' && p.ref !== BASLA
const yabanci = (p: Pane) => siteMi(p) && !yerliGorunum

/** Yalnız bu panoyu yazdırır: tarayıcının yazdır penceresinde "PDF olarak kaydet" seçilir. */
export function yazdirSayfa(pid: string): void {
  const el = document.querySelector(`.pane[data-id="${pid}"]`)
  if (!el) return
  el.classList.add('yazdir')
  document.body.classList.add('yazdiriliyor')
  const bitir = () => {
    el.classList.remove('yazdir')
    document.body.classList.remove('yazdiriliyor')
    window.removeEventListener('afterprint', bitir)
  }
  window.addEventListener('afterprint', bitir)
  setTimeout(() => window.print(), 50)
}
export const yazdirilir = (p: Pane) => p.kind !== 'mac' && !yabanci(p)
export const yazdir = (p: Pane): void => void (siteMi(p) ? webIs(p.id, 'yazdir') : yazdirSayfa(p.id))

/** Okuma modu: sitede yalnız yazı ve resimler kalır, bizim sayfalarda menüler gizlenir. */
export const okunur = (p: Pane) => p.kind !== 'mac' && p.kind !== 'term' && p.ref !== BASLA && !yabanci(p)
export const okumaAc = (p: Pane, d: (a: Action) => void): void => void (siteMi(p) ? webIs(p.id, 'okuma') : d({ t: 'okuma', id: p.id }))

export const disariAc = (p: Pane): void => void (p.ref && (masaustu ? disAc(p.ref) : window.open(p.ref, '_blank', 'noopener')))

/** Panonun içindeki yazılarda arar, bulunanları işaretler ve `sira`dakine kaydırır. Bulunan sayısını döner. */
export function sayfadaBul(pid: string, q: string, sira = 0): number {
  const isaret = typeof CSS !== 'undefined' ? CSS.highlights : undefined
  isaret?.delete('bul')
  isaret?.delete('bul-on')
  const kok = document.querySelector(`.pane[data-id="${pid}"] .pb`)
  if (!kok || !q) return 0
  const ql = q.toLocaleLowerCase('tr')
  // yazının içindeki eşleşmeler: sayfada aralık, not gibi yazı alanlarında seçim
  const l: { git: () => void; r?: Range }[] = []
  const yerler = (t: string, f: (i: number) => void) => {
    const k = t.toLocaleLowerCase('tr')
    for (let i = k.indexOf(ql); i >= 0; i = k.indexOf(ql, i + ql.length)) f(i)
  }
  const goster = (e: Element | null) => e?.scrollIntoView({ block: 'center', inline: 'nearest' })
  const yuru = document.createTreeWalker(kok, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT)
  for (let n = yuru.nextNode(); n; n = yuru.nextNode()) {
    if (n instanceof HTMLTextAreaElement) {
      const e = n
      yerler(e.value, (i) =>
        l.push({
          git: () => {
            e.setSelectionRange(i, i + ql.length)
            goster(e)
            // uzun notta seçili satır görünsün
            e.scrollTop = (e.value.slice(0, i).split('\n').length - 3) * (parseFloat(getComputedStyle(e).lineHeight) || 24)
          },
        }),
      )
    } else if (n.nodeType === Node.TEXT_NODE && n.parentElement?.tagName !== 'TEXTAREA') {
      const t = n
      yerler(t.textContent ?? '', (i) => {
        const r = new Range()
        r.setStart(t, i)
        r.setEnd(t, i + ql.length)
        l.push({ git: () => goster(t.parentElement), r })
      })
    }
  }
  if (!l.length) return 0
  const on = l[((sira % l.length) + l.length) % l.length]
  if (isaret && typeof Highlight !== 'undefined') {
    isaret.set('bul', new Highlight(...l.flatMap((x) => (x.r ? [x.r] : []))))
    if (on.r) isaret.set('bul-on', new Highlight(on.r))
  }
  on.git()
  return l.length
}

export const bulunur = (p: Pane) => p.ref !== BASLA && !yabanci(p)
/** Mac uygulamasının kendi arama kutusu vardır (⌘F), adada açılmaz. */
export const macBul = (p: Pane): void => void macKomut(p.id, 'f')
/** yon 0: yeni arama, 1 sonraki, -1 önceki. Bulunan sayısı. */
export async function bul(p: Pane, q: string, yon: 0 | 1 | -1, sira: number): Promise<number> {
  if (!siteMi(p)) return sayfadaBul(p.id, q, sira)
  if (!masaustu) return 0
  return Number(await webIs(p.id, yon < 0 ? 'bul-geri' : yon > 0 ? 'bul-ileri' : 'bul', q)) || 0
}

// Kopyala / Yapıştır düğmeleri: basınca yazı alanı odağını kaybedebilir, son yazılan yer hatırlanır.
let sonAlan: HTMLElement | null = null
if (typeof document !== 'undefined')
  document.addEventListener('focusin', (e) => {
    if (e.target instanceof HTMLElement && e.target.closest('.pane') && e.target.matches('input,textarea,[contenteditable]')) sonAlan = e.target
  })
const alanaDon = () => sonAlan?.isConnected && sonAlan.focus({ preventScroll: true })
export function kopyala(): void {
  if (!window.getSelection()?.toString()) alanaDon()
  document.execCommand('copy')
}
export function yapistir(): void {
  navigator.clipboard
    ?.readText()
    .then((t) => {
      alanaDon()
      document.execCommand('insertText', false, t)
    })
    .catch(() => {})
}
/** Yazıyı son yazılan yere koyar; yoksa (ya da başka bir sitenin içindeyse) kopyalar. */
export function yaziKoy(t: string): 'yazildi' | 'kopyalandi' {
  if (sonAlan?.isConnected) {
    alanaDon()
    if (document.execCommand('insertText', false, t)) return 'yazildi'
  }
  void navigator.clipboard?.writeText(t).catch(() => {})
  return 'kopyalandi'
}
