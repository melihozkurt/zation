# Zation

Açmak ve derlemek için: [NASIL-ACILIR.txt](NASIL-ACILIR.txt). Aşağısı geliştirme günlüğüdür.

Suite'in gezinme düzeni için deneme alanı. Fikir şu: sabit, sürekli pinlenen bir ana sayfa yerine, istediğin kadar şeyi açıp aralarında kolayca geçiş yapmak. Örnek alınanlar: Safari, Dia tarayıcısı, Linux'taki kaydırmalı pencere düzenleri (Niri, PaperWM), Paper, Linear.

Suite'in ana sayfa düzeni burada değiştirilmez. O iş `../Suite/` klasörüne ait.

## Konsept: Şerit

Açtığın her şey (araç, proje, Board, yapay zekânın ürettiği yeni küçük uygulama) tek sıra hâlinde yan yana dizilir. Her parçaya **pano** denir.

### Üç katman

| Katman | Sorusu | Ömrü |
|---|---|---|
| Kısayollar | Neyi açabilirim? | Kalıcı, firmaya göre |
| Sekmeler | Şu an ne açık? | Geçici |
| Pano başlığı | Bu açık şeyi nasıl yönetirim? | Panoyla birlikte |

Kısayola basınca yeni bir pano açılır. Sabitlenmiş sekme ise zaten açık duran panodur; kaldığın yer korunur.

### Kurallar

- **Tek sıra.** Panolar üst üste binmez, ekranda serbest yüzmez. Düzeni bu kural ayakta tutar.
- **Üstte sekme çubuğu.** Açık panoların adları yazar. Birine basınca şerit oraya kayar; ortadaki panonun sekmesi seçili görünür.
- **Firma, sekme grubudur.** Sol üstte firma adı durur. Firma değişince bütün şerit değişir.
- **Yeni sekme (+) ana sayfayı açar.** Kısayollar ve araçlar gelir, boş sayfa açılmaz.
- **Genişlik.** Varsayılan olarak ekranda yaklaşık bir buçuk pano görünür, böylece sağda başka pano olduğu belli olur. Kenar sürüklenerek boyut serbestçe ayarlanır; dar, yarım ve tam boylar kısayol olarak durur. Kaydırma bırakılınca en yakın panoya oturur.
- **Pano başlığı.** Kenarlar her panoda aynıdır: solda tutamaç ve ad, sağda genişlik, küçült ve kapat. Ortası araca göre değişir: notta yazı biçimi, Board'da önizleme ve Yayınla, CRM'de filtre.
- **Küçült.** Pano kapanmaz; sekme çubuğunun sağında küçük resim olarak bekler.
- **Sekme klasörü.** Birkaç pano tek grup altında toplanır.
- **Sabitlenen panolar** solda kalır.
- **Genel bakış.** Bütün açık panolar tek ekranda görünür; buradan sıralanır, kapatılır, sabitlenir. İki görünümü var: Tek tek (bir pano büyük, yanındakiler kenarda) ve Sıralı (ızgara). Seçim kullanıcı başına saklanır.
- **Yardımcı ile yeni uygulama.** Bir istek yazılır ("sosyal medyamı yönetsin") ve sağa yeni bir pano eklenir.
- **Telefon.** Tek pano tam ekran açılır, sağa sola kaydırılarak geçilir. Sekmeler alta iner; basınca genel bakış açılır.
- **Görünüm Suite ile aynı.** Beyaz zemin, sade. Vurgu firmanın renginde. Arama düğmesi yerine Linear'daki gibi bir komut kutusu (Cmd+K) olabilir.

## Variation pinning notu

Benzer uygulamalara bakıldı: Rotato benzeri ışık panelleri, "ok" ayarları, Paper bileşen özellikleri, Molly. Hepsinde değerler tek bir panelin içinde kalıyor ve hazır ayarlar birer kopya. Pin'in farkı, değerin bir variable'a bağlı olması ve birden çok yerden kullanılması; hazır ayar da bir eksenin üyesi.

Alınacak iki iyi şey var:

- Kaydırıcı ile değerin tek satırda durması.
- Ekranda bir alan seçip yardımcıya not bırakmak.

## Durum

- İlk sürüm başka bir oturumda `../Pin/suite/serit.html` olarak başlatıldı, sonra buraya tek dosyalık prototip olarak taşındı.
- Prototip şimdi `prototip/` klasöründe başvuru olarak duruyor: `prototip/index.html` (tek dosya), `prototip/dene.js` (başsız deneme, `node prototip/dene.js`).
- Veri (araçlar, firmalar) `../Pin/suite/ana-sayfa.html` dosyasından kopyalanır; o dosyaya bağlanmaz.
- Günlük: `../Pin/pin3/notes/log.md`.

## Durum (2026-12-20, prototip)

Bu bölüm tek dosyalık prototipi anlatır. Prototip artık `prototip/` klasöründe; geliştirme `web/` içinde sürüyor (aşağıdaki bölüm).

- `prototip/index.html` (tek dosya, kendi başına çalışır) ve `prototip/dene.js` (başsız deneme).
- Açmak için: `prototip/index.html` doğrudan tarayıcıda açılır. Board ve web sitesi panoları başka adres yüklediği için sayfanın bir sunucudan gelmesi gerekir; Pin klasöründeki `.claude/launch.json` içinde `zation` girişi var (`http://localhost:4761/`).
- Deneme: `node prototip/dene.js` (438 adım, hatasız).
- Veri (ikonlar, araçlar, alanlar, örnek kayıtlar) Suite'in ana sayfa denemesinden kopyadır; hiçbir dosyaya bağlanmaz.

### Kullanıcının sonraki sözleriyle değişenler

Yukarıdaki kuralların bir kısmı, kullanıcının yazım sırasında söyledikleriyle değişti. Dosya bu hâliyle yazıldı:

- **"+" ana sayfa açmaz, yüzen seçiciyi açar.** Seçicide kısayollar, uygulamalar ve araçlar durur; üç görünümü var (Liste, İkon, Düzenle). Seçilen şey yeni pano olarak açılır. "Web sitesi" de buradan açılır (Google).
- **Alanlar ayrı şerit tutmaz.** Tek şerit var; Stüdyo'dan da Atölye'den de pano açılır ve hepsi birlikte yönetilir. Alan, seçicinin altından değiştirilir. Pano hangi alandansa onun rengini taşır. "Firma, sekme grubudur" kuralı bu yüzden uygulanmadı.
- **Ek çubuk yok.** Üstte tek çubuk var. Pano başlığı ayrı bir satır olarak yer kaplamaz; panonun üst kenarına gelince yüzerek çıkar. Aynı işler sekmeye sağ tıkla da yapılır.
- **Kısayollar** üst çubukta ayrı ikon sırası olarak durmaz; seçicinin ilk bölümüdür.

### Yazılanlar

Sekme çubuğu, tek sıralı şerit, serbest genişlik (kenar sürükleme) ve dört hazır boy, kaydırınca en yakın panoya oturma, sabitleme, küçültme (üstte sağda küçük resim), sekme klasörü, genel bakış (Tek tek ve Sıralı; seçim saklanır; sürükleyerek sıralama), yardımcı ile yeni uygulama (sahte içerik), komut kutusu (Cmd+K), telefon düzeni.

### Prototipte denenmeyenler ve açık noktalar

- Tarayıcıda denenenler: çizim, yüzen başlık, seçici, web panosu (Google yüklendi), genel bakışın iki görünümü, kenar sürükleyerek genişlik, telefon boyu. Denenmeyenler: başlıktan sürükleyerek şeridi kaydırma, genel bakışta sürükleyerek sıralama, sağ tık menüleri, Cmd+Ü, canlı Board (4747 kapalıydı), koyu mod.
- Seçicide Hesap yok; yalnız alanlar var.
- Kısayola basınca o şey zaten açıksa yeni pano açılmaz, açık olana gidilir. Yeni kopya için sağ tık › "Yeni panoda aç".
- Pano başlığının ortası (yazı biçimi, Önizle ve Yayınla, Süz) örnektir; düğmeler bir şey yapmaz.

## Durum (2026-12-20, Şerit `web/` içinde)

Şerit, Zation'ın kendi projesinde (`web/`, Vite + React 19 + TypeScript) sıfırdan kuruldu. Prototip tarif olarak kullanıldı; davranış onunla aynı, aşağıda yazılan ekler dışında.

- Açmak için: `npm --prefix web run dev` (5173). `.claude/launch.json` içindeki `zation` girişi aynı komutu çalıştırır.
- Denetimler: `npm --prefix web test` (model testleri, `node --test`, bağımlılık yok), `npm --prefix web run lint`, `npm --prefix web run build`, `node prototip/dene.js`. Dördü de hatasız.

### Dosyalar

| Dosya | İçinde ne var |
|---|---|
| `web/src/serit/data.ts` | Prototipteki tabloların tipli kopyası: ikonlar `P`, gruplar `TG`, araçlar `T`, proje bölümleri `PT`, alanlar `FIRMS`, örnek veri `SAMPLE`. Hiçbir dış dosyaya bağlanmaz. |
| `web/src/serit/model.ts` | Durum modeli ve kurallar: pano, şerit, `norm` (sabitler solda, klasör üyeleri yan yana, boş klasör yok, açık pano görünen bir panodur), `reduce` (prototipteki `act` içindeki her eylem), seçici ve komut kutusu listeleri. Tarayıcıya dokunmaz. |
| `web/src/serit/model.test.ts` | `prototip/dene.js` içindeki denetimlerin modele çevrilmiş hâli, artı web geçmişi, not, görev listesi, renk modu. Her eylemden sonra düzenin disiplini ayrıca denetlenir. |
| `web/src/serit/Serit.tsx` | Kök: durum, klavye (⌘K, ⌘Ü, Esc), dışarı tıklama, sağ tık menüsü. |
| `Bar.tsx`, `Picker.tsx`, `Strip.tsx`, `Pane.tsx`, `Body.tsx`, `Thumb.tsx`, `Overview.tsx`, `Cmd.tsx`, `CtxMenu.tsx` | Üst çubuk, yüzen seçici, şerit, pano ve yüzen başlığı, pano gövdesi, küçük resim, genel bakış, komut kutusu, sağ tık menüsü. |
| `surukle.ts` | Üç sürükleme: pano kenarı (genişlik), pano başlığı (şeridi kaydır), genel bakışta kart (sırala). |
| `ayar.ts` | Kullanıcı ayarlarının tarayıcıda saklanması (`zation-ayar`). |
| `serit.css` | Prototipin stili, aynı sınıf adlarıyla; sonda ekler. |

### Prototipe eklenenler

- **Web panosu** geçmiş tutar: başlıkta geri ve ileri düğmeleri var. Adres satırına yazılanı `core` (Rust, wasm) sınıflandırır: adresse gidilir, değilse Google'da aranır; `zation:not` not, `zation:gorev` görev listesi açar.
- **Not** ve **Görev listesi** birer pano türü. Seçicide "Yeni" bölümünde ve komut kutusunda dururlar. (Görev listesi, araçlardaki "Görevler" ile karışmasın diye bu adı aldı.)
- **Renk modu** (Açık, Koyu, Sepya) komut kutusundan değişir: ⌘K, "renk modu".
- Sekmeler çubuğa sığmayınca "+" sağda görünür kalır ve açık panonun sekmesi görünür yere kayar.
- Pencere boyu değişince açık pano şeridin başında kalır.
- Başlıktan tutup şerit kaydırılıp bırakılınca oturduğu pano açık pano olur.

### Saklananlar

- Saklanan: genel bakışın görünümü, seçicinin görünümü, renk modu.
- Saklanmayan: şeridin kendisi (açık panolar, klasörler, notların yazısı) ve Düzenle görünümünde yapılan kısayol ve araç değişiklikleri. Sayfa yenilenince ilk duruma döner. Saklanıp saklanmayacağı kullanıcıya soruldu, karar bekliyor.

### Taşınanlar

Hiçbir şey silinmedi.

- `index.html`, `dene.js` → `prototip/`.
- Önceki küçük tarayıcı denemesi → `web/src/eski/`: `App.tsx`, `index.css`, `components/` (`TabBar`, `Toolbar`, `TabOverview`, `TabContent`), `tabs/model.ts`. Artık kullanılmıyorlar; derlemeye ve lint'e girmezler (`tsconfig.app.json` ve `.oxlintrc.json` içinde dışarıda bırakıldı). `web/src/core/wasm.ts` yerinde ve kullanılıyor.

### Tarayıcıda denenenler (1024×768 ve 375×812)

Sekmeye basınca şeridin kayması; kenardan sürükleyerek genişlik; başlıktan tutup şeridi kaydırma ve en yakın panoya oturma; kaydırınca açık panonun değişmesi; yüzen başlık; seçicinin üç görünümü, kısayol yapma, araç açma, Atölye'den aynı şeride pano açma; sağ tık menüleri (sekme, klasör, seçici); klasöre alma, klasörü kapatma ve dağıtma; sabitleme; küçültme ve küçük resimden geri getirme; genel bakışın iki görünümü, sürükleyerek sıralama (başka bölüme bırakınca sıra değişmiyor); yardımcı kutusu; ⌘K ve ⌘Ü; web panosu (Google yüklendi, adres, arama, geri); not ve görev listesi; üç renk modu; telefon boyu (tek pano tam ekran, çubuk altta, genel bakış, seçici, kaydırınca açık pano); ayarların sayfa yenilenince kalması.

### Denenmeyenler ve açık noktalar

- Gerçek dokunmatik ekran denenmedi; telefon boyu yalnız pencere daraltılarak denendi.
- Canlı Board denenmedi (4747 kapalıydı); Pin panosunda Board yerine açıklama yazısı görünüyor.
- Yalnız model testinde denenenler, tarayıcıda basılmayanlar: seçicide "Yeni panoda aç", Düzenle'de bir aracı kapatınca panosunun kapanması, klasörden çıkarma, genel bakışta sabitle ve kapat düğmeleri.
- Bir pano yer değiştirince (sabitleme, klasör, sıralama) içindeki web ya da Board çerçevesi baştan yüklenebilir.
- Koyu modda Atölye'nin rengi (siyah) zeminde kaybolur: sekmedeki nokta ve açık pano çizgisi görünmez. Renk veriden geliyor; değiştirilmedi.
- Pano başlığının ortasındaki düğmeler (Önizle, Yayınla, Süz, yazı biçimi) hâlâ örnek; bir şey yapmaz.
- Komut kutusu ada göre süzüyor; `core` içindeki bulanık eşleşme kullanılmıyor.
- Klasör bir git deposu değil; geri alma yok.

## Durum (2026-12-20, Safari düzeninde üst çubuk)

Üst çubuk, Safari'nin mobil düzenine göre yeniden kuruldu (`web/src/serit/Ust.tsx`). Sekme çubuğu kalktı; üstte tek, sade bir çubuk var.

- **Solda ≡ menü ve geri/ileri.** Menüde Stüdyo, Atölye ve Hesap yan yana; durum anahtarları (mikrofon, kamera, konum; açık olan adres alanında kırmızı ikonla görünür); sayfa araçları (Çevir, Okuyucu: örnek). Hesapta Profil ve Hesap ayarları örnektir.
- **Ortada adres alanı.** Nerede olduğunu yazar ("Pin · Stüdyo"). Basınca (ya da ⌘K, ⌘L) arama kutusu olur: altında açık panoların düz listesi ve açılabilecek şeyler (eski seçici) çıkar. Yazınca adrese gidilir, aranır ya da eşleşen pano, araç, eylem seçilir. Açık pano web ise adres o panoda açılır, değilse yeni panoda.
- **Adres alanının içinde pano menüsü** (soldaki ikon): genişlik (Dar, Yarım, Geniş, Tam), sabitle, küçült, klasör, web panosunda adresi kopyala ve ayrı pencerede aç, kapat. Bu işler artık sekmeye sağ tıkla değil buradan yapılır.
- **Sağda düzenlenebilir düğmeler.** Varsayılan: Paylaş, Yeni pano, Genel bakış. ⋯ › "Araç çubuğunu düzenle" ile düğme eklenir, çıkarılır, sıralanır; Boşluk ve Esnek boşluk konabilir. Seçim tarayıcıda saklanır (`zation-arac`).
- **⋯ menü.** En üstte Yardımcı ile yeni uygulama; yeni pano, web sitesi, not, görev listesi; genel bakış görünümü; renk modu; paylaş (bağlantıyı kopyalar); araç çubuğunu düzenle.
- **Genel bakışın üç görünümü:** Tek tek, Sıralı (düz liste), Izgara (önceki "Sıralı").
- **Telefon:** çubuk altta; yalnız ≡, adres alanı ve ⋯ görünür.

Taşınanlar: eski üst çubuk (`Bar.tsx`) ve ayrı komut kutusu (`Cmd.tsx`) → `web/src/eski/serit/`. Silinen bir şey yok.

Denenmeyenler: Paylaş'ın panoya gerçekten kopyaladığı (tarayıcı izni gerekebilir); genel bakışın düz listesinde sürükleyerek sıralama; koyu ve sepya modda yeni menülerin görünümü.

### Güncelleme: adres listesi ve menüler toplandı

