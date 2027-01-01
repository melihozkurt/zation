// İŞLEVLERİN YERİ: her komutun tek bir yeri vardır (MECE). Saf veri: `model.test.ts` iki yerde duran ya da hiçbir yerde durmayan komutu yakalar.
import { yerlestir, type Bolme } from './duzenek.ts'

/** İşlevlerin kısımları (menüde küçük yazılı başlıklar). 'ic' öndeki uygulamanın kendi komutlarıdır.
 *  Pencere = şeritte duran şey (tarayıcı, Mac uygulaması, proje, not…) ve onun yeri; aynı uygulamanın birden çok penceresi olabilir. "Sekme" yalnız tarayıcının sözüdür. */
export const WEB_KISIM = 'Tarayıcı'
/** tarayıcının kendi verileri: yalnız İşlevler'de, Bu pencere'de değil */
/** Bir pencereye ya da alana ait olmayan ayarlar. */
export const AYAR = 'Ayarlar'
export const SIRA_ALT = 'Sırayla git'
/** Her kısmın bölümleri: [adı, ikonu, komutları]. Tümü'de her kısım (ayarların her bölümü) açılan bir satır, bölümler içinde küçük başlıktır. Bir komutun yeri buradan değişir. */
export const ALTLAR: Record<string, [string, string, string[]][]> = {
  Pencere: [
    ['Pencere', 'app-window', ['kapat', 'cogalt', 'ad', 'favori', 'cikar']],
    // her pencerede olan gezinme ve yakınlık: tarayıcının değil, pencerenindir
    ['Gezinme', 'chevron-left', ['geri', 'ileri', 'yenile', 'bul']],
    ['Yerleşim', 'bol-yan', ['boyut', 'buyut', 'kucult', 'sabitle', 'bol', 'yanmenu']],
    ['Sayfa yakınlığı', 'zoom-in', ['web/kucult', 'web/gercek', 'web/buyut']],
    // içindekini saklamak: pencereyi değil, gösterdiği siteyi, projeyi ya da uygulamayı
    ['Sakla', 'star', ['ana', 'ikili', 'web/yerimi', 'oku']],
    ['Yeni', 'yeni', ['bos', 'terminal', 'sohbet']],
    ['Araçlar', 'zap', ['ekran-al', 'ses', 'tam-ekran', 'sunum', 'yz-mod', 'emoji']],
    ['Medya', 'play', ['medya/oynat', 'medya/onceki', 'medya/sonraki', 'medya/ses-artir', 'medya/ses-azalt', 'medya/git']],
    ['Toplu', 'pencereler', ['toplu-sec', 'klasor', 'geriac', 'sagdaki', 'digerleri']],
    ['Pencereler arası', 'arrow-right', ['pencere-ara', 'sec-ara', 'onceki', 'sonraki']],
    [SIRA_ALT, 'pencereler', []],
  ],
  'Alanlar': [
    ['Bu alan', 'alanlar', ['alan-arka', 'alan-gizli', 'alan-sifre', 'alan-kilitle', 'alan-tasi-onceki', 'alan-tasi-sonraki']],
    ['Yeni alan', 'yeni', ['alan-yeni', 'gizli-alan', 'baslangic']],
    ['Alanlar arası', 'arrow-down', ['alan-onceki', 'alan-sonraki']],
    [SIRA_ALT, 'list', []],
  ],
  [WEB_KISIM]: [
    ['Sayfa', 'okuma', ['web/okuma', 'web/pip', 'web/cihaz', 'cevir', 'disari', 'web/sade', 'web/koyu', 'web/sessiz']],
    ['İndir', 'download', ['web/kaydet', 'web/resim', 'yazdir']],
    ['Paylaş', 'share', ['web/paylas', 'web/kopya', 'qr', 'web/md']],
    ['Site', 'shield', ['sayfa', 'gelistirici', 'web/gizli', 'web/hepsi', 'yeni', 'web/ham']],
    [SIRA_ALT, 'list', []],
  ],
  [AYAR]: [
    ['Arka planlar', 'image', ['stil']],
    ['Tema', 'palette', ['malzeme', 'renk', 'menu-stil', 'islev-ikon', 'menu-tip', 'gor-degis', 'gor-sec', 'gorunumler', 'arayuz/buyut', 'arayuz/kucult', 'arayuz/gercek']],
    ['Sunum', 'sunum', ['sunum-olcek', 'sunum-tam']],
    ['Alternatifler', 'layers', ['alternatif']],
    ['Çubuk', 'panel-bottom', ['cubuk-renk', 'ad-iko', 'firma', 'cubuk-ferah', 'sayi', 'cubuk-ikon', 'cubuk-yazi', 'solda', 'alt', 'islev-yer', 'islev-kutu', 'pen-dugme', 'medya-dugme', 'ust-sekme', 'kisa', 'kisa-yazi', 'bekle', 'ok', 'ok-sira']],
    ['Menü', 'list', ['menu-duzen', 'menu-boy', 'secince', 'asagi', 'acik-son', 'duzenle', 'serit', 'panel', 'b:sayfak', 'b:sekme', 'b:ac']],
    ['Pencereler', 'pencereler', ['yeniyer', 'en-kucuk', 'topla-sure', 'yeni-term', 'onizle', 'onizle-yan', 'serit-p']],
    ['Alanlar', 'alanlar', ['alan-isaret', 'alanyer', 'alan-tema', 'gizli-sifre', 'baslangic-ac']],
    ['Yapay zekâ', 'sparkles', ['yz-model', 'yz-yerler', 'yz-anahtar']],
    ['Kapatılanlar', 'undo-2', ['kapali-sure', 'kapali-sil']],
    ['Davranış', 'sliders-horizontal', ['yuvala']],
    ['Arama', 'search', ['oneri']],
    ['Listeler', 'bookmark', ['web/aktar', 'genel-duzen', 'site-duzen', 'arac-duzen']],
    ['Hesap', 'users', ['hesap/profil', 'hesap/sifre']],
    ['Adres ve bağlantılar', 'globe', ['tam-adres', 'bag-yer', 'yerel-yer']],
    ['Gizlilik', 'shield-check', ['izinler', 'gecmis-tut', 'web/sil']],
    ['Yedek', 'archive', ['yedek', 'yedek-yukle', 'yedek-geri']],
    ['Yardım ve çıkış', 'message-square-text', ['sorun', 'cik']],
  ],
}
/** HER ŞEYİN TEK YERİ VAR: bir komut yalnız bir grupta durur (test eder). Listeler, projeler ve alanlar yerdir, komut değildir; kısayollar kullanıcının eklediğidir.
 *  Yap'ın grupları: [kimlik, ad, [kısım, o kısımdan alınan bölümler (yazılmazsa hepsi)]]. Her grup tek başına açılır; sol üstteki ad aralarında geçirir. */
