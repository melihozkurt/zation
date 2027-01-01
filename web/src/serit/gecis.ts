// Kaydırırken Mac uygulamasının geçişi (saf durum makinesi, her karede bir adım).
// Uygulamanın penceresi ayrı bir süreçtedir, şeridi kare kare izleyemez: izletilirse sallanır. O yüzden kaydırma sürerken
// HİÇ taşınmaz: olduğu yerde durur, şerit altından akar. Şerit durunca sekmesinin yerine süzülür (o sırada başka hiçbir şey
// kımıldamadığı için sallanma görünmez). Sekmesinin yarısından çoğu alandan çıkınca, üstüne gelen zemin rengindeki örtüyle
// solar (kapaniyor) ve kabuğun arkasına geçer (gizli). Geri gelip durunca örtünün altında yerine konur (aciliyor), gerçekten
// öne geldiği bildirilince örtü açılır (acik). Öne gelmesi beklenmezse arkadaki başka uygulama görünür.
export type Hal = 'gizli' | 'aciliyor' | 'acik' | 'kapaniyor'
export type Gecis = { hal: Hal; oran: number; bekle: number }
export type Yer = { x: number; y: number; en: number; boy: number }
export const BASLANGIC: Gecis = { hal: 'gizli', oran: 0, bekle: 0 }

/** Şerit bu kadar süredir kıpırdamıyorsa durmuştur (ms). */
export const DURGUN = 110
/** Sekmenin en az bu kadarı alandaysa uygulama görünür kalır. */
export const ICERDE = 0.5
/** gidiş ve geliş aynı süre: 60 Hz'de sekiz kare */
const ADIM = 1 / 8
/** örtü tamken en az beklenen kare: kabuğun öne / arkaya geçmesi ayrı süreçte olur */
const SIRA = 3
/** öne geldi haberi gelmezse bu kadar kare sonra yine de açılır */
const SINIR = 60
const kareSay = (dt = 1) => Math.max(0.25, Math.min(3, dt))

/** icerde: sekmenin yeterince büyük parçası alanda · durgun: şerit durdu · onde: pencere gerçekten önde
 *  bagli: penceresi bulundu · dt: geçen süre, 60 Hz'lik kare cinsinden */
export function gecisAdim(g: Gecis, o: { icerde: boolean; durgun: boolean; onde: boolean; bagli: boolean; dt?: number }): Gecis {
  const adim = ADIM * kareSay(o.dt)
  const kapan = (oran: number): Gecis => (oran >= 1 ? { hal: 'gizli', oran: 1, bekle: SIRA } : { hal: 'kapaniyor', oran, bekle: 0 })
  switch (g.hal) {
    case 'gizli':
      if (o.durgun && o.icerde) return { hal: 'aciliyor', oran: 1, bekle: 0 }
      if (g.bekle > 0) return { ...g, bekle: g.bekle - 1 }
      // kabuk öne geçti: örtü de solar, altındaki şerit birden belirmez
      return g.oran > adim ? { ...g, oran: g.oran - adim } : BASLANGIC
    case 'kapaniyor':
      return kapan(g.oran + adim)
    case 'aciliyor': {
      if (!o.icerde) return kapan(g.oran + adim)
      const hazir = o.onde ? g.bekle >= SIRA : o.bagli && g.bekle >= SINIR
      if (g.oran === 1 && !hazir) return { ...g, bekle: o.bagli ? g.bekle + 1 : 0 }
      const oran = g.oran - adim
      return oran <= 0 ? { hal: 'acik', oran: 0, bekle: 0 } : { ...g, oran }
    }
    case 'acik':
      return o.icerde ? g : kapan(adim)
  }
}

/** Uygulamanın duracağı yer: sekmesinin yeri, ama alanın (sol–sag) dışına taşmadan. Sekme kenardan yarım çıkmışsa uygulama
 *  kenarda bütün durur; boyu kaydırmayla değişmez, yalnız alan (sabitlenenler yüzünden) kendisinden darsa daralır. */
export function yerlestir(yer: Yer, sol: number, sag: number, pay: number): Yer {
  const en = Math.min(yer.en, sag - sol - 2 * pay)
  return { ...yer, en, x: Math.max(sol + pay, Math.min(yer.x, sag - pay - en)) }
}

/** Sekmenin alanda görünen oranı (0–1); alandan geniş sekmede alanı ne kadar doldurduğu. */
export const gorunenOran = (yer: Yer, sol: number, sag: number): number =>
  Math.max(0, Math.min(1, (Math.min(yer.x + yer.en, sag) - Math.max(yer.x, sol)) / Math.max(1, Math.min(yer.en, sag - sol))))

/** Yerine süzülme: her karede kalan yolun bir kısmı. Boy değiştiyse ya da çok yakınsa doğrudan yerine. */
export function suzul(k: Yer, h: Yer, dt?: number): Yer {
  const uzak = Math.max(Math.abs(k.x - h.x), Math.abs(k.y - h.y))
  if (uzak <= 1.5 || Math.abs(k.en - h.en) > 1 || Math.abs(k.boy - h.boy) > 1) return h
  const o = 1 - Math.pow(0.74, kareSay(dt))
  return { ...h, x: k.x + (h.x - k.x) * o, y: k.y + (h.y - k.y) * o }
}
