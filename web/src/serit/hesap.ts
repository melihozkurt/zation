// Kutudaki hesap makinesi: dört işlem, parantez, yüzde. eval kullanılmaz.
export function hesapla(q: string): number | null {
  const t = q.replace(/\s+/g, '').replace(/,/g, '.').replace(/[x×]/g, '*').replace(/÷/g, '/')
  // en az bir işlem olmalı ("12" ya da "-5" hesap sayılmaz)
  if (!/^[\d.+\-*/()%]+$/.test(t) || !/[\d)%][+\-*/]/.test(t)) return null
  let i = 0
  const yuzde = (v: number): number => {
    while (t[i] === '%') {
      i++
      v /= 100
    }
    return v
  }
  const sayi = (): number => {
    if (t[i] === '(') {
      i++
      const v = topla()
      if (t[i] !== ')') throw new Error('parantez')
      i++
      return yuzde(v)
    }
    if (t[i] === '-') {
      i++
      return -sayi()
    }
    if (t[i] === '+') {
      i++
      return sayi()
    }
    // Türkçede yüzde başta yazılır: 240*%15
    if (t[i] === '%') {
      i++
      return sayi() / 100
    }
    const m = /^(\d+\.?\d*|\.\d+)/.exec(t.slice(i))
    if (!m) throw new Error('sayı')
    i += m[0].length
    return yuzde(parseFloat(m[0]))
  }
  const carp = (): number => {
    let v = sayi()
    while (t[i] === '*' || t[i] === '/') {
      const o = t[i++]
      const r = sayi()
      v = o === '*' ? v * r : v / r
    }
    return v
  }
  function topla(): number {
    let v = carp()
    while (t[i] === '+' || t[i] === '-') {
      const o = t[i++]
      const bas = i
      let r = carp()
      // tek başına yüzde, soldakinin yüzdesidir: 100+%20 → 120
      if (/^(%[\d.]+|[\d.]+%)$/.test(t.slice(bas, i))) r *= v
      v = o === '+' ? v + r : v - r
    }
    return v
  }
  try {
    const v = topla()
    return i === t.length && Number.isFinite(v) ? v : null
  } catch {
    return null
  }
}

export const sayiYaz = (v: number): string => new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 8 }).format(v)
