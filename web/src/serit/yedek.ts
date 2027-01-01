// YEDEK: Zation'ın ayarları tek dosyada. Yalnız düzen girer: görünüm, çubuk, menü, kısayollar, listeler, profil adları.
// Açık pencereler, alanlar, geçmiş, indirilenler ve site girişleri GİRMEZ: dosya başkasının eline geçse de gezilenler görünmez.
// Saf modül: depo dışarıdan verilir, testte denenir.

type Tur = 'nesne' | 'dizi' | 'yazi'
/** Yedeğe giren kayıtlar ve biçimleri. Listede olmayan hiçbir şey ne yazılır ne okunur. */
const KAYIT: Record<string, Tur> = {
  'zation-ayar': 'nesne', 'zation-kabuk': 'nesne', 'zation-cubuk': 'nesne', 'zation-etiket': 'nesne', 'zation-tuslar': 'nesne', 'zation-bolum': 'nesne', 'zation-firma': 'nesne', 'zation-izin': 'nesne',
  'zation-genel': 'dizi', 'zation-yerimi': 'dizi', 'zation-katli': 'dizi', 'zation-cubuk-ekli': 'dizi', 'zation-arkalar': 'dizi', 'zation-profil': 'dizi',
  'zation-arka': 'yazi', 'zation-arka-hiz': 'yazi', 'zation-arka-sokum': 'yazi', 'zation-arka-fare': 'yazi', 'zation-malzeme': 'yazi', 'zation-yan': 'yazi', 'zation-kisa-gizli': 'yazi', 'zation-tam': 'yazi', 'zation-sayfa-gor': 'yazi',
}
/** geri yüklemeden önceki hâl: "Önceki ayarlara dön" */
const ONCEKI = 'zation-yedek-once'

export type Depo = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>
export type Yedek = Record<string, string>

const uyar = (tur: Tur, v: string): boolean => {
  if (tur === 'yazi') return v.length < 200
  try {
    const x: unknown = JSON.parse(v)
    return tur === 'dizi' ? Array.isArray(x) : !!x && typeof x === 'object' && !Array.isArray(x)
  } catch {
    return false
  }
}

const topla = (depo: Depo): Yedek => Object.fromEntries(Object.keys(KAYIT).flatMap((k) => (depo.getItem(k) === null ? [] : [[k, depo.getItem(k)!]])))
export const yedekYaz = (depo: Depo): string => JSON.stringify({ zation: 1, ayarlar: topla(depo) }, null, 2)

/** Dosyayı okur; Zation yedeği değilse null. Tanınmayan ve bozuk kayıtlar atlanır. */
export function yedekOku(metin: string): Yedek | null {
  try {
    const x = JSON.parse(metin) as { zation?: unknown; ayarlar?: unknown }
    if (x?.zation !== 1 || !x.ayarlar || typeof x.ayarlar !== 'object') return null
    const l = Object.entries(x.ayarlar as Record<string, unknown>).filter((e): e is [string, string] => Object.hasOwn(KAYIT, e[0]) && typeof e[1] === 'string' && uyar(KAYIT[e[0]], e[1]))
    return l.length ? Object.fromEntries(l) : null
  } catch {
    return null
  }
}

function koy(depo: Depo, y: Yedek): void {
  // yedekte olmayan kayıt hazır değerine döner
  for (const k of Object.keys(KAYIT)) if (k in y) depo.setItem(k, y[k])
    else depo.removeItem(k)
}
/** Yedeği ayarların yerine koyar; şimdikini geri dönülebilsin diye saklar. Ardından sayfa yenilenmelidir. */
export function yedekYukle(depo: Depo, y: Yedek): void {
  depo.setItem(ONCEKI, JSON.stringify(topla(depo)))
  koy(depo, y)
}
export const oncekiVar = (depo: Depo): boolean => depo.getItem(ONCEKI) !== null
export function oncekineDon(depo: Depo): boolean {
  const y = yedekOku(`{"zation":1,"ayarlar":${depo.getItem(ONCEKI) ?? 'null'}}`)
  if (!y) return false
  koy(depo, y)
  depo.removeItem(ONCEKI)
  return true
}
