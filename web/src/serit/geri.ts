// GERİ: her yerden aynı kuralla son kalınan yere döner. Kalınan yer: menünün o anki ekranı ve kaydırması (pencereler, Kısımlar ya da bir kısmın içi).
// Bir yer nasıl açılırsa açılsın (satır, ikon, arama, çubuk) önce bulunulan yer yığına konur. Uğranan kısımlar (Emoji, Arama ayarları…) kalınan yer değildir, yığına girmez. Saf: testte denenir.

export type Yer = {
  /** bir kısmın içi · bütün kısımlar · pencereler ve alanlar */
  t: 'kisim' | 'hepsi' | 'sekme'
  /** t: 'kisim' ise hangisi */
  id?: string
  /** kaydırma: pencerelerde baştan, ötekilerde kısımların başından */
  y: number
  /** pencerelerin üstündeki alanlara kaydırılmış */
  ustte?: boolean
  /** yarım kalan arama: arama ayarlarından dönünce durur */
  q?: string
}
/** aynı yer mi: kaydırması sayılmaz */
export const ayniYer = (a: Yer, b: Yer): boolean => a.t === b.t && a.id === b.id
const EN = 12
/** Bulunulan yerden başka yere geçildi. Aynı yer yığında bir kez durur, gidilen yer de çıkar: geri basınca iki yer arasında dönüp durulmaz. */
export function geriKoy(l: Yer[], simdi: Yer | undefined, hedef?: Yer): Yer[] {
  const k = l.filter((x) => !(simdi && ayniYer(x, simdi)) && !(hedef && ayniYer(x, hedef)))
  return (simdi && !(hedef && ayniYer(simdi, hedef)) ? [...k, simdi] : k).slice(-EN)
}
