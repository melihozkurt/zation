// Kullanıcıya ait ayarlar (genel bakışın görünümü, seçicinin görünümü, renk modu) tarayıcıda saklanır.
// Şeridin kendisi de saklanır: Zation kaldığı yerden, son açık alan ve sekmelerle açılır.
import './ilkgorunum.ts'
import { ayarOf, baslangicKur, geriYukle, init, sakla, type Ayar, type State } from './model.ts'
import { kabukSimdi, kabukYaz } from './kabuk.ts'

const KEY = 'zation-ayar'

export function loadAyar(): Ayar {
  try {
    return ayarOf(JSON.parse(localStorage.getItem(KEY) || '{}'))
  } catch {
    return ayarOf(null)
  }
}

export function saveAyar(a: Ayar): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(a))
  } catch {
    /* saklanamadıysa ayar bu oturumda kalır */
  }
}

// ---- Araç çubuğu artık cubuk.ts'te (dört bölgeli düzen, sürükle-bırak editörü).

// ---- Şeridin boyu: Tam ekran (her pano ekranı doldurur), Şerit (panolar yan yana), Küçük (aynı şerit, her pano
// kendi oranında küçülmüş, aralıklı) ya da Izgara (aynı panolar daha da küçük, satırlara dizilmiş).

export type Boy = 'tam' | 'serit' | 'izgara' | 'liste'
const BOY_KEY = 'zation-tam'

export function loadBoy(): Boy {
  try {
    const v = localStorage.getItem(BOY_KEY)
    return v === '1' ? 'tam' : v === 'g' ? 'izgara' : v === 'l' ? 'liste' : 'serit'
  } catch {
    return 'serit'
  }
}

export function saveBoy(b: Boy): void {
  try {
    localStorage.setItem(BOY_KEY, b === 'tam' ? '1' : b === 'izgara' ? 'g' : b === 'liste' ? 'l' : '0')
  } catch {
    /* saklanamadıysa bu oturumda kalır */
  }
}

/** Pano etiketindeki ada basılınca yayılan olay: üst çubuk sayfa menüsünü verilen yerde açar. */
export const SAYFA_OLAYI = 'zation-sayfa'

const DURUM_KEY = 'zation-durum'
/** derlemenin kimliği (vite.config.ts): değiştiyse yeni sürümdür */
declare const __DERLEME__: string
const DERLEME_KEY = 'zation-derleme'
/** Açılışta gelen sitelerde video kendiliğinden başlamaz */
const durgun = (s: State): State => {
  const yap = (st: State['st']): State['st'] => ({ ...st, panes: st.panes.map((p) => (p.kind === 'web' ? { ...p, durgun: true } : p)) })
  return { ...s, st: yap(s.st), alanlar: s.alanlar.map((a) => ({ ...a, st: yap(a.st) })) }
}
/** Son açık alanlar ve sekmeler. Yeni sürümde ve ilk açılışta Başlangıç düzeni kurulur (ayarı kapalıysa yalnız ilk açılışta); öteki alanlar olduğu gibi durur. */
export function durumAc(): State {
  const ay = loadAyar()
  let s: State | null = null
  try {
    s = geriYukle(JSON.parse(localStorage.getItem(DURUM_KEY) || 'null'), ay)
  } catch (e) {
    console.warn('kayıt okunamadı:', e)
  }
  // başlangıç düzeninde her alanın kendi arka planı vardır
  if (!s) {
    kabukYaz({ alanTema: true })
    return baslangicKur({ ...init(ay), alanlar: [], uid: 0 })
  }
  const yeni = localStorage.getItem(DERLEME_KEY) !== __DERLEME__
  if (yeni && kabukSimdi().baslangic) {
    kabukYaz({ alanTema: true })
    return durgun(baslangicKur(s))
  }
  return durgun(s)
}
export function durumSakla(s: State): void {
  try {
    localStorage.setItem(DURUM_KEY, JSON.stringify(sakla(s)))
    // düzen kaydedildikten sonra: kaydedilemediyse yeniden kurulur
    localStorage.setItem(DERLEME_KEY, __DERLEME__)
  } catch {
    /* saklanamadıysa bir dahaki değişiklikte yeniden denenir */
  }
}