export const GRUPLAR: [string, string, [string, string[]?][]][] = [
  // ilk üçü menüde tek kısımdır, Bu pencere: parçalarından kurulur (PARCALAR). Burada ayrı durmaları yalnız Düzenle içindir (kısayol vermek)
  ['bu', 'Bu pencere', [['Pencere', ['Pencere', 'Gezinme', 'Yerleşim', 'Sayfa yakınlığı', 'Sakla']]]],
  ['sayfa', 'Tarayıcı', [[WEB_KISIM]]],
  ['yonet', 'Yeni', [['Pencere', ['Yeni', 'Pencereler arası', 'Medya', SIRA_ALT]], ['Alanlar']]],
  ['gorunum', 'Görünüm', [[AYAR, ['Tema', 'Alternatifler']]]],
  // Arka planlar'ın içi kendi ekranıdır (ArkaPlanlar.tsx): seçmek, yapmak, eklemek
  ['arka', 'Arka planlar', [[AYAR, ['Arka planlar']]]],
  // Çubuk'un içi kendi düzenleme ekranıdır (Cubuk.tsx); komutları orada satır olarak durur
  ['cubuk', 'Çubuk', [[AYAR, ['Çubuk']]]],
  ['tarayici', 'Tarayıcı ayarları', [[AYAR, ['Adres ve bağlantılar', 'Gizlilik', 'Listeler']]]],
  ['hesap', 'Hesap', [[AYAR, ['Hesap', 'Davranış', 'Yedek', 'Yardım ve çıkış']]]],
]
/** Başka yerde zaten bir düğmesi olanlar (oklar, çubuk, alan şeridi, alanın kendi sayfası) ya da seyrek gerekenler. Listede durmazlar; aranınca ve Düzenle'de çıkarlar. */
export const YALNIZ_ARA = ['baslangic', 'medya/oynat', 'medya/onceki', 'medya/sonraki', 'medya/ses-artir', 'medya/ses-azalt', 'medya/git', 'gor-degis', 'gor-sec', 'duzenle', 'acik-son', 'genel-duzen', 'site-duzen', 'arac-duzen', 'pencere-ara', 'sec-ara', 'onceki', 'sonraki', 'alan-arka', 'alan-gizli', 'alan-sifre', 'alan-kilitle', 'alan-tasi-onceki', 'alan-tasi-sonraki', 'alan-yeni', 'gizli-alan', 'alan-onceki', 'alan-sonraki', 'b:sayfak', 'b:sekme', 'b:ac', 'panel', 'yeni', 'web/ham', 'arayuz/gercek']

