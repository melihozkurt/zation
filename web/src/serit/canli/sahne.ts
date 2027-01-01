// CANLI ARKA PLANLARIN ÇİZİMİ: örgü, dokuma, akan çizgiler, ip sanatı, dalgalar. Saf canvas; React'i ve uygulamayı bilmez.
// Her sahne adım adım çizilir: ciz(i) bir ilmek, bir sıra parçası ya da bir çizgi ekler. Duran temalar aynı çizimin bitmiş hâlidir.

export type CanliArka = 'orgu' | 'dokuma' | 'akinti' | 'telkari' | 'kizil' | 'kazak' | 'kilim' | 'halka'
type C = CanvasRenderingContext2D
export type Sahne = {
  zemin: string
  /** toplam adım; sürekli akan sahnede 0 */
  n: number
  hazirla?(c: C): void
  ciz(c: C, i: number): void
  /** varsa sahne adım adım sökülür, yoksa solarak gider */
  sil?(c: C, i: number): void
  /** biriken çizimin üstünde duran, her karede yeniden çizilen: şiş, mekik */
  ust?(c: C, i: number, t: number): void
  /** sürekli akan sahne: her karede bütün ekran */
  kare?(c: C, t: number): void
}
type Kur = (w: number, h: number, tur: number) => Sahne

