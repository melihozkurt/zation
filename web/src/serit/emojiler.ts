// EMOJİLER: [emoji, sözleri]. Sözler virgülle ayrılır: ilki adı, gerisi aramada bulunsun diye Türkçe ve İngilizce karşılıkları. Sıra ekrandaki sıradır.
const oku = (t: string): [string, string][] =>
  t
    .trim()
    .split('\n')
    .map((x) => {
      const i = x.indexOf(' ')
      return [x.slice(0, i), x.slice(i + 1)]
    })

export const EMOJI: [string, string][][] = [
  `
😀 gülen yüz, mutlu, smile
😄 neşeli, gülmek, happy
😁 sırıtan, grin
😅 terli gülüş, oh be, sweat
😂 gülmekten ağlayan, lol, joy
🤣 yerlere yatan, kahkaha, rofl
🙂 hafif gülümseme, slight smile
😉 göz kırpan, wink
😊 utangaç gülümseme, blush
😇 melek, masum, angel
🥰 sevgi dolu, aşk, love
😍 kalp gözlü, bayıldım, heart eyes
😘 öpücük, kiss
😋 lezzetli, yum
😜 dil çıkaran, şaka, wink tongue
🤪 çılgın, deli, zany
😎 havalı, gözlüklü, cool
🤓 inek, çalışkan, nerd
🥳 parti, kutlama, party
🤩 yıldız gözlü, hayran, star struck
🤔 düşünen, hmm, thinking
🤨 kaşı kalkık, şüphe, raised eyebrow
😐 ifadesiz, nötr, neutral
😏 imalı, smirk
🙄 göz deviren, off, eye roll
😬 gergin, dişler, grimace
😌 rahat, huzur, relieved
😴 uyuyan, uyku, sleep
🤤 ağzı sulanan, drool
😷 maskeli, hasta, mask
🤒 ateşli, hasta, sick
🤯 beyni yanan, şok, mind blown
😮 şaşkın, vay, wow
😳 kızaran, utanç, flushed
🥺 yalvaran, lütfen, pleading
😢 ağlayan, üzgün, cry
😭 hüngür ağlayan, sob
😞 hayal kırıklığı, disappointed
😩 bezgin, yorgun, weary
😤 burnundan soluyan, triumph
😡 kızgın, öfke, angry
🤬 küfreden, swear
😱 çığlık, korku, scream
😰 endişeli, anxious
🤗 sarılan, kucak, hug
🤫 sus, sessiz, shush
🤭 eliyle gülen, oops
🫠 eriyen, melting
🫡 selam duran, emredersin, salute
😈 şeytan, muzip, devil
💀 kurukafa, öldüm, skull
💩 kaka, poop
🤖 robot, yapay zekâ, bot
👻 hayalet, ghost
👽 uzaylı, alien
🙈 görmeyen maymun, see no evil`,
  `
👍 beğeni, tamam, evet, thumbs up
👎 beğenmeme, hayır, thumbs down
👌 tamamdır, ok, perfect
✌️ zafer, barış, peace
🤞 parmak çapraz, şans, fingers crossed
🤟 seni seviyorum, rock, love you
🤙 ara beni, call me
👋 el sallama, selam, merhaba, wave
🙌 yaşasın, eller havada, raised hands
👏 alkış, tebrik, clap
🙏 rica, teşekkür, dua, thanks, pray
🤝 el sıkışma, anlaşma, handshake
💪 güç, kas, muscle, strong
👉 sağı gösteren, point right
👈 solu gösteren, point left
👆 yukarı gösteren, point up
👇 aşağı gösteren, point down
☝️ parmak kaldıran, bir, index
✋ dur, el, stop
✊ yumruk, fist
👊 yumruk tokuşturma, punch
🫶 kalp yapan eller, heart hands
✍️ yazan el, writing
👀 gözler, bakıyorum, eyes
🧠 beyin, akıl, brain
🤷 omuz silken, bilmem, shrug
🤦 yüzünü kapatan, off ya, facepalm
💁 bilgi veren, info
🙋 el kaldıran, ben, raise hand
🏃 koşan, run
🚶 yürüyen, walk
💃 dans eden, dance
👶 bebek, baby
👨‍👩‍👧 aile, family`,
  `
❤️ kırmızı kalp, sevgi, aşk, heart
🧡 turuncu kalp, orange heart
💛 sarı kalp, yellow heart
💚 yeşil kalp, green heart
💙 mavi kalp, blue heart
💜 mor kalp, purple heart
🖤 siyah kalp, black heart
🤍 beyaz kalp, white heart
💔 kırık kalp, broken heart
💕 iki kalp, hearts
💯 yüz, tam puan, hundred
✨ parıltı, yeni, sparkles
⭐ yıldız, star
🌟 parlayan yıldız, glowing star
🔥 ateş, süper, fire
💥 patlama, boom
⚡ şimşek, hız, lightning
🎉 kutlama, konfeti, tada, party
🎊 konfeti topu, confetti
🎁 hediye, gift
🎂 doğum günü pastası, birthday cake
🏆 kupa, ödül, trophy
🥇 altın madalya, birinci, gold medal
🎯 hedef, tam isabet, target
💡 ampul, fikir, idea
💬 konuşma balonu, mesaj, speech
💤 uyku, zzz`,
  `
✅ onay, tamam, yapıldı, check
☑️ işaretli kutu, checkbox
❌ çarpı, yanlış, hayır, cross
⚠️ uyarı, dikkat, warning
🚫 yasak, forbidden
⛔ girilmez, no entry
❓ soru işareti, question
❗ ünlem, önemli, exclamation
➕ artı, ekle, plus
➖ eksi, minus
➡️ sağ ok, right arrow
⬅️ sol ok, left arrow
⬆️ yukarı ok, up arrow
⬇️ aşağı ok, down arrow
🔄 yenile, döngü, refresh
🔴 kırmızı daire, red
🟠 turuncu daire, orange
🟡 sarı daire, yellow
🟢 yeşil daire, green
🔵 mavi daire, blue
⚫ siyah daire, black
⚪ beyaz daire, white
♻️ geri dönüşüm, recycle
©️ telif, copyright
™️ marka, trademark`,
  `
💻 dizüstü, bilgisayar, laptop
🖥️ masaüstü bilgisayar, desktop
📱 telefon, phone
⌨️ klavye, keyboard
🖱️ fare, mouse
📷 kamera, fotoğraf, camera
🎥 film kamerası, video
🎤 mikrofon, ses, mic
🎧 kulaklık, headphones
🎵 müzik, nota, music
🎨 palet, tasarım, art, design
🎬 klaket, film, clapper
🎮 oyun, game
📝 not, yazmak, memo
📌 raptiye, sabitle, pin
📎 ataç, ek, paperclip
📅 takvim, tarih, calendar
📁 klasör, dosya, folder
📄 belge, sayfa, document
📊 çubuk grafik, chart
📈 yükselen grafik, artış, growth
📉 düşen grafik, azalış, decrease
📚 kitaplar, books
📖 açık kitap, okumak, read
✏️ kurşun kalem, düzenle, pencil
🔍 büyüteç, arama, search
🔗 bağlantı, link
🔒 kilit, gizli, lock
🔑 anahtar, key
🔔 zil, bildirim, bell
⏰ çalar saat, alarm
⏳ kum saati, bekle, hourglass
🛠️ aletler, tamir, tools
⚙️ dişli, ayar, settings, gear
🧪 deney tüpü, test, lab
🐛 böcek, hata, bug
🚀 roket, yayın, rocket, launch
📦 paket, kutu, package
🗑️ çöp kutusu, sil, trash
💰 para kesesi, money
💳 kredi kartı, card
✉️ zarf, e-posta, mail
🏠 ev, home
🏢 ofis, iş yeri, office
🚗 araba, car
✈️ uçak, seyahat, plane
🚲 bisiklet, bike
🗺️ harita, map
📍 konum, location`,
  `
☀️ güneş, sun
🌙 ay, gece, moon
☁️ bulut, cloud
🌧️ yağmur, rain
❄️ kar, soğuk, snow
🌈 gökkuşağı, rainbow
🌊 dalga, deniz, wave, sea
🌍 dünya, earth, world
🌱 filiz, büyümek, seedling
🌳 ağaç, tree
🌹 gül, rose
🌸 çiçek, kiraz çiçeği, blossom
🍀 yonca, şans, luck
🐱 kedi, cat
🐶 köpek, dog
🦊 tilki, fox
🐻 ayı, bear
🐼 panda
🦁 aslan, lion
🐸 kurbağa, frog
🐧 penguen, penguin
🐦 kuş, bird
🦋 kelebek, butterfly
🐝 arı, bee
🐢 kaplumbağa, yavaş, turtle
🐬 yunus, dolphin
☕ kahve, coffee
🍵 çay, tea
🍺 bira, beer
🍷 şarap, wine
💧 su, damla, water
🍕 pizza
🍔 hamburger, burger
🍟 patates kızartması, fries
🥙 döner, dürüm, wrap
🥗 salata, salad
🍣 suşi, sushi
🍞 ekmek, bread
🧀 peynir, cheese
🍎 elma, apple
🍌 muz, banana
🍉 karpuz, watermelon
🍓 çilek, strawberry
🍫 çikolata, chocolate
🍦 dondurma, ice cream
🎄 yılbaşı ağacı, noel, christmas
⚽ futbol, top, football, soccer
🏀 basketbol, basketball
🇹🇷 Türkiye, bayrak, turkey, flag
🇩🇪 Almanya, bayrak, germany, flag
🇬🇧 İngiltere, bayrak, uk, flag
🇪🇺 Avrupa Birliği, bayrak, eu, flag`,
].map(oku)
