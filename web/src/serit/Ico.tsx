import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { FIRMS, P } from './data.ts'
import { emojiMi } from './duzenek.ts'

// Bütün ikonlarda tek kural: çizimin GÖRÜNEN boyu yazının boyu kadardır. Tablodaki çizimlerin kutusu eşit (24) ama
// kendileri değil (dünya 20, terminal 15, pin 20 dar); o yüzden her çizim bir kez ölçülür ve aynı boya getirilir.
// Ok, çarpı, artı, çizgi gibi işaretler ölçeklenmez: kendi oranlarında kalır, yalnız ortalanır.
type Olcu = { x: number; y: number; w: number; h: number }
const OLCU = new Map<string, Olcu>()
const isaret = (b: Olcu) => b.h < 13 || b.w < 11

/** Kutusu `s` olan ikonda çizimin görünen boyu ve çizgi kalınlığı (18'lik ikonda 14: 17'lik yazının boyu). */
const gorunen = (s: number) => s * 0.78
// 20'den büyükte çizgi neredeyse aynı kalır: yazı büyümediği için kalın çizgi yazıyı ince gösterirdi
const kalin = (s: number) => (s > 20 ? 1.74 + (s - 20) * 0.02 : Math.max(1.4, s / 11.5))

function olc(n: string, g: SVGGElement | null): Olcu | undefined {
  const b = g?.getBBox()
  if (!b?.width || !b.height) return undefined
  const o = { x: b.x, y: b.y, w: b.width, h: b.height }
  OLCU.set(n, o)
  return o
}

/** Emoji de ikon olabilir: aynı kutuda durur. */
const Emoji = ({ n, s }: { n: string; s: number }) => <span className="ik-emo" style={{ width: s, height: s, fontSize: Math.round(s * 0.82) }} aria-hidden="true">{n}</span>

/** Firmanın ve projenin logosu: kendi renginde kutu, içinde simgesi. Adı bir ikon adı gibi her yere gider: `logo:<firma>` · `logo:<firma>:<proje>` (bolumler.ts) */
const LOGO = 'logo:'
const FIRMA_CIZIM: Record<string, string> = { st: 'building', at: 'flask-conical' }
function Logo({ n, s }: { n: string; s: number }) {
  const [, fm, id] = n.split(':')
  const f = FIRMS[fm]
  const x = f?.devs.find((y) => y.id === id)
  const { c, on } = x ?? f ?? { c: '#0b0b0b', on: '#fff' }
  return (
    <svg className="ik ik-logo" width={s} height={s} viewBox="0 0 24 24" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ '--kl': Math.max(1.2, s / 16) } as CSSProperties}>
      <rect className="ik-kutu" x="1" y="1" width="22" height="22" rx="6.5" fill={c} />
      <g transform="translate(5.4 5.4) scale(.55)" stroke="currentColor" style={{ color: on }} dangerouslySetInnerHTML={{ __html: P[x?.i ?? FIRMA_CIZIM[fm] ?? 'building'] ?? P.folder }} />
    </svg>
  )
}

/** İkon: çizim tablodan (P) gelir. Kutusu hep s×s'tir (satırlar hizalı kalır), çizim içinde ortalıdır. */
export const Ico = ({ n, s = 20 }: { n: string; s?: number }) => (n.startsWith(LOGO) ? <Logo n={n} s={s} /> : !Object.hasOwn(P, n) && emojiMi(n) ? <Emoji n={n} s={s} /> : <Cizim n={n} s={s} />)

function Cizim({ n, s }: { n: string; s: number }) {
  const g = useRef<SVGGElement>(null)
  const [, yenile] = useState(0)
  const b = OLCU.get(n)
  useLayoutEffect(() => {
    if (!OLCU.has(n) && olc(n, g.current)) yenile((x) => x + 1)
  }, [n])
  const kl = kalin(s)
  let kutu = '0 0 24 24'
  let k = s / 24
  if (b) {
    if (!isaret(b)) k = Math.min((gorunen(s) - kl) / b.h, (s - kl) / b.w)
    const yan = s / k
    kutu = `${b.x + b.w / 2 - yan / 2} ${b.y + b.h / 2 - yan / 2} ${yan} ${yan}`
  }
  return (
    <svg className="ik" width={s} height={s} viewBox={kutu} fill="none" stroke="currentColor" strokeWidth={kl / k} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ '--kl': kl } as CSSProperties}>
      <g ref={g} dangerouslySetInnerHTML={{ __html: P[n] ?? P.circle }} />
    </svg>
  )
}

const KALIN = 1.7
/** Adada yazının hemen yanındaki ikon: aynı kural, ama kutusu da çizimin kendisi kadardır (ada boşluksuz ortalansın). */
export const YaziIko = ({ n, boy = 14 }: { n: string; boy?: number }) => (n.startsWith(LOGO) ? <Logo n={n} s={boy + 6} /> : !Object.hasOwn(P, n) && emojiMi(n) ? <Emoji n={n} s={boy + 3} /> : <YaziCizim n={n} boy={boy} />)

function YaziCizim({ n, boy }: { n: string; boy: number }) {
  const g = useRef<SVGGElement>(null)
  const [, yenile] = useState(0)
  const b = OLCU.get(n)
  useLayoutEffect(() => {
    if (!OLCU.has(n) && olc(n, g.current)) yenile((x) => x + 1)
  }, [n])
  // çok geniş çizimler 20'yi geçmesin
  const k = b ? Math.min((boy - KALIN) / b.h, (20 - KALIN) / b.w) : boy / 24
  const pay = KALIN / 2 / k
  return (
    <svg
      className="ik yazi-iko"
      width={b ? b.w * k + KALIN : boy}
      height={b ? b.h * k + KALIN : boy}
      viewBox={b ? `${b.x - pay} ${b.y - pay} ${b.w + 2 * pay} ${b.h + 2 * pay}` : '0 0 24 24'}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ '--kl': KALIN } as CSSProperties}
    >
      <g ref={g} dangerouslySetInnerHTML={{ __html: P[n] ?? P.circle }} />
    </svg>
  )
}
