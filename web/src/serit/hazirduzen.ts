// MENÜNÜN HAZIR GÖRÜNÜMLERİ: üst yarının (alanlar, Hızlı erişim, pencereler, öneriler) ayarlarını tek basışla değiştirir. Yeni ayar türü yoktur: hepsi yerayar.ts'teki
// ayarların bir takımıdır, sonra tek tek yine değiştirilebilir. Hiçbirine uymayan hâl kullanıcının kendi düzenidir; başka görünüm seçilince saklanır, "Benim" ile geri gelir. Saf modül: testte denenir.
import { ALANLAR_YER, ONERI_YER, VAZGECILMEZ, kalipOf } from './kalip.ts'
import { ayarCoz, ayarYaz, type YerAyar, type YerAyarlar } from './yerayar.ts'

/** Hazır görünümün yönettiği kısımlar ve ayarlar; ötekilere (yeni düğmesinin yeri, kaç tane…) dokunmaz */
const YERLER = [ALANLAR_YER, VAZGECILMEZ, 'sekme', ONERI_YER]
const AYARLAR = ['gor', 'baslik', 'goster'] as const
type Parca = Partial<Pick<YerAyar, (typeof AYARLAR)[number]>>
export type HazirId = 'dengeli' | 'sade' | 'izgara' | 'dolu' | 'ikon'
export type MenuTip = HazirId | 'benim'

/** yazılmayan ayar kısmın kendi hazır hâlidir */
const HAZIR: Record<HazirId, Record<string, Parca>> = {
  dengeli: {},
  // yalnız pencereler: gerisi yazınca bulunur
  sade: { [VAZGECILMEZ]: { goster: false }, [ONERI_YER]: { goster: false } },
  // aynı kutucuklar: ızgarada adı da yazar
  izgara: { [VAZGECILMEZ]: { gor: 'i' }, sekme: { gor: 'i' }, [ONERI_YER]: { gor: 'i' } },
  dolu: { sekme: { gor: 's' }, [ONERI_YER]: { gor: 's' } },
  ikon: Object.fromEntries(YERLER.map((y) => [y, { gor: 'n' as const }])),
}
export const MENU_TIP: [MenuTip, string][] = [['dengeli', 'Dengeli'], ['sade', 'Sade'], ['izgara', 'Izgara'], ['dolu', 'Dolu'], ['ikon', 'İkon'], ['benim', 'Benim']]

const istenen = (id: HazirId, yer: string): Required<Parca> => {
  const a = { ...ayarCoz({}, kalipOf(yer).ilk, undefined, yer), ...HAZIR[id][yer] }
  return Object.fromEntries(AYARLAR.map((k) => [k, a[k]])) as Required<Parca>
}
/** Şu anki görünüm; hiçbirine uymuyorsa kullanıcınınki */
export const menuTipOf = (m: YerAyarlar): MenuTip =>
  (Object.keys(HAZIR) as HazirId[]).find((id) => YERLER.every((y) => {
    const a = ayarCoz(m, kalipOf(y).ilk, undefined, y)
    return Object.entries(istenen(id, y)).every(([k, v]) => a[k as keyof YerAyar] === v)
  })) ?? 'benim'

/** Görünümü uygular. Kullanıcının kendi düzeninden çıkılıyorsa önce o saklanır */
export function menuTipYaz(m: YerAyarlar, benim: YerAyarlar | undefined, id: MenuTip): { yer: YerAyarlar; menuBenim?: YerAyarlar } {
  const sakli = menuTipOf(m) === 'benim' ? Object.fromEntries(YERLER.flatMap((y) => (m[y] ? [[y, m[y]]] : []))) : benim
  if (id === 'benim') {
    if (menuTipOf(m) === 'benim' || !benim) return { yer: m, menuBenim: benim }
    const kalan = Object.fromEntries(Object.entries(m).filter(([y]) => !YERLER.includes(y)))
    return { yer: { ...kalan, ...benim }, menuBenim: benim }
  }
  return { yer: YERLER.reduce((x, y) => ayarYaz(x, kalipOf(y).ilk, undefined, y, istenen(id, y)), m), menuBenim: sakli }
}
