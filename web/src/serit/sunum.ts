// SUNUM: demo yaparken bütün uygulama tam ekranın ortasındaki bir çerçevede durur. Saf modül: testte denenir.
/** en ve boy ekranın payıdır (1 = ekranı kaplar); oran varsa çerçeve o paya sığan en büyük en:boy kutusudur. olcek: çerçevenin içi ekran çözünürlüğü düşürülmüş gibi büyür, düzen yeni yere göre kurulur */
export type Cerceve = { en: number; boy: number; oran?: number; olcek: number }
/** Seçilen boyut: hazır olanlar ya da kullanıcının oluşturdukları */
export type SunumBoyu = { id: string; ad: string; c: Omit<Cerceve, 'olcek'> & { olcek?: number } }
/** sec: seçili boyut; elle çekince hiçbiri. tamBasla: sunum başlarken bütün ekran da kaplanır */
export type SunumKayit = { c: Cerceve; sec: string; kendi: SunumBoyu[]; tamBasla: boolean }

export const SUNUM_OLCEK = [1, 1.25, 1.5, 1.75, 2]
/** Çerçevesiz: tarayıcı penceresini doldurur. Bütün ekranı kaplamak boyut değildir, ayrı anahtardır (Tam ekran) */
export const TAM = 'tam'
const kap = (oran: number) => ({ en: 0.9, boy: 0.86, oran })
export const HAZIR_BOY: (SunumBoyu & { i: string; deger: string })[] = [
  { id: TAM, ad: 'Çerçevesiz', i: 'app-window', deger: '', c: { en: 1, boy: 1 } },
  { id: 'yatay', ad: 'Yatay', i: 'rectangle-horizontal', deger: '16:9', c: kap(16 / 9) },
  { id: 'kare', ad: 'Kare', i: 'square', deger: '1:1', c: kap(1) },
  { id: 'tablet', ad: 'Tablet', i: 'tablet', deger: '3:4', c: kap(3 / 4) },
  { id: 'telefon', ad: 'Telefon', i: 'smartphone', deger: '9:16', c: kap(9 / 16) },
]
export const ILK_SUNUM: SunumKayit = { c: { ...kap(16 / 9), olcek: 1.25 }, sec: 'yatay', kendi: [], tamBasla: true }
/** çerçevenin ekrandaki en küçük hâli */
const EN_AZ = [320, 400]
/** kenara bu kadar (iki yanın toplamı, px) kalınca ekranı doldurur */
const DOLDUR = 48

const pay = (x: unknown): x is number => typeof x === 'number' && x > 0 && x <= 1
const kutu = (x: Partial<Cerceve>): Omit<Cerceve, 'olcek'> | undefined => (pay(x.en) && pay(x.boy) ? { en: x.en, boy: x.boy, ...(typeof x.oran === 'number' && x.oran > 0.2 && x.oran < 5 && { oran: x.oran }) } : undefined)
const olcekOku = (x: unknown): number | undefined => SUNUM_OLCEK.find((o) => o === x)
export function sunumOku(ham: string | null): SunumKayit {
  try {
    const x = (JSON.parse(ham || '{}') ?? {}) as Partial<SunumKayit>
    const c = kutu(x.c ?? {})
    if (!c) return ILK_SUNUM
    const kendi = (Array.isArray(x.kendi) ? x.kendi : []).flatMap((y): SunumBoyu[] => {
      const k = kutu(y?.c ?? {})
      return k && typeof y.id === 'string' && typeof y.ad === 'string' ? [{ id: y.id, ad: y.ad, c: { ...k, olcek: olcekOku(y.c.olcek) } }] : []
    })
    return { c: { ...c, olcek: olcekOku(x.c?.olcek) ?? ILK_SUNUM.c.olcek }, sec: typeof x.sec === 'string' ? x.sec : '', kendi, tamBasla: x.tamBasla !== false }
  } catch {
    return ILK_SUNUM
  }
}

/** Ekrandaki boyu (w, h) ve içindeki uygulamanın gördüğü boy (iw, ih) */
export function cerceveBoy([W, H]: readonly [number, number], c: Cerceve): { w: number; h: number; iw: number; ih: number } {
  let w = Math.min(W, Math.max(EN_AZ[0], W * c.en))
  let h = Math.min(H, Math.max(EN_AZ[1], H * c.boy))
  if (c.oran) [w, h] = w / h > c.oran ? [h * c.oran, h] : [w, w / c.oran]
  return { w: Math.round(w), h: Math.round(h), iw: Math.round(w / c.olcek), ih: Math.round(h / c.olcek) }
}

/** Kenarından çekmek: çerçeve hep ortada kaldığı için iki yanı birden oynar. x, y: tutulan kenarın yönü (-1, 0, 1); kenara çok yaklaşınca ekranı doldurur. Oran artık tutulmaz */
export function cerceveCek([W, H]: readonly [number, number], c: Cerceve, [x, y]: readonly [number, number], dx: number, dy: number): Cerceve {
  const yeni = (tam: number, bas: number, yon: number, fark: number, az: number) => {
    if (!yon) return bas
    const p = Math.max(az / tam, bas + (2 * yon * fark) / tam)
    // tutulan yer çerçevenin biraz dışındadır: fare ekranın kenarına değince çerçeve daha değmemiştir, orada da doldurur
    return tam * (1 - p) < DOLDUR ? 1 : p
  }
  return { en: yeni(W, c.en, x, dx, EN_AZ[0]), boy: yeni(H, c.boy, y, dy, EN_AZ[1]), olcek: c.olcek }
}

/** Hazır boyut içerinin büyüklüğünü değiştirmez, kullanıcınınki kendi büyüklüğüyle gelir */
export const boySec = (k: SunumKayit, id: string): SunumKayit => {
  const b = HAZIR_BOY.find((x) => x.id === id) ?? k.kendi.find((x) => x.id === id)
  return b ? { ...k, sec: id, c: { ...b.c, olcek: b.c.olcek ?? k.c.olcek } } : k
}
/** Çerçevenin şimdiki hâli yeni boyut olur */
export const boyEkle = (k: SunumKayit, id: string): SunumKayit => {
  let n = 1
  while (k.kendi.some((x) => x.ad === `Boyut ${n}`)) n++
  return { ...k, sec: id, kendi: [...k.kendi, { id, ad: `Boyut ${n}`, c: k.c }] }
}
