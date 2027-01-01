// Duvar kâğıtları: bükülmüş gürültüyle akışkan renkler (iOS duvar kâğıdı gibi), yıldızlar, ufuk. Çıktı PPM → webp
import { writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
const W = 1920, H = 1200
const rnd = (s) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296)
function gurultu(seed) {
  const r = rnd(seed), p = Array.from({ length: 256 }, (_, i) => i)
  for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]] }
  const P = new Uint8Array(512).map((_, i) => p[i & 255]), G = Array.from({ length: 256 }, () => { const a = r() * 6.28318; return [Math.cos(a), Math.sin(a)] })
  const f = (t) => t * t * t * (t * (t * 6 - 15) + 10)
  return (x, y) => {
    const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, a = f(u), b = f(v)
    const g = (i, j) => { const q = G[P[(P[(X + i) & 255] + Y + j) & 255]]; return q[0] * (u - i) + q[1] * (v - j) }
    const k = g(0, 0) + a * (g(1, 0) - g(0, 0)), l = g(0, 1) + a * (g(1, 1) - g(0, 1))
    return k + b * (l - k)
  }
}
const hex = (h) => [1, 3, 5].map((i) => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2)
const kar = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t)
const yum = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const rampa = (l) => { const c = l.map(([t, h]) => [t, hex(h)]); return (x) => { if (x <= c[0][0]) return c[0][1]; for (let i = 1; i < c.length; i++) if (x <= c[i][0]) return kar(c[i - 1][1], c[i][1], yum(c[i - 1][0], c[i][0], x)); return c.at(-1)[1] } }
// ipek: kıvrımları ışıklı akışkan
const ipek = (seed, renk, { olcek = 1.1, bukum = 1.5, kivrim = 5, egim = 0.5, isik = 0.5, golge = 0.4, kay = 0 } = {}) => {
  const n = gurultu(seed), R = rampa(renk)
  return (x, y) => {
    const X = x * olcek, Y = y * olcek
    const a = n(X + 3.1, Y * 1.2 + 1.7), b = n(X * 1.1 + 8.3, Y + 5.2)
    const c = n(X + bukum * a + 1.3, Y + bukum * b + 9.1), e = n(X * 0.7 + bukum * b + 4.4, Y * 0.8 + bukum * c)
    const v = 0.5 + 0.62 * c + 0.5 * e + egim * (y - 0.5) + kay
    const k = Math.sin((v * kivrim + a * 2) * 3.14159), s = Math.pow(Math.max(0, k), 6) * isik, g = Math.pow(Math.max(0, -k), 2) * golge
    return R(v).map((q) => q * (1 - g) + s * q * 1.1 + s * 0.01)
  }
}
const yildiz = (seed, adet) => { const r = rnd(seed), m = new Float32Array(W * H)
  for (let i = 0; i < adet; i++) { const x = r() * W, y = r() * H, b = r() ** 7 * 1.1 + 0.05, q = b > 0.5 ? 2.2 : b > 0.2 ? 1.2 : 0.7
    for (let j = -6; j <= 6; j++) for (let k = -6; k <= 6; k++) { const X = Math.round(x) + k, Y = Math.round(y) + j; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; m[Y * W + X] += b * Math.exp(-((X - x) ** 2 + (Y - y) ** 2) / (q * q)) } }
  return m }
const isler = {
  lav: ipek(11, [[0, '#0a0305'], [0.28, '#3a0710'], [0.5, '#c4220f'], [0.68, '#ff7a1a'], [0.85, '#ffd27a'], [1.1, '#6a0d2a']], { kivrim: 4, egim: 0.35, kay: -0.16 }),
  ipekmor: ipek(29, [[0, '#07040f'], [0.3, '#2a0f6b'], [0.52, '#7a2cf0'], [0.68, '#f03ca8'], [0.86, '#ffb199'], [1.1, '#2b0a4a']], { kivrim: 4.5, egim: 0.4, kay: -0.18 }),
  zumrut: ipek(47, [[0, '#010a08'], [0.3, '#04382f'], [0.55, '#06a07a'], [0.72, '#7df0b0'], [0.9, '#0b6b6b'], [1.1, '#02201e']], { kivrim: 4, egim: 0.35, kay: -0.12 }),
  okyanus: ipek(83, [[0, '#020611'], [0.3, '#06245c'], [0.52, '#0f6df0'], [0.7, '#35d6ff'], [0.88, '#d5fbff'], [1.1, '#0a2f86']], { kivrim: 3.6, egim: 0.3, kay: -0.08 }),
  murekkep: ipek(101, [[0, '#050506'], [0.35, '#121318'], [0.6, '#30333d'], [0.78, '#7c828f'], [1, '#15161b']], { kivrim: 5, isik: 0.35 }),
  mercan: ipek(131, [[0, '#ff4f7b'], [0.3, '#ff7a59'], [0.5, '#ffb648'], [0.68, '#ffe08a'], [0.86, '#ff8fb8'], [1.1, '#a05cff']], { kivrim: 3.4, isik: 0.25, egim: 0.3, golge: 0.07 }),
  tropik: ipek(157, [[0, '#0aa6c9'], [0.3, '#19d3b5'], [0.5, '#b8f26b'], [0.66, '#ffe45c'], [0.84, '#ff9a6b'], [1.1, '#ff5fa2']], { kivrim: 3.4, isik: 0.25, egim: 0.3, golge: 0.07 }),
}
// galaksi: toz bandı, bulutsu ve yıldızlar
{ const n = gurultu(211), Y = yildiz(5, 2600), A = hex('#04040c'), B = hex('#3a1a8c'), C = hex('#e0489a'), D = hex('#ffd9b0'), E = hex('#1b6fd0')
  const f = (x, y) => { let s = 0, a = 0.5, o = 1; for (let i = 0; i < 5; i++) { s += a * n(x * o + i * 7.3, y * o + i * 3.1); a *= 0.55; o *= 2.1 } return s }
  isler.galaksi = (x, y, i) => { const q = f(x * 1.3, y * 1.3), d = (y - 0.52) - (x - 0.8) * -0.42 + q * 0.5, bant = Math.exp(-d * d * 9), toz = yum(-0.05, 0.35, f(x * 2.4 + q, y * 2.4 + 5))
    let c = kar(A, B, bant * 0.75); c = kar(c, E, yum(0, 0.5, q) * 0.28); c = kar(c, C, bant * bant * yum(-0.1, 0.4, q + 0.1) * 0.7); c = kar(c, D, bant ** 5 * 0.16 * (1 - toz)); c = c.map((v) => v * (1 - bant * toz * 0.55))
    const s = Y[i] * (0.55 + bant * 0.7); return c.map((v) => v + s) } }
