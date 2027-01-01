// Tarayıcının verileri: sayfayı kaydet, yer işareti aktar, göz atma verilerini sil. Ayrıca kabuğun Mac'le konuşan küçük işleri.
import { invoke } from '@tauri-apps/api/core'
import { sayfaAdi } from './esles.ts'
import { gecmisSil } from './izler.ts'
import type { Pane } from './model.ts'
import { yerimiAktar } from './yerimi.ts'
import { yedekOku, yedekYaz, yedekYukle, oncekineDon, type Yedek } from './yedek.ts'
import { masaustu } from './yerli.ts'

const hata = (e: unknown) => console.warn('veri:', e)

/** Sayfayı ya da görünen kısmın resmini İndirilenler'e kaydeder. */
export const sayfaKaydet = (p: Pane, tur: 'sayfa' | 'resim'): void =>
  void (masaustu && p.ref && invoke('web_kaydet', { id: p.id, tur, ad: sayfaAdi(p.baslik, p.ref), url: p.ref }).catch(hata))

/** Zaman aralıkları: [anahtar, adı, geriye doğru saniye]; sonuncusu hepsi */
export const ARALIK: [string, string, number][] = [['saat', 'Son bir saat', 3600], ['gun', 'Son bir gün', 86400], ['hafta', 'Son bir hafta', 604800], ['hepsi', 'Bütün zamanlar', Infinity]]

/** Seçilenleri siler. Çerez ve önbellekte zaman seçilemez, hepsi gider. Silinen site sayısını döner. */
export async function veriSil(ne: { gecmis: boolean; cerez: boolean; onbellek: boolean }, saniye: number, profil?: string): Promise<number> {
  if (ne.gecmis) gecmisSil(saniye === Infinity ? 0 : Date.now() - saniye * 1000)
  if (!masaustu || (!ne.cerez && !ne.onbellek)) return 0
  // Zation'ın kendi ayarları da bu görünümün deposunda durur; silme onlara dokunmaz, dokunursa geri yazılır
  const yedek = { ...localStorage }
  const n = await invoke<number>('veri_sil', { cerez: ne.cerez, onbellek: ne.onbellek, profil })
  for (const [k, v] of Object.entries(yedek)) if (localStorage.getItem(k) === null) localStorage.setItem(k, String(v))
  return n
}

/** Başka tarayıcıdan dışa aktarılmış yer işaretleri dosyasını (HTML) seçtirir ve sık kullanılanlara ekler. */
export function yerimiDosya(): void {
  const e = document.createElement('input')
  e.type = 'file'
  e.accept = '.html,.htm,text/html'
  e.onchange = () => void e.files?.[0]?.text().then(yerimiAktar).catch(hata)
  e.click()
}

export const profilVerisiSil = (id: string): Promise<unknown> => (masaustu ? invoke('profil_sil', { profil: id }).catch(hata) : Promise.resolve())
/** Zation'dan çıkar; oturan uygulamalar açık kalır. */
export const cik = (): void => void (masaustu && invoke('cik').catch(hata))

/** Mac'in kendi uygulamaları (listeden seçilmiş gibi sona eklenmez) */
const MAC = { ekran: '/System/Applications/Utilities/Screenshot.app', sifre: '/System/Applications/Passwords.app' } as const
export const macUyg = (ne: keyof typeof MAC): void => void (masaustu && invoke('uyg_ac', { yol: MAC[ne] }).catch(hata))

/** Ayarların yedeğini dosya olarak indirir. */
export function yedekIndir(): void {
  const url = URL.createObjectURL(new Blob([yedekYaz(localStorage)], { type: 'application/json' }))
  const a = document.createElement('a')
  a.href = url
  a.download = `zation-ayarlar-${new Date().toLocaleDateString('sv')}.json`
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
/** Dosya seçtirir; Zation yedeği değilse null verir. */
export function yedekSec(sonuc: (y: Yedek | null) => void): void {
  const e = document.createElement('input')
  e.type = 'file'
  e.accept = '.json,application/json'
  e.onchange = () => void e.files?.[0]?.text().then((t) => sonuc(yedekOku(t))).catch(() => sonuc(null))
  e.click()
}
export const yedekKoy = (y: Yedek): void => (yedekYukle(localStorage, y), location.reload())
export const yedekGeri = (): void => void (oncekineDon(localStorage) && location.reload())