- **Adres alanı ve "+" aynı listeyi açar.** En üstte sabitlenenler (bütün alanlardan; yanında alan adı soluk yazılır), sonra Stüdyo · Atölye · Hesap seçici. Seçilen alanın açık panoları ve kısayolları, uygulamaları, araçları altta listelenir. Hesap: profil, ayarlar, bildirimler, gizlilik (örnek), kısayolları düzenle.
- **≡ sayfa menüsü** (iOS'teki gibi): yakınlaştırma (A · %100 · A, pano başına), okuyucu, çeviri, sayfada bul, dikkat dağıtanları gizle, sayfayı dinle (örnek), bu sitenin izinleri (mikrofon, kamera, konum; pano başına), masaüstü sitesi, gizlilik raporu (örnek).
- **⋯ menü ikon ızgarası:** Yardımcı, Yeni pano, Web sitesi, Not, Görevler, Araç çubuğu. Görünüm: Şerit, Tam ekran, Tek tek, Sıralı, Izgara; seçili olan işaretli. Renk modu.
- **Pano menüsü:** en üstte panonun bağlantısı (basınca kopyalanır), Paylaş (varsa tarayıcının paylaşma penceresi), Kopyala, Ayrı pencere; sonra genişlik, sabitle, küçült, klasör, kapat. Paylaş varsayılan araç çubuğundan çıktı.

### Güncelleme: menüler birleşti

- **≡ düğmesi kalktı.** Sayfa menüsü artık adres alanının solundaki pano ikonunda, iOS Safari'deki gibi tek menü: bağlantı; Paylaş, Sabitle, Küçült, Ayrı pencere; yakınlaştırma; Sayfada bul, Okuyucu, Çevir, Dikkat dağıtanları gizle (örnek); **Pano eylemleri ›** (genişlik, klasör, bağlantıyı kopyala); **Gizlilik ve izinler ›** (mikrofon, kamera, konum, gizlilik raporu); web panosunda Masaüstü sitesi; Kapat.
- **⋯ menüsünde görünümler en üstte:** Şerit, Tam ekran, Liste, Izgara. "Tek tek" menüden çıktı (genel bakışın içinde hâlâ seçilebilir). Altında ikonlu kısayollar ve renk modu.
- **Adres listesi:** Hesap sekmesi çıktı (alan seçici yalnız Stüdyo · Atölye). Açılabilecek şeylerdeki Liste/İkon seçimi kalktı; açık panolar zaten üstte liste olarak durduğu için bu bölüm hep ikonlarla gösterilir, yanında yalnız Düzenle düğmesi var.

### Güncelleme: tek ölçek, iOS sırası, önce sekmeler

- **Görünüm tek bir ölçek:** Tam ekran → Şerit → Küçük → Izgara. ⋯ menüsünün en üstündeki − / + ile, ⌥− / ⌥= ile ya da trackpad'de kıstırarak değişir. Küçük, şeridi uzaktan gösterir (daha çok pano sığar); en küçüğü ızgara (genel bakış). "Tek tek" ve "Liste" görünümleri kalktı: liste, adres alanına basınca zaten görünüyor. Araç çubuğundaki ızgara düğmesi Izgara ile Şerit arasında geçer.
- **Sayfa menüsü iOS 26 sırasında:** en üstte panonun kendisi (Kapat, Küçült, Sabitle, boyut). Sonra Yardımcıya sor, Paylaş, Kısayollara ekle, İndirilenler; Sayfada bul, yakınlaştırma, Bana haber ver, Dikkat dağıtanları gizle; Pano eylemleri › (bağlantı, ayrı pencere, klasör), Gizlilik ve güvenlik › (izinler, gizlilik raporu); Masaüstü sitesi, Araç çubuğunu gizle, Site ayarları, Sorun bildir. İndirilenler ve sonrasındaki çoğu satır örnektir.
- **Adres listesi:** önce bütün sekmeler (sabitlenenler başta; birden çok alan açıksa alan adı soluk). Altında Stüdyo · Atölye · Hesap; seçilenin kısayolları ve Düzenle orada.
- **Adres alanındaki pano sayısı kalktı.** Orada yalnız açık izinlerin ikonları (mikrofon, kamera, konum) görünür.

### Güncelleme: tek şerit, dört ölçek; Gizle; Sayfa boyutu; "+" adres alanında

- **Küçük ve Izgara artık aynı şerit.** Her pano şeridin gerçek boyunda çizilip kendi oranında küçülür (`--vw`, `--vh` ve CSS `zoom`), aralarında boşluk kalır. Küçük'te yan yana kayar, Izgara'da satırlara dizilir. Panolar canlıdır; ayrı küçük resim yoktur. Genel bakış bileşeni (`Overview.tsx`) yalnız ⌘Ü ile açılır.
- **"+" adres alanının sağında:** yeni web sekmesi açar ve adres alanını yazmaya hazırlar. Araç çubuğunun sağı varsayılan olarak boş; yalnız ⋯ var.
- **Küçült → Gizle:** pano kapanmaz, şeritten kalkar, sekme listesinde "gizli" etiketiyle bekler.
- **Sayfa boyutu ›** alt menüsü: Sayfayı büyüt, Sayfayı küçült, Gerçek boyut.

### Güncelleme: ⋯ menüsü yeniden

- **⋯ menüsü, yukarıdan aşağı:** görünüm ölçeği (Tam ekran · Şerit · Küçük · Izgara); sabitlenenlere hızlı geçiş (yatay ikon sırası); sekmeler (Liste ya da İkon; sabitle, gizle, kapat kontrolleri satırın üzerine gelince çıkar); kısayollar (Yardımcı, Web sitesi, Not, Görevler, Araç çubuğu); en altta **Yeni sekme aç** ve bölüm seçici (Stüdyo · Atölye; altında Hesap: Profil, Hesap ayarları, örnek). Yeni sekme seçili bölümde açılır.
- **Renk modu** sayfa menüsüne taşındı (iOS'teki "Uyarlanabilir koyu mod" yerinde): Renk modu › Açık, Koyu, Sepya.

### Güncelleme: adres alanında boyut ve görünüm

- Etkin panonun üstündeki renkli çizgi kalktı.
- Adres alanının sağında üç düğme: **seçili sekmenin boyutu** (basıldıkça Dar → Yarım → Geniş; "Tam" boyut yok), **+** (yeni sekme), **görünüm** (basıldıkça Tam ekran → Şerit → Küçük → Izgara).
- Sayfa menüsünden boyut seçimi, ⋯ menüsünden görünüm ölçeği ve kısayol ızgarası çıktı. ⋯ menüsünde sabitlenenler, sekmeler, yeni sekme ve bölüm seçici kaldı; "Araç çubuğunu düzenle" bölüm seçicinin içinde.
- Adres listesindeki sekme satırlarında da sabitle, gizle ve kapat düğmeleri satırın üzerine gelince çıkıyor.
- Hesap ayarları yerinde kaldı (adres listesindeki Hesap ve ⋯ bölüm seçicisi).

### Güncelleme: Liste görünümü, ⋯ kalktı

- Görünüm sırası artık beş adım: Tam ekran → Şerit → Küçük → Izgara → **Liste**. Listede panolar açık kalır ama gizlenir; yerine tam sayfa sekme listesi gelir (sabitlenenler, sekmeler Liste/İkon, satırda sabitle · gizle · kapat, Yeni sekme aç ve bölüm seçici). Bir sekmeye basınca Şerit'e dönülür.
- Sağdaki ⋯ düğmesi kalktı; içeriği Liste görünümünde. Adres alanının sağında sıra: boyut, görünüm, en sağda +.

### Güncelleme: sekme listesinde sıralama

- Seçili sekmenin boyut düğmesi adres alanının soluna, sayfa menüsü ikonunun yanına taşındı; sağda görünüm ve en sağda + kaldı.
- Sekme listelerinde (adres listesi ve Liste görünümü) her satırın solunda tutamak var: sürükleyip başka satırın üstüne ya da altına bırakınca sıra değişir. Sabitlenenler kendi aralarında sıralanır.
- Satırlarda boyut, sabitle, gizle ve kapat düğmeleri; seçili satırda fareyi getirmeden görünür. Bu düğmeler ve sıralama listeyi kapatmaz.
- Pano başlığındaki genişlik, gizle ve kapat düğmeleri kalktı (artık adres alanında ve sekme listesinde).
- Sayfa menüsünün başındaki pano adı ve Kapat · Gizle · Sabitle ikon sırası kalktı. En üstte düz satırlar var: Sabitle ve Kısayollara ekle; ardından Yardımcıya sor, Paylaş. Kapat ve gizle sekme listesinde.

### Güncelleme: Küçük adımı Şerit'e katıldı

- Görünüm sırası: Tam ekran → **Şerit** → Izgara → Liste. Şerit artık kart gibi: aynı arka plan üstünde panolar arasında boşluk, köşeler yuvarlak. Ayrı "Küçük" adımı kalktı; kayıtlı "Küçük" seçimi Şerit olarak açılır.
- Panoların üstünde beliren başlık çubuğu (tutamak, ad, araca göre düğmeler, web adres kutusu) kalktı. Kodu `web/src/eski/serit/PaneBaslik.tsx` içinde duruyor. Şerit ve Izgara'nın arka planı Tam ekranla aynı.
- Üst çubuğun alt çizgisi kalktı. Şerit'te her panonun üstündeki boşluğa fareyle gelince küçük bir etiket çıkar: pano adı, küçült, büyüt (Dar · Yarım · Geniş arasında) ve kapat.
- Etiket Şerit ve Izgara'da aynı boyda (34 px yükseklik, düğmeler 30×30); Tam ekranda gizli.
- Izgara'da panolar biraz daha büyük (zoom .3 → .4). Etiketteki pano adı sığmazsa yarım yazılmaz, tamamen gizlenir.
- Etiket düğmelerinin boyu sabit değil, ikondan çıkar: ikon 18 px + iki yanda 13 px boşluk = 44 px. Ölçüler `.etk` içindeki `--ik` ve `--ara` değişkenlerinde.
- Şerit'te kaydırınca panolar ortada kilitlenir; tek pano varken de ortada durur. Bir panoya gidilince o pano ortaya gelir. Tam ekranda eskisi gibi başa oturur.
- Etiketteki − ve + yerine üst çubuktaki boyut düğmesinin aynısı var (basıldıkça Dar → Yarım → Geniş).
- Şerit'te kaydırınca ortaya en yakın pano etkin olur (adres alanında onun adı yazar).
- Geniş boyut ekranın yaklaşık %85'i. Şerit'te boylar şeridin gerçek eninden hesaplanır; ortalama için eklenen kenar boşluğu boyları küçültmez.
- Şerit'te kilitlenme kalktı: nereye kaydırılırsa orada kalır, ortaya en yakın pano etkin olur. Tam ekranda pano başına kilitlenme sürüyor.
- Arka planda alanın vurgu renginden doğan, 48 saniyede bir yavaşça kayan bulanık ışıklar var. Panoların kendi zemini olduğu için yalnız aralarındaki boşlukta görünür. Sistemde "hareketi azalt" açıksa durur.

### Güncelleme: cam (Liquid Glass) üst çubuk
- Üst çubuğun zemini kalktı; geri/ileri, adres alanı ve sağdaki araçlar ayrı cam yığınlar olarak yüzüyor. Yığın 48 px (2 iç boşluk + 44'lük yuvarlak düğmeler, köşe 24). Sağdaki araç listesi boşsa onun camı görünmüyor.
- Üst çubuktan açılan menüler de cam.
- Pano etiketi cam bir kapsül oldu ve panonun üst kenarına yarı yarıya biniyor; böylece panoların üstündeki boşluk 48'den 32 px'e indi. Etiket gizliyken tıklamayı engellemiyor; panonun hemen üstündeki şeride gelince çıkıyor.
- Sistemde "saydamlığı azalt" açıksa cam düz zemine döner.
- Menüler cam oldu ve artık panoların üstünde açılıyor (önceden altta kalıyordu). Camın bulanıklığı ayrı bir altlıkta (::before) duruyor; içindeki menüler de kendi camını yapabiliyor.
- Pano etiketi iki cam parça: solda ad, sağda boyut ve kapat. Ada basınca ya da sağ tıklayınca üst çubuktaki sayfa menüsünün aynısı adın altında açılır ve o pano etkin olur.
- Ust.tsx ve Pane.tsx'in yazım stili (noktalı virgülsüz, tek tırnak) geri getirildi.

### Güncelleme: ileri/geri, kısayollar, kaydırarak yeni sekme
- İleri/geri adres alanının içinde, sayfa menüsü ikonunun solunda; yalnız web panolarında görünür. Soldaki ayrı cam yığın kalktı.
- Liste görünümünde "Yeni sekme aç"ın yanındaki seçici Stüdyo · Atölye · Hesap arasında seçer; altında seçilen bölümün kısayolları (ya da Hesap satırları ve "Araç çubuğunu düzenle") çıkar. Kısayolların Liste ve İkon görünümü var; adres listesinde de aynı.
- Şerit ve Tam ekranda en sağdayken sağa kaydırmaya devam edilirse "+" düğmesinde halka belirir ve dolar; dolunca yeni sekme açılır. Kayarak sona varan hareket ilk 250 ms saymaz.

### Güncelleme: sekme listesi düzeni
- Sekme satırları standart ölçüde: satır 48, ikon 18, ad 16, sağdaki düğmeler 44×44 yuvarlak. Adres listesinde ve Liste görünümünde aynı.
- Sekmelerin altında her zaman iki satır var: "Yeni sekme aç" (soluk; üzerine gelince belirginleşir, vurgu rengi yok) ve "Kısayollar". Kısayollar'a basınca açılır: üstte Stüdyo · Atölye · Hesap, altında seçilenin kısayolları ve Düzenle. Ekstra zemin renkleri kalktı. Üstteki ayrı alan seçici kaldırıldı.
- Web sekmeleri bir bölüme değil tarayıcıya ait sayılır: adres alanında ve listelerde "google.com · Tarayıcı" yazar.

### Güncelleme: kısayol bölümü ve bölüm ayarları
- Halka eskisinin yaklaşık %37'si kaydırmayla doluyor (yarısının %75'i).
- Kısayollar satırı yalnız açıp kapatır: sağında alan adı yok, açıkken seçili zemini yok, ok döner.
- Açılınca üstte Stüdyo · Atölye · Hesap, yanında Liste ve İkon görünüm düğmeleri; "Aç · Stüdyo" başlığı kalktı. Düzenle en altta sabit.
- Düzenle'nin sonunda her alan için ayrı "Bölüm ayarları": başlık yazısı, başlık çizgisi (yazının yanında), Grupla. İkisi de kapalıysa başlık çizilmez; Grupla kapalıysa bölümler arası boşluk kalkar ve her şey tek parça olur. `zation-bolum` anahtarında saklanır.
- Listeye fare girince seçili sekmenin zemini ve düğmeleri kalkar; yalnız üzerine gelinen satır vurgulanır.
- Adres listesindeki sekmelerin de Liste ve İkon görünümü var (Liste görünümündekiyle aynı seçim).

### Güncelleme: sade sekme satırı, iç içe grup ayarları, üç adımlı görünüm
- Sekme satırlarında zemin yok. Taşıma tutamağı ve sağdaki düğmeler yalnız üzerine gelince ve seçili satırda görünür; fare listeye girince seçili satırdakiler söner.
- Bölüm ayarları iç içe: Gruplara ayır › Grup başlığı › Yazı, Çizgi. Üstteki kapalıysa altındakiler görünmez. Gruplar kapalıyken Kısayollar ayrı kalır, geri kalan her şey tek parça yan yana dizilir.
- Görünüm düğmesi: Tam ekran → Şerit → Izgara. Liste adımı kalktı (sekme listesi adres alanına basınca açılıyor).
- Izgara daha küçük (zoom .34): üç Geniş pano yan yana sığar.
- Adres çubuğu: solda site menüsü ve geri/ileri; sağda sekme boyutu, görünüm ve "+".
- Adres listesi açıkken listenin ve adres alanının dışına basınca (bir panonun içi ya da web sayfası dahil) kapanır.

### Güncelleme: sayfa menüsünde sekme kontrolleri
- Sayfa menüsünün en üstünde dört düğme: Geri, İleri, Yeni sekme, Sekmeyi kapat (kırmızı; sabitlenmişte soluk).
- Altında: Sekme boyutu ve Görünüm (basıldıkça değişir, değeri sağda), Sabitle, Gizle. Sonra iOS sırası: Yardımcıya sor, Paylaş, Kısayollara ekle, İndirilenler · Sayfada bul, Sayfa boyutu, Bana haber ver, Dikkat dağıtanları gizle, Renk modu · Pano eylemleri, Gizlilik ve güvenlik, Masaüstü sitesi, Araç çubuğunu gizle, Site ayarları, Sorun bildir.
- Adres çubuğunda geri/ileri her sekmede yerinde (gidecek yer yoksa soluk); çubuk sayfadan sayfaya değişmez.
- Kısayollar'daki Liste/İkon düğmeleri hep yerinde; Hesap'ta soluk.
- Izgara dikeyde ortalı. Panoların üstündeki etiket yalnız Izgara'da çıkar, Şerit'te çıkmaz.

### Güncelleme: sayfa menüsü veriden üretiliyor
- Sayfa menüsünün öğeleri tek bir listede tanımlı (Ust.tsx, PanoMenu `gruplar`). Her öğe aynı tanımdan Liste'de satır, İkon'da kutucuk olarak çizilir; geri, ileri, yeni sekme ve kapat da sıradan öğeler.
- En altta Düzenle: Liste · İkon · Bitti. Seçim `zation-sayfa-gor` anahtarında saklanır.
- Sekme boyutu ve Görünüm artık › alt menü: seçenekler ve seçilinin yanında ✓.
- Değer ile › arası daraltıldı. Izgara yatayda da ortalı.

### Güncelleme: ızgaradan giriş, kaydırma alanları, tek tip seçim
- Görünüm sırası küçükten büyüğe: Izgara → Şerit → Tam ekran (düğme bu yönde döner).
- Izgara'da bir panoya basınca o panoya tam ekranda girilir; panonun içi tıklanmaz. Sonda boş bir "+" kutusu yeni sekme açıp ona girer.
- Pano etiketi panonun üstündeki boşlukta, cam değil düz: solda ad (etkin panoda beyaz), sağda boyut ve kapat (44'lük, aralarında 4). Şerit ve Izgara'da fareyle gelince çıkar.
- Tam ekran: sekmeler arası geçiş ve yeni sekme yalnız üst çubuğun hizasında (bir hareket bir sekme). Sayfanın üzerinde yana kaydırmak web sekmesinde geri/ileri yapar (web sayfasının kendi içi hariç; çerçevenin içindeki hareketler tarayıcıda bize ulaşmaz). Pano çubuğun altından 10 px boşlukla başlar.
- Halka yalnız sona varıldıktan sonra başlayan yeni bir hareketle dolar.
- Kısayollar: Liste · İkon · Düzenle yan yana üç düğme; alttaki Düzenle kalktı. Seçili olan beyaz, ek zemin yok (sayfa menüsünün alt düğmeleri de aynı).
- Sayfa menüsünün ilk grubu: Yeni sekme, Sekmeyi kapat (artık kırmızı değil), Geri, İleri.

### Güncelleme: Tarayıcı kısayolları, bölüm görünümü, geri/ileri
- Kısayollar'ın üst satırı 3'e 3: solda Stüdyo · Atölye · Tarayıcı, sağda Liste · İkon · Düzenle. Hesap en altta ayrı, açılıp kapanan satır.
- Tarayıcı: hiçbir alana bağlı olmayan siteler (yer imleri), gruplara ayrılmış (`yerimi.ts`, tarayıcıda saklanır). Düzenle'de açık sayfayı ekle/çıkar, adları yerinde değiştir, siteyi başka gruba taşı, sil; yeni grup; grubu silince içindekiler önceki gruba geçer.
- Web sayfasında sayfa menüsü › "Kısayollara ekle" artık sayfayı Tarayıcı yer imlerine ekler (yanında "Tarayıcı" yazar).
- Bölümlerin kendi görünümü: Düzenle › "Bölümlerin görünümü"nde her bölüm için Liste ya da İkon seçilir (`bolum.ts`). Üstteki Liste/İkon bütün bölümleri o görünüme geçirir; Düzenle'den çıkarken seçimler korunur.
- Geri/ileri artık web sayfasının içinde tıklanan bağlantıları da izler (`gecmis.ts`): o panonun son gezintisiyse tarayıcının kendi geri/ilerisi kullanılır, değilse panonun adres geçmişi.
- Sayfa menüsü düğmesi Safari'deki gibi iki çizgi (biri uzun, biri kısa); sekmenin ikonunu almıyor.
- İpuçları (tooltip) kaldırıldı: `title` yerine yalnız `aria-label` (ekran okuyucu için ad korunur). Web çerçevesinin başlığı kaldı.
- Standart: arayüzdeki ikonlar 18 (yalnız sekme ikonlarındaki küçük rozetler hariç); menü ve liste satırları 44; yuvarlak düğmeler 44. Üzerine gelince hafif zemin + beyaz yazı; seçili olan beyaz yazı, zemin yok. Sayfa menüsünün satırları 36'dan 44'e çıktı.
- Sayfa menüsü düğmesi her sekmede sabit (iki çizgi); site ikonu menünün dışına çıkmıyor.

### Güncelleme: Şerit'te adlar çubuğun hizasında
- Şerit'te üst çubuk ada oldu: şerit ekranın en üstüne uzanır, panolar çubuğun hemen altından (64 px) başlar; aradaki etiket boşluğu kalktı.
- Pano adları çubuğun hizasında panolarla birlikte kayar. Adaya yaklaşan ad solar ve kaybolur (ortadaki panonun adı adanın içinde yazar). Pano soldan taşınca adı ekranın kenarında tutunur.
- Fare bir adın üstüne gelince yanında gizle, boyut ve kapat çıkar. Ortadaki pano için gizle ve kapat, fare adanın üstüne gelince adanın içinde çıkar.
- Izgara ve Tam ekran değişmedi; telefonda (600 px altı) eski düzen sürer.
- Şerit'te pano adları yalnız fare üst alandayken (ilk 64 px) görünür; aşağıdayken gizli.
- Sekme listesinde seçili satırın taşıma tutamağı yalnız üzerine gelince çıkar.
- Sayfa menüsü › Sekme grubuna Önceki sekme / Sonraki sekme eklendi (şeritteki sıraya göre).
- Kaydırınca yeni sekme halkası daha ağır dolar (dx/420).

### Güncelleme: tek liste, son kapatılanlar, çift tıklama, mobil çubuk
- Adres alanında arama artık Tarayıcı kısayollarını da bulur. Açık olan bir kısayol "Açık · sekmeye geç" olarak çıkar; basınca yeni sekme açılmaz, o sekmeye geçilir. Kısayol listelerinde açık olanların altında küçük bir nokta var.
- "Gizle" kalktı. Kapatılan sekmeler "Son kapatılanlar"a düşer (en çok 10); adres listesinde Yeni sekme aç'ın üstünden ve sayfa menüsündeki "Kapatılanı geri aç"tan kaldığı adresle geri gelir.
- Şerit'te bir panonun adına ya da üst bandın boş yerine çift tıklayınca o pano tam ekran olur; tam ekranda üst banda çift tıklayınca Şerit'e dönülür.
- Mobil alt çubuk 5 düğme: ‹ geri · ≡ sayfa · adres · ⧉ tüm sekmeler (Izgara) · ＋. İleri, sekme boyutu ve görünüm sayfa menüsünde. Her sekme ekranı doldurur, sağa sola kaydırınca sekme değişir.

### Güncelleme: başlangıç sayfası ve halka
- "+" artık başlangıç sayfası açar (adres: `zation:yeni`): üstte arama, altında iOS klasörleri gibi kısayollar. Tarayıcı grupları ve alanlar (Stüdyo, Atölye) birer klasör; alan klasörleri alanın rengini alır. Klasöre basınca büyüyüp açılır. Tarayıcı kısayolu aynı sekmede, alan kısayolu kendi panosunda açılır (başlangıç sayfası "Son kapatılanlar"a düşmeden kapanır).
- Sayfa menüsü › Yeni sekmede: Başlangıç sayfası / Google.
- Halka 150 px yatay kaydırmada dolar (eskiden 420); Şerit'te ve tam ekranda aynı sayı.

### Güncelleme: üç parçalı çubuk
- Üst çubuk iOS'teki gibi üç cam parça: solda geri (48), ortada ≡ ve sekmenin adı (240), sağda görünüm ve "+" (96). Kapat fareyle orta parçanın üstüne gelince çıkar.
- İleri ve sekme boyutu çubuktan çıktı; ≡ menüsünde (Geri, İleri, Sekme boyutu, Görünüm) duruyorlar.
- Arama açılınca orta parça 620'ye genişler, yan parçalar çekilir.
- Mobilde aynı üç parça altta: ‹ · [≡ ad] · [⧉ tüm sekmeler, ＋].
- Çubuğun ikinci hâli: [‹ ›] · [≡ boyut · ad · kapat görünüm] · [+]. Orta parça 320 (dört 44'lük yuva ve ad); boyut ve kapat fare orta parçanın üstündeyken görünür, yerleri hep ayrılı olduğu için ad kaymaz. İleri gidilemezken soluk. "+" tek başına sağda. Arama açılınca orta parça 480'e genişler.
- Mobilde: [‹] · [≡ ad ⧉] · [+]; ileri, boyut, kapat ve görünüm ≡ menüsünde.
- Çubuğun üçüncü hâli, simetrik: [‹ ›] · [≡ boyut · ad · kapat] · [görünüm +]. Orta parça yalnız bulunulan sekmenin: solda ≡ ve boyut (hep görünür), ortada ad, en sağda kapat (fareyle). Genel görünüm "+"nın yanında: Tam ekran → Şerit → Izgara → Liste (sekme listesi) → Tam ekran.
- Şerit'te panoların üstündeki ad etiketi kalktı (aynı kontroller orta parçada).
- Orta parça: [≡ boyut*] ad [yenile kapat*]. Yenile hep durur (web sayfasını ve canlı uygulamayı yeniden yükler; başlangıç sayfasında ve not/görev gibi sekmelerde soluk). Kapat ve boyut fareyle çıkar; boyut tam ekranda hiç görünmez.
- Yenile: orta parçada tek oklu ikon, sayfa menüsünde "Sayfayı yenile" (Geri/İleri'nin altında).
- Sekme boyutu ikonları artık iki kenar arasında ok (dar → geniş); görünüm ikonlarıyla (kare, sütun, ızgara) karışmıyor.
- Uygulama Arşivi düzeni (Arsiv.tsx): klasör dört parça; üç kısayol klasörü açmadan doğrudan basılır, dördüncü parça kalanların küçük ızgarası, basınca klasör açılır. Başlangıç sayfasında ve Kısayollar'ın ikon görünümünde (Stüdyo/Atölye) kullanılıyor. Tarayıcı kısayolları henüz eski ikon dizisinde.
- Orta parça: [≡ boyut*] ad [kapat* yenile] — yenile en sağda hep durur, kapat ve boyut fareyle çıkar.
- Başlangıç sayfası yeniden: üstte arama, altında dört sekme (Kısayollar · Yer imleri · Okuma listesi · Geçmiş).
  Kısayollar'da en üstte "Genel" (bütün alanların kısayolları, altında alan adı), sonra her alan kendi açılır bölümünde
  (bulunulan alan açık gelir); her bölümün başlığında Liste · İkon · Bölüm ayarları (gruplar, başlık, yazı, çizgi).
  Yer imleri ve okuma listesi tarayıcının (alanlardan ayrı); geçmiş açık ve kapatılmış web sekmelerinin adresleri. Esc başlangıç sayfasından çıkar.
- Klasör (Uygulama Arşivi) denemesi kaldırıldı; kodu src/eski/Arsiv.tsx'te duruyor.

### Güncelleme: yerin ana sayfası ve "+"
- "+" artık yeni sekme açmıyor; üstteki paneli "yeni sekme" kipinde açıyor (sekmeler, Yeni sekme aç, Kısayollar açık). Yazılan adres yeni sekmede açılır. Şerit'in sonunda itince dolan halka da aynı paneli açar.
- Liste görünümü ve başlangıç sayfası aynı şeyi gösteriyor: bulunulan yerin ana sayfası (`YerSayfasi.tsx`). Yerler: Stüdyo · Atölye · Tarayıcı. Görünüm: Kart (Suite ana sayfası gibi: Kısayollar, Bugün özetleri, gruplar) · Liste · İkon · ⚙ bölüm ayarları; her yerin kendi ayarı var.
- Tarayıcı'nın ana sayfası: Sık kullanılanlar, Okuma listesi, Geçmiş.
- Eski sekme listesi sayfası (NoktaMenu) kaldırıldı; sekmeler yalnızca üstteki panelde.
- Sayfa menüsü: değerler ve › aynı çizgide; seçili ikon renk almıyor.

### Güncelleme: çubuk düzen editörü
- Üst çubuk artık bir düzenden çiziliyor (`web/src/serit/cubuk.ts`): dört bölge — sol · ortanın solu · ortanın sağı · sağ. Sekmenin adı hep ortada; iki yan eşit genişlikte tutulur.
- Düzenleyici: ≡ menüsü → "Çubuğu düzenle". Önizlemede öğeler sürüklenip bölgeler arasında taşınır; aşağıdaki palete bırakılınca çıkar. Bir öğeye basınca seçilir, bir daha basınca "hep görünür" ↔ "fareyle" değişir. Klavye: ← → taşır, Sil çıkarır, Boşluk tuşu görünmeyi değiştirir.
- Eklenebilecekler: Geri, İleri, Sekme boyutu, Kapat, Yenile, Görünüm, Yeni sekme, Paylaş, Yardımcı, Kapatılanı geri aç, Ana sayfa, Boşluk (birden çok kez) ve sabitlenen kısayollar (açıkken altında nokta).
- ≡ (sayfa menüsü) kaldırılamaz; editöre oradan dönülür. "Varsayılana dön" ilk düzeni geri getirir. Düzen tarayıcıda saklanır.
- Mobilde yalnız Geri, ≡, Yenile, Tüm sekmeler ve "+" görünür; gerisi ≡ menüsünde.
- Eski "araç çubuğu" (adres alanının sağındaki ayrı yığın) kaldırıldı.

### Güncelleme: çubuk grupları, işlev listesi, etiket ayarları

- Çubuğu düzenle: iki uçtaki "+" ile sola ya da sağa yeni grup açılır. Grubun boş yerine basınca seçilir: "Şeffaf yap" camı kaldırır (boşluk gibi durur), "Grubu sil" kaldırır. İçine bir şey konmayan grup "Bitti"de silinir.
- Altta "Bütün işlevler" ve "Sabitlenenler" listesi: her satırdaki "+" seçili gruba (ya da seçili öğenin yanına, yoksa en sağdaki gruba) ekler. Çubuktakiler "Çubukta" diye görünür. Listeye sürüklenen öğe çubuktan çıkar.
- Görünüm ikonları yenilendi: Tam ekran, Şerit, Izgara, Ana sayfa; panelde Liste ve İkon.
- Sekme panelinin başlığında ★: Kısayollar bölümünü gizler/gösterir.
- Açık olanlarda "açık" yazısı yerine küçük bir nokta.
- Sayfa menüsü › Görünüm altında: Adı göster (başta kapalı), Kapat düğmesini göster, Boyut düğmesini göster.
- Tam ekranda fare panonun üst kenarına gelince sağ üstte yalnız çarpı çıkar.

### Güncelleme: çubuk ayrıntıları ve Kısayollar paneli

- Fareyle görünen düğmeler artık yalnızca kendi parçasının (grup ya da orta ada) üstüne gelince çıkıyor. Tam ekrandaki ayrı çarpı kaldırıldı; çarpı adanın içinde.
- Şeffaf grup camsız. Boş şeffaf grup silinmiyor, çubukta 48'lik bir boşluk olarak kalıyor.
- İkonlar yeniden çizildi: Şerit (biri yarım görünen iki sekme), Izgara, Tam ekran, Kart. Önceki ve sonraki sekme için yeni ikonlar.
- Çubuğu düzenle: İşlevler gruplara ayrıldı (Gezinme, Sekme, Görünüm, Diğer). Yeni işlevler: Önceki sekme, Sonraki sekme. Açıklamalar kısaltıldı.
- Sayfa menüsü › Çubuğa ekle: Açık araç ya da proje listeye eklenir ve çubuğun sağına konur. Editörde önizlemenin altında ikon olarak durur; adının altında alanı (Stüdyo…) soluk yazar. İkona basınca çubuğa girer ya da çıkar, "−" ile listeden kaldırılır. Sabitlenenler artık kendiliğinden listelenmiyor.
- Kısayollar paneli Suite yan menüsü gibi: Önce içerik geliyor. En altta bölüm seçici (Stüdyo › Atölye · Tarayıcı · Hesap) ve 4 görünüm düğmesi var: Liste · İkon · Kart · Düzenle. Kart görünümü yeni.

### Güncelleme: bölümlere göre panel ve ortak ikon düzeni

- Ada basınca açılan panelin üstünde iOS Safari'deki gibi bölüm seçici var: Seçili bölüm adıyla birlikte hap olarak duruyor, ötekiler yuvarlak ikon. Bölümler: Stüdyo · Atölye · Tarayıcı · Terminal; en sağda Hesap.
- Panel açılınca bulunulan sekmenin bölümü seçili gelir (web sayfasındaysan Tarayıcı).
- Bölümün altında yalnızca o bölümün açık sekmeleri var (tek ad), ardından "Yeni sekme aç" ve o bölümün "Son kapatılanlar"ı.
- Sonra bölümün içeriği: Alanlarda kısayollar; Tarayıcı'da yer imleri, okuma listesi ve Geçmiş; Hesap'ta hesap listesi ve "Çubuğu düzenle". Terminal şimdilik yer tutucu.
- En altta 4 görünüm düğmesi: Liste · İkon · Kart · Düzenle.
- Görünüm ikonları tek bir dikey kutudan türetildi: Tam (tek kutu), Şerit (kutu + sağda yarım kutu), Ana sayfa (kutunun içinde başlık ve kart), Liste (kutu + yanında satırlar), Kart (çapraz arkada ikinci kutu), Önceki/Sonraki sekme (kutu + yanında ok).
- Panel iki sayfaya ayrıldı. **Açık** yalnızca seçili bölümün açık sekmelerini ve son kapatılanları gösteriyor. **Yeni** açılabilecek her şeyi gösteriyor: alanda kısayollar ve araçlar; Tarayıcı'da boş sayfa, yer imleri, okuma listesi ve geçmiş.
- Ada basınca Açık, "+" ile Yeni açılıyor.
- Altta tek çubuk var: solda Açık · Yeni anahtarı, sağda basıldıkça sıradaki görünüme geçen tek düğme (Açık'ta Liste → İkon; Yeni'de Liste → İkon → Kart) ve yalnızca Yeni'de Düzenle.
- Sekme listesinin başlığındaki görünüm düğmeleri ve ★ kaldırıldı; kısayollar artık zaten ayrı sayfada.
- Açık/Yeni sayfaları yerine panel sabit alanlara bölündü. Panelin toplam boyu sabit. Üstte 260 px'lik kısayol alanı var (telefon ekranının yaklaşık %30'u); kendi içinde kayıyor. Altında o bölümün sekmeleri ve son kapatılanlar, en sonda "Yeni sekme aç / Yeni sayfa aç / Yeni terminal" satırı.
- Bölüm seçicide adlar kalktı; yalnızca ikonlar var ve seçili olanın zemini dolu. Bölüm değişince ikonlar yerinden kaymıyor.
- Düzenle ve Hesap'ta sekme alanı gizleniyor, kısayol alanı bütün paneli kaplıyor.

### Güncelleme: iki parçalı panel

- Panel iki ayrı parça. Üstte **Kısayollar** var; başlığının sağında görünüm düğmesi (basıldıkça Liste → İkon → Kart) ve Düzenle. Altta **Sekmeler · n** var; sağında kendi görünüm düğmesi (Liste ↔ İkon) ve en sonda "Yeni … aç" satırı. İki parçanın görünümü birbirinden bağımsız.
- Sürükleme tutamağı kalktı. Satırın üzerine gelince imleç "tut" eline dönüyor, satır tutulup sürükleniyor.
- Kısayol düzenleme: Üstte eklenen kısayollar duruyor (sürükleyerek sıralanıyor, − ile çıkarılıyor). Altta, gruplara ayrılmış olarak bu alanda açılabilecek her şey; + ile kısayola ekleniyor, eklenmişse ✓ görünüyor. Kapalı bir araç eklenince bu alanda kendiliğinden açılıyor; anahtar aracı açıp kapatıyor.
- Tarayıcı'da Sık kullanılanlar, Okuma listesi ve Geçmiş başlıkları açılır-kapanır; bu seçim kaydediliyor.
- Hesap bölümünde "Üst çubuk" grubu var: Çubuğu düzenle; sekme adını, kapat düğmesini ve boyut düğmesini göster.

### Güncelleme: iki kart, görünüm adları, yeni sekmenin yeri

- Panel artık iki ayrı cam kart. Üst kartın ilk satırında bölüm ikonları var (Stüdyo · Atölye · Tarayıcı · Terminal); sağda kısayol görünümü, Düzenle ve Hesap. Altında kısayollar duruyor. Alt kartta başlık yok: yalnızca açık olanlar, en sonda "Yeni sekme aç / Yeni sayfa aç / Yeni terminal" ve sağında açık olanların görünümü. Alt kart içeriği kadar uzuyor.
- Dört görünümün yeni adları: **Tek sayfa** (tam ekran), **Yan yana** (şerit), **Hepsi** (ızgara), **Ana sayfa**. İkonları yeniden çizildi:
  - Tek sayfa: tek büyük kutu
  - Yan yana: ortada bir kutu, iki yanda yarım kutular
  - Hepsi: dört küçük kutu
  - Ana sayfa: kutunun içinde dört uygulama karesi
- Görünüm değişince adı çubuğun altında kısa süre yazıyor.
- Yeni açılan pano kendi bölümünün yanına geliyor: web sayfaları öteki web sayfalarının ardına, alan sekmeleri o alanın sekmelerinin ardına. Etkin pano aynı bölümdeyse onun hemen sağına açılıyor. Yardımcının yaptığı uygulama ise üzerinde çalışılan panonun sağında açılıyor. Bu kuralın testi eklendi.

### Güncelleme: alt kart her şeyi gösterir, genel kısayollar, Safari gibi adres alanı

- Alt kart üstteki bölüm seçimine bağlı değil. Açık olan her şey listeleniyor, adının yanında soluk olarak yeri yazıyor (Pin · Stüdyo, Görevler · Stüdyo, sayfa · Tarayıcı).
- Son kapatılanlar alt kartta toplu duruyor; her birinin yanında yeri yazıyor.
- "Yeni sekme aç" satırının sağında küçük ikonlar var: yeni not, yeni terminal (yakında), görünüm.
- Zaten boş bir yeni sekme açıksa yenisi açılmıyor, ona gidiliyor.
- Üst kartın başında **Genel** kısayollar: bölümden bağımsız, her birinin altında yeri yazıyor. Sayfa menüsündeki "Genel kısayollara ekle" ile ekleniyor. Başlığa basınca katlanıyor.
- Tarayıcı › Düzenle'de **Site listesi**: Wikipedia, YouTube, GitHub gibi hazır siteler; "+" ile kısayol oluyor. Aramada da çıkıyor.
- Adres alanı Safari gibi: açılınca bulunduğun yerin adresi ya da adı yazılı ve seçili geliyor. Yazınca yerine geçiyor; değiştirmezsen panel görünüyor. Sağda temizleme ×.
- Sayfa menüsünde "Bağlantıyı kopyala". Kopyalanınca altta cam bir bildirim çıkıyor.
- Görünüm ikonları tek aileden: hepsi aynı dikey kutudan türüyor.

### Güncelleme: Genel ikonu, alan adları, arka plan, yan panel, terminal

- Genel kısayollar en üstte sabit grup değil artık; bölüm satırında ayrı bir ★ ikonu (Terminal'in yanında). Liste ya da İkon görünümü, her birinin yanında yeri. Düzenle'de "Açık sayfayı ekle", sürükleyerek sıralama, − ile çıkarma.
- Adres alanı açılınca yer de yazıyor: "Görevler · Stüdyo". İç bağlantılar alanı taşıyor: `zation:stüdyo/görevler`.
- Hesap › **Arka plan**: Akış (alan renginden yavaş ışık), **Şafak** (yeni: birkaç rengin çok yavaş döndüğü ışık), Düz (hareketsiz). Seçim kaydediliyor; hareket azaltma açıksa durur.
- Çubuğun en solunda **yan panel** düğmesi: aynı panel sol kenarda sabit açık kalıyor, panolar sağa kayıyor. Tekrar basınca kapanıyor; durum kaydediliyor.
- Terminal bölümünde açıklayıcı bir yer tutucu: komut satırı masaüstü sürümünde gelecek.

### Güncelleme: yan panel bağlama göre, Genel en başta, panel ayrışıyor

- ★ Genel kısayollar bölüm satırının en başında.
- Açılan panelin iki kartı arka plandan ayrışıyor: daha dolu cam, belirgin kenar ve derin gölge.
- Yan panel artık bulunduğun panoya bağlı (`src/serit/Yan.tsx`):
  - Bir uygulamadaysan (Pin, Takvim…) başta adı ve alanı, altında panonun denetimleri var: sekme boyutu, tek sayfa, kısayollara ekle, genel kısayollara ekle, menüyü daralt/genişlet. Onların altında uygulamanın kendi menüsü duruyor. Bu sırada panonun içindeki menü gizleniyor, içerik genişliyor.
  - Daraltınca yalnız ikonlar kalıyor (72 px).
  - Web sayfası ya da not gibi bir yerdeysen her zamanki panel görünüyor: tarayıcı kısayolları ve öteki bölümler.

### Güncelleme: tasarım ayarları, üç durumlu yan panel

- Sayfa menüsü › Görünüm grubunda **Renk modu**, **Arka plan** (Akış · Şafak · Düz) ve **Malzeme** (Cam · Düz) var. Düz malzemede camlar dolu zemin oluyor, bulanıklık kalkıyor.
- Yan paneldeki daraltma düğmesi kalktı. Soldaki düğme basıldıkça sırayla geçiyor: kapalı → açık → dar (yalnız ikonlar) → kapalı.
- Yan panel açılan panelle aynı ölçüde: üstten 64 px, en 468 px.

### Tarayıcı işlevleri: nerede duruyor, nerede duracak

| İşlev | Şu an | Önerilen yer |
|---|---|---|
| Sabitle / sabitlemeyi kaldır | Sayfa menüsü, sekme satırı | Sayfa menüsü (sekmeye ait) |
| Gruba (klasöre) taşı | Sayfa menüsü › Pano eylemleri | Sayfa menüsü (sekmeye ait) |
| Önceki / sonraki sekme | Sayfa menüsü, çubuk | Çubuk (isteğe bağlı) |
| Geri / ileri | Çubuk | Çubuk |
| Kısayollara ekle / çıkar | Sayfa menüsü | Sayfa menüsü + yan panel |
| Genel kısayollara ekle / çıkar | Sayfa menüsü, yan panel | Sayfa menüsü + yan panel |
| Bağlantıyı kopyala, Paylaş | Sayfa menüsü | Sayfa menüsü |
| Okuma modu | yok | Sayfa menüsü › Görünüm |
| Sayfa boyutu, Sayfada bul | Sayfa menüsü | Sayfa menüsü |
| Sekme boyutu, Görünüm | Sayfa menüsü, çubuk, yan panel | Aynı |
| Kapat | Sekme satırı, etiket | Aynı. Kapatılan "Son kapatılanlar"a düşer, geri açılır |
| Sil | yok (yalnız kısayol / yer imi için) | Kalıcı kayıtlar için (kısayol, yer imi, geçmiş) |
| Geçmiş | Panel › Tarayıcı | Aynı |
| Yer imleri (Sık kullanılanlar, Okuma listesi) | Panel › Tarayıcı | Aynı |
| İndirilenler | Sayfa menüsünde yer tutucu | Panel › Tarayıcı'da bir grup |
| Eklentiler | yok | Panel › Hesap (ayar) |
| Hesap, ayarlar | Panel › Hesap | Aynı |
| Tasarım (renk, arka plan, malzeme) | Sayfa menüsü › Görünüm, Panel › Hesap | Aynı |

### Güncelleme: sayfa menüsünde bütün tarayıcı işlevleri

Sayfa menüsü Safari'nin sırasıyla altı gruba ayrıldı:

1. **Sekme:** Yeni sekme, **Yeni gizli sekme**, Sekmeyi kapat, Geri, İleri, Sayfayı yenile.
2. **Sekmenin yeri:** Sekme boyutu ›, Görünüm ›, **Tam ekran**, Sabitle, Klasöre taşı ›, Önceki/Sonraki sekme, Kapatılanı geri aç.
3. **Paylaş ve ekle:** Yardımcıya sor, Paylaş, Bağlantıyı kopyala, **Ekle ›**. Ekle bir yerde toplar, her yerin yanında tik var: Kısayollar (alan ya da Tarayıcı), Okuma listesi, Ana sayfa (Genel kısayollar), Üst çubuk.
4. **Sayfa:** **Sayfada bul** (bizim sayfalarda çalışıyor, bulunanları sarıyla işaretliyor), Okuma modu, Sayfa boyutu ›, Dikkat dağıtanları gizle, Bana haber ver, Masaüstü sitesi.
5. **Site ve tarayıcı:** **Site ayarları ›** (bağlantı güvenli mi, mikrofon, kamera, konum, çerezler, açılır pencereler, gizlilik raporu, site verilerini sil), İndirilenler ›, Eklentiler ›.
6. **Ayarlar:** **Tasarım ›** (renk, arka plan, malzeme bir arada), Yeni sekmede ›, Çubuğu düzenle, Sorun bildir.

- **Gizli sekme:** koyu çerçeveli ve "Gizli" etiketli. Geçmişe ve son kapatılanlara düşmüyor.
- **Adres alanında komut:** "ekle", "gizli", "tam", "kopyala", "sabitle" yazınca o sayfanın komutları da çıkıyor.
- **Paneli yana sabitle:** açılan panelin bölüm satırında, Hesap'ın solunda bir düğme var. Basınca panel yana geçiyor. Yandayken aynı düğme "Yandan kaldır" oluyor.
- Henüz yalnız görünen (örnek) işlevler: okuma modu, web sitelerinde sayfada bul (başka siteye erişilemiyor), dikkat dağıtanları gizle, bana haber ver, gizlilik raporu, site verilerini sil, eklenti ekle. İndirilenler ve eklentiler listesi şimdilik boş.

### Güncelleme: arama, okuma modu, çevir, kaydet, sesle ara

- **Arama** açık sekmeleri adıyla ve adresiyle, kısayolları, yer imlerini, geçmişi (gizli sekmeler hariç) ve hazır siteleri buluyor. Aynı adres iki kez çıkmıyor.
- **Okuma modu** (bizim sayfalarda): uygulamanın menüsü gizleniyor, yazı ortalanıyor; tırnaklı yazı tipi, 19 px. Web sitelerinde şimdilik örnek.
- **Türkçeye çevir** (web): sayfayı Google Çeviri ile yeni bir sekmede açıyor.
- **Kaydet ›**: PDF olarak kaydet yalnız o panoyu yazdırıyor; yazdır penceresinde "PDF olarak kaydet" seçiliyor. Başka bir sitenin sayfası buradan yazdırılamıyor. Ekran görüntüsü ve Sayfayı kaydet şimdilik örnek.
- **Sesle ara**: adres alanını açıyor ve söyleneni içine yazıyor (Türkçe). Tarayıcı ses tanımayı desteklemiyorsa düğme kapalı.
- **QR kodu**: şimdilik örnek.
- Bunlar adres alanından da çağrılabiliyor: "okuma", "çevir", "pdf" yazmak yetiyor.

### Güncelleme: QR kodu, Sorun bildir, kalan iş listesi

- **QR kodu:** sayfanın bağlantısını QR olarak gösteriyor; telefonla okutulup açılabiliyor. (`qrcode-generator`, MIT)
- **Sorun bildir:** sayfa bağlantısı yazılı, doldurmaya hazır bir not açıyor.
- Bizim sayfalarda anlamı olmayan "Çevir" satırı yalnız web sitelerinde görünüyor.

#### Kalan iş listesi

| İşlev | Ne gerekiyor | Nerede yapılacak |
|---|---|---|
| Web sitesinde okuma modu, sayfada bul | Sitenin içine erişim | Tauri (gerçek web görünümü) |
| Ekran görüntüsü, Sayfayı kaydet | Web görünümünün görüntüsü / dosyası | Tauri |
| Site verilerini sil, Gizlilik raporu, Çerezler | Tarayıcının çerez ve veri deposu | Tauri |
| Masaüstü sitesini iste | Tarayıcı kimliğini (user agent) değiştirmek | Tauri |
| İndirilenler | İndirmeleri yakalamak | Tauri |
| Bana haber ver | Sayfayı arka planda izlemek, sistem bildirimi | Tauri |
| Dikkat dağıtanları gizle | Sayfadaki öğeleri seçip gizlemek | Tauri |
| Eklentiler | Eklenti yükleme düzeni | Tauri, sonra |
| Terminal | Gerçek kabuk (pty) | Tauri (Rust) |
| Sayfa başlıkları (Wikipedia yerine makale adı) | Sitenin başlığını okumak | Tauri |
| Profil, Hesap ayarları, Bildirimler, Gizlilik | Hesap ve sunucu | Sonra |
| Mobil düzen (alt çubuk, 5 düğme) | Tasarım kararı | Bu prototipte, Tauri'den önce |

#### Kurulum durumu (Mac)

- Rust 1.100 ve Xcode Komut Satırı Araçları kurulu: Mac uygulaması için yeterli.
- Tauri aracı (`cargo tauri`) kuruluyor.
- Tam Xcode yalnız iPhone sürümü ve App Store için gerekli. Kurulumu ~40 GB yer istiyor; şu an boş yer 38 GB.

## Mac uygulaması (Tauri 2)

Arayüz `web/src-tauri` içindeki Tauri kabuğunda bir Mac penceresinde açılıyor.

- Gerekenler: Rust, Xcode Komut Satırı Araçları, Node, `cargo install tauri-cli --version "^2"`. Tam Xcode gerekmiyor (yalnız iPhone ve App Store için).
- Geliştirme: `web` içinde `cargo tauri dev`. Vite sunucusunu kendisi başlatıyor (`npm run dev`) ve pencerede açıyor; kod değişince pencere yenileniyor.
- Paket: `web` içinde `cargo tauri build` → `src-tauri/target/release/bundle/macos/Zation.app` ve `.dmg`.
- Pencere: 1280×820, başlık çubuğu yok. Mac'in pencere düğmeleri sol üstte duruyor; üst çubuk onlara 88 px yer açıyor ve sürüklenince pencereyi taşıyor (`data-tauri-drag-region`). Tauri içinde `<html>`'de `masaustu` sınıfı var.
- Kimlik: `app.zation.desktop` (ad kesinleşince değişecek).
- Web sekmeleri gerçek web görünümü (macOS'ta WKWebView). Rust: `src-tauri/src/web.rs` (`web_ac`, `web_gizle`, `web_kapat`, `web_git`, `web_yenile`, `web_zoom`, Tauri'nin `unstable` özelliğiyle `add_child`). Arayüz: `src/serit/yerli.ts` ve `Body.tsx`'teki `YerliWeb`.
  - Panonun yeri her karede ölçülür, görünüm oraya taşınır. Görünüm HTML'in üstünde durduğu için menü açıkken (`.pop`, `.ctx`) ya da pano şeritte yarım görünürken gizlenir; yerinde sayfa başlığı ve alan adı kalır.
  - Küçük görünümlerde pano ölçeklenince sayfa da aynı oranda yakınlaşır (`set_zoom`), Sayfa boyutu ile çarpılır.
  - Görünüm `web-olay` yollar: adres (geçmişe eklenir; bizim başlattığımız gezintinin yönlendirmesi eklenmez, yerine yazılır), başlık (sekmenin adı olur), yeni pencere isteği (Zation'da yeni sekme).
  - Geri/ileri panonun adres geçmişiyle, yenile görünümün kendi yenilemesiyle çalışır. Gizli sekme ayrı, kalıcı olmayan veriyle açılır (`incognito`). Kapanan panonun görünümü kapanır.
  - Henüz yok: sayfa içi (pushState) gezintiler adres çubuğuna yansımıyor; yarım görünen panoda canlı sayfa yerine yer tutucu var; sayfada bul, okuma modu, ekran görüntüsü, indirilenler bu görünüme bağlanmadı.

### Güncelleme: bölme (iki sekme bir kutuda)

- Boyut sekmenin değil, düzenin: iki sekme bir kutuda durur, yan yana ya da alt alta. Kutunun genişliği ilk sekmenin boyutudur (dar, orta, geniş); aradaki çizgi sürüklenince oran değişir (%20–%80).
- Bölmenin yolları: sayfa menüsünde **Böl ›** (Yanına yeni sekme, Altına yeni sekme, ya da açık bir sekmeyle yan yana; bölmedeyken Yan yana / Alt alta ve Bölmeyi kaldır). Şerit ve Izgara'da sekmenin üstündeki boşluktan tutup başka bir sekmenin üstüne bırakmak da böler: alt yarısına bırakılırsa alt alta, üstüne bırakılırsa yan yana.
- Görünümler: Tam ekranda bölme ekranı doldurur, Şerit'te tek parça gibi kayar, Izgara ve Liste'de tek kart olur. Telefonda bölme yok, iki sekme ayrı durur.
- Bir yarı kapanırsa öteki kutuyu doldurur. Bölmenin iki yarısı hep yan yana durur; sabitleme ve klasör iki yarıya birlikte uygulanır.
- Mac uygulamasında sürüklerken gerçek web görünümleri gizlenir, çünkü HTML'in üstünde durup fareyi yutarlar.
- Model testi: `npm test` içinde "bölme" denetimi.
- Denenmeyen: bölmenin Mac uygulamasında yerli web görünümleriyle birlikte çizimi (yalnız tarayıcı önizlemesinde denendi).

### Güncelleme: konum başlığı, adada böl ve sol menü, köşeler

- Uygulamaların (araç, proje) menüsünün üstünde iki satır: bölüm (Stüdyo, Atölye…) ve uygulamanın adı. Menü darken gizlenir; pano darken menü yatay sıra olur, başlık üstünde tek satır kalır.
- Üst çubuğun ortasında, fareyle gelince boyutun yanında iki yeni düğme: **Böl** (bölmede değilse altına yeni sekme, bölmedeyse yan yana ↔ alt alta) ve **Sol menü** (açık → dar → gizli; yalnız uygulamalarda). Düzen editöründe "Sekme" grubunda; eski kayıtlı düzene bir kez eklenir (sürüm 2).
- Aynı iki düğme Izgara'da sekmenin üstündeki çubukta da var; sayfa menüsüne "Sol menü" satırı eklendi. Çubukta ad sığmazsa kısalır.
- Mac uygulamasında gerçek web görünümlerinin köşeleri panonun köşesi kadar yuvarlanır (WKWebView katmanı); böylece kenarlık öteki pencerelerdeki gibi görünür. Tam ekranda köşe yok.
- Açılış örnekleri: Pin, Google, Vikipedi (Web tarayıcısı), Terminal, Fikirler notu, example.com.
- Denenmeyen: köşe yuvarlama Mac penceresinde gözle denenmedi (derleme geçti).

### Güncelleme: kaydırırken ekran görüntüsü, menü başlığı kısayol menüsü, ada sırası

- Mac uygulaması: kaydırırken bir web sayfası şeridin kenarından taşınca gerçek görünüm gizlenir (yarım gösterilemez). Artık yerinde sayfanın son ekran görüntüsü durur, yazılı yer tutucu yanıp sönmez. Görüntü WKWebView `takeSnapshot` ile alınır (640 nokta genişlik, JPEG), sayfa yüklenince, ara ara (4 sn) ve gizlenmeden hemen önce tazelenir (`web_resim` komutu, `web-olay` "resim").
- Uygulama menüsünün başı (Stüdyo / Pin) bir düğme: basınca altında bölümün kısayolları açılır, çizgiyle uygulamanın kendi sayfalarından ayrılır; bulunulan uygulama kalın, ötekine basınca o açılır. Menü darken başta yalnız uygulamanın ikonu kalır.
- Adada sıra: sayfa menüsü · sol menü · böl · boyut (boyut en sonda, çünkü Tam ekranda yok). Eski kayıtlı düzen bir kez bu sıraya dizilir (sürüm 3).
- Uygulamanın içindeyken üst çubuğun en solundaki ayrı sol menü düğmesi kalktı (adadaki düğme aynı işi yapıyor); uygulama dışında yan paneli açmaya devam ediyor.
- Denenmeyen: ekran görüntüsü Mac penceresinde gözle denenmedi (derleme geçti).

### Güncelleme: pencere düğmeleri ortada, taşan sayfa canlı, menü başı yazı

- Mac: kapat / küçült / büyüt düğmeleri üst çubuğun ortasına hizalandı (`trafficLightPosition` y 18; pencere boyu değişince `mac.rs` yeniden ortalar).
- Mac: şeridin kenarından taşan web sayfası artık gizlenip ekran görüntüsüne dönmüyor. Görünüm bir kırpma kutusunun içinde duruyor, taşan yer kesiliyor, sayfa canlı ve tıklanabilir kalıyor. Ekran görüntüsü yalnız menü açıkken ya da sürüklerken görünür.
- Uygulama menüsü: en üstte bölümün kısayolları (Pin, Görevler…), çizgi, altında yalnız yazı olarak "Stüdyo / Pin". Ada basınca üstteki panel Stüdyo seçili açılır. Menü darken kısayollar ve ad ikon olur (uygulamanın sabit ikonu).
- Görünüm değişince çubuğun altında çıkan ad ("Yan yana", "Tek sayfa") kalktı; düğmenin ikonu zaten değişiyor.

### Güncelleme: kısayollar sekmeyi değiştirir, yan panel kalktı, Mac'te kaydırarak geri

- Kısayollar ve yer imleri (sol menüdeki, paneldeki, Tarayıcı bölümündeki, adres alanına yazılan adres) artık bulunulan sekmenin yerine açılıyor (Safari'de yer imi gibi). Açık sekmeler arası geçiş paneldeki alttaki listeden. Yeni eylem: `yerine`.
- Sol menü darken: kısayollar, çizgi, uygulamanın kutu-daire ikonu, çizgi, menü. Hepsi aynı boyda (16).
- Ayrı yan panel kalktı (çubuğun solundaki düğme ve paneldeki "yana sabitle"); uygulamanın menüsünü adadaki düğme açıp kapatıyor.
- Adres alanındaki × (yazıyı siler) öteki düğmeler gibi 44'lük kutuda.
- Panel kartları: aralarındaki gölge kalktı (gölgeyi yalnız alttaki verir), zemin bölümün rengine hafif boyalı, daha canlı.
- Bölme düğmesi basıldıkça: altına yeni sekme → yan yana → bölmeyi kaldır. Bölmeyle açılan boş sekme bölme kalkınca kapanır.
- Mac: iki parmakla sola/sağa kaydırınca geri/ileri; sayfa içinde adres değişince (yüklenmeden) her saniye sorulup geçmişe işleniyor, geri düğmesi yanıyor; sitelere Safari kimliği gidiyor (Google güncel hâlini gösterir).
- Denenmeyen: Mac'teki kaydırma, geri düğmesi ve Google görünümü gözle denenmedi (derleme geçti).

### Güncelleme: bölmenin boyu, kaydırırken sallanma

- Bölmenin boyu değişmiyordu: kutu boyunu ilk yarıdan alıyor, boyut düğmesi ise seçili ikinci yarınınkini değiştiriyordu. Artık boyut (ve kenardan sürükleme) iki yarıya birlikte uygulanıyor; bölününce yeni yarı kutunun boyunu alıyor.
- Mac: şerit kayarken gerçek web sayfası arayüzün bir kare gerisinde kalıp sallanıyordu (yeri ayrı süreçten geç geliyor). Kayarken gerçek sayfa gizleniyor, yerinde şeritle birlikte kayan ekran görüntüsü duruyor; durunca (180 ms) gerçek sayfa geri geliyor. Görüntüler 1,5 sn'de bir tazeleniyor.
- Denenmeyen: Mac'te gözle denenmedi.

### Güncelleme: gruplu liste, Favori ve Sabitle ayrıldı, tam ekran sekmeler

- Uygulamaların içindeki gri kartlar iOS'taki gruplu listeye döndü: başlık kartın üstünde soluk, kart sayfa renginde ve ince kenarlı, satırlar 44 boyunda, aralarında soldan 16 içeriden çizgi.
- Eski "Sabitle" artık **Favori** (kalp): sekmeyi listede en başta tutar.
- Yeni **Sabitle**: şerit kayarken sekme (bölmedeyse iki yarı birlikte) solda ya da sağda yapışık durur, ötekiler altından geçer. Basıldıkça sola → sağa → kaldır. Üst çubukta (fareyle, sayfa menüsünün yanında), sekme etiketinde ve sayfa menüsünde var. Izgara'da etkisi yok.
- Üstte basınca açılan panel tam ekran: arkadaki şerit küçülüp bulanıklaşarak geri çekilir, açık sekmeler önizlemeli kartlar olur (Mac'te web sayfalarının son görüntüsü, ötekilerde büyük ikon). Görünüm düğmesi Kart → Liste → İkon diye döner.
- Denenmeyen: Mac'te kartlardaki sayfa görüntüleri gözle denenmedi.

### Güncelleme: sabitlenenler kenarda, keskin görüntü, Izgara'da Board, ana sayfa kartları

- Sabitle: sola sabitlenenler hep solda, sağa sabitlenenler hep sağda durur; birden çoğu yan yana dizilir, öbür sekmeler aralarından geçer. Sabitlenenler şeridin kenarına toplanır (sıra modelde değişmez). CSS sticky taşan şeritte yalnız ilk ekran boyunca çalıştığı için kaydırmayı izleyen bir kodla (transform) tutuluyor.
- Mac: kaydırırken gerçek sayfanın yerinde duran görüntü bulanıktı (640 piksel, düşük kalite). Artık görünümün kendi boyu ve ekran çözünürlüğünde, daha yüksek kalitede alınıyor.
- Izgara: Mac'te (Safari motoru) küçültme çerçevenin (Board) içine işlemiyordu, Board kocaman görünüyordu. Orada çerçeve aynı oranda ölçekleniyor.
- Ana sayfadaki "Bugün" kartları gri değil: sayfa renginde, ince kenarlı, satırlar arasında çizgi.
- Denenmeyen: Mac'te Izgara'daki Board ve keskin görüntü gözle denenmedi.

### Güncelleme: Liste görünümü açık sekmeler, panelde sekmeler üstte

- Liste görünümü (Tam → Şerit → Izgara → Liste) artık bölümün ana sayfası değil, açık sekmelerin listesi: solda sayfanın küçük görüntüsü (Mac'te son ekran görüntüsü, ötekilerde ikon), yanında ad ve bölüm, sağda × (fareyle ya da seçiliyken). Sürükleyerek sıralanır, en altta "Yeni sekme". Birine basınca Şerit'e dönülür, o sekme seçili.
- Mac: Liste açıkken gerçek web sayfaları gizleniyor (önceden Google listenin üstünde kalıyordu).
- Üstte basınca açılan panelde önce açık sekmeler, kısayollar onların altında.

### Güncelleme: bölme yandakiyle, sabitlenenin üstüne çıkma

- Böl artık yeni sekme açmıyor: yandaki sekmeyle (önce sağdaki, yoksa soldaki; başka bölmede olmayan) bir kutu oluyor. Yanında sekme yoksa yeni sekme açılıyor. Bölmeyi kaldırınca ikisi eski hâline dönüyor. Düğme adları: "Yandakiyle alt alta", "Yandakiyle yan yana".
- Sabitlenenin üstüne arkadaki şeyler çıkmıyor: her pano kendi katında (altından geçenin etiketi üste çıkmaz). Mac'te gerçek web sayfaları arayüzün hep üstünde çizildiği için altından geçen sayfa sabitlenenlerin kenarında kesiliyor.
- Denenmeyen: Mac'teki kesme gözle denenmedi.

### Güncelleme: sabitlenen kendi genişliğinde, yanıp sönme

- Sabitlenince sekme o anki genişliğinde kalıyor (özel genişliğe geçiyor). Pencere büyüyünce sabitlenenin boyu uzuyor ama eni değişmiyor; artan yerde öbür sekmeler görünüyor. Genişliği yine boyut düğmesinden ya da kenarından değiştirilebilir. Izgara'da ölçülmüyor.
- Mac: kaydırırken gerçek web sayfaları gizlenip yerine görüntü konuyordu; sabitlenenler de gizlendiği için her kaydırmada yanıp sönüyordu. Artık sabitlenenler gizlenmiyor, yerinde canlı duruyor.
- Ölçen kod `yerli.ts` içinde (`yapisEylem`), çünkü `model.ts` tarayıcıyı bilmiyor.

### Güncelleme: Uygulamalar

- Paneldeki bölüm satırında yeni "Uygulamalar" (★'ın yanında): üstte kendi projelerin (bulunulan sekmede açılır), altında bu Mac'te kurulu uygulamalar ikonlarıyla. Açık olanın altında nokta var. Mac uygulaması kendi penceresinde açılır; başka uygulamanın penceresi içeri alınamaz.
- Adres alanına yazınca Mac uygulamaları da çıkar (en çok altı).
- Kod: `src-tauri/src/uygulama.rs` (listele, çalışanlar, aç; yalnız uygulama klasörlerindeki .app'ler açılır), `uygulamalar.ts`, `Uygulamalar.tsx`. Tarayıcı önizlemesinde Mac listesi boş, not görünür.

### Güncelleme: boş sekme yok, seçince açılır

- "+", en sağdan kaydırma, Liste'deki, menüdeki ve paneldeki "Yeni sekme" hep üstteki paneli açar; boş sekme açılmaz. Seçilen ya da yazılan şey yeni sekme olur, bulunulan sekme değişmez. Zaten açıksa o sekmeye geçilir. Vazgeçince (Esc) hiçbir şey açılmamış olur. ("Yeni gizli sekme" ve bölmede yanında sekme yokken hâlâ boş sekme açılır.)
- Önceden "+" ile açılan panelden seçilen şey bulunulan sekmenin yerine geçiyordu; düzeldi.
- Yeni kurgunun planı: `PLAN.md`.

### Güncelleme: kabuk, ilk prototip

Yeni kurgu (`PLAN.md`) için ilk prototip. Eski üst çubuk yerinde duruyor; ikisi arasında geçilir.

- **Aç / kapat:** kabuk varsayılan olarak açık. Eskiye dönmek: Menü → Kabuk ayarları → "Eski görünüme dön". Geri gelmek: eski panelde Hesap → "Yeni kabuğu dene". Adreste `?kabuk=0` / `?kabuk=1` de olur.
- **Çubuk:** `[Alan] [‹ ›] [Pencere]  [Kutu]  [uygulamanın kısayolları] [Menü] [Sekmeler]`. Solu kabuğun, sağı öndeki uygulamanın.
- **Pencere paleti:** Kapat, Gizle, (Yüzen: henüz yok, soluk) · Dar, Yarım, Geniş · Sola/Sağa sabitle, Yandakiyle/Altına böl · "Açık kalsın".
- **Menü:** dört grup: Görünüm, Gezinme, uygulamanın kendisi, Kabuk.
- **Sekmeler:** açık olanların listesi ve görünüm seçimi (Tek sayfa, Yan yana, Hepsi). Liste görünümü kabukta bu düğmededir.
- **Kutu:** ortadaki ada basınca ya da ⌘K. Boşken Kısayollar · Uygulamalar · Siteler · Ayarlar; yazınca tek liste: hesap, adres, sekmeler, projeler ve araçlar (bütün alanlardan), Mac uygulamaları, siteler, komutlar, web araması. Seçilen yeni sekmede açılır; açıksa ona geçilir.
- **Kabuk ayarları:** arka plan, cam ya da düz, renk modu, çubukta Kapat, çubukta uygulama kısayolları.
- Dosyalar: `Kabuk.tsx`, `kabuk.css`, `kabuk.ts` (ayarlar), `hesap.ts` (hesap makinesi, testli), `sayfa.ts` (yenile, bağlantı).
- Yok: kaldığın yerden açılma, kısayol tuşuyla açılan küçük kutu, yüzen pencere, Mac pencerelerini şeride dizme, alanların ayrı sekmeleri (Alan düğmesi bugünkü Stüdyo/Atölye seçimini değiştirir).
- Düzeltme: öndeki şeyin denetimleri ortada toplandı: `[Pencere · ad · Yenile · Kapat] [kısayollar · Menü]`. Kenarlarda yalnız kabuk: solda Alan ve geri/ileri, sağda Sekmeler. Açılanlar kendi düğmesinin altında açılır. "Kapat düğmesi çubukta" ayarı kalktı (hep görünür).
- Stüdyo/Atölye seçimi çubuktan kalktı (çalışma alanı değil, bizim uygulamanın kendi seçimi): kutuda Kısayollar'ın başında seçici. Sitelerde çubukta kısayol yok; okuma modu ve kısayola ekleme Menü'de.
- Ada: `[Menü · ad · yan menü · Pencere · (Yenile · Kapat)]`, yanında uygulamanın kısayolları. Yenile ve Kapat fareyle görünür. Palette Yüzen yerine Favori; sabitle, böl ve boyut sekmenin etiketinden kalktı (kabukta). Sitelerde çubukta Okuma modu ve Kısayola ekle.
- Çubuk toparlandı: üç sütunlu, ada tam ortada ve sabit 480; ad bütün yeri doldurur. Solunda geri/ileri; adada solda Menü, fareyle Pencere ve yan menü; sağda fareyle Yenile ve Kapat. Sağ kenarda sayfanın kısayolları, Görünüm düğmesi (basıldıkça değişir) ve Sekmeler. Kutu ada ile aynı genişlikte açılır.
- Pencere paleti artık yönetimin tek yeri: Kapat/Gizle/Favori, Boyut, Yer, Yan menü (Açık/Dar/Gizli), Görünüm (okuma modu, kısayollar çubukta) ve en altta Kabuk (kapatılanı geri aç, palet açık kalsın, kabuk ayarları). Menüde yalnız Gezinme ve sayfanın kendisi kaldı. Hesap kutuda, Ayarlar'ın yanında.
- Palet: başlığında iğne (paleti açık tutar), "Sabitle" ve "Böl" ayrı bölümler, en altta Kabuk ayarları ve Hesap ayarları. Adada sabitle için kısa düğme (yalnız Yan yana görünümde; basıldıkça sola → sağa → kaldır).
- Menü: en üstte arama (yazdıkça satırlar azalır). Sitede sayfa işlemleri arttı (okuma modu, kısayola ekle, bağlantı, paylaş, yakınlaştır/uzaklaştır/gerçek boyut, gizli sekme). "Düzenle": satırlara basınca çubuktaki kısayollar seçilir (tikli/tiksiz, en çok 6; uygulama başına hatırlanır). "Bütün işlemler": eski görünümdeki tam sayfa menüsü kabuğun içinde açılır (sayfada bul, çevir, kaydet, QR, site ayarları…); hiçbir özellik silinmedi.
- Adada palet ve boyut ayrıldı: "Pencere" düğmesi (pencere ikonu, hep görünür) paleti açar; yanındaki boyut düğmesi (fareyle) basıldıkça Dar → Yarım → Geniş yapar. Ada ve kutu 560 genişliğinde.
- Palet tek kalıba geçti: üstte üç eylem (Kapat, Gizle, Favori); altında aynı satırlar: Boyut, Sabitle, Böl, Yan menü (sağda üçlü seçim), sonra anahtarlar (Okuma modu, Kısayollar çubukta, Bu paleti açık tut), en altta Kapatılanı geri aç, Kabuk ayarları, Hesap ayarları.
- Menü: site açıkken tarayıcıya ait işlemler eski tam menüden süzülerek gelir (`PanoMenu` + `yalniz`, `ara`): gizli sekme, yardımcıya sor, paylaş, QR, bağlantı, ekle, sayfada bul, okuma modu, çevir, kaydet, sesle ara, sayfa boyutu, dikkat dağıtanları gizle, bana haber ver, masaüstü sitesi, site ayarları, indirilenler, eklentiler, sorun bildir. Sekme ve pencere işleri palette olduğu için burada yok. "Bütün işlemler" satırı kalktı.
- Düzenle'de en altta "Bölüm başlıkları" ve "Bölüm çizgileri" anahtarları. Bölüm ekleme, taşıma ve adlandırma henüz yok.
- Adada ada basınca kutu açılır; web sekmesindeyken yazılan adres aynı sekmede açılır (yer tutucuda adres yazar). Menü → Yeni sekme ise yeni sekmede açar. Adada böl kısayolu; seçili hover düğmeleri de fareyle birlikte kaybolur.
- Palet artık baştan sona liste: üstte arama, sonra Sekmeyi kapat, Sekmeyi gizle, Favori; Boyut, Sabitle, Böl, Yan menü; anahtarlar; en altta yerinde açılan üç bölüm: Çubuğu düzenle (adadaki kısa düğmeleri açıp kapatır), Kabuk ayarları (arka plan, malzeme, renk; hepsi aynı satır kalıbında), Hesap ayarları. Sağ kenarda "+" (Yeni sekme) geri geldi.
- Kutu → Kısayollar artık eski kısayol ekranının kendisi (`PickBody`): Stüdyo/Atölye seçimi, görünüm (Liste/İkon) ve Düzenle (araçları aç/kapat, kısayola ekle, bölümler). Siteler bölümü de eski `Tarayici` (grup ekle, taşı, adlandır).
- Sekmeler: görünüm seçimi içinden çıktı (çubukta kendi düğmesi var). En üstte "Yeni": Sekme, Not, Terminal, Görevler; altında açık olanlar. "+" çubukta varsayılan olarak yok; Pencere → Çubuğu düzenle → Yeni sekme ile eklenir.
- Palet (kontrolcü) yeniden sıralandı; üç grup, çizgiyle ayrılı: (1) bu sekme: Görünüm, Boyut, Sabitle, Böl, Yan menü (tıkladıkça değer değişir, sağda yazar), Favori, Okuma modu; (2) kabuk: Arka plan, Malzeme, Renk, Kısayollar çubukta, Sekme sayısı, Bu paleti açık tut; (3) ayrı ekran açanlar: Çubuğu düzenle, Hesap ayarları, Eski görünüme dön. Sekmeyi kapat/gizle ve Kapatılanı geri aç paletten çıktı.
- Çubuğu düzenle artık ayrı ekran (kutuda): adadaki kısa düğmeler, sağ kenar (sayfanın kısayolları, yeni sekme, sekme sayısı), menü (başlık, çizgi). Sekme sayısı varsayılan olarak gizli.
- Kutu → Kısayollar: "Yeni" bölümü yok; en üstte "Açık" (seçili takımın açık olanları; siteler değil), altında Kısayollar ve ötekiler. Bütün arama alanlarında aynı yazı: "Ara".
- Kutu: ilk bölüm artık "Kısayollar" (genel): eklediklerin, Projeler (logosuyla), Siteler, açık Mac uygulamaları (ikonuyla). Takımın araçları ayrı bölüm: "Araçlar" (Stüdyo/Atölye).
- Araçlar: Uygulamalar bölümü en sonda. Düzenle'de bölüm ayarları en üstte (Gruplara ayır, Grup başlığı, Yazı, Çizgi) ve her bölümün yanında göz: bölümü gizle/göster (`BolumAyar.gizli`).

### Mac uygulamaları içeride

- Kabuğun içinden açılan Mac uygulaması (kutu, kısayol, arama) şeritte bir sekme (yuva) olur ve orada açılır. Dışarıdan açılan dışarıda kalır. Kapatmak: kutu → Uygulamalar → "Uygulamaları şeride oturt".
- **Nasıl:** macOS başka uygulamanın penceresini bizimkinin içine almaya izin vermez. Pencere yuvanın tam üstüne getirilir, kabuk onun hemen altında durur. Menü açılınca, kaydırınca ya da başka sekmeye geçince kabuk öne geçip pencereyi örter; pencere ekran dışına atılmaz. Kullanıcı başka bir uygulamadayken sıraya karışılmaz.
- **Sahne Yöneticisi:** normalde uygulama açılınca kabuk sahneden iner. Yuva varken kabuk `canJoinAllApplications` alır ve uygulamayla aynı sahnede kalır (2026-12-22'de ayrı bir deneme penceresiyle ölçüldü).
- **Dışarı çıkarma:** pencereyi başlığından tutup yuvanın dışına bırakmak; Pencere düğmesini basılı tutup uzağa bırakmak; ya da palette "Uygulamayı dışarı çıkar". 
- **Dışarıdan içeri alma:** başka bir uygulamanın penceresi başlığından tutulup şeridin üstüne getirilince "İçeri bırak" çıkar; bırakınca farenin altındaki sekmenin yanında sekme olur. Sahne Yöneticisi'nin kenarından sürüklenen pencere de alınır. Uygulama başına tek yuva: zaten oturan uygulamanın ikinci penceresi alınmaz.
- **Sekmeyi kapatmak** pencerenin kırmızı düğmesine basmakla aynıdır; kaydedilmemiş iş varsa uygulama sorar. Pencere kapanırsa sekme de kapanır.
- Boyutu değişmeyen pencere yuvada ortalanır. Uygulamanın tek penceresi yönetilir; dosya seçme kutusundan sonra açılan belge penceresi yuvaya geçer, ek pencereler dışarıda kalır.
- Kod: `src-tauri/src/pencere.rs` (tek iş parçacığı; `ax_yuvalar`, `ax_birak`, `mac-olay`), `macPencere.ts` (yuvaları ölçer), `Body.tsx` → `MacBody`. Pencere numarası için belgelenmemiş `_AXUIElementGetWindow` kullanılır.
- **İzin ve paket:** `web/paketle.sh` derler, kimliği sabitler ve uygulamayı açar. Sabit kimlik sayesinde Erişilebilirlik izni yeniden derlemede kalır (geliştirme içindir; dağıtım imzası değil). Eski sürüme verilmiş izin geçmez: listede Zation'ı bir kez silip yeniden eklemek gerekir.

### Alanlar (Spaces)

- Sekmeler'in sağındaki düğme: basınca liste (geç, adlandır, öndeki sekmeyi taşı, sil, yeni alan). Her alanın kendi sekmeleri var; silinen alanın sekmeleri yandaki alana geçer.
- Fareyi Sekmeler düğmesinde bekletince sıradaki sekmeye, Alanlar'da bekletince sıradaki alana geçilir (0,9 sn'de bir, sondan başa döner). Kapatmak: Çubuğu düzenle → "Fareyi bekletince sıradakine geç".
- Durum: `State.alanlar`, `State.alan`; açık alanın şeridi `State.st`.
- **Kaldığı yerden açılma:** alanlar, sekmeler, not yazıları, bölmeler ve son kapatılanlar `localStorage`'da `zation-durum` altında saklanır (`sakla` / `geriYukle`, `ayar.ts`). Gizli sekmeler yazılmaz. Mac uygulaması ancak sekmesine gelinince başlatılır. Örnek sekmeler yalnız kayıt yokken gelir.
- Uygulamalar listesinin başında "Son açılanlar" (en çok 6).
- Ada ikonu (`YaziIko`): çizimin görünen boyu ölçülüp hep 14'e getirilir; yazıyla aynı boyda durur.
- Kutu → Kısayollar: Eklenenler, Açık sayfalar, Açık projeler, Açık uygulamalar. Bölüm başlıkları kısayol ekranındakiyle aynı kalıpta.
- Oturtma artık varsayılan olarak açık (masaüstü sürümü, kabuk): Mac uygulamasına basınca şeritte yuvası hemen açılır. İzin yoksa yuva bunu söyler ve "İzin iste" düğmesi gösterir; izin verilince iki saniye içinde kendiliğinden oturur. Kapatmak: kutu → Uygulamalar → "Uygulamaları şeride oturt". Ayar alanı `yuvala`.
- Boyutu değişmeyen (ya da yuvadan küçük kalan) pencere yuvanın ortasına konur. Uygulamanın sonradan açtığı ek pencereler (dosya aç, yeni belge) yönetilmez.
- İzin: "İzin iste" macOS'e sorar ve Sistem Ayarları → Gizlilik ve Güvenlik → Erişilebilirlik sayfasını açar (`ax_ayar_ac`). İzin geliştirme kipinde (`cargo tauri dev`) uygulamayı başlatan programa yazılabildiği için deneme gerçek paketle yapılır: `cd web && cargo tauri build --debug --bundles app`, sonra `open src-tauri/target/debug/bundle/macos/Zation.app`. Paket kendiliğinden güncellenmez; her değişiklikten sonra yeniden derlenir ve macOS izni yeniden isteyebilir.
- Çubuk: adada solda yalnız Menü, sağda fareyle Yenile ve Kapat. Sağ kenarda üç grup: sayfanın kısayolları · sekme denetimleri (yan menü, boyut, böl, sabitle, en sağında Pencere paleti) · Görünüm ve Sekmeler. Sayfa kısayollarında seçili sayfa ayrıca yanmıyor.

### Güncelleme: tek "Yeni sekme"

- Sekmeler listesinde üstte tek satır: "Yeni sekme". Kutuyu en son kaldığı bölümde açar (`zation-kutu-son`; Çubuğu düzenle ve Hesap sayılmaz). Not, Terminal ve Görev listesi artık kutuda, Kısayollar → "Not ve terminal".
- Adada iki çizginin yanında, fareyle çıkan "+" (Yeni sekme). Çubuğu düzenle'den kapatılır.

### Güncelleme: kaydırma, boyut, pencere düğmeleri, Gece

- **Kaydırma (izinsiz):** uygulamanın penceresi sekmesiyle birlikte kayar, kenardan çıkana kadar yerinde kalır. Yalnız yer değiştiyse ekran listesine bakılmadan kaydırılır (`kaydir`). Yarım görünen uygulama kabuğun kenarından dışarı taşabilir.
- **Seçmeli görüntü:** Uygulamalar → "Kaydırırken görüntü kullan" (varsayılan kapalı). Açılırsa Ekran Kaydı izni ister ve kaydırırken pencerenin yerinde son görüntüsü durur (`resim.rs`, ScreenCaptureKit; diske yazılmaz). Kapalıyken izin sorulmaz, hiçbir şey çekilmez.
- **Boyut:** uygulama kendi kenarından büyütülüp küçültülünce sekme onun genişliğine uyar. Tek sayfa'da küçültülürse Yan yana'ya geçilir. Yükseklik şeridin yüksekliğidir, eski hâline döner. Yuvadan geniş en küçük boyu olan uygulamada sekme genişler.
- **Yuva saydam:** yerini yalnız kenarlık gösterir, altta arka plan görünür.
- **Pencere düğmeleri** (kapat, küçült, büyüt) saydam başlar; fare sol üst köşedeki alanlarına gelince belirir.
- **Kabuğun pencere yeri ve boyu** macOS'in kendi kaydıyla hatırlanır (`setFrameAutosaveName`, 2026-12-22'de yeniden açarak ölçüldü).
- **Gece:** yeni koyu arka plan; yavaş süzülen ışıklar ve seyrek yıldızlar. Açık renk modunda da koyudur.
- Sayfanın kısayolları sol tarafta, geri tuşunun yanında. Sekmeler listesinde "Yeni sekme" ötekilerle aynı satır kalıbında.

### Güncelleme: çubuk altta, taşma yok

- **Çubuk pencerenin altında**, her şey adanın iki yanında ortalı: `[kısayollar] [‹ ›] [ada] [görünüm · sekmeler · alanlar] [sekme denetimleri]`. Açılanlar yukarı doğru açılır. Üste almak: Çubuğu düzenle → "Çubuk altta".
- **Düğmeler yer değiştirmez:** sayfaya uymayan denetim kaybolmaz, soluk durur; sayısı değişen gruplar dışarı doğru uzar. Önizlemede dört sekme ve üç görünümde ölçüldü, hiçbir düğme oynamadı.
- Çubuk alttayken üstte ince boş bir şerit kalır (Mac'te 28): pencere oradan taşınır, Mac'in pencere düğmeleri orada belirir.
- **Taşma yok:** sekmesi yarım görünen Mac uygulaması görünen kısma daralır (`Yuva.kirpik`). Uygulamanın en küçük boyundan dar kalırsa ya da 240'ın altına inince kabuk onu örter, yerinde saydam yuva ve ikonu görünür.

### Güncelleme: geniş aralıklar, ikon kuralı

- **Üstteki boşluktan da kaydırılır** (yana ya da dikey parmak hareketi).
- Aralıklar: sekmeler arası 28, üst boşluk 28 (Mac), sekme ile çubuk arası en az 24: uygulama gölgeleri çubuğa ve komşuya düşmez.
- **İkon kuralı** (`Ico.tsx`): her ikonun görünen boyu yanındaki yazının boyudur. Çizim bir kez ölçülür, kutusu aynı kalır (satırlar hizalı). Ok, çarpı, artı gibi işaretler ölçeklenmez.

### Güncelleme: menü açıkken uygulama görünür, yeni sekmeler orta boyda

- **Saydam delik:** Mac'te kabuğun penceresi saydamdır; boyayan yalnız `.zemin` katmanı, çubuk ve sekmelerdir. Oturan uygulamanın durduğu yer zeminden kesilir (`macPencere.ts` → `delikAc`, `clip-path`). Menü açılınca kabuk öne geçse de uygulama delikten görünür. Uygulamanın gerçek yeri Mac tarafından bildirilir (`mac-yer`). Kaydırırken ve sekme yarımken delik yoktur.
- Menü açıkken delikten uygulamaya tıklamak menüyü kapatır (iğneli palet açık kalır).
- `macOSPrivateApi` ve `transparent` açık: saydam pencere için gerekli, App Store'a uygun değil (Erişilebilirlik izni yüzünden zaten değildi).
- Yeni açılan sekme ve uygulamalar orta boyda (Yarım) gelir.

### Güncelleme: kaydırma geçişi, iOS gibi menüler, stiller

- **Kaydırma:** başka uygulamanın penceresi şeridi kare kare izleyemez, izletilince sallanıyordu. Artık 20 pikselden fazla kayınca üstüne zemin renginde bir örtü yumuşakça gelir (uygulama saydamlaşıyor gibi), kabuk öne geçer ve yerinde ikonlu yuva kayar; durunca pencere örtünün altında yerine konur ve örtü açılır. Durum makinesi `gecis.ts` (testli), örtü `src-tauri/src/ortu.rs`. Buzlu cam ve boyut değiştirme kalktı.
- **Sürükleme:** ekran görüntüsü, dosya ya da metin sürüklenirken kabuk karışmaz (sürükleme panosunun sayacına bakılır), içerideki uygulamaya bırakılabilir. Kenardan belirip içeri alınan pencere yalnız Sahne Yöneticisi'nin küçük resminden sürüklenince alınır.
- **Siyah çizgi:** saydam pencerede macOS'in gölgesi menünün çevresine kenar çiziyordu; kabuğun pencere gölgesi kapalı.
- **Yuvanın kenarlığı** içeride ve kesikli; uygulama oturunca kalkar.
- **Menüler** basılan düğmeden büyür ve onun üstüne oturur (`--px`, `--py`).
- **Tek sayfa görünümü kabukta yok:** görünümler Yan yana ve Hepsi. Geniş boy şeridi doldurur.
- **Stil:** palette tek satır; arka plan, malzeme ve renk birlikte değişir (Gece, Koyu cam, Sade koyu, Açık cam, Şafak, Sade açık, Sepya). Tek tek ayarı Çubuğu düzenle → Görünüm.

### Güncelleme: tek görünüm, dört boy, çubuk sırası

- **Kabukta tek görünüm var** (Yan yana); ızgara ve Görünüm düğmesi kalktı, bütün sekmeler Sekmeler listesinde. Büyüklüğü sekmenin boyu belirler: **Küçük** (üçte bir), **Orta** (yarı), **Geniş** (dörtte üç), **En geniş** (şeridin tamamı).
- **Çubuk sırası:** `[kısayollar] [‹ ›] [← ≡ ad (yenile, kapat) →] [alanlar · sekmeler] [sekme denetimleri] [+]`. Adanın iki ucunda önceki ve sonraki sekme; Yenile ve Kapat fare adaya gelince. Yeni sekme en sağda.
- **Uygulamanın gelişi gidişiyle aynı** (sekiz kare) ve kaydırmanın bitmesini beklemez: sekme alana tam girip yavaşlayınca açılmaya başlar. Yuvadaki ikon ve ad, sekme alana girdikçe belirir, çıktıkça solar.

### Güncelleme: sallanmayan geçiş, doğru sıra, sade çubuk, eşit boşluk

- **Sallanma:** uygulama görünürken hiç taşınmaz. Şerit kayınca olduğu yerde solar, şerit durunca (110 ms) örtünün altında yeni yerine konur (`gecis.ts`: gizli → aciliyor → acik → kapaniyor).
- **Yanlış uygulama görünmesi:** Terminal'den Claude'a dönünce Claude'un penceresi hâlâ Terminal'in arkasındaydı ve kabuk onun altına inince yuvada Terminal görünüyordu. Artık doğru pencere öne gelene kadar kabuk örtmeye devam eder (`sira_karari`, testli); örtü ve delik ancak `mac-onde` olayı gelince açılır.
- **İkon:** Mac sekmeleri çubukta ve Sekmeler listesinde uygulamanın kendi ikonuyla (`PanoIko.tsx`).
- **Çubuk:** `[kısayollar] [≡ ↻ ad × sekmeler] [okların işi ‹ ›]`. Sekme denetimleri ve Pencere paleti çubuktan kalktı, ≡ menüsünde.
- **Okların işi:** yanlarındaki düğmeye basıldıkça değişir: **Sekmeler arası** (← →), **Uygulama içinde** (‹ ›: sitede geçmiş, projede ve araçta sayfalar), **Alanlar arası** (« »). İkonları (`ok-sekme`, `ok-ic`, `ok-alan`) başka yerde kullanılmaz; yeni adı bir an adada yazar.
- **≡ tek menü**, yukarıdan aşağıya: uygulamanın sayfaları · (sitede Gezinme) · Sekme (Sekmeler ›, Yeni sekme, Boyut, Sabitle, Böl, Yan menü, Favori, Dışarı çıkar) · Alanlar · Şeridi düzenle ›, Hesap ayarları ›. Stil, sekme sayısı ve öteki kabuk ayarları Şeridi düzenle'de gruplu. "Eski görünüme dön" kalktı.
- **Pencere düğmeleri:** çubuk alttayken Mac'inkiler gizlenir; kapat, küçült, tam ekran çubuğun sol ucunda, fareyle belirir (`pencere_dugme`).
- **Kaydırma:** uygulama kaydırırken yerinde durur, şerit durunca sekmesine süzülür (`suzul`); sekmesinin yarısından çoğu çıkınca solar. Kenarda yarım kalan sekmenin uygulaması kenarda bütün durur (`yerlestir`), sabitlenenlerin üstüne binmez.
- **Boyut:** uygulamanın en az genişliği yerleştikten 0,7 sn sonra ölçülür ve sekmenin seçili boyunu değiştirmez (yalnız `min-width`). Elle boyutlandırma ancak pencerenin kenarından tutulunca sayılır.
- **Mac uygulamasının kısayolları:** Yapıştır, Kopyala, Geri al (terminallerde Ekranı temizle), Bul. Uygulamanın kendi menüsündeki ⌘ kısayollu komut Erişilebilirlik ile çalıştırılır (`ax_komut`; yalnız v c k f z). İçteki örnek terminalde yok, yazılacak yeri olmadığı için. "+" kalktı; Yeni sekme, Sekmeler listesinin en altında.
- **Menüler** çubuk alttayken aşağıdan yukarı okunur: arama ve en çok kullanılanlar çubuğa en yakın yerde.
- **Boşluk ve köşe:** kenar–sekme, sekme–çubuk ve çubuk–kenar arası tek değer (`--g`, 20). Pencerenin köşesi 36 = sekmenin köşesi 16 + boşluk 20.

### Güncelleme: komut listesi, kısayol tuşları, sağda dört kısayol

- **Tek komut kaydı** (`komut.ts`): ≡ menüsü, sağdaki kısayollar, Şeridi düzenle ve komut listesi aynı yerden okur.
- **Komut listesi** (⇧⌘P, kutuda ⌘ sekmesi, ≡ menüsünde): komutlar o anki değerleriyle. Üstünde durulan satır seçilidir; ↩ çalıştırır (değeri değişenlerde liste açık kalır), ⌘↩ kısayol verir, ⌫ kaldırır, esc vazgeçer.
- **Kısayol tuşları** (`tus.ts`, `zation-tuslar`): ⌘ ya da ⌃ ister; macOS'in ve kabuğun kendi tuşları verilemez; aynı kısayol tek komutta kalır. Hazır gelenler: ⇧⌘P, ⌘T, ⌥⌘← ve ⌥⌘→. Klavye bir Mac uygulamasının ya da sitenin içindeyken çalışmaz.
- **Sağda** Boyut, Sabitle, Böl, Yan menü (`sagda`); uymayan soluk durur, 1210 pikselden dar pencerede gizlenir. Favori Şeridi düzenle'den eklenir.
- **Kutu, Genel:** önce bütün açık sekmeler (liste ya da ikon), ayrı başlıkta Mac'te açık olup şeritte olmayan uygulamalar.
- **Ok ikonları:** alanlar dikey (↑ ↓), uygulama içi pusula.

### Güncelleme: tek liste düğmesi, dört sayfalı panel

- **≡ ve Sekmeler tek düğme oldu** (adanın sağında, iki çizgi). Açtığı panelde yan yana kayan dört sayfa: Alanlar · Sekmeler · Kısayollar · Kontroller. Altında hep Yeni sekme ve Yeni alan. Alan seçince Sekmeler'e kayar; son sayfa saklanır (`zation-panel`).
- **Çubuk:** `[kısayollar] [↻ ad × ≡] [okların işi ‹ ›] [Boyut Sabitle Böl Yan menü]`.
- **Kısayollar** (`Kisayollar.tsx`): açılıp kapanan bölümler; Kapatılanlar yeni. Kutu boşken de aynı liste, üstünde Açık sekmeler ile. Kutunun bölüm düğmeleri kalktı.
- **Kontroller:** komut listesi (⇧⌘P burayı açar). Sayfa işlemleri, Şeridi düzenle ve Hesap ayarları aynı sayfanın içinde açılır. Öndeki uygulamanın hangi kısayollarının çubukta duracağı artık Şeridi düzenle'de seçilir.
- **Oklar:** fare okun üstünde bekleyince o yöne ilerler (0,9 sn'de bir), uçta durur; sitenin geçmişinde beklemek bir şey yapmaz. Okların işi düğmesi basınca üç seçenek açar, bekleyince değişir.
- **Dosyalar:** `Panel.tsx`, `Kisayollar.tsx`, `Sonuclar.tsx` (seçilebilir liste ve kısayol verme), `sayfalar.ts` (öndeki şeyin komutları).

### Güncelleme: her parça bölüm, bütün işlevler tek listede, gizli alan

- **Çubuk:** `[kısayollar] [(↻ ad ×) liste] [‹ ›] [Boyut Sabitle Böl Yan menü]`. Yenile, ad ve kapat tek parça (`.kb-parca`); ikonlar yalnız fare parçanın içindeyken çıkar. Okların işi düğmesi kalktı: liste düğmesi okların işinin ikonunu taşır, üstünde 2 sn bekleyince değişir ve panel o işin bölümünde açılır (sekme → Sekmeler, alan → Alanlar, uygulama içi → Kontroller). Değişmediyse son bölümde açılır.
- **Bölümler** (`bolumler.ts`, içerikleri `Kisayollar.tsx`): Alanlar, Sekmeler, Geçmiş, Kontroller… hepsi aynı türden. Her biri Kısayollar'da başlık olarak durur; Paneli düzenle'den alt satıra konur, sıralanır. Alt satırda olmayan bölüm açılınca geçici sekme olur. Yeni satırına ne geleceği de oradan (en çok 6).
- **Bütün işlevler** (`komut.ts`): Kontroller açılır gruplarla hepsini gösterir; o an çalışmayan soluk durur, kısayol tuşu yine verilebilir. "Sekme kontrolleri" ve "Sayfa kontrolleri" aynı listenin parçaları. Yeni işlev eklemek için tek yer burası; İngilizce karşılıkları `ARA`.
- **Arama** (`ara.ts`, `esles.ts`): panel ve kutu aynı aramayı kullanır; Türkçe işaret ve kelime sırası fark etmez, İngilizcesi de bulur ("find in page"). Kutu sade: açık sekmeler, Genel, Sık kullanılanlar.
- **Sayfada bul** (⌘F, `Bul.tsx`): adanın yerine geçer, sayfa görünür kalır. Bizim sayfalarda ve notlarda her yerde, sitelerde Mac uygulamasında. **Okuma modu** ve **Yazdır / PDF** (⌘P) sitelerde yalnız Mac uygulamasında (`web_is`; işler Rust'taki hazır listeden, arayüz serbest kod yollayamaz).
- **Geçmiş ve İndirilenler** (`izler.ts`, `Izler.tsx`): bu bilgisayarda saklanır, gizli sekmeler yazılmaz. İndirme yalnız Mac uygulamasında; basınca Finder'da gösterir.
- **Gizli alan** (`Alan.gizli`): içindeki siteler ayrı oturumla açılır, geçmişe düşmez, kapanınca saklanmaz. Alan satırındaki gizli ikonuyla açılıp kapanır; değişince siteler yeniden yüklenir. Notlar ve Mac uygulamaları etkilenmez.

### Güncelleme: solda uygulama kontrolleri, seçilen geçişler, tek tek yanan ikonlar

- **Çubuk:** `[kısayollar] [uygulama ↻ ad × liste] [‹ ›]`. Solda uygulamanın görünümü, sağda sekme ve alan geçişi. Sağdaki Boyut, Sabitle, Böl, Yan menü dörtlüsü çubuktan kalktı; istenirse Şeridi düzenle'den tek tek geri konur (`sagda`).
- **Uygulama kontrolleri** (`UygPanel.tsx`): altta dört düğme (Boyut, Sabitle, Böl, Yan menü; bastıkça değişir, altında hâli yazar), üstünde öndeki uygulamanın komutları. Hepsi Kontroller'de de var.
- **Geçişler** (`oklar`): liste düğmesinde bekleyince hangilerinin arasında dönüleceği Paneli düzenle'nin en üstünde seçilir: Sekmeler, Uygulama içi, Alanlar, Sık kullanılanlar. Sık kullanılanlarda oklar yalnız basınca ilerler.
- **Basılan yere açılma:** panelin Sekme düğmesi (`data-ilk`) liste düğmesinin tam üstüne, Boyut da uygulama düğmesinin tam üstüne gelir; aynı yere ikinci basış onu çalıştırır. Ekran kenarında kayabilir.
- **Yeni sekmenin yeri** (`ay.yer`): Sağına, Soluna, En sona. Kontroller'de Kabuk ayarları grubunda ve Şeridi düzenle'de.
- **Hover:** yenile ve çarpı fare parçanın içindeyken birlikte belirir, yalnız üstünde durulan yanar. Bölüm satırı listelerle aynı görünümde: seçili koyu, ötekiler soluk.

### Güncelleme: sol üstte pencere düğmeleri, ortada Sekme, eşit aralıklar

- **Pencere düğmeleri:** çubuk alttayken Mac'in kendi düğmeleri de sol üstte belirir (`isiklari_ortala`, `isik_alani`): pencere kenarı ile sekme arasındaki 20'lik boşlukta, çubuğun solundaki takımla aynı sütunda ve boyda. Sayfanın üstüne binmez. Çubuk üstteyken yalnız çubuktakiler.
- **Yeni satırı:** Alan · Sekme · Terminal. Sekme hep ortada, panel liste düğmesine ortalanır. Not kalktı; Paneli düzenle'den eklenir.
- **Tümünü küçült / Tümünü aç:** Kısayollar'ın ve Kontroller'in ilk satırı (`katlaYaz`).
- **Uygulama kontrolleri sade:** arama ve "Kısayol ver / Çalıştır" yok, hiçbir satır seçili başlamaz (`sade`). Tuş vermek Kontroller'de.
- **Alan seçince** liste düğmesinin ikonu ve oklar da Sekmeler'e döner.
- **Aralık:** panelin içinde tek değer (4), bölüm başlıklarının hepsi 40. **Hover** yarı yarıya hafif (`--hov`, %6); seçili olan eskisi gibi (`--soft`, %12).
- **Hazır ayarlar** değişince eski kayıt bir kez yenilenir (`surum`); elle seçilen bir daha değişmez.

### Güncelleme: tek menü, altta bölüm ikonları

- **Beş bölüm, altta ikon olarak:** Alanlar · Sekmeler · Yeni sekme · Bu sekme · Kontroller (`Panel.tsx`, `bolumler.ts`). Üstteki yazılı satır ve ayrı Yeni satırı kalktı. Panelin boyu sabit (580), her bölümün başlığı var.
- **Kısayollar yok.** Bir şey açan her liste Yeni sekme'de (`YeniSekme.tsx`, eski `Kisayollar.tsx`), bir şey yapan her işlev Kontroller'de. ⌘T de Yeni sekme'yi açar.
- **Yenisini aç:** Alanlar'ın ve Sekmeler'in altında, bölüm ikonlarının hemen üstünde.
- **Kontroller:** gruplar kendi içinde bölümlü (`ALTLAR`, `dizAlt`). Yeni işlevler: sayfada geri ve ileri, paylaş, QR kodu, sorun bildir, alana git. "Kısayol ver / Çalıştır" yalnız burada, başlığın sağında. Arama bu listeyi süzer, son satır aynı yazıyı her yerde arar.
- **Bu sekme:** öndeki şeyle ilgili ve o an işe yarayan işlevler.
- **Klavye:** ← → bölüm, ↑ ↓ satır (ızgarada kutucuk), ↩ aç, yazmak arar, Esc siler sonra kapatır.
- **Tek satır stili:** grup başlıkları, sekmeler ve ayarlar aynı ölçüde (44, 17); grubun içi girintili.
- **Paneli düzenle:** geçiş düğmesi, alttaki ikonlar (en çok 7), Yeni sekme'de ne dursun; ikisi de sürüklenerek sıralanır. Eski kayıt bir kez çevrilir (`surum: 3`).

### Güncelleme: arama, sekmeler ve kontroller tek menüde

- **Ayrı arama kutusu yok.** Ada basınca (⌘K) ad yazı alanına döner ve menü onun üstünde, aynı genişlikte açılır (`Panel.tsx`, `adada`). Alanda sayfanın adresi ya da uygulamanın adı seçili durur; yazılan adres o sekmede açılır.
- **Yeni sekme, Sekmeler'in içinde** (`Sekmeler.tsx`, eski `YeniSekme.tsx`): üstte yeni aç satırı, açık sekmeler, altında öteki listeler sekme satırının görünümünde. Alttaki ikonlar dört tane. Eski kayıt bir kez çevrilir (`surum: 4`).
- **Açılan her şey de komut** (`ogeler.ts`): sekmeler, siteler, projeler, uygulamalar, geçmiş, indirilenler, kapatılanlar Kontroller'de listelenir, aranır, tuş alır. Arama (`ara.ts`) yalnız bu listeden okur.
- **Tuşlar:** ⌘1 … ⌘9 sekmeler; ⇧↩ "Burada aç". Her boya (Küçük, Orta, Geniş, En geniş) ayrı tuş verilebilir.
- **Bu sekme** yalnız bu sayfanın işlevleri, altında Boyut · Sabitle · Böl · Yan menü. Soldaki menü (`UygPanel.tsx`) aynı.
- **Hesap:** dört satır doğrudan grubun altında (henüz örnek). Grup içleri girintisiz.
- **Hover:** menü farenin altında açılınca, fare oynayana kadar ikon yanmaz.

### Güncelleme: gerçekten tek menü, ayrılmış kontroller

- **Tek yer, tek boy.** Liste düğmesi de ad da aynı menüyü adanın üstünde, onunla aynı genişlikte açar. `Panel.tsx`'te ikinci biçim (`adada`) kalmadı.
- **Başlık satırı yok.** Bölümün adı alttaki ikonda yazıyor. Grup başlıkları kaydırırken üstte kalır (`.kb-yapis`), düzenle ve görünüm düğmeleri yanlarında.
- **Görünüm** her liste için ayrı: satır ya da ikon (`kabuk.ts` `gor`).
- **Yeni sekme ve Yeni alan** listelerinin son satırı; kenarlarındaki ikonlar terminal, not, gizli.
- **Kontroller** (`komut.ts` `GRUPLAR`): Yönet, Aç, Ayarla. "Sekme" şeritte duran şey, "Tarayıcı" içindeki sayfa. Açık sekmeler ve alanlar kendi gruplarında; listelerin içindekiler burada tekrar etmez, liste tek satırdır.
- **⌘↩ her satırda** kısayol verir (`kayit.ts`, satırlarda `data-kom`); menünün üstünde yazar.
- **⌘T** yazı alanını boş açar, yazılan yeni sekmede açılır. "Yeni sekme" boş sekmedir.

### Güncelleme: pencere, uygulama alanı, sekme; Düzenle kipi

- **Adlar ayrıldı.** Şeritte duran her şey **pencere**, toplandıkları yer **uygulama alanı**, **sekme** yalnız tarayıcının içi. Kod kimlikleri eski kaldı (`sekme/1`, bölüm `sekme`), kayıtlı kısayollar bozulmaz.
- **Alan ve pencereler tek listede** (`Alanlar.tsx`, ortak grup `Liste.tsx`). Alttaki Alanlar ikonu kalktı: Pencereler, Bu pencere, Kontroller.
- **Kontroller kısımlara ayrıldı** (`komut.ts` `ANA_KISIM`, `WEB_KISIM`, `AYAR_KISIM`; listelerin işlevleri `bolumler.ts` `listeIslev`). Tarayıcıyla ilgili her şey tek başlık altında. Yeni: pencereyi önceki / sonraki alana taşı.
- **Düzenle kipi** (`kayit.ts` `DuzenKip`): satıra basmak çalıştırmaz, tuş verir. Esc ya da Bitti kapatır.
- **Zemin yok:** üstte kalan başlığın altına giren satırlar kırpılır (`Panel.tsx` `kirp`). Alttaki seçili ikon yalnız koyulaşır.
- Yapılmadı: bir tarayıcı penceresinin içinde birden çok sekme.

### Güncelleme: genel, tarayıcı, hesap ayrımı; tarayıcının eksikleri

- **Ayrım** (`bolumler.ts` `webMi`): okuma listesi ve indirilenler geneldir, sık kullanılanlar ve geçmiş tarayıcının. "Genel" listesinin adı Ana sayfa; yeni pencerede de ilk yer odur (doluysa).
- **Tarayıcıya gelenler** (`veri.ts`, `src-tauri/src/veri.rs`): sayfayı kaydet (`.webarchive`), sayfanın resmini kaydet (görünen kısım, PNG), önbelleksiz yenile, geliştirici araçları, Markdown bağlantısı, açık siteleri sık kullanılanlara ekle, HTML dosyasından yer işareti aktarma, göz atma verilerini sil.
- **Silme:** geçmişte zaman seçilir; çerez ve önbellek bütün zamanlar içindir. Arayüzün kendi kayıtları da aynı WebKit deposunda durduğu için yalnız adında nokta olan sitelerin kaydı silinir (`site_mi`). Türleri toptan silen çağrı kullanılmaz.
- **Profiller** (`profil.ts`, `Ekranlar.tsx`): her profilin çerezleri ve girişleri ayrı (macOS 14+). Seçim yeni açılan siteler içindir, pencere açıldığı profilde kalır. Geçmiş ve sık kullanılanlar ortaktır.
- **Genele gelenler:** pencereye ad ver (`Pane.ad`), pencere ara, ana sayfaya ekle (Mac uygulamaları dahil), ekran görüntüsü ve şifreler (Mac'in kendi uygulamalarını açar, ek izin istemez), Zation'dan çık.
- **Düzeltildi:** gizli bir siteden yeni pencerede açılan bağlantı da gizli açılır, aynı profilde kalır.
- `src-tauri/tests/webkit.rs`: kaydetme ve silmeyi geçici bir profilde gerçekten dener (`cargo test`).

### Güncelleme: alana tema, ikon ve şifre; listelerin yeri; tek menü

- **Alana özel tema** (`tema.ts`, `Alan.tema`; ayar `alanTema`): açıkken alanın düzenlemesinde tema sırası çıkar. Alanın teması varken Görünüm'deki stil ayarları o alanı değiştirir.
- **Alanın ikonu** (`Alan.ikon`), düzenlemede 21 seçenek.
- **Şifre iste** (`Alan.kilitli`, `Kilit.tsx`, `src-tauri/src/kilit.rs`): gizliden ayrı. Arayüz `gorunenDurum` ile kilitli alanların içini hiç görmez; kilitliyken istenen iş kilit açılınca yapılır. Şifreli alanda gezilenler geçmişe, kapatılanlar Kapatılanlar'a düşmez. Kilidi Mac sorar, şifre bize gelmez. Diskteki kayıt şifrelenmez. Tarayıcı önizlemesinde şifre sorulmaz, doğrudan açılır.
- **Nerede görünsün** (`YerGrup.yer`): her yer imi grubu Tarayıcıda, Genelde ya da İkisinde. `webMi` kalktı.
- **Arayüzü yakınlaştır** (`KabukAyar.yakin`, `arayuzYakin`): %80-150. Mac'te görünümün kendisi, tarayıcıda CSS `zoom` ile büyür. Sitelerin yakınlığı ayrıdır; yerleşim ölçüleri `arayuzOlcek` ile çevrilir.
- **İki çizgi** artık aynı menüyü Bu pencere bölümünde açar. `UygPanel.tsx` silindi; Boyut, Sabitle, Böl, Yan menü yazılı satır oldu.

### Güncelleme: birden çok kısayol, iki kez basma, Kontroller iki parça

- **Üst satır kalktı.** Gruplarda ok ikonu yok, sayı duruyor. Bulunulan alan menü açılınca ve alan değişince açılır (`Alanlar.tsx`).
- **Kısayollar** (`tus.ts`): komut başına dizi (`Harita = Record<string, Tus[]>`); eski tekli kayıt `tusOku` ile çevrilir. Türler: tuş, `Fare<düğme>`, `cift:<ikon>` (`data-cift`). Varsayılan: Pencereler ve Kontroller ×2 `menu-katla`, liste ×2 `bos`.
- **Kısayol verme** (`kayit.ts`): tuşa, fare düğmesine ya da bir ikona iki kez basılır. Üstteki satırda her kısayol tek tek kaldırılır; ⌫ sonuncuyu siler.
- **Kontroller:** önce listeler ("Aç"), sonra İşlevler ve Ayarlar. Aradaki başlık (`.kb-ara2`) altta ve üstte yapışır; üstündeki satırları `kirp` keser.
- **Alttaki sıra:** solda Bu pencere, ortada Pencereler, sağda Kontroller; alta eklenen listeler Kontroller'den önce durur (`surum: 5`, `anaSira`).
- **Tek hiza:** menünün bütün satırlarında ikon 12-30, yazı 42'den başlar. Menüdeki pencere satırında önizleme yerine ikon (`SekmeSatir sade`).

### Güncelleme: ayrı listeler, 1-9 kısayolları, projenin sayfaları

- **Bölümler** (`bolumler.ts`): `takim` ile Projeler ve Mac başlıkları. Her proje `proje:<takım>:<proje>`; sayfaları `is/<takım>/proj/<proje>/<sıra>` komutları (`projSayfa` eylemi). `uyg` artık yalnız Mac uygulamaları.
- **Genel liste** (`genel`, `GenelDuzen`): anahtara proje sayfası eklendi (`kisa:proj:<proje>:<takım>:<sıra>`).
- **1-9** (`tus.ts` `dokuz`): `sekme/n` ⌘, `alan/n` ⌃, `site/n` ⌥⌘. `tusVer` kısayolu kimden aldığını döner, menüde yazar.
- **Soldaki ikonlar** (`SolDuzen`, `sol:<uygKey>` ekranı): sayfalar ve işler (`sayfalar.ts` `isler`). Yapıştır başka adresteki bir çerçevenin (canlı Board) içine yazamaz.
- **Alanın arka planı** alan düzenlemesinde hep görünür; seçmek `alanTema` ayarını da açar. Kontroller'de "Bu alanın arka planı".
- **Boşluk:** panelin kenarı her yanda 8.

### Güncelleme: sade menü, tek Ayarlar, seçenek grupları

- **Kısımlar** (`komut.ts` `ANA_KISIM`, `WEB_KISIM`, `AYAR`): ayarların hepsi `grup: AYAR`, içindeki başlıklar `ALTLAR`'da. 1-9 satırları `Kontroller.tsx` `SIRALI` ile kendi kısmında.
- **Seçenekler** (`komut.ts` `secenekler`): `boyut/n`, `bol/yan`, `stil/0` gibi; `secenek` üst komutun kimliği. Arama (`ara.ts`) hepsini birlikte gösterir, ↩ yazılana uyanı seçer. `yapis` ve `menu` eylemleri doğrudan değer de alır (`v`).
- **Kapatılanlar** (`model.ts` `tazeKapali`, `KAPALI_GUN`): pencere `kapandi` zamanını taşır; süresi dolan açılışta, kapatınca ve on dakikada bir düşer. Ekranı `d-kapali`.
- **Projeler** (`data.ts`): Pin, Dizgi, Zation; "Deneme ekranı" kalktı. Bölümün içindeki ekranlar da listede (`is/<takım>/proj/<proje>/<bölüm>/<sıra>`, pencerede `pa`). İçerikler örnektir.
- **Satır düzeni** (`Liste.tsx` `TusHucre`): artı ve kısayollar değerin solunda. "İşlevler" başlığı yalnız geçilince üstte sabitlenir.

### Güncelleme: üç düğme, tek satır kalıbı, iki ölçü

- `Kabuk.tsx` `bolumAc`: iki çizgi `sayfak`, ad ve ⌘K `sekme`, sağdaki ikon `kontrol`. Son kalınan bölüm artık saklanmaz.
- `Liste.tsx` `Satir`: menüdeki bütün listelerin satırı (ikon, ad, kısayollar, değer, düğmeler). Menüde `sl-*` kalıbı kalktı; yalnız şeridin Liste görünümü kullanır.
- `kabuk.css` sonundaki "ÖLÇÜLER": çubuk 44/20/17, menü ve pencerelerin içi 36/18/15. Yeni bir boy eklemek yerine bunlar kullanılır.

### Güncelleme: iki katmanlı menü, ortak listeler

- `komut.ts` `ALTLAR` + `bolumle`: her kısmın bölümleri (ad, ikon, komutlar). Komutun yeri yalnız buradan değişir. `KISA`: ikili ızgaradaki kısa adlar.
- `Kontroller.tsx`: `BuPencere` (sabit Pencere ve Yerleşim, sonra ötekiler; görünüm `kabuk.gor['bp:<başlık>']`) ve `Kontroller`. İkisi de `Liste.tsx` `KomSatir` kullanır; `Sonuclar.tsx` artık yalnız arama.
- `Sekmeler.tsx` `useListeler` / `Listeler`: iki menünün ortak listeleri, açık olanlar da ortak.
- `Liste.tsx` `Grup`: açılan satır. Kalın başlık ve başlık ikonu kalıbı kalktı.
- `Kabuk.tsx`: sağdaki ikon tek basışta yeni pencere; `cift:liste` kısayolu kalktı, eski kayıttan düşer.
- `tema.ts`: Deniz, Orman, Gül arka planları (sona eklendi, eski kısayol sıraları bozulmaz).

### Güncelleme: tek menü (Bu pencere, Tümü)

- `bolumler.ts`: `kontrol` bölümü kalktı, `sekme` bölümünün adı Tümü. Eski kayıttaki `kontrol` yok sayılır.
- `Sekmeler.tsx` `Tumu`: `Alanlar`, `Listeler`, `Kontroller` alt alta. `Kontroller.tsx` artık listelerin alt yarısıdır.
- `in.ts` `islevlereIn`: İşlevler başlığına iner (baştaki ikon ve ⌘⇧P). `Kabuk.tsx` `islev` sayısı artınca `Panel.tsx` iner, artı değilse menü baştan açılır.
- `tus.ts`: `cift:kontrol` kalktı, eski kayıttan düşer.

### Güncelleme: üstte üç düğme, kapalı gruplar

- `Panel.tsx`: düğmeler en üstte. Ayarlar ayrı bir bölüm değildir, `islevlereIn` ile Tümü'nün işlevlerine iner; hangisinin yanacağı kaydırma yerinden okunur (`yerBak`).
- `Liste.tsx` `Grup`: ikonsuz, içi aynı hizada; `isaret` okun solunda (alanın arka planı).
- `bolumler.ts`: `arac` listesi kalktı, yerine Projeler'de `arac:st` (Stüdyo) ve `arac:at` (Atölye).
- `Kontroller.tsx`: her kısım ve ayarların her bölümü tek kapalı grup (`kg:` anahtarları). `yeniyer`, `yuvala` Pencere'ye, `gizli-sifre` Uygulama alanları'na geçti.

### Güncelleme: küçük ikonlar, çizgiler, kullanıcının sırası

- `menu.ts` (saf, testli): Tümü'deki grupların ve çizgilerin sırası. `kabuk.menu` boşsa hazır düzen; `kabuk.basliklar` adlı çizgiler. Gizlenenler yine `yenisiz`.
- `tutamak.tsx`: sürükleyip sıralama (`useTutamak`, `Tutamak`), kenarda kendi kayar.
- `Sekmeler.tsx` `Tumu`: bütün gruplar tek dizide. İlk işlevden sonrası `.kb-islevler` içindedir, `islevlereIn` oraya iner.
- `Liste.tsx` `Grup`: `uc` sağ kenardaki ikon (alanda kendi arka planı), `duz` Düzenle'deki tutamak ve düğmeler. `Gorunum` `sira` ile üç görünüm arasında döner.
- `Kontroller.tsx`: `islevGruplari` + `IslevIci`; `Kontroller` bileşeni ve "İşlevler ve ayarlar" başlığı kalktı.
- `tus.ts`: `sekme/*` gibi kimlik dokuzunu birden anlatır (`tusGoster`, `dokuzEkle`).
- `bolumler.ts` `alanAnahtar`: tek anahtar, birkaç alan birden açık kalabilir.
- Ölçüler: ikon 20, yazı 17, değer 15, küçük yazı 13; satır çubukta 44, menüde 42, pencerelerin içinde 36.

### Güncelleme: dört sayfa (Bu pencere, Yerler, İşlevler, Ayarlar)

- `bolumler.ts`: `sekme` bölümünün adı Yerler; yeni `islev` ve `ayar` sayfaları. Üçü de kaldırılamaz.
- `Sekmeler.tsx` `Gruplar`: üç sayfanın ortak kalıbı. Sıraları ayrı: `kabuk.menu` (Yerler), `menuI`, `menuA`; çizgi adları Yerler dışında `<sayfa>/<çizgi>` anahtarıyla.
- `komut.ts`: `AYAR_GRUP` ayar gruplarını bölümlerden kurar (Görünüm = Tema + Çubuk + Menü). `yeniyer`, `yuvala`, `gizli-sifre`, `solda` Ayarlar'a; `web/aktar`, `web/sil` Tarayıcı'nın `Veriler` bölümüne geçti. `komutlar` komutu kalktı, ⌘⇧P artık `b:islev`.
- `Panel.tsx`: sol üstte sayfanın adı ve genel görünüm düğmesi (`gor.bp`, `gor.yer`). Düzenle bulunulan sayfada açılır, kaydırmaz. `in.ts` kalktı.
- `Liste.tsx` `Grup`: `uc` yoksa adın yanında küçük ok.

### Güncelleme: iki sayfa, sol üstte seçici

- `bolumler.ts`: sayfalar `sekme` (Yerler) ve `sayfak` (Kontroller); `islev` ve `ayar` kalktı. `mac` listesinin adı Bilgisayar, listelerin başında.
- `komut.ts` `GRUPLAR`: Kontroller'in grupları, kısımların bölümlerinden kurulur. `bos` (Yeni pencere) artık `ekran('yeni')`; `islevler` (⌘⇧P) `ekran('gruplar')`. Yeni ayarlar: `yeni-kisa`, `arti-alan`.
- `Kabuk.tsx`: `grup` (öne alınan grup; iki çizgiyle açılınca `ILK_GRUP`) ve `asagi` (Yeni pencere: her basışta artar, `Panel.tsx` Yerler'i `.kb-listeler`e indirir). `yeniAc` boş pencere açmaz.
- `Panel.tsx`: sol üstte `.kb-yerad` seçici. Alanların listesi açıldığı andaki `asagi` ile tutulur (`al`), Yeni pencere onu kendiliğinden kapatır.
- `Alanlar.tsx`: `liste` yoksa bulunulan alanın pencereleri, varsa alanların listesi. `AlanIsaret` başlıkta da kullanılır.
- `Kontroller.tsx`: `islevGruplari` + `GrupIci` (grubun içi açık açık); `BuPencere` ve `IslevIci` kalktı. `Sekmeler.tsx` `Kontrol`: seçili grubun içi ve altında grupların listesi.

### Güncelleme: kaymayan Düzenle, Projeler grubu, Alanları düzenle

- `Sekmeler.tsx` `Gruplar`: `ACIK` kendiliğinden açık gruplar (`kb-kap:` anahtarı, listedeyse kapalı). `projeler()` bütün projeleri tek grupta gösterir (`bolumler.ts` `PROJE_GRUBU`, seçili `kabuk.proje`). Düzenle'de tutamak ve göz sağda (`duzOf`); çizgi basılınca açılır (`cizgiAcik`); sonda "Çizgi ekle". `cizgiEkle` kalktı.
- `Kontrol`: ya grupların listesi ya seçilen grubun içi.
- `Kontroller.tsx` `GrupIci`: Düzenle'de görünüm değişmez; seçenekler sonda ayrı bölüm.
- `Alanlar.tsx`: Yeni pencere ve `YENI` komutları `OgeListe` ile, pencerelerle aynı görünümde. `alanDuzen`: kalem yalnız "Alanları düzenle" açıkken.
- `Liste.tsx` `OgeListe`: `ekran` açan şey menüyü kapatmaz.
- `Panel.tsx`: sağ üstte Görünüm ikonu (soluk olabilir, yeri sabit); artı ve Düzenle'nin üst satırı kalktı. `arti-alan` ayarı kalktı.
- `mac` listesi "Bilgisayarda açık", `uyg` "Bilgisayar uygulamaları".

### Güncelleme: tek liste, listelerin tamamı Kontroller'de

- `Kabuk.tsx` `panelAc`: ana sayfa olmayan bir bölüm (liste, proje) artık `sayfak` sayfasında `grup = <liste kimliği>` ile açılır; `b:` alt ekranı üretilmez. `listede` buna göre hesaplanır.
- `Sekmeler.tsx`: `kumeOf` Yerler'i tek küme verir (mac, Projeler, listeler, uyg); Kontroller'de grupların ardından listeler ve projeler. `ListeTam`: listenin tamamı, üstte işlemleri. Yerler'de `sinir` (6 / 8) ve `tamami` satırı; Projeler'de yalnız üst sayfalar (`!k.ic`).
- `Panel.tsx`: sol üstteki ad ikonsuz ve oksuz; `grupListe` açıkken sağ üstteki Görünüm o listeyi çevirir.
- `kabuk.yeniEk` (hazırda `['terminal']`) ve `komut.ts` `YENI_EK`: Yeni pencere'nin altındaki öteki yeniler, her biri ayrı ayar (`yeni-ek/<komut>`). `yeniKisa` kalktı. Sürüm 9: `menu` ve `menuI` bir kez sıfırlanır.
- `kabuk.css`: alan düzenleme formu aynı hizada, ad satırı yanmaz.

### Güncelleme: Yeni pencere seçimi, Terminal listesi, sağ tık

- `Kabuk.tsx` `bos` artık `Panel`'e `yeni` olarak iner (`Secici.yeni`): `Alanlar.tsx` Yeni pencere'yi kalın, `SekmeListesi secisiz` öndeki pencereyi normal yazar. `bos` komutunun hazır kısayolu ⌘N.
- `Panel.tsx`: listelere inme `useEffect` + zamanlayıcıyla; menü o an açıldıysa 280 ms bekler. Kalem yerine `.kb-kisaip` (⌘↩ işareti, Düzenle'yi açar).
- `bolumler.ts` `term` listesi; içi `Sekmeler.tsx` `ogeOf`'ta: `terminal` komutu ve alandaki açık terminaller. `yeniEk` ayarı ve `YENI_EK` kalktı.
- `Ust.tsx` `SekmeSatir`: menüdeki pencere satırında sağ tık `CtxMenu`'yü açar (`.ctx` kabuğun menüsünün üstünde, tıklaması menüyü kapatmaz).
- `Alanlar.tsx`: alan satırı `Satir`, ikonu solda. `Kontroller.tsx` `GrupIci`: bölüm başına görünüm düğmesi yok, `gor.bp` tek kaynak.

### Güncelleme: Görünüm düğmesi kaydırılan bölümü yönetir

- `Panel.tsx` `yerde` + `yerBak`: Yerler'de menünün üstündeki bölüm (`'sekme'` ya da `Grup`'un `data-gid`'i); kaydırınca ve tıklayınca güncellenir. `gorHepsi` yalnız onu çevirir; `gor.yer` kullanılmıyor.
- `Liste.tsx` `Grup` `gid`. `Sekmeler.tsx`: listelerin fareyle gelen görünüm düğmesi kalktı.

### Güncelleme: Hepsi, sağ tık, klasörler

- `Sekmeler.tsx` `Hepsi`: `Alanlar liste` + `Gruplar sayfa="sayfak"`; iki sayfada da aynı. `Panel.tsx` `hepsiAcik` / `hepsiBas` / `kalinan` (kalınan yer), `Secici` buna göre değişti. `grup === null` de Hepsi demektir (⌘⇧P).
- `Panel.tsx`: yapışan başlıklar (`kirp`, sticky `.kb-yapis`) kalktı. `yerBak` bakılan çizgiyi sona yaklaşınca aşağı indirir, son listelere de sıra gelir. Alt ekranların geri düğmesi `.kb-yerad` içinde.
- `ogemenu.ts` `useOgeMenu`: açılan şeylerin sağ tık menüsü; `ortam.ts` `Menu` `{ t: 'liste', l: MenuOge[] }`. `Komut.pane` varsa pencerenin menüsü açılır. Kendi menüsü olmayan `data-kom` satırlarına `Panel.tsx` `sagTik` bakar.
- `YerListe.tsx`: klasörlü site listesi (`YerListe`) ve sade düzenleme (`YerDuzen`, ekran `d-yer:<liste>`). `yerimi.ts`: `klasorler`, `YerImi.kl`, `sirala` (testli). Eski düzenleyici `d-site` yalnız Ayarlar › Listeler'den açılır.
- `Sekmeler.tsx` `tamlar`: Tamamını göster yerinde açar. `mac` ve `uyg` yalnız `masaustu`'nde; `uyg` Yerler'de ayrı liste değil. Sürüm 10: `menu` bir kez sıfırlanır.

### Güncelleme: liste ayarları (Suite'ten), site öndeyken kısayollar

- `listeayar.ts` (saf, testli): `ListeAyar` (grup, baslik, cizgi, sinir, gizli, sira), `ayarOf`, `diz`, `grupAdi`, `parcala`. Saklandığı yer `kabuk.liste[<liste>]`.
- `ListeDuzen.tsx`: her listenin ortak düzenleme ekranı, `d-liste:<liste>`. Eski `d-arac`, `d-genel`, `d-kapali`, `d-yer:` ekranları ve `duzenEkran` kalktı. `Sekmeler.tsx`: `gosterilen` + `Parcali`.
- `ogeler.ts`: alanın araçları artık `s.firms`'ten (sonradan açılanlar da). Aracı listeden gizlemek `tt` değil `liste.gizli`: penceresi kapanmaz.
- Yerler'den gizlenen liste (`yenisiz`) Hepsi'nde görünür. Adlar: boş sekme "Boş pencere", proje penceresinin yanında açık sayfası, öndeki uygulamanın grubu "<ad> işlevleri".
- `src-tauri/src/tus.rs`: `TaoApp sendEvent:` sarılır; odak bir site görünümündeyse ve tuş `tus_bagli` listesindeyse `tus-olay` olarak arayüze gider. `yerli.ts` `tuslariBildir`, `tuslariDinle`, `arayuzOdak`. Olay türü `msg_send![ev, type]` ile sorulur (`r#type` yanlış seçici üretir ve her olayda istisna atar).
- Geçişler `kabuk.css` sonunda: `.kb-icerik`, `.kb-gel`, `.ctx`; hareketi azalt açıksa kapalı.

### Güncelleme: tek liste üç kat, klavye, renk kuralı

- `Panel.tsx`: `kol` (0 Hepsi, 1 içi, 2 `alt`), `.kb-kolon-ic` `--kay` ile kayar; görünmeyen kat `inert`. Kapanan kat `sonAlt` ile kayıp gidene kadar çizili. Klavye: `gir`, `cik`, `dur` (`data-oda` işareti), `kolonaGec`; panelde `klavye` sınıfı fare zeminlerini kapatır. `bakilan`: geçmeden bakılan alan (`Alanlar.tsx` `AlanOnizle`).
- `Ic.tsx` `KomutIci`: `alt = ic:<kimlik>`; pencere `ic:@<pencere>` ile anılır (sıra değişse de aynısı). `ogemenu.ts`: `pencereIsleri`, `ogeIsleri`, `EKLER` (listenin kendi işleri); sağ tık menüsü (`CtxMenu.tsx`) aynı listeleri kullanır.
- `kabuk.css` "RENK KURALI": `--yz-bas`, `--yz-duz`, `--hov`, `--soft`. Yeni bir satıra renk yazmak yerine bu dört durumdan biri kullanılır.
- `tus.ts` `tusKod`: harfte `e.key`, ötekilerde `e.code` (testli). `src-tauri/src/tus.rs` henüz yalnız tuşun yerine bakıyor.
- Bu turda Mac uygulaması derlenmedi.

### Güncelleme: altına aç / sayfasına gir, dört başlıklı Hepsi, renk

- `Sekmeler.tsx`: Hepsi `BASLIKLAR` (Projeler, Listeler, Kontroller, Ayarlar) altında; anahtarlar `hp:`. Satır altına açar, `Grup` `ucBas` (sağdaki ikon) sayfasına girer. `ListeTam` kalktı; listenin düzenle düğmesi `Panel.tsx` üst satırında (`listeSayfa`).
- `Panel.tsx`: `yol` iç içe girilen `alt`'ları tutar, `izler` girilen satırları. `gir` (→), `cik` (←), `donus` (geri ve satıra dön), `gorunsun` (altına açılan görünür kalsın). Üst ikonlara ↑ ile geçilir.
- `Kontroller.tsx` `GrupIci`: seçenekler satırın altına (`sec:<komut>` anahtarı, `data-sahip`).
- `ogemenu.ts` işlerinde `kisa`: `Ic.tsx` `Isler` bunları dörtlü ikon yapar.
- `kabuk.css` RENK KURALI yeniden yazıldı: seçili zeminsiz ve tam ton, kalın yazı yok. Bu turda da Mac uygulaması derlenmedi.

### Güncelleme: üç sayfalı menü (Yap · Pencereler · Aç)

- `bolumler.ts` `SAYFALAR = ['sayfak','sekme','ac']`: çubuktaki üç düğmeyle aynı sıra. Hepsi ve dört başlığı, üstteki ek ikonlar (`altta`) kalktı.
- `Panel.tsx`: içte üç sayfa (`data-k` 0-2), üste gelen sayfa `data-k` 3 (`UST`). `gec()` Tab, yana kaydırma ve ← için tek yol. `PanelAlt`'a `g:` (kontrol grubu) ve `alan:` eklendi.
- `Alanlar.tsx`: `AlanSeridi`, `Pencereler`, `AlanSayfa`. `Sekmeler.tsx`: `Yap`, `Ac`, `GrupSayfa`.
- (Kalktı) `durum.ts` `sonYaz` / `useSon`: son açılanlar. Yerine son kapatılanlar.
- `kabuk.ts` sürüm 11: `gorOf` hazır görünümü verir (Genel liste ikon). Eski menü sırası bir kez sıfırlanır.
- `islevler` komutu yerine `b:sayfak`; eski kayıttaki kısayolu ona taşınır.
- Mac uygulaması bu sürümle derlenmedi. `src-tauri/src/tus.rs` klavye dizilimine henüz uymuyor.

### Güncelleme: öndeki pencereyi değiştirmek, boş ekran

- `kayit.ts` `OndeKip`: seçilen `burada` (öndeki pencere) mı `go` (yeni pencere) mu çalışır. Kabuk'ta `yeni = sayfa === 'ac'`; `useSonuclar`'da `onde`.
- `model.ts` `yerine`: yerinden giden pencere `kapali`ya yazılır (boş, gizli ve şifreli alandakiler hariç).
- `Bos.tsx` boş alanın ve boş pencerenin ekranı; komutları `komlar.ts`ten alır. `YerSayfasi.tsx` (eski ana sayfa) silindi.
- Boş alanda çubuk `.kb-orta.az`.

### Güncelleme: okların işi basılan yere uyar, tek boy çubuk, sürüklenen kısayollar

- `Kabuk.tsx`: sağdaki düğme yine okların işini gösterir. `ok` = penceresiz alanda hep `alan`, yoksa `ayar.ok`; `pointerdown` ve iframe odağı onu seçer. `kaydirma` çubuğu kaydırma, `basiliTut` dokunmatikte iş değiştirme.
- Çubuk 280, menü açıkken 420 (`.kb-orta.genis`). `.kb-orta.az` kalktı.
- `cek.ts` menüden çubuğa sürükleme; `kabuk.ts` `cubuk`, `cubukEkle`, `cubukCikar`, `cubugaOlur`. Uygulamanın düğmeleri artık hazır gelmez, yalnız seçilenler (`seciliKisa`).
- Mac'te site ayrı bir görünümdür: içine basınca okların siteye dönmesi orada henüz bağlı değil.

### Güncelleme: sabit çubuk, üstte yazı alanı, daha az grup

- Çubuk ve menü 360. Çubuk menü açılınca değişmez; `adaYeri` ve `createPortal` kalktı, yazı alanı `Panel.tsx` `.kb-yaz` içinde.
- `model.ts` `siteAdi` (adresten ad), `yerimi.ts` `yerAdi` (yer imindeki ad önce gelir). Adsız sitelerde adres yerine bu yazar.
- `Kabuk.tsx` `komsu`, `cek`: dokunmatikte ad parmağı izler (`--cek`), yandan `.kb-komsu` girer.
- `komut.ts` `GRUPLAR` yediye indi, `YALNIZ_ARA` eklendi. Önceki "Pencere yönetimi", "Tarayıcı", "Davranış", "Listeler" grupları bunların içinde. `kabuk.ts` sürüm 12: Yap'ın eski sırası bir kez sıfırlanır.

### Güncelleme: arama / işlev düğmesi, sayfa solda proje sağda, klasik ölçü

- `Panel.tsx` `islevGec`: soldaki düğme ve `>`. `ara.ts` `islev`: yalnız işlevler (eski `islevOnce`).
- `Ust.tsx` `pencereAdi` (solda) ve `alanAdi` (sağda; projede artık projenin adı). `ogeler.ts`, `Alanlar.tsx` ve çubuk bunları kullanır.
- `menu-duzen` komutu Düzenle'yi açar (`katlaHepsi` üzerinden `duzen`). `.kb-kisaip` kalktı.
- `ara.ts`: tam sözcük önce gelir ("kapat" → Pencereyi kapat). Bir ayarın seçenekleri ancak kendisi ya da ayarın tam adı yazılınca öne geçer. Aynı site, Siteler ve Geçmiş'te bir kez çıkar.
- `Kabuk.tsx`: menü açıkken pencere ya da çubuk boy değiştirirse menü onunla kayar (`ResizeObserver`).

### Güncelleme: Hesap çalışıyor

- Örnek satırlar (hesap ayarları, bildirimler, gizlilik) kalktı. Yerine Gizlilik ve Yedek bölümleri (`komut.ts` `ALTLAR`).
- `yedek.ts`: ayarların dosyası. Yalnız `KAYIT` listesindekiler girer; pencere, alan, geçmiş girmez. Geri yüklemeden önceki hâl `zation-yedek-once`de durur.
- `kabuk.ts` `gecmisTut`; `izler.ts` `ziyaretIsle(…, tut)`.
- Sıradaki Mac derlemesinde: "Ayarları yedekle" Mac'te kapalı, dosyayı İndirilenler'e yazan bir komut (`yedek_kaydet`) ister.

### Güncelleme: üst şerit, Yeni pencere satırı, son kapatılanlar

- `Alanlar.tsx` `Serit`: alanlar ve sabitlenen yerler. Ayar `kabuk.ts` `serit` (yoksa `bolumler.ts` `SERIT`); `seritOf`, `seritAcKapa`. Şeritteki yer `Sekmeler.tsx` `Gruplar`da çizilmez, Düzenle'de çizilir.
- `Panel.tsx`: `secim` şeritte seçilen yer, `yeniSec` "Yeni pencere" seçili. ⌫ üstünde durulan pencereyi kapatır.
- `Ust.tsx` `useSirala`: menünün dışına bırakılan pencere kapanır; `suruklenen()` alan ikonuna bırakmak için.
- `Sekmeler.tsx` `SonKapatilan`. `durum.ts`teki son açılanlar kaydı kalktı.
- `ara.ts` `islev`: `yalniz` (Düzenle) ya da `once` (Yap: işlev yoksa olağan arama, sonda hep web).

### Güncelleme: çubuktaki ad, terminal listesi

- `kabuk.ts` `ikon`, `firma`, `firmaUst`, `yeniTerm`; komutları `ad-iko`, `firma`, `firma-ust`, `yeni-term`.
- `PanoIko.tsx` `SiteIko`: `<site>/favicon.ico`, yalnız öndeki site ve yalnız "Hep"te; gizli sekmede istenmez, yoksa simge.
- `Alanlar.tsx` `Terminaller`: `term` listesinin içi (şeritte ve Aç'ta).

### Güncelleme: arama yerleri, yazılı bölümler, şeritte işlev

- `arayer.ts` (saf, testli): hazır yerler, `bangOku`, `yerUrl` (adres denetimi ve `%s` yeri), `bosKisaltma`. Ayarı `kabuk.ts` `yerler` ve `araYer`; yedeğe girer.
- `ara.ts` `useAra`: `yer` ve yazıdaki kısaltma süzgeci belirler; `yalniz` Düzenle içindir.
- `Panel.tsx`: içte iki sayfa (`data-k` 0 Yap, 1 Pencereler ve Aç), üste gelen 3. `YerSatiri` hem bölümleri hem arama yerlerini çizer. `sayfa === 'ac'` artık "Yeni pencere seçili" demektir; bakılan yer `bolge`, `yerBak` kaydırdıkça günceller. `yereGit` tek geçiş yoludur.
- `bolumler.ts` `seritKimlik`: şeritte işlevler `is:<komut>`. `Alanlar.tsx` `SeritDuzen`, `Ekranlar.tsx` `AraYerleri`.

### Güncelleme: alt satır, arama etiketi, öneri, projede ne görünsün

- `bolumler.ts` `dokOf`/`dokGor`/`dokSecili`: menünün altındaki yerler; ayarı `kabuk.ts` `dok` (sıra), `yenisiz` (kaldırılanlar), `sonYer`. `seritOf` artık yalnız `is:` işlevlerini verir. `Alanlar.tsx` `Dok`, `yerIsleri`, `SeritDuzen`.
- `Sekmeler.tsx` `Ac` seçili yerin içini çizer; `Gruplar` yalnız Yap'tadır. Bir liste komutu (`b:indir`) ayrı sayfa açmaz, `Kabuk.tsx` `acGit` ile o yere kaydırır.
- `listeayar.ts` `projeParca` (testli), ayarı `kabuk.ts` `projeIc` (`l` satır, `i` ikon).
- `oneri.ts` (adres ve yanıt okuma testli): yalnız Vikipedi; yanıttan yalnız sorulan sitenin sayfaları alınır.
- `Onizleme.tsx`: pencere satırının küçüğü. `tutamak.tsx` `useYanSira`: yan yana ikonları sürükleyerek sıralama.
- `yerine` ve `projSayfa` eylemlerinde `ayrica`: açık olsa da bir pencere daha.
- `Serit.tsx` `menu`: düğmeden (tıkla) açılınca düğmenin altında durur.

### Güncelleme: tek dönüşen şerit, arama logosu, Google önerisi

- `Panel.tsx` `.kb-donen`: iki kat (`Serit` alanlar, `Dok` yerler) hep çizilidir, görünmeyen `inert`tir; hangisi olduğu `durak`tan gelir. Alttaki satır kalktı. `nereAc` bu / yeni pencere ikilisi (`yerinde`: kaydırmadan değiştirir). (Kalktı) arama yeri menüsü `yerMenu`.
- `Alanlar.tsx` `IkonSerit`: Aç'ın ve Yap'ın ortak şeridi. `Sekmeler.tsx` `YapSerit`, `Yap`; gruplar ve ikonları `Kontroller.tsx` `YAP_GRUP`, sırası `kabuk.ts` `menuI`, seçilisi `sonGrup`.
- Kalkanlar: katlanan gruplar (`Liste.tsx` `Grup`), çizgiler ve adları (`basliklar`), `menu-katla` komutu ve çift basışı. `menu.ts` yalnız sıralamadır.
- `oneri.ts`: Vikipedi doğrudan; Google, YouTube, DuckDuckGo `/oneri/<yer>` yolundan. Bu yolu `vite.config.ts` karşılar (yalnız geliştirme sunucusu; çerez ve kaynak başlığı gitmez). Mac sürümünde karşılığı henüz yok, orada bu üçü öneri vermez.
- `arayer.ts` `araLogo` (testli): logo sitenin `favicon.ico`su; `ortam.ts` `MenuOge.url`.

### Güncelleme: kendi listeler, yalnız eklenenler, arama yerleri şeridi

- `kisaliste.ts`: Genel liste (`genel`) ve kullanıcının listeleri (`oz:<kimlik>`, `kabuk.ts` `listeler`) için ortak okuma, ekleme, sıralama. Anahtarlar aynıdır (`web:`, `mac:`, `kisa:`); komut kimliği `genel/<anahtar>` ve `oz/<liste>/<anahtar>`.
- `Ekle.tsx`: `EkliListe` (yalnız eklenmişler) ve `EkleSec` (bul ve ekle; ekran `d-ekle:<kimlik>`). `serit` Aç'ın yerleri, `serit-p` alanların yanındaki kısayollar. `EkleSec` menünün kendi yazı alanını kullanır (`Panel.tsx` `ekleme`), ikinci bir alan yoktur. Kalkanlar: `GenelDuzen`, `SeritDuzen`, `SERIT_IS`.
- `Panel.tsx` `yerde`: yazarken ya da logoya basınca üst satırın yerine arama yerleri (`IkonSerit`, `.kb-arayer`). Eski liste `yerMenu` kalktı.
- Mac uygulaması bu değişikliklerle paketlenmedi.

### Güncelleme: beşli şerit, düz yer listesi, tek üst satır düğmeleri

- `bolumler.ts` `dokBes` (şeritteki beş yer) ve `yerSecili` (seçince yeni sıra); kayıt `kabuk.ts` `yerSon`. `dok` artık yalnız düz listenin sırasıdır.
- `Alanlar.tsx`: `YerlerListe` (düz liste), `YerIkonlari` (boş yerde öteki yerler; İndirilenler ve Geçmiş'te `bos`), `alanMenu`. `Panel.tsx` `yerler` listenin açık olduğu, `ucNokta` üç noktanın içi. Bu / yeni pencere ikilisi tek düğme oldu (`nereAc`).
- Arama yerleri açıkken panelde `arar` sınıfı üst satırı ve sayfanın kendi şeridini gizler.
- `Serit.tsx`: sağ tık menüsü açıkken Esc yalnız onu kapatır.
- Mac uygulaması bu değişikliklerle paketlenmedi.

### Güncelleme: her şey sayfası, içeride üç nokta, MECE

- `islevyer.ts` (yeni, saf veri): bölümler `ALTLAR`, gruplar `GRUPLAR`, üç nokta `MENU_AYAR`, yalnız aranan `YALNIZ_ARA`. `model.test.ts` "MECE" testi iki yerde duran ya da hiçbir yerde durmayan komutu yakalar.
- `Alanlar.tsx` `HerSey`: Listeler, Projeler, Alanlar, İşlevler (`alt === 'hepsi'`). `Dok`: sabit Genel liste ve arama yeri, son beş, tam genişlik (`.kb-dok.dolu`). `YerlerListe` ve yazılı `YerSatiri` kalktı.
- `Panel.tsx` `menuSayfasi` (`alt === 'menu'`): açılır menü değil, sağdan gelen sayfa.
- `kabuk.ts` `onizle` (hazırda kapalı; sürüm 13'te bir kez kapatılır), `onizleYan`. `Onizleme.tsx` iki yanda da çıkar, yer yoksa çıkmaz.
- `ara.ts` `yerMi`: yerler aramada Listeler başlığında.
- Mac uygulaması bu değişikliklerle paketlenmedi.

### Güncelleme: arama motorları aramanın altında, açılır ok şeritte

- `Dok`: Genel liste, son beş, `.kb-hepsi` oku (`acik`, `ac`); arama logosu kalktı. `IkonSerit` öğesinde `ayri`: önünde ince çizgi.
- `Panel.tsx`: arama işareti `alt = 'hepsi'` ile `araAcik` açar (`.kb-arayer` görünür), ok yalnız `alt = 'hepsi'`. Çıkınca seçilen arama yeri sıfırlanır.
- Mac uygulaması bu değişikliklerle paketlenmedi.

### Güncelleme: tek şerit, beş ikon; toplu liste pencerelerin altında

- Bir üstteki güncellemenin yerine geçer: `alt = 'hepsi'` ve `.kb-arayer`in yazmadan açılması kalktı.
- `bolumler.ts`: `dokSon(kb, hepsi, bak)` son dört yer (`ISLEV_YER`: işlev grupları da yerdir), `yerSecili(..., yerinde)` başa alır. `YapSerit` kalktı; şerit `.kb-taban` içinde iki sayfanın ortağı.
- `Panel.tsx`: `tum` (toplu liste / yerin içi), `icinde`, `araAcik` (pencerelerdeyken beş ikon), `hepsiAc`, `araBas`. `arayer.ts` `araSon`: yazarken dört arama yeri.
- `Sekmeler.tsx`: Genel liste ve `oz:` listeleri boşken yalnız "Kısayol ekle".
- Mac uygulaması bu değişikliklerle paketlenmedi.

### Güncelleme: tek başlık satırı, tek uzun sayfa

- Bir üstteki güncellemenin yerine geçer: ikon şeritleri (`Serit`, `Dok`, `IkonSerit`, `HepsiOk`, `.kb-donen`) ve yandaki Yap sayfası kalktı. `useYanSira`, `araSon`, `sonYer` silindi.
- `Alanlar.tsx`: `AlanSatirlari`, `Pencereler`, `Kisayollar`, `Yerler`; hepsi `Satir` kalıbıyla. `Sekmeler.tsx` `Ac`: yerler listesi ya da yerin içi (`kg:` kimlikleri işlev grubu).
- `Panel.tsx`: `durak` (yukarısı ya da yerler), `tum`, `icinde`, `nereden`; geçişler `yukari`, `listeAc`, `yereGir`, `ikonBas`. Son girilen yer `kabuk.yerSon[0]`.
- `Kabuk.tsx` `panelAc`: komutla açılan yer Yeni pencere'yi seçmez.
- `alanAdi`: site, Mac uygulaması, terminal ve notta boştur; çubukta projenin adı sayfanınkinin yanında.
- Mac uygulaması bu değişikliklerle paketlenmedi.

### Güncelleme: kısımlar, beşli sıra, arama yerleri

- `kisim.ts` (yeni, saf): kullanıcının kısmının kalıbı ve okuyucusu (`kisimOku`, `kisimAd`, `DILLER`, `KISIM_IKON`). `kabuk.ts` `listeler` bundan geçer.
- `kisim.ts` `dortId`, `siraAc` (saf, testte); `bolumler.ts`: `dortlu`, `yerSecili(kb, id, hepsi)`, `yerSabitle`; kayıtta `yerSira`, `yerSabit`. `dokSon` kalktı. Yeni bölüm `ara` (Arama yerleri); `ara-yer` komutu ve `arayer` ekranı kalktı.
- `Alanlar.tsx`: `KisimSira` (`.kb-kis`), `Yerler` başlıksız ve sabit sıralı. `Panel.tsx`: `ustte`, `asagi`, `tumBas`, `kismiBirak`; soldaki ikon iki durumlu.
- `arayer.ts`: `IC_YER` genişledi, `butunYerler`, `kisaltmalar`, `kisaltmaYaz`. `Sonuc.yer`: web sonucunun arama yeri.
- Mac uygulaması bu değişikliklerle paketlenmedi.

### Güncelleme: Arama kısmı, üç işlev kısmı, küçük üç nokta

- `arayer.ts`: `ARA_SIRA`, `araSirala`, `sonucSira` (öncelik), `araAcik`, `projeAcik`, `yeniProje`, `komProje`; hepsi saf, testte. Yeni arama yerleri: `kisim` (!ks), `mac` (!bu). Kullanıcının kısaltması hazır olanın önüne geçer. Kayıtta `araSira`, `araKapali`, `araProje`, `araYeni`.
- `ara.ts`: sonuçlar bu sıraya göre dizilir. `Ekranlar.tsx` `Arama` (`AraSirasi`, `AraYerleri`); `oneri` komutunun yeri burasıdır.
- `islevyer.ts`: `YAP_GRUP` altıdan üçe indi, eski kimlikler `YAP_ESKI` ile taşınır. İşlev kısımları da `b:kg:…` komutudur.
- `Panel.tsx`: ⋯ başlığı `yerAdi`, `menu-ayar` ekranı, `YER_DUZEN`; ⌥↑ ⌥↓ sıralar, → ve ← satırın okunu açar kapar.
- Mac uygulaması bu değişikliklerle paketlenmedi.

### Güncelleme: açılır ok kalktı, Bu pencere bölündü, yapay zekâ ve ses

- `kisim.ts`: `SIRADA` (5), `SABIT_EN` (3), `siraId`; `bolumler.ts`: `siradakiler`, `Bolum.uzak` (tarayıcıda Bilgisayar), yeni kısım `yz`. `Panel.tsx` `ikonBas`: pencereler, kısım, bütün kısımlar; `tumBas` seçili ikondan da çağrılır.
- `islevyer.ts`: `Pencere › Yeni`, `Araçlar`, `Toplu`, `Ayarlar › Pencereler`; `YER_DUZEN` bölüm bölüm, `sekme` pencerelerin üç noktası. `Kontroller.tsx` `KATLI`: Bu pencere'de katlı bölümler. Kayıtta `sonGrup` kalktı; `gorDugme`, `araclar`, `yzYer` geldi.
- `arayer.ts`: `YZ_YER`, `yzHazir`, `yzMi`, `tumSite`; arama sırasında yeni tür `yz`. `Ekranlar.tsx` `YapayZeka`.
- `ses.ts`: `sesleYaz`, `useSes`, `emojiAc`. Komutlar `ses`, `emoji`; Rust'ta `dikte`, `emoji` (`lib.rs`, `mac.rs` `uygulamaya`). **Rust tarafı derlenmedi, denenmedi.** Tarayıcıda gerçek mikrofonla da denenmedi: önizleme mikrofona izin vermiyor.
- Mac uygulaması bu değişikliklerle paketlenmedi.

### Güncelleme: tekrarsız kısım sırası, arama yeri sağda, çubuğun iki yanı, emoji

- `kisim.ts`: `SIRADA` 4; `siraId(…, simdi)` bulunulanı dışarıda bırakır, `siraAc` sıradan açılanın yerine bir öncekini koyar. `Alanlar.tsx` `KisimSira`: solda ad, sağda dört ikon; yapışkan ve cam değil.
- `Panel.tsx`: pencerelerde `layers` ikonu; `.kb-filtre` (arama yeri) üç noktanın yerinde. "Bütün kısımlar" artık "Kısımlar".
- `genelkisa.ts` (yeni): `cubukSagda` komutun hangi yanda duracağı, `acikPencere` kısayolun açık penceresi. `Kabuk.tsx` `genelBas`: aç, geç, geri dön. `Ekle.tsx` `cubuk-g` listesi.
- `ogeler.ts`: yapay zekâ siteleri `yz/…` komutudur. Kayıt sürümü 14: soldaki kısayolları boş olana bir kez Claude konur.
- `Emoji.tsx`, `emojiler.ts` (243 emoji); `sayfa.ts` `yaziKoy`, `ses.ts` `soyle`.
- claude.ai başka sayfanın içinde açılmayı reddediyor: tarayıcı önizlemesinde boş kalır, Mac uygulamasında denenmedi.
- Mac uygulaması bu değişikliklerle paketlenmedi.

### Güncelleme: Çubuk kısmı, Kısımları düzenle, tek boy ikon

- `duzenek.ts` (yeni, saf, testte): bölümlere ayrılmış liste. `yerlestir` yeni geleni evine koyar, `bolmeTasi`, `bolmeSil`, `siganlar` (dar çubukta kaç bölüm sığar), `emojiMi`, `ikonOlur`. `Duzenek.tsx`: `IkonSec`, `BolmeDuzen`; iki ekran da bunları kullanır: `Kisimlar.tsx` (Kısımları düzenle) ve `Cubuk.tsx` (Çubuk kısmı, `kg:cubuk`).
- Kayıt sürümü 15: `cubuk`, `araclar`, `sagda` yerine `cubukBol`, `cubukFare`; yeni `ikonlar`, `kisimBol`, `alanIsaret`. Eskiler `cubukOku` ile taşınır.
- `islevyer.ts` `sagaMi`: bir şey çubuğun hangi yanında durur. `ARAC_ISLEV`: Kısımlar'ın Araçlar bölümü. `Ekle.tsx`: `cubuk:<bölüm>`.
- `Panel.tsx`: ikon Kısımlar'ı açar ve geri döner (`nereden`), Tab `siradakiYer`; kısım sırası sayfanın dışında kalır; iğne; ⌫ düzenleme satırını gizler ya da çıkarır.
- `PanoIko.tsx` `KomIko`: seçilen ikon, yoksa uygulamanın ya da sitenin logosu, yoksa simge; hepsi 20.
- Mac uygulaması bu değişikliklerle paketlenmedi.

### Güncelleme: daha az katman, tikli seçenekler, uğranan kısımlar

- `kisim.ts` `ugrakMi` (testte): `kg:*`, `ara`, `emoji`. `Kabuk.tsx` `ugrak` durumu, `Panel.tsx`e geçer; kayda yazılmaz. `bolumler.ts` `sonKisim`: son açılan ana kısım. `Panel.tsx` `geldi`, `ugrakBirak`, `kismiBirak`; `.kb-don` ikonu üstüne gelince geri oku yapar. Pencerelere kaydırınca da bırakılır.
- `Panel.tsx` `menuSayfasi`: satırlar veri olarak kurulur, `q` ile süzülür (`menude`). `menu-ayar` ekranı kalktı, `MENU_AYAR` düz liste. Kapatılanların süresi ve grup anahtarları da burada.
- `Liste.tsx` `Satir secim`: tikli seçenek (`menuitemradio`). `Sec` yalnız Çubuk'un Sol, Orta, Sağ geçişinde kaldı.
- `ListeDuzen.tsx` yalnız içindekiler. `Kontroller.tsx` `KATLI` kalktı: Bu pencere'nin bölümleri açık durur.
- `arayer.ts` `icYer`, `icSirala`; kayıtta `araIc`: aramadaki projelerin ve site listelerinin sırası (`Ekranlar.tsx` `AraSirasi`, `ara.ts`).
- Mac uygulaması bu değişikliklerle paketlenmedi.

### Güncelleme: üç noktanın kalıbı, tek geri kuralı

- `kalip.ts` (saf, testte): üç noktanın sayfası `KATLAR` sırasıyla `kalipOf(yer)`den kurulur; yere özel olan yalnız `AYRI`da yazılır. `GOR_IKO` görünüm ikonları (`rows-3`, `grid-2x2`, `grid-3x3`). `Panel.tsx` `menuSayfasi` her yer için aynıdır.
- `geri.ts` (saf, testte): `Yer`, `geriKoy`. `Panel.tsx`: `yigin` dönülecek yerler, `kalinan` o anki ekran ve kaydırması, `birak` geçmeden önce, `kismiBirak` geri; `sonKalan` menü kapanınca kalır, kayda yazılmaz. `nereden`, `geldi`, `ugrakBirak`, `tumBas` kalktı. Kaydırma ölçüsü `ustten` ile yerleşimden okunur.
- Kayıtta `geriDon` (kısım → açık mı); `bolumler.ts` `ugrakOf`: seçilmediyse `ugrakMi`. `.kb-don` kalktı.
- Komutların yeri: `alan-isaret`, `alan-tema`, `gizli-sifre` Alanlar'da; `kapali-sure` ve yeni `kapali-sil` Kapatılanlar'da. `Alanlar.tsx` `alanIsleri`, `AlanAdi`, `AlanArka`, `AlanIkonu` hem alanın sayfasında hem üç noktada.
- `kabuk.css`: kaydırma çubuğu 8 genişlikte, `.kb-sabit`in kenar boşluğunda; alan işareti satırlarda 20.
- Mac uygulaması bu değişikliklerle paketlenmedi.

### Güncelleme: yatay bölme, her kısma aynı sayfa, satırda onay

- `kisim.ts`: `siraId` bulunulan kısmı da sayar, `siraAc` bölmedekinin yerini oynatmaz, `sabitKoy` (testte) sürükleyip sıralama ve sabitleme. `Alanlar.tsx` `KisimSira`: dört parça; `sabitler` ile yalnız sabitlenenler (Kısımlar'ın başında). `tutamak.tsx` `useTutamak(…, kayar)`.
- `Panel.tsx` `menuSayfasi(baska)`: `kis:<id>` ekranı, içinde bulunulmayan kısmın aynı kalıptan sayfası. `Kisimlar.tsx`te satırın altında açılan ayarlar kalktı; `BolmeDuzen gir`. `data-gir`: kendi sayfası olan satır, klavyeyle içine geçilir. `ustKay`: üst üste sayfalarda bırakılan kaydırma.
- `Panel.tsx` `nereden`, `BURADAKI`: Kısımlar'da gelinen kısım.
- `Alanlar.tsx` `AlanSatirlari` ızgarayı da çizer; `kalip.ts` `icindeki`.
- `onay` (`ortam.ts`, `komut.ts`): `Liste.tsx` `OnayliSatir`, `CtxMenu.tsx` `sor`.
- Mac uygulaması bu değişikliklerle paketlenmedi.

### Güncelleme: üst düzen (tür, bölüm, kısım)

- `kalip.ts`: `turOf` (kimlikten tür), `TURLER` (türün adı ve kalıbı; aynı zamanda `KISIM_BOL`un hazır bölümleri), `AYRI`, `bolumKalibi` (bölümün kalıbı içindekilerden). `ugrakMi`, `grupluMu`, `listeliMi` ve `mac` → `uyg` eşlemesi kalktı.
- `yerayar.ts` (yeni, saf, testte): `ayarCoz` tür → bölüm → kısım; `ayarYaz` bölümünkiyle aynı olanı yazmaz; `bolumeYaz` içindekilerin o ayardaki farkını siler; `ayriMi`, `ayriSil`, `ortak`, `eskiAyar`.
- Kayıt sürümü 16: `gor`, `gorDugme`, `geriDon`, `yenisiz`, `projeIc` ve `liste`nin görünüş ayarları tek `yer` kaydında (`@bolum` bölümün, `id` kısmın); eskiler taşınır. `liste`de yalnız `gizli` ve `sira` kaldı. Adı değiştirilmemiş "Listeler" bölümü türlerine ayrılır, sıra korunur.
- `bolumler.ts`: `yerAyar`, `yerAyarYaz`, `bolumOf`, `bolumAyar`, `bolumAyarYaz`, `bolumeUygula`, `bolumeDon`, `yerBilgi`. Görünümü okuyan her yer `yerAyar` kullanır.
- `YerSayfa.tsx` (yeni): `Panel.tsx`teki `menuSayfasi`nın yerine; üç nokta, `kis:<id>` ve `kis:@<bölüm>` aynı sayfadır. `BolmeDuzen girBolum`: başlık basılan satır.
- Mac uygulaması bu değişikliklerle paketlenmedi.

### Güncelleme: Vazgeçilmezler, tek kayıt grubu, çubuğun üç yanı

- Görünen adlar: Genel liste → Vazgeçilmezler (kimliği `genel` kaldı, `kalip.ts` `VAZGECILMEZ`), uygulama alanı → alan, bölüm → grup, Listeler → Listelerim, İşlevler ve ayarlar → Ayarlar. Koddaki `Bolme`, `bolum` adları değişmedi.
- `kalip.ts`: `SABIT_YER` (grupta durmayan, gizlenmeyen yerler); `yer:` artık `kayit` türü; `YANYANA` (seçenekleri tek satırda duran komut); `kayitTopla` (testte) eski grupları taşır.
- `Alanlar.tsx` `Vazgecilmezler`: alanlarla pencerelerin arasında; menü açılınca kaydırma `[data-sekme]`den başlar. `AlanSayfa` yalnız düzenler. `KisimSira`, `Yerler`: sabitler en altta.
- `Sekmeler.tsx` `SonKapatilan`: pencerelerin altında ve boş ekranda; `kapaliSon` kaydı, `kapali-son` komutu.
- `Panel.tsx` `yerBak`: kaydırmak `ugrak`ı ve `yigin`i silmez.
- `islevyer.ts` `ALTLAR`: Pencere'ye Gezinme ve Yakınlık geldi, Tarayıcı Sayfa, Sakla, Paylaş, Site oldu. `Kontroller.tsx`: öndeki uygulamanın işlevleri kendi `alt` başlıklarına göre ayrılır.
- `kabuk.ts` kayıt sürümü 17: `adaSol`, `adaSag` (adın iki yanı, en çok `ADA_SINIR`); `yenile` ve `kapat` artık `adaGizli`de değil orada. `duzenek.ts` `fareAyir`, `fareBirles` (testte): Fare gelince ayracı. `Cubuk.tsx`: üç yan tek `duzen`.
- Mac uygulaması bu değişikliklerle paketlenmedi.

### Güncelleme: yukarı kaydırmak geridir

- `Panel.tsx` `yerBak`: uğranan kısım ya da Kısımlar açıkken içi ekranın altına inince (ya da pencerelerin başına varılınca) `ugrak`, `tumu` ve `yigin` bırakılır; altta ana kısım kalır. `biraktigi`: o kısmın kaydırması, `asagi` ile inince geri gelir. Önceki güncellemedeki "kaydırmak silmez" kuralının yerine geçti; az kaydırınca hâlâ silmez.
- `SonKapatilan`: menüde başlık yerine çizgi, boş ekranda `baslik`. Kısım sırasının üstünde de çizgi var.
- Mac uygulaması bu değişikliklerle paketlenmedi.

### Güncelleme: Bu pencere'nin parçaları, Yer imleri, hazır Vazgeçilmezler

- `Panel.tsx` `ugraktanCik`: yukarı kaydırınca yalnız uğranan kısım bırakılır, altta geldiği yer kalır (Kısımlar da). Sıradaki dörtlü uğrarken değişmez (`KisimSira` `ana`).
- `islevyer.ts`: `PARCALAR`, `parcalar`, `parcaOlur` (testte). `kabuk.ts`: `pencereBol`, `pencereGizli`. `PencereDuzen.tsx` (yeni): parçaların düzeni.
- `Alanlar.tsx` `KisimSira`: kendi düğmesi yerine `Satir`, Bu pencere'nin dörtlüleriyle aynı bileşen ve biçim.
- `durum.ts` `GENEL_HAZIR`: ilk açılışta bir kez eklenen Vazgeçilmezler (`zation-genel-hazir`).
- Görünen adlar: Sık kullanılanlar → Yer imleri (kimliği `sik`), Favori pencere → Başta tut (kimliği `favori`).
- Mac uygulaması bu değişikliklerle paketlenmedi.

### Güncelleme: Yeni satırlarının yeri, pencere işlevleri grubu, ayrı çubuk rengi

- `yerayar.ts`: `yeni` (Başta, Sonda, Gizli) ve `doldur` (ızgarada satırı doldur). `bolumler.ts` `izgaraSinif`.
- `kalip.ts`: yeni tür `pencere`, `SON_YER` (`~son`), `SABIT_AD` (yeri sabit olanların adı ve ikonu). Üç noktadaki menü ayarları kalktı, yalnız Kısımlar'da durur; `liste-sayi` ayarı silindi.
- `islevyer.ts` `PARCA_IKO`: Bu pencere'nin her parçası `pr:<parça>` kimliğiyle ayrı kısımdır.
- `kabuk.ts` sürüm 18: eski kullanıcının Yeni satırları sonda kalır (`yeniSonda`); yapay zekâ Araçlar'a, terminal Kayıtlar'a, Bu pencere kendi grubuna geçer (`grupYenile`). Elle başka gruba konan taşınmaz.
- `cubukRenk`: `.kbu` ve `.ctx` kendi `data-mod`'unu alır.
- `ikili.ts` (yeni) ve modelde `ikili`: bölünmüş iki pencere tek kısayol.
- `duzenek.ts` `sonaAl`: gizlenenler düzenleme ekranında grubunun sonunda.
- Testler: 74. Mac uygulaması bu değişikliklerle paketlenmedi.

### Güncelleme: Son açılanlar ve Son kapatılanlar ayarlı kısım, adlar ve zemin

- `kalip.ts`: `ACIK_YER` (`~acik`), `parca` (menüde kendi başına duran), `zemin`. `kabuk.ts` `acikSon` (0, 4, 8), komutu `acik-son`.
- `kisim.ts` `siraId`, `siraAc`: içinde bulunulan kısım sırada çizilmez; açılanın yerini az önceki alır.
- `yerayar.ts`: `adlar`, `zemin`. `bolumler.ts`: `izgaraSinif` (`adsiz`, `z-…`), `cipMi`. `Liste.tsx`: `YerBas` (basılan başlık), `Cipler` (adsız liste).
- `Ust.tsx` `SekmeSatir` `cip`: öndeki, sabit olmayan pencereye bir daha basınca kapanır.
- Testler: 75. Mac uygulaması bu değişikliklerle paketlenmedi.

### Güncelleme: Kısım başlıkları, sınır, adsız pencereler, ayar adları

- `Liste.tsx` `YerBas`: başlık, görünüm düğmesi, üç nokta. `Panel.tsx` `bakilan`, `bakilanYer`: en üstteki başlık bakılan parçayı izler.
- `yerayar.ts`: `adlarI`, `adlarL` (eski `adlar` ikisine geçer), `sinir`, `kac`, `yakin`; `kacTane`, `adVar`, `sayiTasi`. `kabuk.ts` sürüm 19: `kapaliSon` ve `acikSon` kalktı. Komutları (`kapali-son`, `acik-son`) artık o kısmın ayarını açar.
- `Alanlar.tsx` `KisimSira`: ızgarada ortak `.pi` kutucuğu. `Ust.tsx` `adsizBas`: ikinci basış kapatır.
- `ListeDuzen.tsx` `Sayac`: azalt, değer, artır.
- Görünen adlar: Vazgeçilmezler → Hızlı erişim (kimliği `genel`); ayar adları sadeleşti.
- Testler: 76. Mac uygulaması bu değişikliklerle paketlenmedi.

### Güncelleme: Hızlı erişim başlığı, yeni temalar

- `Panel.tsx` `bakilanYer(sc, y)`: Hızlı erişim ve Pencereler ayrı ayrı bakılan parça.
- `tema.ts`: `ARKA_AD`, `STILLER` (yeniler sona eklendi), `CUBUK_TON`, `CUBUK_RENK`, `cubukNitelik`, `RENKLI`, `ornekSinif`. Tonların renkleri `kabuk.css` `[data-ton]`.
- `Liste.tsx` `Ornekler`, `ListeDuzen.tsx` `RenkSec`: renk örnekleri.
- Testler: 77. Mac uygulaması bu değişikliklerle paketlenmedi.

### Güncelleme: amaç sayfası, arama sırası, menü görünümleri

- **[AMAC.md](AMAC.md):** ne yaptığımız, öğrendiklerimiz, sekiz günlük iş ve sıradaki adımlar, tek sayfa.
- **Arama:** "kapat" Pencereyi kapat'ı, "koyu tema" ve "dark mode" Koyu'yu seçer (önce Açık seçiliyordu). "geri al", "not al", "yazı büyüt", "ayır", "tam ekran", "ayarlar" da bulunur. Önceki aramanın önerileri ekranda kalmaz.
- **Düzeltme:** aramadan açılan Görünüm, Hesap gibi ayarlar kapanıp yerine başka kısım gelmiyor.
- **Menü görünümü:** Dengeli, Sade, Izgara, İkon ve kullanıcının kendi düzeni.
- **Boş alan:** Hızlı erişim'de sitelerin logosu çıkar; gizli alanda istenmez ve önceden öneri sorulmaz.
- **Hesap makinesi:** `240*%15` → 36, `100+%20` → 120.
- Mac uygulaması bu değişikliklerle paketlenmedi.

### Güncelleme: dört görünüm, kayıtlı görünümler, Seçince, Gizlenenler

- `gorunumler.ts` (yeni, saf): `GORLER` (l, k, i, s), `Olcu`, hazır takımlar, `olcuYaz`, `guncelle`, `yeniKaydet`, `takimSec`, `olcuStil` (CSS'e `--g-…`). `GorunumSayfa.tsx` (yeni): `gor:<görünüm>` ekranı.
- `Liste.tsx` `Gorunum`: her listenin kabı. Boşluklar `kabuk.css`'te sayıyla yazılmaz, `--g-…` ile gelir. `kb-dort`, `kb-izg`, `kb-cipler`, `adsiz` ve `adlarI`/`adlarL` kalktı.
- `YerBas` yalnız başlıktır: görünüm düğmesi ve üç nokta yalnız menünün en üstünde.
- `kabuk.ts` sürüm 20: eski görünümler `gorTasi` ile dörde çevrilir; `gorunum`, `secince`.
- `kayit.ts` `SecinceKip`, `bolumler.ts` `secinceOf`: seçenek seçilince kal, geri dön, kapat. Anahtarlarda ve sayılarda çalışmaz.
- `Duzenek.tsx` `gizlenen`: gizliler en altta. `kisaliste.ts` `listeYeni`: ad sorar; adı da içi de boş kalan liste görünmez (`bosListe`).
- `ListeDuzen.tsx` `Sayac`: değer elle de yazılır.
- Testler: 82. Mac uygulaması bu değişikliklerle paketlenmedi.

### Güncelleme: üç bölge, Projelerim, görünüm arka planı, yapay zekâ modu

- `dizilim.ts` (yeni, saf): `kb.dizilim` `{ ust, alt }`, `bolgeyeKoy`, `dizilimBolme` ve `dizilimAyir` (düzenleme ekranında bölgeler iki sabit gruptur). `Panel.tsx` `parcaCiz` menüyü bu sırayla çizer; `Sekmeler.tsx` `Konan` menüye konmuş kısımdır.
- `Panel.tsx` `bakilanYer`: Alanlar tek sıraysa da başlık ve ikon ona döner.
- `bolumler.ts` `projeler` (Projelerim): `b:projeler` kısayolu.
- `gorunumler.ts` `Olcu`: `zemin`, `doldur`. `yerayar.ts`'ten kalktı; sürüm 21 `zeminTasi` ile taşır. `Liste.tsx` `gorSinif` örnekle listeyi aynı sınıflarla çizer.
- `kisim.ts` `sabitKoy` artık sabitlemez, yalnız sıralar.
- `YzMod.tsx` (yeni), `yz-mod` komutu: çubuğun yapay zekâ modu. Düğmesi sürüm 21'de Araçlar'ın yanına bir kez eklenir.
- `ortam.ts` `Menu.dugme`: düğmeden açılan menü düğmeyi örtmez.
- Testler: 85. Mac uygulaması bu değişikliklerle paketlenmedi.

### Güncelleme: Firmalar ve projeler, Izgara ile Dolu, Görünümü değiştir

- `bolumler.ts`: `firmalar` kısmı (yeni); `projeler` artık seçili firmanın (`s.firm`) projeleri. `Sekmeler.tsx` `FirmaSec` firmayı değiştirir; `arac:<firma>` açılınca o firma seçilir. `listeayar.ts` `FIRMA_AD`: Firma grubu "Firma ayarları".
- `kalip.ts`: Projeler grubunun adı "Firmalar ve projeler"; `kabuk.ts` `firmaAd` eski adı taşır, kullanıcının verdiği ada dokunmaz.
- `gorunumler.ts`: `i` Izgara, `s` Dolu. `Olcu`'ya `ad`, `yon`, `yer`, `boy`, `kutu` geldi, `doldur` kalktı. `esitBol` sıraları eşit böler, `kutuMu` satır mı kutucuk mu, `yonSec` yan yana seçilince sütunu ikiye indirir.
- Sürüm 22 `doluTasi` ve `gorTakas`: dolduran ızgara Dolu'ya, eski İkon görünümü yazısız Izgara'ya döner; ekrandaki görüntü değişmez.
- `Liste.tsx` `Kap`: Dolu'da her öğenin sırada kaç kişi olduğunu (`--g-say`) yazar.
- Komutlar: `gor-degis` sıradakine geçer, `gor-sec/<l|k|i|s>` birini seçer. `bolumler.ts` `gorBak` en son bakılan kısmı tutar.
- Testler: 88. Mac uygulaması bu değişikliklerle paketlenmedi.

### Güncelleme: beş görünüm, kademeli Dolu, açılan ayar başlıkları

- `gorunumler.ts`: beşinci görünüm `n` İkon. `Olcu`'ya `doldur` (öğe sütununu kaplar), `kalan` (son sıralar: `bos`, `esit`, `kademe`) ve `hiza` (doldurmuyorken sol, orta, sağ) geldi. Beşi de aynı ayarlardan türer: Dolu, `kalan: 'kademe'` olan Izgara; İkon, yazısı kapalı ve doldurmayan Izgara.
- `kademeBol`: önce sıralar en çok sayıyla dolar, kalanın tekliği o sayıyla aynı olan en büyük parçası bir alta, artan tek öğe en alta. Sırada 4: 7 → 4 2 1. Sırada 3: 5 → 3 1 1. `esitBol` (4 3) seçenek olarak durur.
- `Liste.tsx`, `Kontroller.tsx`, `kabuk.css`: açılan şey, işlev ve ayar her görünümde aynı kurallarla çizilir (`oge` ayrımı kalktı). Uzun ad iki satıra iner; ikili satırda sığmayan değer gizlenir. Tema renkleri kabın altında bütün genişliktedir.
- `GorunumSayfa.tsx`: ayarlar İkon, Yazı, Yerleşim, Gruplar başlıklarının altında açılır, ikonsuz satırlar en soldan başlar.
- `ListeDuzen.tsx` `Sec`: birkaç seçenekten biri artık yan yana düğme değil, altına açılan satırlar. `kalip.ts` `secenekAd` kalktı.
- `YerSayfa.tsx`: "Yeni … düğmesini göster", "Yeni düğmesini sonda göster", "Ayırıcı çizgi". Menüde sabit duran parçaların arasında hazırda çizgi yok (`Liste.tsx` `YerCizgi`).
- `model.ts` `ay.alanYer`, komut `alanyer`: yeni alan bulunulanın sonrasına, öncesine ya da en sona eklenir.
- `hazirduzen.ts`: menünün hazır görünümlerine İkon eklendi.
- Sürüm 23 `ikonAyir`, `gorIkon`: yazısı gizli Izgara kullanan kısımlar İkon'a geçer.
- Testler: 90. Mac uygulaması bu değişikliklerle paketlenmedi.

### Güncelleme: tek sol çizgi, alan dairesi, yeni işareti

- `gorunumler.ts` `kenar` (`--g-kenar`): menüde göze görünen sol kenarlar aynı çizgidedir (12). Satırda ikon, zemini görünen kutucukta kutunun kenarı oradadır. Ayar değildir, ölçülerden çıkar.
- `kabuk.css`: alan, zemini görünen kutucukta kutuyu doldurur; İkon görünümünde listedekiyle aynı 20'lik dairedir, bulunulan tam, ötekiler sönüktür.
- `data.ts` `yeni`: daire içinde artı. Satır başındaki bütün yeni ve ekle işaretleri ile çubuktaki düğme bunu kullanır; sayaçlardaki artı düz kalır.
- Testler: 90. Mac uygulaması bu değişikliklerle paketlenmedi.

### Güncelleme: Görünüm klasörü, hizalama, başlık ayarları, birleşik gruplar

- `YerSayfa.tsx` `sayfa`: üç nokta sayfası kısaldı. Görünüm (`yg:`) ve Kısım ayarları (`yk:`) kendi sayfalarında açılır; arama ikisinin içini de bulur. Sıra `kalip.ts` `KATLAR`.
- `GorunumSayfa.tsx`: kısmın kendi başlıkları (`kendi`) ile görünümün ortak ölçüleri aynı ekranda. Arka plan ayrı başlık oldu.
- `gorunumler.ts`: `hiza` boş yer bırakan ızgarada da çalışır (`kb-yasla`); `boy` beş görünümde ortaktır; `ZeminYer` `grup` bütün öğeleri saran kutudur.
- `yerayar.ts`: `basYer`, `basBoy`, `altYer`, `altBoy`, `tek`. `Liste.tsx` `AltBas` kısım içindeki grup adlarını çizer.
- `bolumler.ts` `tekMi`, `birlesikUye`, `Sekmeler.tsx` `Birlesik`: birleşik grup `gr:<grup>` kimliğiyle bir kısımdır, menüye de konabilir.
- Sürüm 24 `boyBirlestir`: büyütülmüş ikon boyu hepsine geçer, Izgara'nın son sırası ortalanır.
- Testler: 93. Mac uygulaması bu değişikliklerle paketlenmedi.

### Güncelleme: Öneriler, kısım düzeni, üst menü stili, çubuk boyları

- `tekrar.ts` (yeni): `onerilen` son kapatılanlarla son açılanlardan tekrarsız liste kurar. `kalip.ts` `ONERI_YER`; `Sekmeler.tsx` `Oneriler`. `~son` ve `~acik` parçaları, sıra kodu ve "son bir saat" ayarı kalktı.
- `bolumler.ts`: `acilan` (Son açılanlar) ve `kapali` (Son kapatılanlar) Kayıtlar'da. `icteki`: tek tek firmalar ve projeler Kısımlar'da Firmalar ile Projeler'in içindedir.
- `dizilim.ts`, `Alanlar.tsx` `Yerler`: menüde duranlar Kısımlar'ın sonunda.
- `gorunumler.ts` `ustOlcu`, `bolumler.ts` `kisimOlcu`: üst menünün ölçüleri ortak görünümden türer, ayarı yoktur.
- `kabuk.css`: basılabilen yazılar 500; `--yz-bas`, `--yz-duz`, `--mut` saydam değil.
- `YzMod.tsx`, `arayer.ts` `yzOf`: öndeki yapay zekâ tanınır, ad ona döner; konuşma düğmesi. Konuşma sitede başlatılır.
- `kabuk.ts` `cubukBoy`, komutlar `cubuk-ikon`, `cubuk-yazi`: çubuğun boyları menüyle eşleşir ya da ayrı ayarlanır.
- Sürüm 25 `oneriTasi`: eski iki parçanın yerine Öneriler geçer.
- Testler: 96. Mac uygulaması bu değişikliklerle paketlenmedi.

### Güncelleme: tek ikon boyu, Firma ayarları kısmı

- `kabuk.css` `--mn-ik`: ortak ikon boyu menünün üst satırında ve görünümlerin dışındaki satırlarda da geçerli. `gorunumler.ts` `SINIRLAR.boy` 16-34.
- `Cubuk.tsx`: İkon boyutu hep durur; eşleşirken bütün arayüzü, eşleşme kapalıyken yalnız çubuğu değiştirir.
- `bolumler.ts` `fayar:<firma>`, `listeayar.ts` `firmaAyari`: firmanın ayarları kendi kısmında; `YerSayfa.tsx` firmanın üç noktasına da koyar.
- Testler: 96. Mac uygulaması bu değişikliklerle paketlenmedi.

### Güncelleme: Çalıştıklarım, solda arama yeri, büyüyen soru alanı

- `bolumler.ts` `calistigim`, `Sekmeler.tsx`: bütün firmaların projeleri, yanında firma adı, son açılan başta. Atölye'ye iki örnek proje eklendi (`data.ts`).
- `Panel.tsx`: yazarken nerede arandığı solda, basınca bütün yerler açılır; çarpı önce yazıyı, sonra seçili yeri bırakır.
- `YzMod.tsx`: soru alanı çok satırlı, en çok 8 satıra kadar büyür (Shift Enter yeni satır).
- Testler: 96. Mac uygulaması bu değişikliklerle paketlenmedi.

### Güncelleme: Zation'ın içinde sohbet

- `sohbet.ts`: sohbetlerin kaydı (`zation-sohbet`), anahtar (yalnız `sessionStorage`), Claude'a akan istek (`@anthropic-ai/sdk`, ilk soruda yüklenir). `sohbetyazi.ts`: saf kısım (ad, kayıt, gönderilecek mesajlar, Markdown).
- `Sohbet.tsx`: `sohbet` türünde pencere. `model.ts` `sohbet` (açar ya da geçer) ve `sohbetSil` (pencereleri ve kapatılanlardaki izi de siler).
- `YapayZeka.tsx`: Yapay zekâ kısmı ayrı dosyada; sohbetler, siteler, model, anahtar. `YzMod.tsx`: Sohbet seçiliyken yazılan Zation'da kalır, alan açık kalır, cevap akarken durdurulur.
- `arayer.ts` `sohbet` arama türü (`!so`); `komut.ts` "Yeni sohbet".
- Gerçek bir anahtarla denenmedi; akış, durdurma ve hatalar taklit cevapla denendi.
- Testler: 99. Mac uygulaması bu değişikliklerle paketlenmedi.

### Güncelleme: sohbet penceresi kendi başına

- `Sohbet.tsx`: solda sohbet listesi (dar pencerede konuşmanın yerine açılır), altta yazı alanı. `SohbetGir.tsx` (eski `YzMod.tsx`): yazı alanı çubuktan pencereye taşındı.
- `model.ts` `sohbet`: sohbetler tek pencerede açılır; `ayrica` ikinci pencere. `sohbetSil`: pencere boş sohbete döner.
- `Kabuk.tsx` `yz-mod`: son bakılan sohbet penceresine geçer, ikinci basışta gelinen pencereye döner.
- `Strip.tsx`: açılışta şerit açık pencerede durur (eskiden başta kalıyordu).
- Testler: 99. Mac uygulaması bu değişikliklerle paketlenmedi.

### Güncelleme: ikon çizgisi yazıyla denk

- `Ico.tsx`, `kabuk.css` `.ik *`: çizgi kalınlığı ekran pikseliyle verilir (`vector-effect: non-scaling-stroke`). İkon büyütülünce çizgisi kalınlaşmaz; önceden 34'lük ikonda 3 piksele çıkıp yazıyı ince gösteriyordu.
- Testler: 99. Mac uygulaması bu değişikliklerle paketlenmedi.

### Güncelleme: Yapay zekâ kısmı yalnız sohbetler

- `YapayZeka.tsx`: seçim ve siteler kalktı. `kalip.ts` `yz`: üç noktada `yz-model`, `yz-anahtar`, siteler; ilk kaç sohbet `yerKac` ile.
- `sohbet.ts` `yzModeller`: tek model listesi (Sohbet modelleri ve siteler). `komut.ts` `yz-model` ve seçenekleri kısayol alır; `SohbetGir.tsx` aynı listeyi kullanır.
- Testler: 99. Mac uygulaması bu değişikliklerle paketlenmedi.

### Güncelleme: Yapay zekâlar düzenlenir, Anahtarlar

- `arayer.ts`: yapay zekâ listesi kullanıcınındır (`kabuk.ts` `yzler`, `yzlerOf`); `yzUrl` yalnız site yazılınca siteyi açar.
- `Ekranlar.tsx`: `YerForm` (arama siteleri ve yapay zekâlar aynı form), `Yapayzekalar` (üç noktada ve Arama'da). `YapayZeka.tsx` `Anahtarlar`.
- `sohbet.ts` `soruTasi`: adresi soruyu taşımayan sitede soru panoya konur.
- Testler: 99. Mac uygulaması bu değişikliklerle paketlenmedi.

### Güncelleme: ChatGPT ve Gemini sohbeti, Projeler tek liste

- `saglayici.ts` (yeni): şirketler, modeller, istek ve akış okuma. `sohbet.ts`: her şirketin anahtarı ayrı, yalnız oturum boyunca. `YapayZeka.tsx` `Anahtarlar`: üç şirket.
- Çalıştıklarım ve ayrı Firma ayarları kısmı kalktı; eski kayıtlar `eskiad.ts` ile Projeler'e ve firmaya döner. `kabuk.ts` `projeFirma`: Projeler'de seçili firma, boşsa Hepsi.
- Firma ve proje logoları `Ico.tsx` `logo:`. Tasarım uygulamasının Uygulamalar aracının adı Kitaplık.

### Güncelleme: başlıklar gizli, Bu pencere parçalardan

- `yerayar.ts`: `baslik` hazırda her yerde kapalı, kısmın kendi adı `adi`; `cizgiVar` ad yazınca çizgiyi kaldırır. Kayıt sürümü 26: `basliksiz` eski başlık seçimlerini bir kez sıfırlar.
- `kalip.ts`: Tarayıcı (`web`) grubu, `WEB_PARCA`, `webAyir`. `islevyer.ts`: `ORTAK` ve `SAYFANIN`, ikisi birlikte `PARCALAR`.
- Yeni not ve Yeni görev listesi komutları kalktı; var olan not ve görev pencereleri durur.
- Testler: 104. Mac uygulaması bu değişikliklerle paketlenmedi.

### Güncelleme: öneriler, sabitleme, tarayıcı ayarları, çubukta firma adı

- **Öneriler:** son kapatılan pencereler, son girilen siteler (siteden bir sayfa), sohbetler ve projeler. Geçmiş, işlevler ve ayarlar önerilmez. Kaç tane duracağı üç noktanın ilk katında: En fazla ve Birim (öğe ya da satır).
- **Sabitle ve Çıkar** her sağ tık menüsünde aynı (`ogemenu.ts` `sabitIsleri`): Sabitle henüz durmadığı yerleri, Çıkar yalnız durduklarını gösterir. Öneriler'e site, proje, uygulama ve işlev de sabitlenir; sabitlenen, açık olsa da durur.
- **Tarayıcı ayarları** ayrı kısım (`kg:tarayici`): geçmişi kaydetmek, göz atma verilerini silmek, yer işaretlerini içe aktarmak. Hesap'tan ve Geçmiş'in başından çıktı.
- **Görünümden gelen ayarlar** (`yerayar.ts` `oto`): başlıkların konumu ve ayırıcı çizgi seçilmediyse görünümle değişir; seçilen her görünümde kalır, Otomatik geri döndürür.
- **Çubuk:** firma adı adın altında, üstünde, yanında ya da gizli. "İki satıra göre büyüt" çubuğu 44'ten 60'a, ikonu 20'den 36'ya çıkarır (`cubukboy.ts`). Çubuk ve menü rengi Görünüm'den buraya taşındı.
- **Cam yan menü:** proje, araç ve sohbet pencerelerinin sol menüsü, malzeme cam seçiliyken çubukla aynı camdan.
- Testler: 107. Mac uygulaması bu değişikliklerle paketlenmedi.

### Güncelleme: toplu seçim, sayfa menü, cihaz görünümü, Alternatifler

- **Alternatifler** (`web/src/alternatifler/`): denenen başka düzenler asıl arayüzden ayrı durur, seçilmedikçe yüklenmez. ChatGPT'nin sağ panel denemesi buraya taşındı (`sag-panel/`). Görünüm › Alternatifler'den seçilir; yeni deneme eklemenin yolu klasörün README'sinde.
- **Pencereleri seç** (`Secim.tsx`, `secim.ts`): birden çok pencere birlikte kapatılır, taşınır, yer imlerine ya da Sonra oku'ya eklenir, bağlantıları kopyalanır. ⇧ aradakileri de seçer. Kapatılanlar eski sıralarıyla geri gelir (`topluGeri`), sabitler kapanmaz.
- **Menü boyu:** menü artık A4 oranında. Küçük (adayla aynı genişlikte) ya da Sayfa (alttan yükselen büyük yaprak).
- **Arama önerileri:** yazılan koyu, kalanı soluk; satırın sonundaki ok öneriyi yazı alanına koyar.
- **Tarayıcı:** Cihaz görünümü (`cihaz.ts`: telefon, tablet), liste görünümünde tek satırlık yakınlık, Tam adresi göster, Yeni bağlantılar Zation'da ya da varsayılan tarayıcıda (`baglanti.ts`).
- Testler: 112. Mac uygulaması bu değişikliklerle paketlenmedi.

### Güncelleme: öndekinin kısayolları, cam menü, iOS'a yakın ölçüler

- **Çubuğun sağı:** öndekinin kısayolları hazır gelir (`kabuk.ts` `HAZIR_KISA`): sitede okuma modu, yer imi ve paylaş, ötekilerde ilk üçü. Seçim değiştirilince o kalır, hepsi çıkarılırsa boş durur; dar pencerede sığdığı kadarı çizilir.
- **Claude düğmesi** çubuktan kalktı, Yapay zekâ düğmesi duruyor. Yirmi yedinci sürüm eski kayıttan bir kez alır, sonradan eklenirse kalır.
- **Cam:** çubuk, menü ve sağ tık menüsü aynı malzemeden (`kabuk.css` CAM). Koyu camda arkadaki kısılır, beyaz sitenin üstünde de yazı okunur. Mac'te site ayrı katman olduğu için menü daha dolu kalır.
- **Ölçüler** (`gorunumler.ts`): ikon 22, yazı 17, çerçeve payı 12, ızgarada sırada üç kutucuk. Elle değiştirilmiş ölçüler ve kaydedilen görünümler korunur (`iosTasi`).
- **Menü boyu: Dar** eklendi (300 geniş).
- Testler: 113. Mac uygulaması bu değişikliklerle paketlenmedi.

### Güncelleme: eşit sıralar, tek standart menü, firma ve projeler

- **Dolu ve Izgara:** sıralar eşit bölünür, tek kutu kalmaz (4: 2-2, 5: 3-2, 7: 3-2-2). Dolu'da ad yazmaz, işlevler Izgara'dadır ve adlarını korur. Elle değiştirilmiş ölçüler kalır (`dengele`).
- **Menü:** hazır boy 300 geniş, kenar payı 16 (Standart); Geniş ve Sayfa duruyor. **Menü stili** aramadan da seçilir; Kartlı, bölümleri çizgi yerine kutuyla ayırır.
- **Öneriler** üstündeki listeye bitişiktir, arada boşluk ve çizgi yoktur.
- **Hazır görünüş** koyu ve cam (`ilkgorunum.ts`, bir kez uygulanır; sonra kullanıcının seçimi kalır).
- **Firma ve projeler** tek kısım, Hesap'ın üstünde: üstte Hepsi ve firmalar, altta projeler. Projenin içinde "Projeyi aç" satırı yok, başlıkta proje ve firma yazar. Proje sağ tıkla gizlenir, aramadan geri gelir.
- **Sohbetler:** üç noktadan ad değiştirilir ya da silinir.
- Testler: 114. Mac uygulaması bu değişikliklerle paketlenmedi.

### Güncelleme: tek üç nokta, çubuk boyu, telefon yaprağı, yeni firma ve proje

- **Bu pencere** tek sayfa: pencerelerin üç noktası ve çubuktaki iki çizgi aynı yeri açar. En üstte katlı Pencere ayarları, altında öndekinin işlevleri. Menü yeni açıldığında üç nokta öndeki pencerenindir, kaydırınca bakılan kısmın olur.
- **Çubuk boyu** (`cubukboy.ts`): Küçük 44, Orta 54 (hazır), Büyük 60. Orta'da ikon 26, çevresindeki pay 14; iki satırlı adın üstünde ve altında 10 pay var. "İki satıra göre büyüt" açık kayıt Büyük olur.
- **Çubuğun sağı:** kısayollar, hepsi sığarsa adıyla yazılır (Kısayolların adını yaz). Cihaz görünümünde yerlerini önizleme denetimleri alır: cihaz, eksi, yüzde, artı, dışarıda aç.
- **Telefon yaprağı** (`yaprak.ts`): 760'tan dar ekranda menü alttan, ekranın eninde gelir. Tutamacı aşağı çekmek ya da ona basmak kapatır, az çekince yerine döner.
- **Firma ve projeler:** firma seçimi tek satır; altında firmalar (üç noktası firmanın kendi menüsü) ve Yeni firma açılır. Yeni proje listenin sonundadır. Eklenenler `ekfirma.ts`'te saklanır, kendi sayfalarında adı değişir ve silinir, yedeğe girer. Firma silinince projeleri de silinir.
- **Tarayıcı:** Yerel adresler (localhost ve benzeri) için ayrı açılış yeri (`bagyer.ts`). Tarayıcı ayarlarının altında Geçmiş, İndirilenler ve Şifreler. Yakınlık aramada kendi adıyla bulunur.
- **Şerit:** kenar payı pencerelerin eni belli olduktan sonra ölçülür; açılıştan sonraki ilk işlemde şerit artık yana kaymaz.
- Mac derlemesini bekleyenler: Global Privacy Control, kamera ve mikrofon izinleri, indirme klasörü, geliştirici modu.
- Testler: 117. Mac uygulaması bu değişikliklerle paketlenmedi.

### Güncelleme: 270 menü, küçük çubuk, saydam koyu cam, yazılı işlevler, site izinleri

- **Tek en, 270:** iOS'un küçük menüsü (238) ile penceresinin (300) ortası. Menünün içi 238, kenar payı 16, ikonla yazı arası 8, satırın üstü ve altı 10, ikon 20. Telefonda satır en az 44. Menü boyu › Geniş 360'tır. Elle değiştirilen ölçüler ve kaydedilen görünümler taşınmaz.
- **Çubuk boyu** hazırda Küçük: 44 yükseklik, ortası menüyle aynı 270 en. Yenile ve kapatın yeri yalnız fare gelince ayrılır. Orta ve Büyük duruyor.
- **Koyu cam:** arkadaki sayfa daha çok görünür. Arkanın açıklığı daraltılır (`--cam-suz`), yazı bir ton açıktır.
- **İkonlar:** işlevler hazırda Izgara yerine liste. Listede işlev ve ayarların ikonu yok; ikon pencere, site, proje ve sohbetindir. Geri almak: İşlev ikonları (Görünüm). Aramada ikonlar durur.
- Bu pencere'de kısa adlar: Kapat, Çoğalt, Ad ver. Sığmayan değer yarım yazılmaz, gizlenir.
- **Site izinleri** (Tarayıcı ayarları): kamera, mikrofon, konum, açılır pencere, JavaScript. Site ayarları aynı izinleri öndeki site için değiştirir, örnek düğmeler kalktı. Kod: `izin.ts`, `IzinSayfa.tsx`; `zation-izin` olarak saklanır ve yedeğe girer, gizli pencerede verilen yazılmaz.
- Mac'te izin ekranları kapalıdır: izinleri uygulayacak kod henüz yok. İzlenmeme isteği (GPC), indirme klasörü ve "nereye ineceğini sor" da Mac tarafını bekliyor. Uzantılar ve kişi bilgisi doldurma yok.
- Testler: 119. Mac uygulaması bu değişikliklerle paketlenmedi.

### Güncelleme: artı tuşu, hizalama, ayrı Firmalar ve Projeler, çizilmiş arka planlar

- **Artı tuşu:** "Yeni …" satırı olan her kısmın üç noktasında ve Görünüm'ünün başında tek ayar: Başta, Sonda, Gizli. Alanlar'da hazırda gizlidir; yeni alan üç noktadan ve aramadan açılır.
- **Hizalama** Görünüm'de görünümlerin hemen altındadır ve yalnız o kısmındır (`yerayar.ts` `hiza`, `oto` görünümünkine uyar). Alanlar hazırda ortadadır.
- **Izgara ve Dolu ayrıldı:** Izgara'da her öğe sütununda kalır, son sırada boş yer olabilir. Sayıya göre bölmek yalnız Dolu'nundur (`sutunaDon`). Hızlı erişim hazırda yazısızdır.
- **Firmalar**, **Projeler** ve ikisinin bir aradaki hâli **İşlerim** ayrı kısımlardır (`kalip.ts` `ISLERIM`). Projeler'de bütün firmaların projeleri, son açılan başta durur.
- **Yapay zekâ** tektir: kısmı sohbetleri gösterir, çubuktaki düğmesi ve kısayolu penceresini açar (`kabuk.ts` `asilKom`). Eski "Yapay zekâ modu" kayıtları kendiliğinden çevrilir.
- **Öneriler**, pencerelerle aynı görünümdeyse onların kabında sürer: arada boşluk ya da yarım sıra kalmaz (`bitisikMi`). Adı ya da çizgisi açılırsa yine ayrılır.
- **Dokuz yeni arka plan:** Dağlar, Şehir, Dalgalar, Çöl, Harita, Geometrik, Noktalı, Kareli, Canlı. Işık değil, çizim ve desendir; hareketsizdir, her birinin açığı ve koyusu vardır (`arkaplan.css`, `arka/`).
- Aramada uzun seçenek listelerinde (stil, arka plan) uyanlar başa gelir.
- Düzeltme: ayar sürümü eski yazıldığı için otuzuncu sürümün çevrimi her açılışta yeniden çalışıyordu; seçilen bazı görünüm ayarları açılışta geri dönebiliyordu.
- Testler: 120. Mac uygulaması bu değişikliklerle paketlenmedi.

### Güncelleme: saydam cam, her görünümde hizalama, düğme ayarları üç noktada

- **Cam:** menü ve çubuk daha az bulanık (koyuda 14, açıkta 18) ve daha saydam. Bizim çizdiğimiz pencereler (sohbet, proje, not) ve telefon enindeki sitenin iki yanı da camdır: arkalarında duvar kâğıdı bulanık görünür (`serit.css` `--pn-cam`). Site içeriği kendi zemininde kalır.
- **İkon kapatmak** Liste ve İkili'de de çalışır: gizleme kuralını sonradan gelen bir kural eziyordu.
- **Hizalama** her görünümde vardır (`gorunumler.ts` `icHiza`): satırda ikonla ad, Dolu'da kutudaki ikon, ötekilerde öğeler yaslanır. Başlık da ona uyar. Liste ve Dolu'da eskiden etkisiz duran kayıt hazır hâline döner (`hizaAc`, ayar sürümü 32).
- **Artı tuşu** ve **Görünüm düğmesi** kısmın üç noktasının ilk sayfasındadır, Görünüm'de değildir. Görünüm düğmesi Alanlar'da ve Hızlı erişim'de hazırda gizlidir.
- **Mikrofon** menüde hep üç noktanın yanındadır; kısma göre çıkan görünüm düğmesi solunda belirir. Kısımların içinde yerini iğne alır.
- Üç nokta sayfasında ayarlar düz yazıdır; ikon yalnız alanlarda ve kısımlardadır.
- Testler: 120. Mac uygulaması bu değişikliklerle paketlenmedi.

### Güncelleme: satırda aç/kapat, Bu pencere'nin üç noktası, kenarından büyüyen menü, yayla

- **Görünüm:** İkon, Yazı ve Arka plan satırının sağında aç/kapat vardır; satırın kendisi altındaki ayarları açar. Kapatınca altı da kapanır. Kısmın Başlık satırı da aynıdır.
- **Bu pencere** sayfasında yalnız öndeki pencerenin işlevleri durur. Pencerelerin ayarları sağ üstteki üç noktadadır (`yk:sekme`). Üç nokta artık çember içinde, artı ile aynı çizimde (`uc-nokta`).
- **Menünün ölçüsü** (`panelboy.ts`, `panelolcu.ts`): yan kenarından çekince ortası yerinde kalıp iki yana birden genişler, üst kenarından uzar, köşesinden ikisi birden. Kenara iki kez basmak ya da Menü boyu'ndan bir boy seçmek hazır ölçüye döner. Dar ekranda yoktur.
- **Izgara** yazısı altında açılır (`izgaraYazili`, ayar sürümü 33). Dolu yazısız kalır.
- **Cam** biraz daha saydam ve az bulanık (koyuda 11, açıkta 14). Mac'te menü artık dolu değil, camdır; yalnız arkasında şeride oturmuş bir Mac uygulaması varsa dolu kalır, çünkü o bulanmaz.
- **İki yeni arka plan:** Yayla ve Yayla yolu (yaylaya çıkan kırmızı araba). Açığı gündüz, koyusu gece.
- Testler: 122. Mac uygulaması bu değişikliklerle paketlendi (25 Aralık 2026).

### Güncelleme: içten dışa kutular, büyük logolar, arayüz yakınlığı, üst satır

- **Görünümün ayarları** içten dışa sıralıdır (`gorunumler.ts`): İkon, Yazı, İkon kutusu, Öğe kutusu, Grup kutusu, Yerleşim. Üç kutunun rengi ayrıdır ve birlikte kullanılabilir: Yok, Hafif, Belirgin, Firma rengi, Logo rengi (yalnız ikon kutusunda). Üstüne gelince öğenin ya da yalnız ikonun kutusu renklenir. Yazının boyu ve öğenin yan boşluğu da ayardır.
- **İkonun yeri sabittir** (`alan`): ikon ve logo yerinden büyükse ortasında taşar; kutu, yazı ve sütun kaymaz. 0 (Oto) olunca yer ikonla büyür.
- **Logo ayrı boydadır** (`logo`, hazırı 30): site, uygulama, proje ve alanın işareti çizgili ikondan (20) büyüktür. Satır 44 oldu (`logoBuyut`, ayar sürümü 34). Üst menünün satırları artık sıkıştırılmaz, alttakilerle aynıdır.
- **Büyük ikon** stili Spotlight'ın ölçüsündedir: 36'lık ikon kendi kutusunda, satır 56.
- **Arayüz yakınlığı** tarayıcıda da çalışır. Ekrandan okunup CSS'e yazılan her piksel `cssOlcek` ile bölünür, CSS'te `vh` ve `vw` de `--yk` ile. Yeni bir ölçüm yazarken ikisi de unutulmamalı. Siteler büyümez, onların yakınlığı ayrıdır.
- **Üst satır** (`islevYeri`, `cubukboy.ts` `ustSatirMi`): öndeki pencerenin işlevleri pencerelerin üstünde, sağda durur; çubukta kısayollar ve oklar kalır. Pencereler satırın altından başlar, çünkü Mac'te siteler arayüzün üstüne çizilir. Telefonda da görünür. İşlevlerin yeri Çubukta seçilince eski düzene dönülür. Üst satırın kutusu: Yok, Tek tek, Grup.
- **Düzeltme:** telefon yaprağının tutamacı ile üstteki taşıma şeridi aynı sınıfı kullanıyordu, şerit masaüstünde kayboluyordu. Tutamaç artık `kb-yaprak-tut`.
- Testler: 126. Mac uygulaması bu değişikliklerle paketlenmedi.

### Güncelleme: çubuk menüye dönüşür, üst satır önde olanı izler, telefonda küçülür

- **Menü çubuğun kendisidir** (`morf.ts`, `kabuk.css` `kbMorf`): ada basınca çubuğun ortası yukarı büyür ve menü olur, kapanınca çubuğa iner. Çubuğun satırı menünün en altında kalır, iki yanındaki düğmeler çekilir. Büyüme kırpmadır, içindekiler kaymaz. Kapanışta menünün bir kopyası iner, kendisi hemen kalkar. Çubuk üstteyken eski açılış geçerlidir.
- **Seçilen nereye gelir:** alt satırda yazar. Pencerenin adı yazıyorsa o pencerede, `Yeni pencere` yazıyorsa yanında yeni pencerede açılır; artı ve ad ikisi arasında geçirir. Boş pencere açılmaz.
- **Kapatmak:** ada bir daha basmak, pencereye ya da boşluğa basmak, esc, telefonda tutamacı aşağı çekmek.
- **Çubuk düzenlenirken**, kısayol verilirken ve menüden çubuğa bir şey sürüklenirken yandaki düğmeler görünür (`data-cubuk`, `.ceker`); geniş ekranda menü çubuğun üstüne kalkar.
- **Üst satır iki kısımdır:** önde olanın işlevleri (menü açıksa menünün: görünüm, Sabitle, Düzenle) ve kullanıcının koydukları; ikincisi değişmez. Üst satır kapalıysa menünün işlevleri yazı alanının yanındadır.
- **Üst satırda sekmeler** (`ustSekme`, hazırda Yok): solda pencerelerin ya da alanların adları, basınca geçilir.
- **Telefonda kaydırınca** (`kucul.ts`, kararı `kayma.ts`): çubuk yalnız ada iner, üst satır çekilir, pencere yerlerini alır. Yukarı kaydırınca, başa gelince ya da küçük çubuğa basınca geri gelir. Başka adresteki sitenin içindeki kaydırma görülemez, orada küçülmez.
- **Düzeltme:** pencerenin boyu değişince öndeki pencere yine ortalanır.
- Testler: 127. Mac uygulaması bu değişikliklerle paketlenmedi.

### Güncelleme: ikinci satır çubuğun hemen üstünde

- **Yeri** (`cubukboy.ts` `ISLEV_YERI`, `kabuk.css` `.kb-iki`): öndeki pencerenin işlevleri artık ekranın tepesinde değil, çubuğun 8 üstünde, ortalı, onunla aynı boyda ve aynı camda durur. Pencereler iki satırın üstünde biter. `İşlevlerin yeri` üç seçeneklidir: Çubuğun üstünde (hazır), Ekranın üstünde, Çubukta.
- **Eski kayıt** (`surum` 35): Ekranın üstünde kayıtlıysa çubuğun üstüne iner, kutusuzsa grup kutusunu alır. Çubukta seçilmişse öyle kalır.
- **İçinde ne var:** pencerenin kendi işlevleri ve kullanıcının sağa koydukları. Kendi işlevi olmayan pencerede (not, sohbet) Boyut, Sabitle, Böl durur.
- **Menü açılınca** ikinci satır çekilir, menü onun yerine büyür; menünün işlevleri kendi başlığındadır. Çubuk düzenlenirken iki satır da görünür, menü ikisinin üstüne kalkar.
- **İkinci satırda sekmeler** açıksa ayrı bir grup olarak solda durur. Yer daralınca işlevlerin adları kalkar, ikonları kalır.
- **Telefonda** kaydırınca iki satır birlikte çekilir, yalnız ad kalır.
- Testler: 127. Mac uygulaması bu değişikliklerle paketlenmedi.

### Güncelleme: pencere düğmeleri, öndekinin kısmı, klasörler, üç sayfa aracı

- **İkinci satır üç yerdir** (`Kabuk.tsx`, `kabuk.css` `.kb-iki-yan`): solda pencerenin düğmeleri (Yan menü, Boyut, Kenara sabitle, Böl; `cubukboy.ts` `PEN_DUGME`), ortada öndekinin kendi işlevleri, sağda kullanıcının koydukları. Orta hep ortadadır. Kendi işlevi olmayan pencerede (not, sohbet) aynı düğmeler ortada adlarıyla durur. Çubuğa ayrıca konan düğme burada tekrarlanmaz. 760'tan dar ekranda sol grup yoktur. `Pencere düğmeleri` ile kapanır.
- **Aşağıda gelen kısım** (`ilgili.ts`, `bolumler.ts` `ondekiKisim`): menüde aşağı kaydırınca öndeki pencerenin kısmı gelir. Projede onun ekranları, terminalde terminaller, sitede tarayıcının işleri. Notta ve boş pencerede son açılan kısım. O açılışta bir kısma girildiyse o kalır. Ayar: `Aşağıda gelen kısım` (Öndeki pencerenin, Son açılan).
- **Menünün alt satırı** üst satırla aynı iç boşluktadır: artı, üç noktanın tam altında. İki çizgi menü açıkken çekilir; menü ondan açıldıysa kalır.
- **Pencere klasörleri** (`Ust.tsx` `KlasorluListe`, `Alanlar.tsx`): `Yeni klasör`, sağ tık ya da Pencereleri seç › Klasör. Adı hemen yerinde yazılır. Basınca toplanır: içindeki pencereler şeritten de çekilir, kapanmaz. Pencere satırı klasörün üstüne bırakılınca içine girer. Izgarada klasör bir kutucuktur, açıkken içindekiler altta kendi adıyla durur.
- **Site listelerinde** `Yeni klasör` satırı görünür; yeri ve gizliliği listenin üç noktasında.
- **Sayfa araçları** (`web.rs`, yalnız Mac): Öğe gizle, Sayfayı koyulaştır, Sesi kapat ya da aç. Sayfa yenilenince kalkarlar. Tarayıcı önizlemesinde soluk dururlar.
- Eksik kalanlar: site izinlerinin Mac'te uygulanması, reklam engelleme, indirme klasörünü seçmek, tek sitenin verisini silmek, şifre doldurma, eklentiler.
- Testler: 128. Mac uygulaması bu değişikliklerle paketlenmedi.

### Güncelleme: tek parça ikinci satır, nerede açılsın, bekleyen pencereler

- **İkinci satır tek parçadır** (`Kabuk.tsx`): pencerenin düğmeleri, ince bir çizgi, öndekinin işlevleri. Hepsi adıyla ve ortada. Sığmazsa pencerenin düğmeleri çekilir, işlevler kalır. Yalnız ikon olanlar (kullanıcının sağa koydukları dahil) alt satırdadır.
- **Önizlemeden çık**: cihaz görünümündeki sitede ikinci satırın sonunda `Çık` durur.
- **Menünün altı** (`kabuk.css` `.kb-yersec`): pencerenin adı ve artı yerine `Bu pencere | Yeni pencere`. Seçilen şeyin nerede açılacağını söyler; seçili olana basmak menüyü kapatır. Ad yalnız listede kalır.
- **Yeni pencere satırı** listede hazırda gizlidir (ayar sürümü 36); Pencereler'in üç noktasından geri gelir. `Yeni terminal` kendi satırında durur.
- **Bekleyenler** (`model.ts` `toplaStrip`): bir hafta bakılmayan pencere, toplanmış `Bekleyenler` klasörüne girer. Hiçbiri kapanmaz; oradan açılan pencere klasörden çıkar. Başta ya da kenarda sabit, klasörde ve bölmede olanlar, terminal ve Mac uygulamaları yerinde kalır. Süre ilk açılıştan sayılır. Ayar: `Bakılmayanları topla` (Kapalı, 3 gün, 1 hafta, 1 ay).
- **Saklamak için sürükle**: Pencereler listesindeki satır Hızlı erişim'in üstüne bırakılınca oraya eklenir; pencere kapatılsa da kalır.
- Testler: 129. Mac uygulaması bu değişikliklerle paketlenmedi.

### Güncelleme: medya düğmeleri

- **Bir şey çalarken** alt satırda, okların dışında üç ikon belirir: önceki, başlat ya da durdur, sonraki. Gelip gidince hiçbir şey kaymaz. 760'tan dar ekranda ikinci satırın sonundadırlar. Durdurulan şey düğmesini 10 dakika korur, penceresi kapanınca hemen gider.
- Çalan pencere önde olmasa da, başka alanda olsa da çalışırlar. Birden çok şey çalıyorsa en son başlayan denetlenir. Sitenin "sonraki"si yoksa düğme soluktur, "önceki" başa sarar.
- **Menüde**: Başlat ya da Durdur, Önceki parça, Sonraki parça, Çalan pencereye git (aranınca çıkarlar, kısayol verilebilir). Ayar: `Medya düğmeleri`.
- **Mac** (`web.rs` `MEDYA_ON_JS`, `MEDYA_JS`; `medyaOlay.ts`): her siteye iki saniyede bir sorulur. Sayfanın tarayıcıya bildirdiği medya düğmeleri (mediaSession) kullanılır. Sessiz oynayan videolar ve 5 saniyeden kısa sesler sayılmaz. Başka siteden gömülmüş oynatıcılar görülmez.
- **Tarayıcı önizlemesi**: yalnız YouTube videosu denetlenir; `watch`, `shorts`, `live` ve `youtu.be` adresleri gömülü oynatıcıda açılır. O çerçeveye Zation'ın adresi (origin) gider, yoksa YouTube açılmaz.
- Testler: 131. Mac uygulaması bu değişikliklerle paketlenmedi.

### Güncelleme: Müzik kısmı

- **Müzik** (`Muzik.tsx`, kısım `muzik`) Emoji gibi kendi başına bir araçtır; çubukta emojinin yanında ikonu var (ayar sürümü 37: eski düzene bir kez eklenir, kaldırılırsa geri gelmez).
- Üstte çalan ve üç düğmesi, altında öteki çalanlar (her birinin başlat ya da durdur düğmesi), sonra müziğin açılacağı yerler: YouTube Music, Spotify, Apple Music, SoundCloud (`medya.ts` `MUZIK_SITE`). Site zaten açıksa yanında `Açık` yazar ve oraya geçilir. Gizli ve kilitli alanda logolar istenmez.
- **Mac'in Müzik ve Spotify uygulamaları** (`muzik.rs`, `Info.plist`): kuruluysa listenin sonunda dururlar. Satır uygulamayı açar, sondaki düğme çalmayı başlatır. Çalınca çubuktaki düğmeler onları da denetler.
- macOS her uygulama için ilk basışta "Otomasyon" izni sorar. Düğmeye basılmadan hiçbir şey sorulmaz; izin verilmezse bir daha basılana kadar sorulmaz.
- **Öncelik tarayıcıda açık olanlardadır.** Hiç başlatılmamış video da kısımda durur ve oradan başlatılır (`medya.ts` `hazirIsle`); çubuktaki düğmeler yalnız bir şey çalınca gelir. Mac'te sayfadaki en uzun, en az yarım dakikalık sesli video ya da ses bulunur (`web.rs` `MEDYA_JS`).
- Çalan pencere öndeyken bu listeden açılan site onun yerine geçmez, yanına açılır.
- Testler: 133. Mac uygulaması bu değişikliklerle paketlenmedi; Müzik ve Spotify uygulamalarının denetimi çalıştırılıp denenmedi.

### Güncelleme: Medya merkezi

- **Müzik** kısmının adı **Medya** oldu (kimliği `muzik` kaldı, eski düzenler bozulmaz). Terminaller gibi açık bütün medyayı tek yerde toplar.
- Üsttekinin beş düğmesi var: önceki, 10 saniye geri, başlat ya da durdur, 10 saniye ileri, sonraki. Her satırın sonunda kapatma düğmesi durur; sabit pencerede yoktur. Birden çok şey çalıyorsa **Tümünü durdur** satırı çıkar.
- Kapatılan medya (en çok beş) altta durur, basınca geri açılır (`medya.ts` `kapananMedya`). Kaynağı son kapatılan pencerelerdir: gizli ve kilitli alandakiler girmez. Çalanların adı yalnız bellekte tutulur; yeniden yükleyince listede yalnız YouTube videoları tanınır.
- Başka alandaki pencere kapatılınca artık o da son kapatılanlara düşer (`model.ts` `close`).
- Çubuktaki medya düğmelerinin dördüncüsü Medya'yı açar.
- Testler: 134. Mac uygulaması bu değişikliklerle paketlenmedi.

### Güncelleme: Medya, Terminal gibi

- **Medya** menüde Terminal'in yanındadır (Kayıtlar; ayar sürümü 38: hazır yerinde duran bir kez taşınır, kullanıcının başka bölüme koyduğu kalır).
- Açık bütün medyalar alt alta durur: önce bu alandakiler, sonra öteki alanlardakiler alanın adıyla. Sıra pencerelerin sırasıdır, çalan değişince satırlar oynamaz.
- Her satırın sonunda başlat ya da durdur ve kapat vardır. Denetlenenin altında önceki, 10 saniye geri, 10 saniye ileri ve sonraki durur.
- Ayrı yüzen kartlar (Şu an) denendi ve kaldırıldı: inenler İndirilenler'de, sohbetler Yapay zekâ'dadır.
- Testler: 135. Mac uygulaması bu değişikliklerle paketlenmedi.

### Güncelleme: Tam ekran ve sunum

- **İki ayrı şey, iki ayrı ad.** **Çerçevesiz** bir boyuttur: sunum, tarayıcı penceresini kenardan kenara doldurur. **Tam ekran** bir anahtardır: videodaki gibi pencereyi aşar, bütün ekranı kaplar. Biri ötekini değiştirmez; tam ekranda da Kare ya da Telefon seçilebilir.
- **Sunum bir araç kısmıdır** (Araçlar, emojiyle birlikte; `SunumKisim.tsx`): boyutlar (Çerçevesiz, Yatay 16:9, Kare 1:1, Tablet 3:4, Telefon 9:16), kullanıcının boyutları, **Yeni boyut**, çizginin altında **Tam ekran** ve sunum açıkken **Sunumu bitir**. Çubukta düğmesi `b:sunum`dur (ayar sürümü 39 bir kez ekler, kaldırılırsa geri gelmez); tam ekranda ve sunumda düğme kaldırılmış olsa da belirir. Her boyut kısayol alabilir (`sunum/kare`).
- Boyuta basınca uygulama o orandaki çerçevede başlar; sunum açıkken yalnız boyut değişir (`Sunum.tsx`, `sunumOlay.ts`, saf mantık `sunum.ts`). Kenarından ya da köşesinden çekilir, iki yanı birden oynar, hep ortada kalır; elle çekince oran bırakılır. Kenara 48 px kala ekranı doldurur. Kenarına çift tıklayınca Çerçevesiz olur, bir daha tıklayınca Yatay'a döner. **Yeni boyut** çerçevenin şimdiki hâlini adıyla saklar.
- Üç noktasında **Sunum büyüklüğü** (%100–%200, hazırda %125: içerideki çözünürlüğü düşürür, siteler dahil her şey büyür) ve **Başlarken tam ekran** (hazırda açık) vardır. Arayüzün yakınlığı (artık %200'e kadar) yalnız arayüzü, sitenin yakınlığı yalnız o siteyi büyütür.
- Tam ekrandan çıkmak sunumu bitirmez, çerçeve pencerenin içinde sürer. Çerçevenin içinden istenince tam ekrana dıştaki sayfa geçer.
- Çerçeve gerçek bir penceredir (iframe): dar olunca telefon düzenine geçer. Başlarken ve biterken uygulama kayıttan yeniden açılır, siteler de yeniden yüklenir.
- Tam ekrana tarayıcı izin verir. Claude'un içindeki tarayıcı isteği cevapsız bırakır: orada satırda "Burada açılmıyor" yazar, Çerçevesiz ise bölmeyi doldurur. Mac uygulamasında yalnız Tam ekran vardır.
- Testler: 138. Mac uygulaması bu değişikliklerle paketlenmedi.

### Güncelleme: Çekme takılı kalmaz

- Pencerenin kenarı, sunum çerçevesi, menünün kenarı ve sıralama tutamakları yalnız düğme basılıyken fareyi izler. Bırakma anı kaçarsa (pencerenin dışında bırakmak, sağ tık menüsü) ilk harekette biter ve son ölçü kalır. Eskiden boyut fare gezdikçe değişmeyi sürdürürdü.
- Kenara yalnız basmak pencerenin boyutunu değiştirmez.

### Mac uygulaması paketlendi (1 Ocak 2027)

- `web/paketle.sh` ile, bu satıra kadar yazılı bütün güncellemelerle. 138 arayüz, 21 Rust testi geçti; uygulama açıldı, kaydında hata yok.
- Uygulamanın içinde elle denenmedi: gerçek sitelerde medya düğmeleri, Müzik ve Spotify'ı yönetmek, öğe gizleme, sayfayı koyulaştırma, sesi kapatma, gerçek indirmeler.
- Önceki paket ve kayıtları: `web/src-tauri/target/yedek-2027-01-01/`.

### Güncelleme: Oklar sırayla, pencereyi büyütme, menüde düzeltmeler

- **Oklar** pencereler arasında sırayla gider: ekran bölünmüşse önce alttaki (yandaki), sonra sonraki sütun. `ok-sira` ayarı **Sütun sütun** yapılınca yalnız sütunlar gezilir (`model.ts` `sutunlar`, `yandaki`). Son pencerede sağ ok artıya döner ve menüyü Yeni pencere seçili açar; üzerinde beklemek açmaz.
- Bölmede önde olan yarının ince bir çerçevesi vardır.
- **Büyüt / Küçült** (`buyut`, ikinci satırda): öndeki pencere ekranı doldurur, bir daha basınca önceki boyuna döner (`Pane.wo`). Bölmede yalnız o yarı kalır (`Bol.buyuk`), ötekine okla geçilir. Elle boy seçmek büyütmeyi bırakır.
- **Boylar tam sığar:** iki Orta, üç Küçük yan yana. **En küçük boy** ayarı (`en-kucuk`, hazırda kapalı) açılınca dört pencere sığan bir boy daha gelir.
- **Yeni pencere** seçiliyken menünün altında öndeki sitenin işlevleri gelmez; açılacak bir şeyin kısmı gelir. Başlıkta hep bulunulan kısmın adı yazar (eskiden "Yeni pencerede aç" kalıyordu).
- Menüdeki yumuşak kaydırma Safari'nin motorunda yolda kesilince menü eski kısımda kalıyor, Kısımlar düğmesi yanlış yere gidiyordu: kesilirse artık yerine doğrudan gidilir (`Panel.tsx` `kaydir`).
- Menü açılınca çekilen düğmelerin camı da söner.
- Testler: 140. Mac'in motorunda (WKWebView) kullanıcının ayarlarının kopyasıyla denendi.
- Mac uygulaması bu değişikliklerle paketlendi (1 Ocak 2027, akşam); uygulamanın kendi içinde elle denenmedi. Önceki paket ve kayıtları: `web/src-tauri/target/yedek-2027-01-01-aksam/`.

### Güncelleme: Medya yönetimi, Büyüt, ekranı bölme

- **Menü kendi açan tıklamayla kapanmaz.** Sağdaki Medya düğmesi gibi düğmelerde gerçek tıklama menüyü açıp aynı anda "dışarı basıldı" sayıyordu (`Kabuk.tsx`). Betikle `.click()` bunu göstermez: böyle düğmeler gerçek tıklamayla denenir.
- **Medya'nın düğmesi sağdadır**, okların yanında hep durur (ayar sürümü 40: soldaki bir kez kalkar). Bir şey çalınca önceki, başlat ya da durdur ve sonraki onun sağında açılır, hiçbir şey kaymaz. Dar ekranda yalnız çalarken gelir.
- **Medya kısmı yönetim yeridir:** en üstte ses (hoparlör susturur, sürgü açık bütün medyaların sesini ayarlar), altında açık medyalar, kapatılanlar ve Mac'in müzik uygulamaları. Açılacak siteler yalnız hiç medya yokken görünür.
- Ses 0–100'dür (`Medya.ses`); `medya/ses-artir` ve `medya/ses-azalt` işlevleri kısayol alır. Mac'te sayfaya `ses:40` işiyle gider (`web.rs`), sonra başlayan parçalar da o sesle çalar; Müzik ve Spotify'da uygulamanın kendi sesi değişir (`muzik.rs`).
- **İkinci satırda** pencerenin düğmeleri artık **Büyüt / Küçült** ve **Ekranı böl**. Yan menü, boyut ve kenara sabitleme iki çizginin altındadır.
- **Ekranı böl** önce alt alta, sonra yan yana böler, üçüncü basışta kaldırır. Yandaki pencereyle bölününce kimse yer değiştirmez, içinde olunan pencere önde kalır.
- Testler: 142 arayüz, 21 Rust.

### Güncelleme: Pencere düğmeleri ikon, listeler alana bağlı, Hızlı erişim açık olanı bilir

- **İkinci satırda pencerenin düğmeleri yalnız ikondur** (`PEN_DUGME`): yan menü, boyut, büyüt, eski boyuna getir, kenara sabitle, ekranı böl. Yan menü yalnız uygulamanın yan menüsü varsa durur. Büyüt ve eski boyuna getir iki ayrı düğmedir (`buyut`, `kucult`): o an işe yaramayanı soluk durur, hiçbiri değişmez. Uygulamanın kendi işlevleri yanında adıyla kalır.
- **Medya kısmı yalnız bulunulan alanın medyalarını gösterir**, sesi de onlarınkini ayarlar. Mac'in müzik uygulamaları alana bağlı değildir. Çubuktaki düğmeler çalanı hangi alanda olursa olsun denetler.
- **Kapatılanlar alanıyla saklanır** (`Pane.alani`, `alanKapali`): liste, arama, Öneriler ve "geri aç" bulunulan alanınkini kullanır. Alanı yazılmamış eski kayıtlar ve silinmiş alandakiler her alanda görünür. "Tüm kapatılanları sil" bütün alanlarınkini siler.
- **Hızlı erişim'de penceresi açık olanın altında nokta durur**, basınca yenisi açılmaz, oraya geçilir (`acikOlan`): gezilmiş siteyi, yönlendirilmiş adresi (`Pane.kok`), projeyi, toplu klasördekini ve öteki alandakini de tanır. Gizli ve kilitli alanlara bakılmaz. Çubuktaki site kısayolları da aynı kuralı kullanır.
- Menünün altındaki geçiş artık **Bu / Yeni**.
- Testler: 144 arayüz, 21 Rust.

## Canlı arka planlar (2027-01-01)

Arka planlar listesinin başında sekiz yeni tema var; resim dosyası değil, tarayıcıda çizilir (`web/src/serit/canli/`). Yeni paket ve Rust değişikliği istemez.

- Hareketli: **Örgü** (ilmek ilmek örülür, bekler, sökülür, yeni desene geçer), **Dokuma** (mekikle kilim), **Akıntı** (mavi akan çizgiler), **İp sanatı**, **Kızıl dalga**.
- Duran: **Kazak**, **Kilim**, **Halkalar** (açık zemin).
- Sekme gizliyken çizim durur; sistemde "hareketi azalt" açıksa bitmiş hâli görünür. Saniyede en çok 30 kare.
- Arka planlar sayfasında hareketli tema seçiliyken **hız** ayarı çıkar; örgü ve dokumada yapılış ile sökülüş ayrıdır. Hız ekran boyundan bağımsızdır (saniyede kaç ilmek); hazır hız Yavaş, örgüde saniyede 1,5 ilmek.
- **Boşluk:** en soldaki pencereden bir adım daha sola kaydırınca pencereler parmağı izleyip çekilir, yalnız arka plan kalır; bir tuş, geri kaydırmak ya da aşağıdaki çubuğun yeri geri getirir.
- **Boşlukta fare:** gezdiği yer sökülür ve arkasından hemen örülür. Arka planlar'daki "Fare etkisi"yle hızlandırmaya çevrilir ya da kapatılır. Boşlukta pencerenin işlevleri kalkar, yalnız "Arka plan" düğmesi durur.
- **Alanlar:** başlangıç düzeninde üç alanın arka planı ayrıdır (Kilim, Açık cam, Akıntı). Hızlı erişim'deki açık pencereler listede yinelenmez; ikonlarının altında nokta ve zemin yoktur.
- **Projeler:** ana menüde pencerelerin altında projelerin kendileri durur (başlıksız); Projeler kısmı aşağıda yine vardır.
- **Menü:** alanlar ikon olarak durur; Öneriler kapalıdır (menü ayarlarından açılır). Boşlukta çubuk ve menü, pencereler geri gelmeden çalışır.
- **Fare izi:** ilmeği olmayan arka planlarda (renk, fotoğraf, Kızıl dalga) boşlukta fare ışık izi bırakır. Fare aşağı gelince çubuk belirir; oraya basmak döndürür.
- **Alanlar:** Alan 1 siteler, Alan 2 yazışmalar, Alan 3 üç terminal (ikisi alt alta, biri yanda). En solda boşluğa bir ekran boyu kaydırılır, aynı yolla dönülür.
- **Örgü döngüsü:** örgü ve dokuma (Kazak ve Kilim de) boştan örülür, dolunca kendiliğinden sökülür, yeniden örülür.
- **Başlangıç düzeni:** yeni sürümde Alan 1, Alan 2 (yazışmalar, dar) ve Alan 3 kurulur.
- **Telefon:** ikinci satır üstte; ok düğmeleri yok, çubuğu kaydırmak pencereden pencereye geçirir.
- **Terminal:** Mac ve Windows uygulamasında gerçek kabuktur (xterm.js + portable-pty; `src-tauri/src/term.rs`). Tarayıcı önizlemesinde örnek kalır.
- **Medya:** kısmın üstünde çalanın düğmeleri ve ses, altında pencereler.
- Yeni sahne eklemek: `sahne.ts` içinde bir çizici, `SAHNELER`'e bir satır; adı `tema.ts` ve `durum.ts`'e, zemin rengi `canli.css`'e.

## Güncelleme: Başlangıç düzeni, telefonda tek satır, Arka planlar kısmı, Windows (2027-01-01)

- **Başlangıç düzeni** (`model.ts` `BASLANGIC`, `baslangicKur`): her yeni sürüm aynı pencerelerle açılır: YouTube (Geniş), alt alta Google Çeviri ile Duck.ai (Küçük), orendanet.com (Geniş), iki terminal alt alta, duran bir video. Kendi alanındadır, öteki alanlara dokunmaz; içinde açılmış başka pencereler Kapatılanlar'a gider. Yeni sürüm derleme kimliğinden anlaşılır (`vite.config.ts` `__DERLEME__`, kayıt `zation-derleme`). Ayarı: Yeni sürümde başlangıç düzeni; işi: Başlangıç düzenini aç.
- **Açılışta hiçbir site kendiliğinden ses çıkarmaz** (`Pane.durgun`, `web.rs` `DURGUN_JS`): sayfaya dokununca ya da Medya'dan başlatınca çalar. Sessiz dönen süs videoları sürer.
- **Telefonda tek satır**: soldaki düğme ikinci satırdakileri (pencerenin düğmeleri, uygulamanın işlevleri), sağdaki çubuğun kısayollarını açar; açılan satır yana kayar.
- **Arka planlar** kendi kısmıdır (`ArkaPlanlar.tsx`, `kg:arka`). Listede seçki durur (`tema.ts` `SECKI`), emekli olanlar seçiliyse ya da kısayolu varsa çalışır. On yeni resim `araclar/duvar-kagidi.mjs` ile üretildi. Kullanıcı üç renkten ya da fotoğraftan kendisininkini ekler (`kendiarka.ts`, kayıt `zation-arkalar`).
- **Windows**: aynı koddan `tauri.windows.conf.json` ile derlenir. Pencere düğmeleri sağ üstte ve sağ altta, fare gelince belirir; ⌘ yerine Ctrl, alanlar Alt+1–9. Mac'ten çapraz derlenir, Windows'ta henüz denenmedi.
- **Göndermek**: `web/gonder.sh` üç zip çıkarır (`gonderilecek/`).
- Testler: 147 arayüz, 21 Rust.

## Güncelleme: resim içinde resim (2027-01-01)

- Sayfada video varsa ikinci satırda, Okuma'nın yanında **PiP** belirir (komut `web/pip`, aramada "pip"); kısayol verilebilir, başka penceredeyken çalan videoyu çıkarır.
- **Uygulamada** sistemin kendi küçük penceresi açılır (`web.rs` `PIP_JS`): öteki uygulamaların üstünde durur, pencere gizlenince de sürer. Mac'te ekran kenarına itilince saklanır. Windows basış istediği için kod `basisli_calistir` ile çalışır; Windows'ta denenmedi.
- **Videoya sağ tık** önce sistemin menüsünü açar, "Resim içinde resim" oradadır. Kendi menüsü olan sitede (YouTube) hemen ardından ikinci sağ tık onu açar.
- **Tarayıcı önizlemesinde** yalnız YouTube videosu çıkar (`KucukVideo.tsx`): kaldığı yerden sürer, başlığından taşınır, kenara itilince yanda ince sekme olur, kapatınca penceresinde kaldığı yerden devam eder.
- Medyanın görüntüsü olup olmadığı `Medya.goruntu`.