// ay: geceleyin deniz, ayın yolu
{ const n = gurultu(307), Y = yildiz(9, 900), U = rampa([[0, '#040816'], [0.55, '#0c1c44'], [0.99, '#3a4f9a']]), D = rampa([[0, '#16275c'], [1, '#02040c']]), ufuk = 0.7
  isler.mehtap = (x, y, i) => { const yy = y, mx = 1.13, my = 0.36, r = Math.hypot(x - mx, y - my)
    if (yy < ufuk) { let c = U(yy / ufuk); const h = Math.exp(-r * 4.2) * 0.34, ay = yum(0.0865, 0.0845, r); c = c.map((v, j) => v + h * [0.55, 0.7, 1][j] + Y[i] * (1 - yy / ufuk) * (1 - ay) * 0.7)
      const kr = 1 - 0.3 * yum(-0.1, 0.35, n(x * 22, y * 22) + 0.5 * n(x * 47, y * 47)); return kar(c, [0.92 * kr, 0.93 * kr, 0.86 * kr], ay) }
    const t = (yy - ufuk) / (1 - ufuk), z = 1 / (t + 0.03), dal = n(x * 5 * z * 0.5 + 40, z * 9) * 0.6 + n(x * 11 * z * 0.5, z * 23) * 0.4, yol = Math.exp(-(((x - mx) / (0.045 + t * 0.2)) ** 2)) * Math.max(0, 0.32 + dal * 2.1)
    return D(t).map((v, j) => v * (1 + dal * 0.5) + yol * [0.75, 0.85, 1][j] * 0.8) } }
// neon: batan güneş ve ızgara
{ const Y = yildiz(21, 700), U = rampa([[0, '#0a0420'], [0.5, '#3a0c6b'], [0.85, '#c02a90'], [1, '#ff6a8a']]), G = rampa([[0, '#ffe36b'], [0.5, '#ff7a4d'], [1, '#ff2d95']]), ufuk = 0.62
  isler.neon = (x, y, i) => { const yy = y, r = Math.hypot(x - 0.8, y - 0.5), R = 0.25
    if (yy < ufuk) { let c = U(yy / ufuk).map((v) => v + Y[i] * (1 - yy / ufuk) * 0.7); const h = Math.exp(-Math.max(0, r - R) * 9) * 0.35; c = c.map((v, j) => v + h * [1, 0.25, 0.55][j])
      const g = (y - 0.5 + R) / (2 * R), ser = g > 0.45 ? yum(0.02, 0.06, Math.abs(((g * 15) % 1) - 0.5) - (g - 0.45) * 0.42) : 1; return kar(c, G(g), yum(R + 0.0012, R - 0.0012, r) * ser) }
    const t = (yy - ufuk) / (1 - ufuk), z = 1 / (t + 0.045), X = (x - 0.8) * z * 3.2, L = (q, k) => Math.exp(-((Math.abs(q - Math.round(q)) / k) ** 2)), a = Math.max(L(X, 0.012 * z ** 0.55 + 0.01), L(z * 2.1, 0.006 * z + 0.012)), s = yum(0, 0.14, t)
    return [0.012 + a * 0.95 * s + (1 - s) * 0.55, 0.004 + a * 0.08 * s + (1 - s) * 0.06, 0.05 + a * 0.75 * s + (1 - s) * 0.34] } }
const sec = process.argv.slice(2), R = rnd(77)
for (const [ad, f] of Object.entries(isler)) {
  if (sec.length && !sec.includes(ad)) continue
  const b = Buffer.alloc(W * H * 3)
  for (let j = 0, i = 0; j < H; j++) for (let k = 0; k < W; k++, i++) { const c = f(k / H, j / H, i); const d = (R() - 0.5) * 1.6; for (let q = 0; q < 3; q++) b[i * 3 + q] = Math.max(0, Math.min(255, Math.max(0, c[q]) ** 0.4545 * 255 + d)) }
  writeFileSync(ad + '.ppm', Buffer.concat([Buffer.from(`P6\n${W} ${H}\n255\n`), b]))
  execFileSync('cwebp', ['-quiet', '-q', '80', '-m', '6', ad + '.ppm', '-o', ad + '.webp'])
}
