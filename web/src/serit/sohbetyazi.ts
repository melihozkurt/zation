// SOHBETİN YAZISI: kayıt, gönderilecek mesajlar ve cevabın biçimi (Markdown). Saf modül: testte denenir.

/** hata: cevap gelmediyse ya da yarıda kaldıysa nedeni; mesajın altında yazar */
export type Mesaj = { k: 'sen' | 'yz'; y: string; hata?: string }
/** t: son mesajın zamanı · gizli: gizli alanda başladı, saklanmaz · alan: kilitli alanda başladı, yalnız orada listelenir */
export type Sohbet = { id: string; ad: string; t: number; m: Mesaj[]; gizli?: true; alan?: string }

/** Sohbetin adı ilk sorudur */
export const adYap = (q: string): string => {
  const s = q.trim().split('\n')[0].replace(/\s+/g, ' ')
  return s.length > 48 ? s.slice(0, 47).trimEnd() + '…' : s
}

/** Kayıttan okur; bozuk sohbet yalnız kendisi atlanır */
export function sohbetOku(ham: unknown): Sohbet[] {
  if (!Array.isArray(ham)) return []
  return ham.flatMap((x: Partial<Sohbet> | null) => {
    if (typeof x?.id !== 'string' || typeof x.ad !== 'string' || typeof x.t !== 'number' || !Array.isArray(x.m)) return []
    const m = x.m.filter((y) => (y?.k === 'sen' || y?.k === 'yz') && typeof y.y === 'string')
    return m.length ? [{ id: x.id, ad: x.ad, t: x.t, m, ...(typeof x.alan === 'string' && { alan: x.alan }) }] : []
  })
}

/** Yapay zekâya giden konuşma: boş kalan (hatalı) cevaplar gitmez, son söz kullanıcınındır */
export const istekOf = (m: Mesaj[]): { role: 'user' | 'assistant'; content: string }[] => {
  const l = m.filter((x) => x.y.trim()).map((x) => ({ role: x.k === 'sen' ? ('user' as const) : ('assistant' as const), content: x.y }))
  while (l.length && l[l.length - 1].role !== 'user') l.pop()
  return l
}

export type Blok = { t: 'p' | 'bas' | 'kod'; y: string } | { t: 'liste'; sirali: boolean; bas: number; l: string[] } | { t: 'tablo'; l: string[][] } | { t: 'cizgi' }
const MADDE = /^\s*(?:[-*+]|(\d+)[.)])\s+(.*)$/
/** Markdown'ın sohbette geçen kadarı: başlık, paragraf, liste, kod, tablo, çizgi. Akarken yarım gelen kod kutusu da kod sayılır */
export function mdOku(metin: string): Blok[] {
  const s = metin.split('\n')
  const o: Blok[] = []
  for (let i = 0; i < s.length; i++) {
    const x = s[i]
    const kod = /^\s*(```|~~~)/.exec(x)
    if (kod) {
      const l: string[] = []
      while (++i < s.length && !s[i].trim().startsWith(kod[1])) l.push(s[i])
      o.push({ t: 'kod', y: l.join('\n') })
      continue
    }
    if (!x.trim()) continue
    const bas = /^#{1,6}\s+(.*)$/.exec(x)
    if (bas) o.push({ t: 'bas', y: bas[1] })
    else if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(x)) o.push({ t: 'cizgi' })
    else if (/^\s*\|.*\|\s*$/.test(x)) {
      const l = [x]
      while (/^\s*\|/.test(s[i + 1] ?? '')) l.push(s[++i])
      o.push({ t: 'tablo', l: l.filter((y) => !/^[\s|:-]+$/.test(y)).map((y) => y.trim().replace(/^\||\|$/g, '').split('|').map((z) => z.trim())) })
    } else if (MADDE.test(x)) {
      const [, no] = MADDE.exec(x)!
      const l: string[] = [MADDE.exec(x)![2]]
      for (; i + 1 < s.length; i++) {
        const y = MADDE.exec(s[i + 1])
        // girintili satır bir önceki maddenin devamıdır
        if (y && !!y[1] === !!no) l.push(y[2])
        else if (y || /^\s+\S/.test(s[i + 1])) l[l.length - 1] += '\n' + (y ? '• ' + y[2] : s[i + 1].trim())
        else break
      }
      o.push({ t: 'liste', sirali: !!no, bas: Number(no) || 1, l })
    } else {
      const l = [x]
      while (s[i + 1]?.trim() && !/^\s*(```|~~~|#{1,6}\s|\|)/.test(s[i + 1]) && !MADDE.test(s[i + 1])) l.push(s[++i])
      o.push({ t: 'p', y: l.join('\n') })
    }
  }
  return o
}

export type Parca = { t: 'yazi' | 'kalin' | 'egik' | 'kod'; y: string } | { t: 'bag'; y: string; u: string }
/** Satırın içi: **kalın**, *eğik*, `kod`, [bağlantı](https://…). Yalnız http ve https bağlantı olur */
export function icOku(y: string): Parca[] {
  const o: Parca[] = []
  let son = 0
  for (const m of y.matchAll(/`([^`\n]+)`|\*\*(.+?)\*\*|(?<![\w*])\*(?!\s)([^*\n]+?)(?<!\s)\*(?![\w*])|\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g)) {
    if (m.index > son) o.push({ t: 'yazi', y: y.slice(son, m.index) })
    o.push(m[1] !== undefined ? { t: 'kod', y: m[1] } : m[2] !== undefined ? { t: 'kalin', y: m[2] } : m[3] !== undefined ? { t: 'egik', y: m[3] } : { t: 'bag', y: m[4], u: m[5] })
    son = m.index + m[0].length
  }
  if (son < y.length) o.push({ t: 'yazi', y: y.slice(son) })
  return o
}