/** aynı tohum aynı sayıları verir: boy değişince desen değişmez */
const rast = (tohum: number) => () => {
  tohum = (tohum + 0x6d2b79f5) | 0
  let t = Math.imul(tohum ^ (tohum >>> 15), 1 | tohum)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const cizgi = (c: C, renk: string, kalin: number, yol: () => void) => {
  c.strokeStyle = renk
  c.lineWidth = kalin
  c.lineCap = 'round'
  c.beginPath()
  yol()
  c.stroke()
}
/** iplik: gölge, gövde, ince ışık */
const iplik = (c: C, renk: string, kalin: number, yol: () => void) => {
  cizgi(c, 'rgba(0,0,0,.38)', kalin + 1.6, yol)
  cizgi(c, renk, kalin, yol)
  c.save()
  c.translate(-kalin * 0.12, -kalin * 0.16)
  cizgi(c, 'rgba(255,255,255,.2)', kalin * 0.28, yol)
  c.restore()
}

/* ÖRGÜ */
type Takim = [zemin: string, a: string, b: string, c: string]
const ORGULER: Takim[] = [
  ['#1c0d12', '#8e2438', '#ecd9bd', '#d9774a'],
  ['#0d1420', '#28518c', '#e8e4d8', '#6fa8c9'],
  ['#0f1a15', '#2f6b4f', '#e9dfc0', '#c9913d'],
  ['#1a1024', '#5b3a8c', '#f0d4df', '#d2597f'],
]
const KAZAKLAR: Takim[] = [['#0b1526', '#1f4e8f', '#e6edf5', '#5b9bd5']]
const mod = (a: number, b: number) => ((a % b) + b) % b
const DESENLER: ((x: number, y: number) => 1 | 2 | 3)[] = [
  // baklava
  (x, y) => {
    const d = Math.abs(mod(x, 12) - 6) + Math.abs(mod(y, 14) - 7)
    return d < 2 ? 3 : d === 4 || d === 5 ? 2 : 1
  },
  // zikzak şeritler
  (x, y) => {
    const s = mod(y + Math.abs(mod(x, 10) - 5), 12)
    return s < 2 ? 2 : s === 3 ? 3 : 1
  },
  // yürekler
  (x, y) => {
    const K = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...']
    const s = Math.floor(y / 10)
    const sut = mod(x + (s % 2) * 5, 10)
    const sat = 5 - mod(y, 10) // sıralar alttan yukarı sayılır
    return sat >= 0 && sut < 7 && K[sat][sut] === '#' ? (s % 2 ? 3 : 2) : 1
  },
  // kar ve kenar suyu
  (x, y) => {
    const s = mod(y, 16)
    if (s === 0 || s === 5) return 2
    if (s > 0 && s < 5) return mod(x + s, 4) < 2 ? 3 : 1
    const u = Math.abs(mod(x, 8) - 4)
    const v = Math.abs(s - 10)
    return (u === v && u < 4) || (u === 0 && v < 4) || (v === 0 && u < 4) ? 2 : 1
  },
]
const orgu =
  (takimlar: Takim[], ilk = 0): Kur =>
  (w, h, tur) => {
    const [zemin, ...renk] = takimlar[mod(tur, takimlar.length)]
    const desen = DESENLER[mod(tur + ilk, DESENLER.length)]
    const EN = 20
    const BOY = 17
    const sut = Math.ceil(w / EN) + 1
    const sira = Math.ceil(h / BOY) + 1
    const yer = (i: number) => {
      const y = Math.floor(i / sut)
      const k = i % sut
      const x = y % 2 ? sut - 1 - k : k
      return { x, y, px: x * EN, py: h - (y + 1) * BOY }
    }
    return {
      zemin,
      n: sut * sira,
      ciz(c, i) {
        const { x, y, px, py } = yer(i)
        const r = renk[desen(x, y) - 1]
        for (const yon of [-1, 1])
          iplik(c, r, 7.4, () => {
            c.moveTo(px + EN / 2 + yon * 6.2, py + 2.5)
            c.quadraticCurveTo(px + EN / 2 + yon * 6, py + BOY * 0.6, px + EN / 2 + yon * 1.6, py + BOY - 2)
          })
      },
      sil(c, i) {
        const { px, py } = yer(i)
        c.fillStyle = zemin
        c.fillRect(px, py, EN, BOY)
      },
      ust(c, i, t) {
        if (i >= sut * sira) return
        const { y, px, py } = yer(i)
        const sag = y % 2 ? -1 : 1
        const ux = px + EN / 2
        const uy = py + BOY / 2
        const r = renk[desen(yer(i).x, y) - 1]
        const s = Math.sin(t * 9) * 0.09
        // yumaktan gelen ip
        iplik(c, r, 3.4, () => {
          c.moveTo(ux, uy)
          c.bezierCurveTo(ux + 60, uy + 70 + Math.sin(t * 2) * 14, w * 0.8, h - 10, w + 20, h - 60)
        })
        for (const [a, uzak] of [[-2.25 + s, 0], [-0.85 - s, 6]] as const) {
          const bx = ux - sag * uzak
          iplik(c, '#b98a55', 6, () => {
            c.moveTo(bx - Math.cos(a) * 10, uy - Math.sin(a) * 10)
            c.lineTo(bx + Math.cos(a) * 130, uy + Math.sin(a) * 130)
          })
          c.fillStyle = '#e0b981'
          c.beginPath()
          c.arc(bx + Math.cos(a) * 134, uy + Math.sin(a) * 134, 7, 0, 7)
          c.fill()
        }
      },
    }
  }

/* DOKUMA */
type Dokumalik = { zemin: string; atki: string[]; cozgu: string }
const DOKUMALAR: Dokumalik[] = [
  { zemin: '#1d0f08', cozgu: '#6b3a22', atki: ['#d9641e', '#f2a13a', '#f3dfb4', '#a3361c'] },
  { zemin: '#0c1518', cozgu: '#2d4a50', atki: ['#127c7a', '#4fc0a8', '#eadfc2', '#e0803a'] },
  { zemin: '#14101f', cozgu: '#3d3560', atki: ['#4b55c4', '#9a8cf0', '#f1e3d3', '#d6487a'] },
]
const KILIMLER: Dokumalik[] = [{ zemin: '#1c0907', cozgu: '#5e1f16', atki: ['#b3261e', '#e8742a', '#f2e2c0', '#23344f'] }]
const dokuma =
  (takimlar: Dokumalik[]): Kur =>
  (w, h, tur) => {
    const t = takimlar[mod(tur, takimlar.length)]
    const K = 15
    const sut = Math.ceil(w / K) + 1
    const sira = Math.ceil(h / K) + 1
    const yer = (i: number) => {
      const y = Math.floor(i / sut)
      const k = i % sut
      const x = y % 2 ? sut - 1 - k : k
      return { x, y }
    }
    // kilim motifi: ortası boşluklu basamaklı baklavalar, aralarında düz şeritler
    const renkOf = (x: number, y: number) => {
      const bant = mod(y, 22)
      if (bant === 0 || bant === 17) return t.atki[2]
      if (bant > 17) return bant % 2 ? t.atki[3] : t.atki[0]
      const en = 18 + (tur % 3) * 4
      const d = Math.floor(Math.abs(mod(x, en) - en / 2) / 2) * 2 + Math.abs(bant - 9)
      return d < 3 ? t.atki[2] : d < 6 ? t.atki[3] : d < 10 ? t.atki[1] : t.atki[0]
    }
    const cozgu = (c: C, x: number, y: number) =>
      iplik(c, t.cozgu, 6, () => {
        c.moveTo(x * K + K / 2, y * K + 1)
        c.lineTo(x * K + K / 2, y * K + K - 1)
      })
    const bos = (c: C, x: number, y: number) => {
      c.fillStyle = t.zemin
      c.fillRect(x * K, y * K, K, K)
      cizgi(c, t.cozgu, 2, () => {
        c.moveTo(x * K + K / 2, y * K)
        c.lineTo(x * K + K / 2, y * K + K)
      })
    }
    return {
      zemin: t.zemin,
      n: sut * sira,
      hazirla(c) {
        for (let x = 0; x < sut; x++)
          cizgi(c, t.cozgu, 2, () => {
            c.moveTo(x * K + K / 2, 0)
            c.lineTo(x * K + K / 2, h)
          })
      },
      ciz(c, i) {
        const { x, y } = yer(i)
        iplik(c, renkOf(x, y), K - 4, () => {
          c.moveTo(x * K + 2, y * K + K / 2)
          c.lineTo(x * K + K - 2, y * K + K / 2)
        })
        if ((x + y) % 2) cozgu(c, x, y)
      },
      sil(c, i) {
        const { x, y } = yer(i)
        bos(c, x, y)
      },
      ust(c, i) {
        if (i >= sut * sira) return
        const { x, y } = yer(i)
        const px = x * K + K / 2
        const py = y * K + K / 2
        iplik(c, renkOf(x, y), 3, () => {
          c.moveTo(px, py)
          c.lineTo(y % 2 ? w + 10 : -10, py)
        })
        // mekik
        c.fillStyle = '#caa06a'
        c.beginPath()
        c.ellipse(px, py, 34, 8, 0, 0, 7)
        c.fill()
        c.fillStyle = renkOf(x, y)
        c.beginPath()
        c.ellipse(px, py, 15, 4, 0, 0, 7)
        c.fill()
      },
    }
  }

/* AKINTI: aynı anda birkaç uzun çizgi bir akış alanında yürür */
const AKINTILAR = [
  { zemin: '#050b18', renk: ['#1f4fd8', '#2f8cff', '#57d0ff', '#b8ecff', '#5b5ce2'] },
  { zemin: '#04131a', renk: ['#0f7c8c', '#17b8a6', '#7ef0d0', '#2a6fdb', '#d7fff4'] },
  { zemin: '#120a1e', renk: ['#6d3bd1', '#c04bd6', '#ff7ab6', '#4d6bff', '#f4d9ff'] },
]
const akinti: Kur = (w, h, tur) => {
  const t = AKINTILAR[mod(tur, AKINTILAR.length)]
  const r = rast(41 + tur)
  const AYNI = 28
  const UZUN = 90
  const kac = Math.ceil((w * h) / 2600 / AYNI) * AYNI
  const f = [r() * 6, r() * 6, r() * 6]
  const yollar = Array.from({ length: kac }, () => {
    let x = r() * (w + 200) - 100
    let y = r() * (h + 200) - 100
    const p = [x, y]
    for (let i = 0; i < UZUN; i++) {
      const a = Math.sin(x * 0.0031 + f[0]) * 1.7 + Math.cos(y * 0.0043 + f[1]) * 1.7 + Math.sin((x + y) * 0.0017 + f[2])
      x += Math.cos(a) * 5
      y += Math.sin(a) * 5
      p.push(x, y)
    }
    return { p, renk: t.renk[Math.floor(r() * t.renk.length)], kalin: 0.6 + r() * r() * 3.4 }
  })
  return {
    zemin: t.zemin,
    n: kac * UZUN,
    ciz(c, i) {
      const grup = Math.floor(i / (AYNI * UZUN))
      const ic = i % (AYNI * UZUN)
      const { p, renk, kalin } = yollar[grup * AYNI + (ic % AYNI)]
      const s = Math.floor(ic / AYNI) * 2
      c.globalAlpha = 0.25 + 0.65 * Math.sin((Math.PI * (s / 2 + 0.5)) / UZUN)
      cizgi(c, renk, kalin, () => {
        c.moveTo(p[s], p[s + 1])
        c.lineTo(p[s + 2], p[s + 3])
      })
      c.globalAlpha = 1
    },
  }
}

/* İP SANATI: çember üstündeki çivilere gerilen ipler, biri bitince öteki */
const TELLER = [
  { zemin: '#0a0a14', renk: ['#ff7a18', '#ffb347', '#ff3d6e', '#7b5cff', '#21c7d9'] },
  { zemin: '#100b06', renk: ['#e8a23c', '#f6d58e', '#d2552a', '#9fb86a', '#f3ead2'] },
]
const telkari: Kur = (w, h, tur) => {
  const t = TELLER[mod(tur, TELLER.length)]
  const r = rast(7 + tur * 13)
  const R = Math.min(w, h)
  const N = 180
  const sekil = [[0.78, 0.46, 0.4], [0.16, 0.24, 0.26], [0.2, 0.84, 0.22], [0.5, 0.12, 0.14], [0.97, 0.94, 0.24]].map(([x, y, b], i) => ({
    x: x * w,
    y: y * h,
    b: b * R,
    kat: 2 + Math.floor(r() * 5),
    renk: t.renk[(i + tur) % t.renk.length],
    don: r() * 6,
  }))
  return {
    zemin: t.zemin,
    n: sekil.length * N,
    ciz(c, i) {
      const s = sekil[Math.floor(i / N)]
      const k = i % N
      const nokta = (j: number) => {
        const a = s.don + (j / N) * Math.PI * 2
        return [s.x + Math.cos(a) * s.b, s.y + Math.sin(a) * s.b] as const
      }
      c.globalAlpha = 0.42
      cizgi(c, s.renk, 0.9, () => {
        c.moveTo(...nokta(k))
        c.lineTo(...nokta((k * s.kat + N / 3) % N))
      })
      c.globalAlpha = 1
      c.fillStyle = s.renk
      c.beginPath()
      c.arc(...nokta(k), 1.4, 0, 7)
      c.fill()
    },
  }
}

/* KIZIL DALGA: üst üste sırtlar, yavaşça kımıldar */
const kizil: Kur = (w, h) => ({
  zemin: '#14070a',
  n: 0,
  ciz() {},
  kare(c, t) {
    c.fillStyle = '#14070a'
    c.fillRect(0, 0, w, h)
    const ara = 22
    const kac = Math.ceil(h / ara) + 3
    for (let s = 0; s < kac; s++) {
      const y0 = s * ara
      const o = s / kac
      const yol = () => {
        for (let x = -10; x <= w + 14; x += 12) {
          const tepe = Math.exp(-(((x - w * (0.5 + 0.28 * Math.sin(s * 0.37 + t * 0.07))) / (w * 0.22)) ** 2))
          const y = y0 - tepe * (34 + 26 * Math.sin(x * 0.021 + s * 1.7 + t * 0.55) + 18 * Math.sin(x * 0.047 - t * 0.8 + s)) - 5 * Math.sin(x * 0.012 + t * 0.4 + s * 0.6)
          if (x < 0) c.moveTo(x, y)
          else c.lineTo(x, y)
        }
      }
      c.beginPath()
      yol()
      c.lineTo(w + 14, h + 60)
      c.lineTo(-10, h + 60)
      c.fillStyle = '#14070a'
      c.fill()
      cizgi(c, `hsl(${352 + o * 38} 85% ${40 + o * 22}%)`, 1.6, yol)
    }
  },
})

/* HALKALAR: açık kâğıt üstünde eş yükselti çizgileri; durur */
const halka: Kur = (w, h) => {
  const r = rast(23)
  const R = Math.max(w, h)
  const merkez = [[0.12, 0.18], [0.86, 0.3], [0.62, 0.95], [0.18, 0.92]].map(([x, y]) => ({ x: x * w, y: y * h, a: r() * 6, b: r() * 6 }))
  const KAT = 16
  return {
    zemin: '#f4efe6',
    n: merkez.length * KAT,
    ciz(c, i) {
      const m = merkez[i % merkez.length]
      const k = Math.floor(i / merkez.length) + 1
      const yari = k * R * 0.018
      c.globalAlpha = 0.75 - k / 30
      cizgi(c, k % 5 ? '#b5654a' : '#33405c', k % 5 ? 1.1 : 2, () => {
        for (let j = 0; j <= 160; j++) {
          const a = (j / 160) * Math.PI * 2
          const u = yari * (1 + 0.16 * Math.sin(a * 3 + m.a + k * 0.16) + 0.08 * Math.sin(a * 5 + m.b - k * 0.21))
          if (j) c.lineTo(m.x + Math.cos(a) * u, m.y + Math.sin(a) * u)
          else c.moveTo(m.x + u * Math.cos(a), m.y + u * Math.sin(a))
        }
      })
      c.globalAlpha = 1
    },
  }
}

export const SAHNELER: Record<CanliArka, { kur: Kur; duran?: boolean; /** dolma ve sökülme süresi, sn */ sure?: [number, number] }> = {
  orgu: { kur: orgu(ORGULER), sure: [80, 28] },
  dokuma: { kur: dokuma(DOKUMALAR), sure: [80, 28] },
  akinti: { kur: akinti, sure: [60, 4] },
  telkari: { kur: telkari, sure: [55, 4] },
  kizil: { kur: kizil },
  kazak: { kur: orgu(KAZAKLAR, 3), duran: true },
  kilim: { kur: dokuma(KILIMLER), duran: true },
  halka: { kur: halka, duran: true },
}
export const canliMi = (v: string): v is CanliArka => Object.hasOwn(SAHNELER, v)