/** Kendi yeri olan işlev grupları ve ikonları, hazır sırayla: toplu listede birer satır, seçilince şeritteki son yerlerden biri. */
export const YAP_GRUP: [string, string][] = [['kg:bu', 'app-window'], ['kg:gorunum', 'palette'], ['kg:arka', 'image'], ['kg:cubuk', 'panel-bottom'], ['kg:tarayici', 'globe'], ['kg:hesap', 'circle-user']]
/** Birleşen eski gruplar: kayıtta duran kimlik yenisine döner */
export const YAP_ESKI: Record<string, string> = { 'kg:yonet': 'kg:bu', 'kg:alan': 'kg:bu', 'kg:davranis': 'kg:hesap' }

/** BU PENCERE'NİN PARÇALARI: her biri kendi başına durur, sıraları ve içleri birlikte Bu pencere'yi kurar. Hazır hâli ALTLAR'dan gelir; kullanıcınınki `pencereBol`dadır (kabuk.ts), PencereDuzen.tsx düzenler.
 *  `~ic`: öndeki uygulamanın ya da projenin kendi sayfaları; hangisiyse onunkiler gelir. */
export const IC_PARCA = '~ic'
const parca = (g: string, ad: string, id: string): Bolme => ({ id, ad, l: ALTLAR[g].find(([x]) => x === ad)![2].filter((x) => !YALNIZ_ARA.includes(x)) })
/** her pencerede aynı olanlar */
const ORTAK: Bolme[] = [
  { ...parca('Pencere', 'Pencere', 'pencere'), ad: 'Pencere kontrolleri' },
  parca('Pencere', 'Yeni', 'yeni'),
  parca('Pencere', 'Gezinme', 'gezinme'),
  parca('Pencere', 'Yerleşim', 'yerlesim'),
  parca('Pencere', 'Sakla', 'sakla'),
]
/** açık sayfaya ait olanlar: uygulamanın ya da projenin kendi sayfaları, sitenin işleri. Hangisi öndeyse onunkiler çizilir */
const SAYFANIN: Bolme[] = [
  { id: 'ic', ad: 'Uygulamanın içi', l: [IC_PARCA] },
  parca(WEB_KISIM, 'Sayfa', 'sayfa'),
  parca('Pencere', 'Sayfa yakınlığı', 'yakinlik'),
  parca(WEB_KISIM, 'İndir', 'indir'),
  parca(WEB_KISIM, 'Paylaş', 'paylas'),
  parca(WEB_KISIM, 'Site', 'site'),
]
/** Hazır sıra: ortak olanlar üstte, açık sayfanınkiler altta */
export const PARCALAR: Bolme[] = [...ORTAK, ...SAYFANIN]
/** Her parça Kısımlar'da kendi yeridir (`pr:<parça>`); kullanıcının açtığı parça klasör ikonu alır */
export const PARCA_IKO: Record<string, string> = { pencere: 'rectangle-horizontal', gezinme: 'chevron-left', yerlesim: 'bol-yan', yakinlik: 'zoom-in', ic: 'uygulama', sakla: 'star', sayfa: 'okuma', indir: 'download', paylas: 'share', site: 'shield', yeni: 'yeni' }
const PARCA_ID = PARCALAR.flatMap((g) => g.l)
/** Kullanıcının düzeniyle; sonradan eklenen işlev kendi parçasına girer */
export const parcalar = (b: Bolme[]): Bolme[] => yerlestir(b.length ? b : PARCALAR, PARCA_ID, (id) => PARCALAR.find((g) => g.l.includes(id))?.id ?? '')
/** yalnız önde bir site varken anlamlı olanlar */
const SITE_IS = new Set([...PARCALAR.find((g) => g.id === 'site')!.l, 'web/yerimi', 'oku'])
/** Parçada görünsün mü: önde site yoksa sitenin işleri hiç çizilmez; ötekiler o an olmuyorsa soluk durur, yerleri değişmez */
export const parcaOlur = (id: string, dis: boolean, site: boolean): boolean => (id === 'cikar' ? !dis : site || !(SITE_IS.has(id) || (dis && (id.startsWith('web/') || ['cevir', 'disari', 'yazdir', 'qr'].includes(id)) && !YAKIN_IS.includes(id))))
const YAKIN_IS = ['web/kucult', 'web/gercek', 'web/buyut']

/** Kısımlar'ın en altındaki Araçlar bölümünde Emoji'nin yanında duran işlevler (`is:` ile) */
export const ARAC_ISLEV = ['ekran-al', 'ses']
const SAGDA = new Set([...ALTLAR.Pencere.filter(([ad]) => ['Pencere', 'Gezinme', 'Yerleşim', 'Sayfa yakınlığı', 'Sakla'].includes(ad)), ...ALTLAR[WEB_KISIM]].flatMap(([, , ids]) => ids).filter((x) => x !== 'yeni'))
/** Çubukta hangi yana konur: öndeki pencereye ait iş (yerleşimi, sitesi, uygulamanın kendi sayfası) sağa, her yerde aynı olan sola. */
export const sagaMi = (id: string): boolean => SAGDA.has(id) || (!id.startsWith('b:') && /^(web\/|[a-z]+:)/.test(id))
