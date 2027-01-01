import { HAZIR_BOY, ILK_SUNUM, boyEkle, boySec, cerceveBoy, cerceveCek, sunumOku } from './sunum.ts'
import { olcuSigdir, panelOlcuOku } from './panelolcu.ts'
import { secimBas, vurguYeri } from './secim.ts'
import { adYap, icOku, istekOf, mdOku, sohbetOku } from './sohbetyazi.ts'
import { cihazSig, cihazOlur, tamAdres } from './cihaz.ts'
import { ILK_DIZILIM, bolgeMi, bolgesi, bolgeyeKoy, dizilimAyir, dizilimBolme, dizilimOku } from './dizilim.ts'
import { ikiliKey, ikiliOku } from './ikili.ts'
import { oneriOku, oneriUrl } from './oneri.ts'
import { icSirala, icYer, ARA_SIRA, IC_YER, YZ_YER, yzKok, yzOf, yzUrl, tumSite, yzHazir, araAcik, araLogo, araSirala, araUrl, bangOku, komProje, projeAcik, sonucSira, yeniProje, bosKisaltma, HAZIR_YER, kisaltmaYaz, yerUrl } from './arayer.ts'
import { geriKoy, type Yer } from './geri.ts'
import { bosListe, kisimAd, kisimOku } from './kisim.ts'
import { anahtarKom, hedefAnahtar, kisaHedef, onerilen, paneHedef, siteBasina } from './tekrar.ts'
import { EMOJI } from './emojiler.ts'
// Şerit düzeninin kuralları. prototip/dene.js içindeki denetimlerin modele çevrilmiş hâli.
// Kullanım: npm test   (tarayıcıya dokunmaz; ağ gerekmez)
import { oncekiVar, oncekineDon, yedekOku, yedekYaz, yedekYukle } from './yedek.ts'
import { eslesir, uyum } from './esles.ts'
import { ciftBasim, ciftTus, dokuzEkle, fareBasim, fareTus, tusBul, tusCikar, tusEkle, tusGoster, tusKod, tusOku, tusYap, tusYazi, VARSAYILAN, type Tus } from './tus.ts'
import { bolmeOku, bolmeSil, bolmeTasi, fareAyir, fareBirles, ayracId, emojiMi, ikonOlur, ikonlarOku, siganlar, sonaAl, yerlestir as bolmeYerlestir, type Bolme } from './duzenek.ts'
import { menuSira, menuTasi } from './menu.ts'
import { BASLANGIC, gecisAdim, gorunenOran, suzul, yerlestir, type Gecis } from './gecis.ts'
import { hesapla } from './hesap.ts'
import { ustOlcu, type Gor, type Olcu, GORLER, HAZIR_OLCU, ILK_GORUNUM, OLCU_GRUP, TASLAK, bolunurMu, boyBirlestir, degisti, doluTasi, iosTasi, dengele, sikilastir, sutunaDon, hizaAc, izgaraYazili, logoBuyut, esitBol, gorSinif, gorunumOku, gosterGizle, grupOzet, guncelle, ikonAyir, kademeBol, kutuMu, olcuSinir, olcuStil, olcuVar, olcuYaz, sonrakiGor, sutunSay, zeminOf, takimSec, takimSil, takimlar, yeniKaydet, yonSec, zeminler } from './gorunumler.ts'
import { MENU_TIP, menuTipOf, menuTipYaz } from './hazirduzen.ts'
import { sirala, yerimiOku } from './yerimi.ts'
import { ilgiliKisimlar } from './ilgili.ts'
import { ALTLAR, ARAC_ISLEV, AYAR, GRUPLAR, PARCALAR, parcaOlur, parcalar, sagaMi, YALNIZ_ARA, YAP_ESKI, YAP_GRUP } from './islevyer.ts'
import { hesapAlta, AYRI, SABIT_YER, grupYenile, medyaKayda, kayitTopla, KATLAR, kalipOf, bolumKalibi, onerilir, turOf, WEB_PARCA, webAyir } from './kalip.ts'
import { bagNere } from './bagyer.ts'
import type { Firm } from './data.ts'
import { ekKat, ekOku } from './ekfirma.ts'
import { cerceveIzin, izinCoz, izinOku, siteYaz } from './izin.ts'
import { kaymaIsle } from './kayma.ts'
import { acikOlan, acikPencere } from './genelkisa.ts'
import { PEN_DUGME, muzikAl, adlarSigar, cubukBoy, cubukBoyuOku, ayriSatirMi, islevYeriOku, ustSatirMi } from './cubukboy.ts'
import { ARKALAR, CUBUK_RENK, SECKI, STILLER, cubukNitelik, gorunenStil, kendiCss, kendiOku, kendiTema, ornekSinif, stilSira, temaOku } from './tema.ts'
import { tusYaziWin, yerel } from './tus.ts'
import { BASLANGIC as BAS_DUZEN, BASLANGIC_ALAN, baslangicKur } from './model.ts'
import { adliIslev, listeIslev, genelYazisiz, gorTasi, kacTane, oneriTasi, sayiTasi, ayarCoz, ayarYaz, ayriMi, ayriSil, bolumeYaz, eskiAyar, ortak, yeniSonda, yerAyarOku, type YerAyarlar, ILK_AYAR, type YerAyar, gorIkon, gorTakas, basliksiz, cizgiAcik, cizgiVar, konumCoz } from './yerayar.ts'
import { eskiAd } from './eskiad.ts'
import { SIRKET, SIRKETLER, SOHBET_MODEL, UZUN, YARIM, geminiOku, gptOku, hataYaz, istek, modelOf, modeller, sseBol } from './saglayici.ts'
import { FIRMA_PROJE, ayarOf, diz, grupAdi, parcala, projeParca, yeniSira } from './listeayar.ts'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { FIRMS, P, PT, T } from './data.ts'
import { MEDYA_SURE, hazirIsle, kapananMedya, medyaIsle, medyaSira, medyaOku, medyaSec, muzikOku, ytGomme, ytOku, ytSaniye, type Medya, type MedyaHal } from './medya.ts'
import { alanKapali, buyukMu, sutunlar, yandaki, BEKLEYEN, toplaStrip, tazeKapali, BASLA, PXMAX, PXMIN, bolOf, cmdItems, favs, firmOf, geriYukle, info, init, multi, pickSections, reduce, sakla, seg, shown, tabItems, tumPanolar, vis, type Action, type Pane, type State, gorunenDurum, kilitliMi, siteAdi } from './model.ts'

const ks = Object.keys(FIRMS)
const k0 = ks[0]
const k1 = ks[1]

/** Bir akış: eylemleri sırayla uygular ve her eylemden sonra düzenin disiplinini denetler. */
function akis(ay?: unknown) {
  let s = init(ay)
  let n = 0
  const errs: string[] = []
  const ok = (c: unknown, m: string) => {
    n++
    if (!c) errs.push(m)
  }
  const solda = () => s.st.panes.every((p, i, a) => !p.pin || a.slice(0, i).every((q) => q.pin))
  const bitisik = () =>
    s.st.groups.every((g) => {
      const ix = s.st.panes.map((p, i) => (p.grp === g.id ? i : -1)).filter((i) => i >= 0)
      return ix.length > 0 && ix[ix.length - 1] - ix[0] === ix.length - 1
    })
  const disiplin = (a: Action) => {
    const st = s.st
    const cur = st.panes.find((p) => p.id === st.act)
    const m = JSON.stringify(a)
    if (!solda()) errs.push('sabitler solda değil: ' + m)
    if (!bitisik()) errs.push('klasör üyeleri yan yana değil ya da boş klasör var: ' + m)
    if (st.panes.some((p) => p.pin && p.grp)) errs.push('sabit pano klasörde: ' + m)
    if (st.panes.some((p) => p.grp && !st.groups.some((g) => g.id === p.grp))) errs.push('olmayan klasörde pano: ' + m)
    if (new Set(st.panes.map((p) => p.id)).size !== st.panes.length) errs.push('aynı pano iki kez: ' + m)
    if (vis(st).length ? !cur || !shown(st, cur) : st.act !== null) errs.push('açık pano görünen bir pano değil: ' + m)
  }
  const act = (a: Action) => {
    const once = s
    const kopya = JSON.stringify(once)
    s = reduce(s, a)
    if (JSON.stringify(once) !== kopya) errs.push('eski durum değişti: ' + JSON.stringify(a))
    disiplin(a)
  }
  return {
    act, ok, solda, bitisik, errs,
    get s() { return s },
    get n() { return n },
    P: (id: string) => s.st.panes.find((p) => p.id === id) as Pane,
    cur: () => s.st.panes.find((p) => p.id === s.st.act) as Pane,
    ix: (id: string) => s.st.panes.findIndex((p) => p.id === id),
    inStrip: (id: string) => vis(s.st).filter((p) => p.id === id).length === 1,
    tabs: () => tabItems(s.st),
    setQ: (q: string) => { s = reduce(s, { t: 'q', q }) },
  }
}

test('Şerit kuralları (prototip/dene.js akışı)', () => {
  const k = akis()
  const { act, ok, solda, bitisik, P: PN, cur, ix, inStrip } = k
  const f0 = () => firmOf(k.s, k0)
  const f1 = () => firmOf(k.s, k1)
  const bad = (x: string) => x as never

  // ilk durum: tek şerit; örnek sekmeler: ilk alanın ilk kısayolu, web, terminal, not; varsayılan genişlik geniş
  ok(k.s.st.panes.length === Math.min(1, favs(f0()).length) + 5 && k.s.st.panes.slice(-5).map((p) => p.kind).join() === 'web,web,term,note,web' && k.s.st.panes.every((p) => p.w === 'v' && p.fm === k0) && k.s.st.act === k.s.st.panes[0].id, 'ilk durum')
  ok(k.s.st.panes.every((p) => inStrip(p.id)) && vis(k.s.st).length === k.s.st.panes.length, 'her pano şeritte bir kez')
  // "+" pano açmaz, yüzen seçiciyi açar; üç görünümü var ve seçim saklanır
  const c0 = k.s.st.panes.length
  act({ t: 'new' })
  const labs = () => pickSections(k.s).map((x) => x.lab)
  ok(k.s.pk && k.s.st.panes.length === c0 && labs().includes('Kısayollar') && pickSections(k.s).some((x) => x.items.some((i) => i.kind === 'web')), '+ seçiciyi açmadı')
  act({ t: 'pkv', v: 'i' }); ok(k.s.pk && k.s.ay.pkv === 'i', 'seçici: ikon')
  act({ t: 'pkv', v: 'd' }); ok(k.s.pk && k.s.ay.pkv === 'd', 'seçici: düzenle')
  act({ t: 'pkv', v: bad('x') }); ok(k.s.ay.pkv === 'd', 'seçici: geçersiz görünüm')
  act({ t: 'pkv', v: 'l' }); ok(k.s.pk && k.s.ay.pkv === 'l', 'seçici: liste')
  // alan seçicinin içinde değişir; şerit aynı kalır
  if (k1) {
    const st = k.s.st
    act({ t: 'firm', k: k1 }); ok(k.s.pk && k.s.firm === k1 && k.s.st.panes.length === c0 && k.s.st.panes.every((p, i) => p === st.panes[i]), 'alan seçicide değişmedi')
    act({ t: 'firm', k: 'yok' }); ok(k.s.firm === k1, 'olmayan alan')
  }
  act({ t: 'new' }); ok(!k.s.pk, 'seçici kapanmadı')
  // her alandan araç ve uygulama aynı şeritte pano olarak açılır; açık olan ikinci kez açılmaz
  for (const fk of ks) {
    act({ t: 'firm', k: fk })
    const f = firmOf(k.s, fk)
    for (const t of f.tools) {
      act({ t: 'open', kind: 'tool', ref: t })
      const id = cur().id
      ok(cur().kind === 'tool' && cur().ref === t && cur().fm === fk && inStrip(id) && k.s.go?.id === id, fk + ' ' + t + ': açılmadı')
      T[t].m.forEach((g, i) => g[1].forEach((x, j) => {
        act({ t: 'sec', id, g: i, i: j })
        ok(PN(id).sec[0] === i && PN(id).sec[1] === j, fk + ' ' + t + ' › ' + x.n)
      }))
      const sec = PN(id).sec
      act({ t: 'sec', id, g: 99, i: 0 }); ok(PN(id).sec === sec, t + ': geçersiz menü satırı')
      const c = k.s.st.panes.length
      act({ t: 'open', kind: 'tool', ref: t }); ok(k.s.st.panes.length === c && k.s.st.act === id, t + ': ikinci kopya açıldı')
      act({ t: 'open', kind: 'tool', ref: t, fresh: true }); ok(k.s.st.panes.length === c + 1 && k.s.st.act !== id, t + ': yeni panoda aç')
      act({ t: 'close', id: k.s.st.act as string }); act({ t: 'close', id }); ok(ix(id) < 0, t + ': kapanmadı')
    }
    for (const d of f.devs) {
      act({ t: 'open', kind: 'proj', ref: d.id })
      const id = cur().id
      ok(cur().kind === 'proj' && cur().ref === d.id && cur().pt === 2 && info(cur()).n === d.n && info(cur()).dev === d, d.n + ': açılmadı')
      PT.forEach((t, i) => { act({ t: 'pt', id, i }); ok(PN(id).pt === i, d.n + ' › ' + t[0]) })
      act({ t: 'pt', id, i: 99 }); ok(PN(id).pt === PT.length - 1, d.n + ': geçersiz bölüm')
      act({ t: 'close', id })
    }
    act({ t: 'open', kind: 'tool', ref: 'yok' }); act({ t: 'open', kind: 'proj', ref: 'yok' })
    ok(!k.s.st.panes.some((p) => p.ref === 'yok'), fk + ': olmayan şey açıldı')
  }
  // deneme düzeni: ilk alandan üç araç, ikinci alandan bir araç; yeni pano açık olanın sağına gelir
  k.s.st.panes.slice().forEach((p) => act({ t: 'close', id: p.id }))
  ok(k.s.st.panes.length === 0 && k.s.st.act === null && vis(k.s.st).length === 0, 'boş şerit')
  act({ t: 'firm', k: k0 })
  act({ t: 'open', kind: 'tool', ref: f0().tools[0] }); const A = cur().id
  act({ t: 'open', kind: 'tool', ref: f0().tools[1] }); const B = cur().id
  act({ t: 'focus', id: A })
  act({ t: 'open', kind: 'tool', ref: f0().tools[2] }); const C = cur().id
  ok(ix(C) === ix(A) + 1 && ix(B) === 2, 'yeni pano açık olanın sağına gelmedi')
  let D: string | null = null
  if (k1) {
    act({ t: 'firm', k: k1 }); act({ t: 'open', kind: 'tool', ref: f1().tools[0] }); D = cur().id
    ok(PN(D).fm === k1 && ix(A) >= 0 && multi(k.s.st), 'iki alandan pano tek şeritte değil')
  }
  // genişlik: hazır boylar ve serbest boy
  act({ t: 'ws', id: A, w: 'n' }); ok(PN(A).w === 'n', 'dar')
  act({ t: 'w', id: A }); ok(PN(A).w === 'h', 'yarım')
  act({ t: 'w', id: A }); ok(PN(A).w === 'v', 'geniş')
  act({ t: 'w', id: A }); ok(PN(A).w === 'f', 'tam')
  act({ t: 'w', id: A }); ok(PN(A).w === 'n', 'boy döngüsü')
  act({ t: 'ws', id: A, w: 'c' }); act({ t: 'ws', id: A, w: bad('x') }); ok(PN(A).w === 'n', 'geçersiz boy')
  act({ t: 'px', id: A, px: 500 }); ok(PN(A).w === 'c' && PN(A).px === 500, 'serbest genişlik')
  act({ t: 'px', id: A, px: 50 }); ok(PN(A).px === PXMIN, 'en dar sınır')
  act({ t: 'px', id: A, px: 99999 }); ok(PN(A).px === PXMAX, 'en geniş sınır')
  act({ t: 'px', id: A, px: NaN }); ok(PN(A).px === PXMAX, 'geçersiz genişlik')
  act({ t: 'w', id: A }); ok(PN(A).w === 'n', 'serbest boydan hazır boya')
  // sabitle: sola geçer, kapatılamaz
  act({ t: 'pin', id: C }); ok(PN(C).pin && solda() && ix(C) === 0, 'sabitle')
  const c1 = k.s.st.panes.length
  act({ t: 'close', id: C }); ok(k.s.st.panes.length === c1 && ix(C) >= 0, 'sabit pano kapandı')
  // küçült: kapanmaz, şeritten çıkar, üstte sağda bekler; basınca geri gelir
  act({ t: 'focus', id: B }); act({ t: 'min', id: B })
  ok(PN(B).min && ix(B) >= 0 && !inStrip(B) && !k.tabs().some((x) => x.t === 'pane' && x.p.id === B) && k.s.st.act !== B && shown(k.s.st, cur()), 'küçült')
  act({ t: 'focus', id: B }); ok(!PN(B).min && k.s.st.act === B && inStrip(B), 'küçültülen geri gelmedi')
  // sekme klasörü: üyeler yan yana; kapanınca şeritten çıkar; içindeki panoya gidince açılır
  act({ t: 'grp', id: A, to: 'new' })
  const g = k.s.st.groups[0].id
  const G = () => k.s.st.groups.find((x) => x.id === g)
  ok(PN(A).grp === g && G()?.open && k.tabs().some((x) => x.t === 'grp' && x.g.id === g && x.ms.length === 1), 'klasör')
  if (D) { act({ t: 'grp', id: D, to: g }); ok(PN(D).grp === g && bitisik() && Math.abs(ix(A) - ix(D)) === 1 && solda(), 'klasör üyeleri yan yana değil') }
  act({ t: 'gt', g }); ok(!G()?.open && !inStrip(A) && cur() && shown(k.s.st, cur()), 'klasör kapanmadı')
  act({ t: 'focus', id: A }); ok(G()?.open && k.s.st.act === A && inStrip(A), 'kapalı klasördeki pano açılmadı')
  act({ t: 'pin', id: A }); ok(PN(A).pin && PN(A).grp === null && solda() && bitisik(), 'sabitlenen pano klasörde kaldı')
  act({ t: 'pin', id: A }); ok(!PN(A).pin, 'sabiti kaldır')
  if (D) { act({ t: 'grp', id: D, to: 'none' }); ok(PN(D).grp === null && k.s.st.groups.length === 0, 'boş klasör kalkmadı') }
  act({ t: 'grp', id: A, to: 'new' }); act({ t: 'grp', id: B, to: k.s.st.groups[0].id }); ok(bitisik() && k.s.st.groups.length === 1, 'ikinci klasör')
  act({ t: 'gx', g: k.s.st.groups[0].id }); ok(!PN(A).grp && !PN(B).grp && !k.s.st.groups.length, 'klasör dağılmadı')
  // seçilenler birlikte yeni klasöre girer, adı değişir; boş ad yazılmaz
  act({ t: 'grpTopla', ids: [A, B] })
  const g2 = k.s.st.groups[0].id
  ok(PN(A).grp === g2 && PN(B).grp === g2 && bitisik(), 'topluca klasöre alınmadı')
  act({ t: 'gad', g: g2, ad: ' İş ' }); act({ t: 'gad', g: g2, ad: '  ' }); ok(k.s.st.groups[0].n === 'İş', 'klasörün adı')
  act({ t: 'grpTopla', ids: ['yok'] }); ok(k.s.st.groups.length === 1, 'boş klasör açıldı')
  act({ t: 'gx', g: g2 })
  act({ t: 'grp', id: A, to: 'yok' }); ok(!PN(A).grp, 'olmayan klasör')
  // sıra: yalnız aynı bölümün içinde
  const fr = k.s.st.panes.filter((p) => !p.pin && !p.grp)
  if (fr.length > 1) {
    const X = fr[0].id, Y = fr[fr.length - 1].id
    act({ t: 'mv', id: X, ref: Y, after: true }); ok(ix(X) === ix(Y) + 1, 'sıra değişmedi')
    act({ t: 'mv', id: X, ref: Y, after: false }); ok(ix(X) === ix(Y) - 1, 'öne alma')
    const was = k.s.st.panes.map((p) => p.id).join()
    act({ t: 'mv', id: X, ref: C, after: false }); ok(k.s.st.panes.map((p) => p.id).join() === was && solda() && seg(PN(X)) !== seg(PN(C)), 'sabitlerle serbestler karıştı')
  }
  // genel bakış: iki görünüm (saklanır); içinde sabitle ve kapat; seçince kapanır
  act({ t: 'ov' }); ok(k.s.ov, 'genel bakış')
  act({ t: 'ovm', v: 't' }); ok(k.s.ov && k.s.ay.ovm === 't', 'tek tek')
  act({ t: 'ovm', v: bad('x') }); ok(k.s.ay.ovm === 't', 'geçersiz görünüm')
  act({ t: 'ovm', v: 's' }); ok(k.s.ov && k.s.ay.ovm === 's', 'sıralı')
  act({ t: 'pin', id: B }); ok(k.s.ov && PN(B).pin && solda(), 'genel bakışta sabitle')
  act({ t: 'pin', id: B })
  const c2 = k.s.st.panes.length
  act({ t: 'close', id: B }); ok(k.s.ov && k.s.st.panes.length === c2 - 1, 'genel bakışta kapat')
  act({ t: 'focus', id: A }); ok(!k.s.ov && k.s.st.act === A, 'genel bakıştan seçince kapanmadı')
  // web sitesi panosu
  act({ t: 'web' }); const W = cur().id
  ok(cur().kind === 'web' && cur().ref === BASLA, 'web panosu: başlangıç sayfası')
  act({ t: 'url', id: W, url: 'example.com' }); ok(PN(W).ref === 'https://example.com' && info(PN(W)).n === 'Example', 'adres')
  act({ t: 'url', id: W, url: 'http://a.b:8080/x' }); ok(PN(W).ref === 'http://a.b:8080/x', 'adres (iki nokta)')
  act({ t: 'url', id: W, url: '  ' }); ok(PN(W).ref === 'http://a.b:8080/x', 'boş adres')
  // yardımcı ile yeni uygulama: sağa yeni pano
  act({ t: 'ask' }); ok(k.s.ask, 'yardımcı kutusu')
  const c3 = k.s.st.panes.length
  act({ t: 'make', q: '' }); ok(k.s.ask && k.s.st.panes.length === c3, 'boş istek pano açtı')
  const wi = ix(W)
  act({ t: 'make', q: 'Sosyal medyamı yönetecek bir şey' })
  ok(!k.s.ask && cur().kind === 'ai' && cur().ai?.t === 'Sosyal medya yöneticisi' && ix(cur().id) === wi + 1 && cur().ai?.ps[0][0] === 'Planlanan paylaşımlar', 'yardımcı panosu')
  act({ t: 'make', q: 'bahçe sulama takibi yap' }); ok(cur().ai?.t === 'Bahçe sulama takibi yap' && info(cur()).n === 'Bahçe sulama takibi yap', 'serbest istek')
  // kısayol yap ya da çıkar; aracı alanda aç ya da kapat (kapatılınca panoları da kapanır)
  act({ t: 'firm', k: k0 })
  const X2 = f0().tools.find((t) => !f0().fav.includes(t)) as string
  act({ t: 'fav', ref: X2 }); ok(f0().fav.includes(X2) && !FIRMS[k0].fav.includes(X2), 'kısayol yap')
  act({ t: 'new' }); act({ t: 'firm', k: k0 }) // seçici açık panonun alanıyla açılır; kısayol ilk alanda yapıldı
  ok(k.s.pk && pickSections(k.s)[0].lab === 'Kısayollar' && pickSections(k.s)[0].items.some((i) => i.id === X2), 'seçicide kısayollar')
  act({ t: 'new' }); act({ t: 'firm', k: k0 }); act({ t: 'fav', ref: X2 }); ok(!f0().fav.includes(X2), 'kısayoldan çıkar')
  act({ t: 'fav', ref: 'yok' }); ok(!f0().fav.includes('yok'), 'olmayan kısayol')
  act({ t: 'firm', k: k0 }); act({ t: 'open', kind: 'tool', ref: X2 }); ok(cur().ref === X2, 'araç açık')
  act({ t: 'firm', k: k0 }); act({ t: 'tt', ref: X2 })
  ok(!f0().tools.includes(X2) && !k.s.st.panes.some((p) => p.fm === k0 && p.kind === 'tool' && p.ref === X2), 'araç kapanınca panosu kaldı')
  const c4 = k.s.st.panes.length
  act({ t: 'open', kind: 'tool', ref: X2 }); ok(k.s.st.panes.length === c4, 'kapalı araç açıldı')
  act({ t: 'tt', ref: X2 }); ok(f0().tools.includes(X2), 'araç geri açılmadı')
  // komut kutusu
  act({ t: 'cmd' }); ok(k.s.cmd && cmdItems(k.s).length > 0, 'komut kutusu')
  act({ t: 'q', q: 'web sit' }); ok(k.s.cmd && cmdItems(k.s).some((x) => x.a.t === 'web') && cmdItems(k.s).every((x) => x.n.toLocaleLowerCase('tr').includes('web sit')), 'komut süzme')
  act({ t: 'q', q: 'zzz' }); ok(cmdItems(k.s).length === 0, 'komut boş sonuç')
  act({ t: 'q', q: '' }); ok(cmdItems(k.s).some((x) => x.a.t === 'focus') && (!k1 || cmdItems(k.s).some((x) => x.a.t === 'pka')), 'komutta açık pano ve alan')
  act(cmdItems(k.s)[0].a); ok(!k.s.cmd, 'komut sonrası kutu kapanmadı')
  if (k1) { act({ t: 'pka', k: k1 }); ok(k.s.firm === k1 && k.s.pk, 'komuttan alan'); act({ t: 'new' }) }
  // hepsi kapanınca boş durum; oradan yine açılır
  k.s.st.panes.slice().forEach((p) => { if (p.pin) act({ t: 'pin', id: p.id }); act({ t: 'close', id: p.id }) })
  ok(k.s.st.panes.length === 0 && k.s.st.act === null, 'boş durum')
  act({ t: 'ov' }); ok(k.s.ov && k.s.st.panes.length === 0, 'boşken genel bakış')
  act({ t: 'ov' }); act({ t: 'min', id: 'yok' }); act({ t: 'focus', id: 'yok' }); act({ t: 'close', id: 'yok' }); act({ t: 'pin', id: 'yok' }); ok(k.s.st.panes.length === 0, 'olmayan pano')
  act({ t: 'new' }); act({ t: 'open', kind: 'tool', ref: firmOf(k.s).tools[0] })
  ok(k.s.st.panes.length === 1 && k.s.st.act === k.s.st.panes[0].id && !k.s.pk, 'boşken açma')

  assert.deepEqual(k.errs, [])
  assert.ok(k.n > 400, 'adım sayısı: ' + k.n)
})

test('web panosu: geçmiş, geri ve ileri', () => {
  const k = akis()
  k.act({ t: 'web' })
  const id = k.cur().id
  assert.deepEqual([k.P(id).hist, k.P(id).hi], [[BASLA], 0])
  k.act({ t: 'url', id, url: 'a.com' })
  k.act({ t: 'url', id, url: 'https://b.com/x' })
  k.act({ t: 'url', id, url: 'https://b.com/x' }) // aynı adres geçmişe ikinci kez girmez
  assert.deepEqual(k.P(id).hist, [BASLA, 'https://a.com', 'https://b.com/x'])
  k.act({ t: 'hist', id, d: -1 })
  assert.equal(k.P(id).ref, 'https://a.com')
  k.act({ t: 'hist', id, d: 1 })
  assert.equal(k.P(id).ref, 'https://b.com/x')
  k.act({ t: 'hist', id, d: 1 }) // ileride bir şey yok
  assert.equal(k.P(id).hi, 2)
  k.act({ t: 'hist', id, d: -2 })
  k.act({ t: 'url', id, url: 'localhost:5173' }) // geri gidip yeni adres yazınca ilerisi düşer
  assert.deepEqual(k.P(id).hist, [BASLA, 'http://localhost:5173'])
  k.act({ t: 'hist', id, d: -5 })
  assert.equal(k.P(id).hi, 1)
  assert.deepEqual(k.errs, [])
})

test('not ve görev listesi birer panodur', () => {
  const k = akis()
  const c = k.s.st.panes.length
  k.act({ t: 'note' })
  const n = k.cur().id
  assert.equal(k.cur().kind, 'note')
  assert.equal(k.s.st.panes.length, c + 1)
  k.act({ t: 'doc', id: n, title: 'Toplantı', text: 'Gündem' })
  assert.deepEqual([info(k.P(n)).n, k.P(n).text], ['Toplantı', 'Gündem'])
  k.act({ t: 'doc', id: n, title: '  ' })
  assert.equal(info(k.P(n)).n, 'Not')
  k.act({ t: 'tasks' })
  const t = k.cur().id
  assert.equal(k.ix(t), k.ix(n) + 1)
  k.act({ t: 'tadd', id: t, text: ' Süt al ' })
  k.act({ t: 'tadd', id: t, text: '   ' })
  k.act({ t: 'tadd', id: t, text: 'Ekmek' })
  assert.deepEqual(k.P(t).items.map((x) => x.text), ['Süt al', 'Ekmek'])
  const [a, b] = k.P(t).items
  k.act({ t: 'ttog', id: t, k: a.id })
  assert.equal(k.P(t).items[0].done, true)
  k.act({ t: 'tdel', id: t, k: b.id })
  assert.equal(k.P(t).items.length, 1)
  k.act({ t: 'tadd', id: n, text: 'nota görev eklenmez' })
  assert.equal(k.P(n).items.length, 0)
  // başka türden panoya not ya da adres yazılmaz
  k.act({ t: 'doc', id: t, text: 'x' })
  k.act({ t: 'url', id: t, url: 'a.com' })
  assert.deepEqual([k.P(t).text, k.P(t).ref], ['', null])
  assert.deepEqual(k.errs, [])
})

test('kutular: kaçış, dışarı tıklama, kaydırma, renk modu', () => {
  const k = akis({ ovm: 't', pkv: 'i', mod: 'sepia', baska: 1 })
  assert.deepEqual(k.s.ay, { ovm: 't', pkv: 'i', mod: 'sepia', yeni: 'b', yer: 'sag', alanYer: 'son', kapaliGun: 7, toplaGun: 7 })
  assert.deepEqual(init({ ovm: 'x', pkv: 5 }).ay, { ovm: 's', pkv: 'l', mod: 'light', yeni: 'b', yer: 'sag', alanYer: 'son', kapaliGun: 7, toplaGun: 7 })
  const bos = k.s
  assert.equal(reduce(bos, { t: 'esc' }), bos)
  assert.equal(reduce(bos, { t: 'dismiss' }), bos)
  assert.equal(reduce(bos, { t: 'noop' }), bos)
  k.act({ t: 'new' }); k.act({ t: 'dismiss' })
  assert.equal(k.s.pk, false)
  k.act({ t: 'ov' }); k.act({ t: 'dismiss' })
  assert.equal(k.s.ov, true) // dışarı tıklama yalnız seçiciyi ve yardımcı kutusunu kapatır
  k.act({ t: 'cmd' })
  assert.deepEqual([k.s.cmd, k.s.ov], [true, false])
  k.act({ t: 'esc' })
  assert.deepEqual([k.s.pk, k.s.ask, k.s.cmd, k.s.ov], [false, false, false, false])
  // kaydırınca başa oturan pano açık pano olur; seçici açıksa açık kalır
  const [a, b] = k.s.st.panes
  k.act({ t: 'new' }); k.act({ t: 'seen', id: b.id })
  assert.deepEqual([k.s.st.act, k.s.pk], [b.id, true])
  k.act({ t: 'min', id: a.id }); k.act({ t: 'seen', id: a.id }); k.act({ t: 'seen', id: 'yok' })
  assert.equal(k.s.st.act, b.id)
  // renk modu komut kutusundan değişir
  k.act({ t: 'cmd' }); k.act({ t: 'q', q: 'renk modu' })
  assert.deepEqual(cmdItems(k.s).map((x) => x.n), ['Renk modu: Açık', 'Renk modu: Koyu'])
  k.act(cmdItems(k.s)[1].a)
  assert.deepEqual([k.s.ay.mod, k.s.cmd], ['dark', false])
  k.act({ t: 'mod', v: 'yok' as never })
  assert.equal(k.s.ay.mod, 'dark')
  assert.deepEqual(k.errs, [])
})

test('değişmeyen panolar aynı nesne olarak kalır', () => {
  const s0 = init()
  const [a, b] = s0.st.panes
  const s1 = reduce(s0, { t: 'w', id: a.id })
  assert.notEqual(s1.st.panes[0], a)
  assert.equal(s1.st.panes[1], b)
  assert.equal(s0.st.panes[0].w, 'v')
})

test('kullanılan her ikon tabloda var', () => {
  const used = new Set(['circle', 'x', 'columns-2', 'columns-3', 'square', 'command', 'plus', 'sparkles', 'heart', 'building', 'pin', 'grip-vertical', 'minus', 'rectangle-horizontal', 'move-horizontal', 'gallery-horizontal', 'eye', 'list-filter', 'bold', 'italic', 'underline', 'folder', 'layout-grid', 'list', 'sliders-horizontal', 'globe', 'rocket', 'notebook-pen', 'clipboard-list', 'chevron-left', 'chevron-right', 'check'])
  Object.values(T).forEach((t) => { used.add(t.i); t.m.forEach((g) => g[1].forEach((x) => used.add(x.i))) })
  PT.forEach((t) => used.add(t[1]))
  Object.values(FIRMS).forEach((f) => f.devs.forEach((p) => used.add(p.i)))
  const s = init()
  cmdItems(s).forEach((x) => used.add(x.i))
  pickSections(s).forEach((x) => x.items.forEach((i) => used.add(i.i)))
  assert.deepEqual([...used].filter((i) => !P[i]), [])
})

test('sayfa yakınlaştırması pano başınadır ve sınırlıdır', () => {
  const k = akis()
  const id = k.s.st.panes[0].id
  assert.equal(k.P(id).zoom, 1)
  k.act({ t: 'zoom', id, z: 1.1 })
  assert.equal(k.P(id).zoom, 1.1)
  k.act({ t: 'zoom', id, z: 9 })
  assert.equal(k.P(id).zoom, 2)
  k.act({ t: 'zoom', id, z: 0.1 })
  assert.equal(k.P(id).zoom, 0.5)
  k.act({ t: 'zoom', id, z: Number.NaN })
  assert.equal(k.P(id).zoom, 0.5)
  assert.ok(k.s.st.panes.slice(1).every((p) => p.zoom === 1))
  assert.deepEqual(k.errs, [])
})

test('yeni pano kendi bölümünün yanında açılır', () => {
  let s = init()
  const a = (x: Action) => (s = reduce(s, x))
  const id = () => s.st.act as string
  const ix = (i: string) => s.st.panes.findIndex((p) => p.id === i)
  a({ t: 'web', url: 'https://a.com' })
  const w1 = id()
  a({ t: 'web', url: 'https://b.com' })
  const w2 = id()
  assert.equal(ix(w2), ix(w1) + 1, 'web sayfası web sayfasının yanında')
  // bir alan sekmesindeyken yeni web sayfası öteki web sayfalarının ardına gelir
  a({ t: 'note' })
  const n1 = id()
  a({ t: 'focus', id: s.st.panes[0].id })
  a({ t: 'web', url: 'https://c.com' })
  assert.equal(ix(id()), ix(w2) + 1, 'web sayfası en son web sayfasının ardında')
  // web sayfasındayken açılan alan sekmesi o alanın sekmelerinin ardına gelir
  a({ t: 'focus', id: w1 })
  a({ t: 'note' })
  assert.equal(ix(id()), ix(n1) + 1, 'not öteki alan sekmesinin ardında')
})

test('"+" ile seçilen: yeni sekme olur, açıksa ona geçilir, bulunulan sekme kalır', () => {
  let s = init()
  const a = (x: Action) => (s = reduce(s, x))
  const once = s.st.panes.map((p) => p.id)
  const cur = s.st.panes.find((p) => p.id === s.st.act)
  a({ t: 'yerine', kind: 'web', ref: 'https://ornek.test/', yeni: true })
  assert.equal(s.st.panes.length, once.length + 1)
  assert.equal(s.st.panes.find((p) => p.id === cur?.id)?.ref, cur?.ref)
  const yeni = s.st.act
  a({ t: 'focus', id: once[0] })
  a({ t: 'yerine', kind: 'web', ref: 'https://ornek.test/', yeni: true })
  assert.equal(s.st.act, yeni)
  assert.equal(s.st.panes.length, once.length + 1)
})

test('öndeki pencere değişince: yenisi yerine geçer, giden Kapatılanlar\'a düşer', () => {
  let s = init()
  const a = (x: Action) => (s = reduce(s, x))
  a({ t: 'note' })
  const giden = s.st.act
  const kac = s.st.panes.length
  const yer = s.st.panes.findIndex((p) => p.id === giden)
  a({ t: 'yerine', kind: 'web', ref: 'https://ornek.test/', yeni: false })
  assert.equal(s.st.panes.length, kac)
  assert.equal(s.st.panes[yer].ref, 'https://ornek.test/')
  assert.equal(s.kapali?.[0].id, giden)
})

test('bölme: iki sekme bir kutuda, yan yana ya da alt alta', () => {
  let s = init()
  const a = (x: Action) => (s = reduce(s, x))
  const ids = () => s.st.panes.map((p) => p.id)
  const [p1, , p3, p4] = ids()
  // böl: yandaki sekmeyle (sağdaki) bir kutu olur, o açık olur; yeni sekme açılmaz
  const kac = ids().length
  a({ t: 'bol', id: p1, yon: 'yan' })
  // içinde olunan pencere önde kalır
  assert.equal(s.st.act, p1)
  const yeni = bolOf(s.st, p1)!.b
  assert.equal(ids().length, kac)
  assert.equal(ids()[ids().indexOf(p1) + 1], yeni)
  assert.deepEqual(bolOf(s.st, yeni), { a: p1, b: yeni, yon: 'yan', o: 0.5 })
  // aynı sekmeye yeniden: yalnız yön değişir
  a({ t: 'bol', id: p1, yon: 'alt' })
  assert.equal(s.st.bol?.length, 1)
  assert.equal(bolOf(s.st, p1)?.yon, 'alt')
  // oran sınırlı
  a({ t: 'oran', id: p1, o: 0.95 })
  assert.equal(bolOf(s.st, p1)?.o, 0.8)
  // başka sekmeyle bölünce eski bölme bozulur, sürüklenen sekme hedefin yanına taşınır
  a({ t: 'bol', id: p4, yon: 'yan', ile: p1 })
  assert.equal(bolOf(s.st, yeni), undefined)
  assert.equal(ids()[ids().indexOf(p4) + 1], p1)
  // bir yarı kapanınca bölme kalkar, öteki kalır
  a({ t: 'close', id: p1 })
  assert.equal(s.st.bol?.length ?? 0, 0)
  assert.ok(ids().includes(p4))
  // ayır
  a({ t: 'bol', id: p3, yon: 'yan' })
  a({ t: 'ayir', id: p3 })
  assert.equal(bolOf(s.st, p3), undefined)
})

test('hesap makinesi: dört işlem, parantez, yüzde; yazı ve tek sayı hesap değil', () => {
  assert.equal(hesapla('12*8'), 96)
  assert.equal(hesapla('2 + 3 * 4'), 14)
  assert.equal(hesapla('(2+3)*4'), 20)
  assert.equal(hesapla('1,5 + 1,5'), 3)
  assert.equal(hesapla('200*15%'), 30)
  assert.equal(hesapla('-4+10'), 6)
  assert.equal(hesapla('10/4'), 2.5)
  assert.equal(hesapla('12'), null)
  assert.equal(hesapla('-5'), null)
  assert.equal(hesapla('pin'), null)
  assert.equal(hesapla('2+'), null)
  assert.equal(hesapla('1/0'), null)
  assert.equal(hesapla('(2+3'), null)
})

test('Mac uygulaması: şeritte bir yuva açılır; aynı uygulama ikinci kez açılmaz, o sekmeye geçilir', () => {
  let s = init()
  const a = (x: Action) => (s = reduce(s, x))
  const once = s.st.panes.length
  a({ t: 'mac', yol: '/Applications/Signal.app', ad: 'Signal' })
  const yuva = s.st.panes.find((p) => p.kind === 'mac')
  assert.equal(s.st.panes.length, once + 1)
  assert.equal(yuva?.ref, '/Applications/Signal.app')
  assert.equal(info(yuva!).n, 'Signal')
  assert.equal(s.st.act, yuva?.id)
  a({ t: 'focus', id: s.st.panes[0].id })
  a({ t: 'mac', yol: '/Applications/Signal.app', ad: 'Signal' })
  assert.equal(s.st.panes.length, once + 1)
  assert.equal(s.st.act, yuva?.id)
})

test('alanlar: her alanın kendi sekmeleri; geçince döner, silinince sekmeler kaybolmaz', () => {
  let s = init()
  const a = (x: Action) => (s = reduce(s, x))
  const ilk = s.st.panes.map((p) => p.id)
  const act = s.st.act
  a({ t: 'alanYeni' })
  assert.equal(s.alanlar.length, 2)
  assert.equal(s.st.panes.length, 0)
  a({ t: 'note' })
  const not = s.st.act as string
  assert.equal(tumPanolar(s).length, ilk.length + 1)
  a({ t: 'alan', id: 'a1' })
  assert.deepEqual(s.st.panes.map((p) => p.id), ilk)
  assert.equal(s.st.act, act)
  // öndeki sekmeyi öteki alana taşı
  const iki = s.alanlar[1].id
  a({ t: 'alanTasi', id: ilk[1], alan: iki })
  assert.ok(!s.st.panes.some((p) => p.id === ilk[1]))
  a({ t: 'alan', id: iki })
  assert.deepEqual(s.st.panes.map((p) => p.id).sort(), [not, ilk[1]].sort())
  // açık alan silinince sekmeleri yandakine geçer
  a({ t: 'alanSil', id: iki })
  assert.equal(s.alan, 'a1')
  assert.equal(s.st.panes.length, ilk.length + 1)
  // son alan silinmez
  a({ t: 'alanSil', id: 'a1' })
  assert.equal(s.alanlar.length, 1)
})

test('Mac uygulaması başka alanda oturuyorsa oraya geçilir; kapanınca o alandan düşer', () => {
  let s = init()
  const a = (x: Action) => (s = reduce(s, x))
  a({ t: 'mac', yol: '/Applications/Signal.app', ad: 'Signal' })
  const id = s.st.act as string
  a({ t: 'alanYeni' })
  const iki = s.alan
  a({ t: 'mac', yol: '/Applications/Signal.app', ad: 'Signal' })
  assert.equal(s.alan, 'a1')
  assert.equal(s.st.act, id)
  a({ t: 'alan', id: iki })
  a({ t: 'close', id, iz: false })
  assert.ok(!tumPanolar(s).some((p) => p.id === id))
})

test('kaldığı yerden açılma: alanlar, sekmeler, not yazısı ve bölme döner; gizli sekme yazılmaz', () => {
  let s = init()
  const a = (x: Action) => (s = reduce(s, x))
  a({ t: 'bol', id: s.st.panes[0].id, yon: 'yan' })
  a({ t: 'web', url: 'https://gizli.test/', gizli: true })
  a({ t: 'alanYeni' })
  a({ t: 'note', title: 'Liste', text: 'süt' })
  a({ t: 'mac', yol: '/Applications/Signal.app', ad: 'Signal' })
  const y = geriYukle(JSON.parse(JSON.stringify(sakla(s)))) as State
  assert.equal(y.alan, s.alan)
  assert.deepEqual(y.alanlar.map((x) => x.ad), ['Alan 1', 'Alan 2'])
  assert.deepEqual(y.st.panes.map((p) => [p.kind, p.title, p.text]), s.st.panes.map((p) => [p.kind, p.title, p.text]))
  assert.equal(y.st.act, s.st.act)
  assert.ok(!tumPanolar(y).some((p) => p.gizli))
  const bir = reduce(y, { t: 'alan', id: 'a1' })
  assert.equal(bir.st.bol?.length, 1)
  // yeni sekmenin kimliği eskilerle çakışmaz
  const n = reduce(bir, { t: 'note' })
  const ids = tumPanolar(n).map((p) => p.id)
  assert.equal(new Set(ids).size, ids.length)
})

test('bozuk kayıt: okunamayan sekme atlanır, geçersiz kayıt örnek sekmelere düşer', () => {
  assert.equal(geriYukle(null), null)
  assert.equal(geriYukle({ v: 2 }), null)
  assert.equal(geriYukle({ v: 1, alanlar: [] }), null)
  const iyi = init().st.panes[1]
  const y = geriYukle({ v: 1, alanlar: [{ id: 'a1', ad: 'X', st: { panes: [null, { id: 'p1', kind: 'yok' }, { id: 'p2', kind: 'tool', ref: 'olmayan' }, { ...iyi, id: 'p9' }], act: 'p77' } }] })
  assert.deepEqual(y?.st.panes.map((p) => p.id), ['p9'])
  assert.equal(y?.st.act, 'p9')
})

test('dışarıdan bırakılan uygulama bırakıldığı sekmenin yanına girer', () => {
  let s = init()
  const hedef = s.st.panes[3].id
  s = reduce(s, { t: 'mac', yol: '/Applications/Signal.app', ad: 'Signal', yer: { id: hedef, sonra: false } })
  const ids = s.st.panes.map((p) => p.id)
  assert.equal(ids.indexOf(s.st.act as string) + 1, ids.indexOf(hedef))
})

test('kaydırma geçişi: sekmesi alandayken görünür kalır; çıkınca solar, geri gelip öne geçince açılır', () => {
  let g: Gecis = BASLANGIC
  const dur = { icerde: true, durgun: true, onde: true, bagli: true }
  const cik = { ...dur, icerde: false, durgun: false, onde: false }
  const git = (n: number, o: typeof dur) => Array.from({ length: n }, () => (g = gecisAdim(g, o)))
  // penceresi bulunana kadar örtülü bekler, süre dolmaz
  git(200, { ...dur, onde: false, bagli: false })
  assert.deepEqual([g.hal, g.oran], ['aciliyor', 1])
  // öne gelmediyse (önünde başka uygulama var) açılmaz; gelince örtü azalarak açılır
  git(20, { ...dur, onde: false })
  assert.deepEqual([g.hal, g.oran], ['aciliyor', 1])
  const acilis = git(12, dur)
  assert.ok(acilis.every((x, i) => i === 0 || x.oran <= acilis[i - 1].oran))
  assert.deepEqual(g, { hal: 'acik', oran: 0, bekle: 0 })
  // ne kadar uzun kaydırılırsa kaydırılsın, sekmesi alandaysa kaybolmaz
  git(300, { ...dur, durgun: false })
  assert.equal(g.hal, 'acik')
  // çıkınca birden değil, artarak kapanır; örtü sonra solar
  const kapanis = git(30, cik)
  assert.ok(kapanis.filter((x) => x.hal === 'kapaniyor').length >= 6)
  assert.ok(kapanis.some((x) => x.hal === 'gizli' && x.oran > 0 && x.oran < 1))
  assert.deepEqual(g, BASLANGIC)
  // geri gelse de kaydırma sürerken açılmaz (şeridi kovalamasın), durunca açılır
  git(50, { ...dur, durgun: false })
  assert.deepEqual(g, BASLANGIC)
  // haber hiç gelmezse bir saniye sonra yine de açılır
  git(80, { ...dur, onde: false })
  assert.equal(g.hal, 'acik')
})

test('uygulama alanın dışına taşmaz, boyu kaydırmayla değişmez, yerine süzülür', () => {
  const y = { x: 200, y: 20, en: 600, boy: 800 }
  assert.deepEqual(yerlestir(y, 0, 1500, 20), y)
  // kenardan yarım çıkan sekmenin uygulaması kenarda, aynı boyda durur
  assert.deepEqual(yerlestir({ ...y, x: -250 }, 0, 1500, 20), { ...y, x: 20 })
  assert.deepEqual(yerlestir({ ...y, x: 1200 }, 0, 1500, 20), { ...y, x: 880 })
  // solda 1000'lik sabit varken kalan yere sığar
  assert.deepEqual(yerlestir({ ...y, x: 700 }, 1000, 1500, 20), { ...y, x: 1020, en: 460 })
  assert.equal(gorunenOran({ ...y, x: -300 }, 0, 1500), 0.5)
  assert.equal(gorunenOran({ ...y, x: -900 }, 0, 1500), 0)
  let k = { ...y, x: 900 }
  let n = 0
  for (let once = k.x; k.x !== y.x && n < 60; n++, once = k.x) {
    k = suzul(k, y)
    assert.ok(k.x < once && k.x >= y.x)
  }
  assert.ok(n > 8 && n < 30, String(n))
  // boy değiştiyse süzülmez, doğrudan yerine
  assert.deepEqual(suzul({ ...y, x: 900, en: 400 }, y), y)
})

test('yeni açılan sekmeler ve uygulamalar orta boyda gelir', () => {
  let s = init()
  for (const x of [{ t: 'web', url: 'https://ornek.test/' }, { t: 'term' }, { t: 'mac', yol: '/Applications/Signal.app', ad: 'Signal' }] as Action[]) {
    s = reduce(s, x)
    assert.equal(s.st.panes.find((p) => p.id === s.st.act)?.w, 'h')
  }
})

test('kısayol tuşları: ⌘ ister, dolu olanı vermez, aynı kısayol tek komutta kalır', () => {
  const bas = (code: string, key: string, o: Partial<{ metaKey: boolean; ctrlKey: boolean; altKey: boolean; shiftKey: boolean }> = {}) => ({ code, key, metaKey: false, ctrlKey: false, altKey: false, shiftKey: false, ...o })
  assert.equal(tusYap(bas('MetaLeft', 'Meta', { metaKey: true })), 'bekle')
  assert.equal(tusYap(bas('KeyB', 'b')), 'yetersiz')
  assert.equal(tusYap(bas('KeyC', 'c', { metaKey: true })), 'dolu')
  assert.equal(tusYap(bas('KeyK', 'k', { metaKey: true })), 'dolu')
  const b = tusYap(bas('KeyB', 'b', { metaKey: true })) as Tus
  assert.equal(tusYazi(b), '⌘B')
  // ⌥ ile harf başka işarete dönse de yazısı tuşun kendisi
  assert.equal(tusYazi(tusYap(bas('KeyB', '∫', { metaKey: true, altKey: true })) as Tus), '⌥⌘B')
  assert.equal(tusYazi(tusYap(bas('ArrowUp', 'ArrowUp', { ctrlKey: true, shiftKey: true })) as Tus), '⌃⇧↑')
  let h = tusEkle({}, 'boyut', b)
  assert.equal(tusBul(h, bas('KeyB', 'b', { metaKey: true })), 'boyut')
  assert.equal(tusBul(h, bas('KeyB', 'b', { metaKey: true, shiftKey: true })), undefined)
  h = tusEkle(h, 'bol', b)
  assert.deepEqual([h.boyut, tusBul(h, bas('KeyB', 'b', { metaKey: true }))], [[], 'bol'])
  assert.equal(tusBul(tusCikar(h, b), bas('KeyB', 'b', { metaKey: true })), undefined)
  // bir işin birden çok kısayolu olur: tuş, fare, iki kez basma
  const fare = { button: 3, metaKey: false, ctrlKey: false, altKey: false, shiftKey: false }
  h = tusEkle(tusEkle(h, 'bol', fareTus(fare)), 'bol', ciftTus('liste', 'Liste'))
  assert.deepEqual(h.bol.map(tusYazi), ['⌘B', 'Fare geri', 'Liste ×2'])
  assert.equal(tusBul(h, fareBasim(fare)!), 'bol')
  assert.equal(tusBul(h, ciftBasim('liste')), 'bol')
  assert.equal(fareBasim({ ...fare, button: 0 }), undefined)
})

test('gizli alan: siteler gizli açılır, açıp kapatınca döner, saklanan kayıtta alan kalır ama siteleri yazılmaz', () => {
  let s = init()
  const a = (x: Action) => (s = reduce(s, x))
  a({ t: 'alanYeni', gizli: true })
  const id = s.alan
  assert.equal(s.alanlar.find((x) => x.id === id)?.ad, 'Gizli alan 1')
  a({ t: 'web', url: 'https://gizli.test/' })
  a({ t: 'note', text: 'kalsın' })
  assert.deepEqual(s.st.panes.map((p) => [p.kind, !!p.gizli]).sort(), [['note', false], ['web', true]])
  const y = geriYukle(JSON.parse(JSON.stringify(sakla(s))))
  assert.ok(y?.alanlar.find((x) => x.id === id)?.gizli)
  assert.deepEqual(y?.st.panes.map((p) => p.kind), ['note'])
  a({ t: 'alanGizli', id })
  assert.ok(!s.st.panes.some((p) => p.gizli))
  // normal alandan gizli alana taşınan site de gizli olur
  a({ t: 'alanGizli', id })
  a({ t: 'alan', id: 'a1' })
  const web = s.st.panes.find((p) => p.kind === 'web')
  assert.ok(web && !web.gizli)
  a({ t: 'alanTasi', id: web.id, alan: id })
  assert.ok(s.alanlar.find((x) => x.id === id)?.st.panes.find((p) => p.id === web.id)?.gizli)
})

test('arama: Türkçe işaret, sıra ve İngilizce karşılık fark etmez', () => {
  assert.ok(eslesir('gecmis', 'Geçmiş'))
  assert.ok(eslesir('SIK', 'Sık kullanılanlar'))
  assert.ok(eslesir('find in page', 'Sayfada bul', 'find in page search'))
  assert.ok(eslesir('bul sayfada', 'Sayfada bul'))
  assert.ok(!eslesir('sayfada bulunmaz', 'Sayfada bul'))
  assert.ok(!eslesir('  ', 'Sayfada bul'))
})

test('yeni sekmenin yeri: sağına, soluna, en sona', () => {
  const dene = (yer: 'sag' | 'sol' | 'son') => {
    let s = init()
    const a = (x: Action) => (s = reduce(s, x))
    a({ t: 'alanYeni' })
    for (const u of ['https://a.test/', 'https://b.test/', 'https://c.test/']) a({ t: 'web', url: u })
    a({ t: 'focus', id: s.st.panes[1].id })
    a({ t: 'yerAyar', v: yer })
    a({ t: 'web', url: 'https://y.test/' })
    return s.st.panes.findIndex((p) => p.ref === 'https://y.test/')
  }
  assert.deepEqual([dene('sag'), dene('sol'), dene('son')], [2, 1, 3])
})
test('pencereye verilen ad: görünür, saklanır, boş bırakılınca kendi adına döner', () => {
  let s = reduce(init(), { t: 'web', url: 'https://a.test/' })
  const id = s.st.act!
  const ad = () => info(s.st.panes.find((p) => p.id === id)!).n
  s = reduce(s, { t: 'ad', id, ad: '  Banka ' })
  assert.equal(ad(), 'Banka')
  s = geriYukle(JSON.parse(JSON.stringify(sakla(s))))!
  assert.equal(ad(), 'Banka')
  s = reduce(s, { t: 'ad', id, ad: ' ' })
  assert.equal(ad(), 'A')
})

test('profil: yeni site seçili profille açılır, açık olan değişmez, silinen profil Varsayılan olur', () => {
  const p1 = 'a'.repeat(32)
  let s = reduce(init(), { t: 'web', url: 'https://a.test/' })
  s = reduce(s, { t: 'profil', id: p1 })
  s = reduce(s, { t: 'web', url: 'https://b.test/' })
  s = reduce(s, { t: 'web', url: 'https://c.test/', profil: null })
  const prof = () => s.st.panes.filter((p) => p.ref?.endsWith('.test/')).map((p) => [p.ref, p.profil])
  assert.deepEqual(new Map(prof() as [string, string | undefined][]), new Map([['https://a.test/', undefined], ['https://b.test/', p1], ['https://c.test/', undefined]]))
  // seçili profil ayarla birlikte saklanır; bozuk kimlik alınmaz
  assert.equal(init(s.ay).ay.profil, p1)
  assert.equal(init({ profil: '../x' }).ay.profil, undefined)
  s = reduce(s, { t: 'profilSil', id: p1 })
  assert.ok(prof().every(([, p]) => !p))
  assert.equal(s.ay.profil, undefined)
})

test('yer işaretleri dosyası: yalnız site bağlantıları, adlarıyla', () => {
  const html = '<DL><p><DT><H3>Klasör</H3><DL><p><DT><A HREF="https://a.test/?x=1&amp;y=2" ADD_DATE="1">A &amp; B</A>\n<DT><A HREF="javascript:alert(1)">kötü</A><DT><A HREF="http://b.test/"></A></DL></DL>'
  assert.deepEqual(yerimiOku(html), [{ url: 'https://a.test/?x=1&y=2', n: 'A & B' }, { url: 'http://b.test/', n: 'http://b.test/' }])
})

test('alanın ikonu, teması ve şifresi saklanır; tanınmayan değer atılır', () => {
  let s = init()
  const a = (x: Action) => (s = reduce(s, x))
  a({ t: 'alanIkon', id: 'a1', ikon: 'rocket' })
  a({ t: 'alanTema', id: 'a1', tema: { arka: 'gece', malzeme: 'cam', mod: 'dark' } })
  a({ t: 'alanSifre', id: 'a1' })
  const kayit = JSON.parse(JSON.stringify(sakla(s)))
  const x = geriYukle(kayit)?.alanlar[0]
  assert.deepEqual([x?.ikon, x?.tema?.arka, x?.kilitli], ['rocket', 'gece', true])
  kayit.alanlar[0].ikon = 'yok-boyle'
  kayit.alanlar[0].tema.mod = 'mor'
  const y = geriYukle(kayit)?.alanlar[0]
  assert.deepEqual([y?.ikon, y?.tema], [undefined, undefined])
})

test('şifre isteyen alan: içindekiler görünmez, işler kilit açılınca yapılır, çıkınca yeniden kilitlenir', () => {
  let s = init()
  const a = (x: Action) => (s = reduce(s, x))
  a({ t: 'alanYeni', gizli: true, kilitli: true })
  const id = s.alan
  // yeni açılan alan açıktır
  assert.ok(!kilitliMi(s))
  a({ t: 'note', text: 'sır' })
  a({ t: 'alan', id: 'a1' })
  assert.ok(kilitliMi(s, id))
  assert.equal(gorunenDurum(s).alanlar.find((x) => x.id === id)?.st.panes.length, 0)
  assert.ok(tumPanolar(s).some((p) => p.text === 'sır'))
  // kilitliyken şifre kapatılamaz, alan silinemez
  a({ t: 'alanSifre', id })
  a({ t: 'alanSil', id })
  assert.ok(s.alanlar.find((x) => x.id === id)?.kilitli)
  a({ t: 'alan', id })
  assert.equal(gorunenDurum(s).st.panes.length, 0)
  a({ t: 'term' })
  assert.equal(s.st.panes.length, 1)
  assert.equal(s.kilitSor, 1)
  a({ t: 'kilitAc', id })
  assert.deepEqual(s.st.panes.map((p) => p.kind).sort(), ['note', 'term'])
  assert.equal(gorunenDurum(s), s)
  // kapatılan pencere öteki alanlardan görülen listeye düşmez
  a({ t: 'close', id: s.st.act! })
  assert.ok(!s.kapali?.length)
  a({ t: 'kilitle' })
  assert.ok(kilitliMi(s))
  // vazgeçilen iş sonradan yapılmaz
  a({ t: 'term' })
  a({ t: 'kilitVazgec' })
  a({ t: 'kilitAc', id })
  assert.equal(s.st.panes.length, 1)
  // yeniden açılınca kilitli başlar
  const y = geriYukle(JSON.parse(JSON.stringify(sakla(s)))) as State
  assert.ok(kilitliMi(y))
})

test('kısayol kaydı: eski tek tuşlu kayıt okunur, kullanıcınınki varsayılanla çakışınca kalır', () => {
  const h = tusOku({ boyut: { c: 'KeyT', ad: 'T', cmd: true }, bul: null })
  assert.deepEqual(h.boyut.map(tusYazi), ['⌘T'])
  assert.deepEqual([h.yeni, h.bul], [[], []])
  // ikonlar tek basışta açar: hazır çift basış yoktur
  assert.equal(tusBul(h, ciftBasim('sekme')), undefined)
  assert.equal(tusBul(h, ciftBasim('liste')), undefined)
  assert.deepEqual(tusOku(JSON.parse(JSON.stringify(h))), h)
})

test('1-9: pencere, alan ve tarayıcı kısayolları ayrı; hazır kısayolların hiçbiri çakışmaz', () => {
  const l = Object.values(VARSAYILAN).flat().map(tusYazi)
  assert.equal(new Set(l).size, l.length)
  const m = { metaKey: false, ctrlKey: false, altKey: false, shiftKey: false, code: 'Digit3', key: '3' }
  assert.deepEqual([{ metaKey: true }, { ctrlKey: true }, { metaKey: true, altKey: true }].map((x) => tusBul(VARSAYILAN, { ...m, ...x })), ['sekme/3', 'alan/3', 'site/3'])
})

test('projenin sayfası: proje açılır, o sayfada durur; başka takımdaysa oraya geçer', () => {
  const [fm, f] = Object.entries(FIRMS).find(([, x]) => x.devs.length)!
  let s = reduce(init(), { t: 'firm', k: Object.keys(FIRMS).find((k) => k !== fm)! })
  s = reduce(s, { t: 'projSayfa', fm, ref: f.devs[0].id, i: 3, yeni: true })
  const p = s.st.panes.find((x) => x.id === s.st.act)!
  assert.deepEqual([s.firm, p.kind, p.ref, p.pt], [fm, 'proj', f.devs[0].id, 3])
  const n = s.st.panes.length
  s = reduce(s, { t: 'projSayfa', fm, ref: f.devs[0].id, i: 1, yeni: true })
  assert.deepEqual([s.st.panes.length, s.st.panes.find((x) => x.id === s.st.act)!.pt], [n, 1])
})

test('projenin iç ekranı: bölümün tek parçası açılır, bölüme basınca tamamına döner', () => {
  const [fm, f] = Object.entries(FIRMS).find(([, x]) => x.devs.length)!
  let s = reduce(init(), { t: 'projSayfa', fm, ref: f.devs[0].id, i: 1, alt: 2, yeni: true })
  const p = () => s.st.panes.find((x) => x.id === s.st.act)!
  assert.deepEqual([p().pt, p().pa], [1, 2])
  s = reduce(s, { t: 'pt', id: p().id, i: 1 })
  assert.deepEqual([p().pt, p().pa], [1, undefined])
  s = reduce(s, { t: 'pt', id: p().id, i: 1, alt: 99 })
  assert.equal(p().pa, undefined)
})

test('kapatılanlar: süresi dolan düşer, süresizde kalır; hepsi silinebilir', () => {
  let s = init()
  const gun = 864e5
  s = reduce(s, { t: 'term' })
  s = reduce(s, { t: 'close', id: s.st.act! })
  assert.equal(s.kapali?.length, 1)
  assert.equal(reduce(s, { t: 'kapaliTemizle' }), s)
  const eski = { ...s, kapali: [{ ...s.kapali![0], kapandi: Date.now() - 8 * gun }] }
  assert.equal(reduce(eski, { t: 'kapaliTemizle' }).kapali?.length, 0)
  assert.equal(reduce(eski, { t: 'kapaliAyar', gun: 30 }).kapali?.length, 1)
  assert.equal(tazeKapali(eski.kapali, 0, Date.now() + 1000 * gun).length, 1)
  assert.equal(reduce(s, { t: 'kapaliTemizle', hepsi: true }).kapali?.length, 0)
})

test('sabitleme ve yan menü doğrudan bir değere alınabilir', () => {
  let s = init()
  const id = s.st.act!
  const p = () => s.st.panes.find((x) => x.id === id)!
  s = reduce(s, { t: 'yapis', id, v: 'sag' })
  assert.equal(p().yapis, 'sag')
  s = reduce(s, { t: 'yapis', id, v: 'yok', px: 500 })
  assert.equal(p().yapis, undefined)
  s = reduce(s, { t: 'menu', id, v: 'gizli' })
  assert.equal(p().menu, 'gizli')
  s = reduce(s, { t: 'menu', id, v: 'acik' })
  assert.equal(p().menu, undefined)
})

test('ikon sırası: kaydedilen kalır, yeni gelen komşusunun ardına girer, bilinmeyen düşer', () => {
  const l = ['a', 'b', 'c']
  assert.deepEqual(menuSira(l, []), l)
  assert.deepEqual(menuSira(l, ['c', 'ay:1', 'yok', 'a']), ['c', 'a', 'b'])
  assert.deepEqual(menuTasi(l, 'c', 'a'), ['c', 'a', 'b'])
  assert.equal(menuTasi(l, 'c', undefined), l)
})

test('1-9 kısayolu dokuzuna birden verilir, tek tek verilen kalır', () => {
  let h = tusEkle(VARSAYILAN, 'sekme/3', { c: 'KeyJ', ad: 'J', cmd: true })
  assert.deepEqual(tusGoster(h, 'sekme/*').map(tusYazi), ['⌘1–9'])
  h = dokuzEkle(h, 'sekme/*', { c: 'Digit3', ad: '3', ctrl: true, alt: true })
  assert.deepEqual(tusGoster(h, 'sekme/*').map(tusYazi), ['⌃⌥1–9'])
  assert.deepEqual(h['sekme/3'].map(tusYazi), ['⌘J', '⌃⌥3'])
  // başka kısmın dokuzu alınırsa onunki boşalır
  h = dokuzEkle(h, 'sekme/*', { c: 'Digit1', ad: '1', ctrl: true })
  assert.equal(tusGoster(h, 'alan/*').length, 0)
  assert.equal(h['alan/9'].length, 0)
})

test('site listesi: sürüklenen site bırakıldığı yerin klasörüne girer', () => {
  const o = (id: string, kl?: string) => ({ id, n: id, url: 'https://' + id + '.test', kl })
  const g = { id: 'sik', ad: 'Sık', klasorler: [{ id: 'k', ad: 'K' }], ogeler: [o('a'), o('b', 'k'), o('c')] }
  const oz = (x: typeof g) => x.ogeler.map((y) => y.id + (y.kl ? '@' + y.kl : '')).join(' ')
  assert.equal(oz(sirala(g, 'c', 'a') as typeof g), 'c a b@k')
  assert.equal(oz(sirala(g, 'c', 'b') as typeof g), 'a c@k b@k')
  assert.equal(oz(sirala(g, 'a', '~kl/k') as typeof g), 'a@k b@k c')
  assert.equal(oz(sirala(g, 'b', 'c') as typeof g), 'a c b')
  assert.equal(sirala(g, 'a', 'yok'), g)
})

test('liste ayarları: gizleme, sıra ve gruplar', () => {
  const k = (id: string, ic = false) => ({ id, ic })
  const kok = 'is/st/proj/pin'
  const l = [k(kok), k(kok + '/0'), k(kok + '/0/1', true), k(kok + '/1'), k(kok + '/2')]
  const ad = (x: { id: string }[]) => x.map((y) => y.id.slice(kok.length)).join(' ')
  const a = ayarOf({}, 'proje:st:pin')
  // sayfa gizlenince ekranları da gider; düzenlemede hepsi görünür
  assert.equal(ad(diz(l, { ...a, gizli: [kok + '/0'] })), ' /1 /2')
  assert.equal(diz(l, { ...a, gizli: [kok + '/0'] }, true).length, 5)
  // sıra: proje başta kalır, ekran sayfasıyla taşınır
  assert.equal(ad(diz(l, { ...a, sira: [kok + '/2', kok + '/0', kok + '/1'] })), ' /2 /0 /0/1 /1')
  const g = [k('is/st/tool/takvim'), k('is/st/tool/gorev'), k('is/st/tool/sunucu')]
  const b = { grup: true }
  const p = parcala(g, b, (x) => grupAdi('arac:st', x, ['is/st/tool/takvim']))
  assert.equal(p[0].ad, 'Kısayollar')
  assert.ok(p.length > 1 && p.every((x) => x.ad))
  assert.equal(parcala(g, { grup: false }, () => 'x').length, 1)
  assert.deepEqual(yeniSira(['a', 'b', 'c'], 'c', 'a'), ['c', 'a', 'b'])
})

test('kısayol klavye dizilimine uyar: ⌘P, P yazan tuştur', () => {
  const b = (code: string, key: string, x = {}) => ({ code, key, metaKey: true, ctrlKey: false, altKey: false, shiftKey: false, ...x })
  // Dvorak'ta P, Q klavyenin R yerindedir
  assert.equal(tusBul(VARSAYILAN, b('KeyR', 'p')), 'yazdir')
  assert.equal(tusBul(VARSAYILAN, b('KeyP', 'l')), undefined)
  assert.equal(tusBul(VARSAYILAN, b('KeyP', 'P', { shiftKey: true })), 'b:sayfak')
  // Kiril'de ve ⌥ basılıyken tuşun yeri geçerlidir; i ile ı karışmaz
  assert.equal(tusBul(VARSAYILAN, b('KeyT', 'е')), 'yeni')
  assert.equal(tusKod({ code: 'KeyA', key: 'æ', altKey: true }), 'KeyA')
  assert.notEqual(tusKod({ code: 'Quote', key: 'i', altKey: false }), tusKod({ code: 'KeyI', key: 'ı', altKey: false }))
})

test('sitenin adı adresinden çıkar', () => {
  assert.deepEqual(['https://www.google.com.tr/x', 'https://tr.wikipedia.org/wiki/Kedi', 'https://example.com', 'https://bbc.co.uk', 'http://localhost:5173', 'http://127.0.0.1:80', 'https://t.co'].map(siteAdi), ['Google', 'Vikipedi', 'Example', 'Bbc', 'localhost', '127.0.0.1', 'T'])
})

test('yedek: yalnız ayarlar girer, geri yüklenir, geri alınır; yabancı dosya ve bozuk kayıt alınmaz', () => {
  const kutu = (l: Record<string, string>) => {
    const m = new Map(Object.entries(l))
    return { m, getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) }
  }
  const a = kutu({ 'zation-kabuk': '{"alt":true}', 'zation-genel': '["x"]', 'zation-gecmis': '[{"u":"https://gizli.test"}]', 'zation-durum': '{"a":1}' })
  const dosya = yedekYaz(a)
  assert.ok(!dosya.includes('gizli.test') && !dosya.includes('zation-durum'))
  const b = kutu({ 'zation-kabuk': '{"alt":false}', 'zation-arka': 'gece', 'zation-durum': '{"b":2}' })
  yedekYukle(b, yedekOku(dosya)!)
  assert.equal(b.getItem('zation-kabuk'), '{"alt":true}')
  assert.equal(b.getItem('zation-arka'), null)
  assert.equal(b.getItem('zation-durum'), '{"b":2}')
  assert.ok(oncekiVar(b) && oncekineDon(b) && !oncekiVar(b))
  assert.equal(b.getItem('zation-kabuk'), '{"alt":false}')
  assert.equal(b.getItem('zation-arka'), 'gece')
  assert.equal(b.getItem('zation-genel'), null)
  assert.equal(yedekOku('{"x":1}'), null)
  assert.equal(yedekOku('bozuk'), null)
  assert.deepEqual(yedekOku('{"zation":1,"ayarlar":{"zation-genel":"{}","zation-gecmis":"[]","zation-katli":"[]","toString":"x"}}'), { 'zation-katli': '[]' })
})

test('arama yerleri: !kısaltma başta ve sonda, adres yapıştırma, boş kısaltma', () => {
  const l = HAZIR_YER
  assert.deepEqual(bangOku('!v kara kedi', l), { k: 'v', kalan: 'kara kedi', yer: 'vikipedi' })
  assert.deepEqual(bangOku('kara kedi !YT', l), { k: 'yt', kalan: 'kara kedi', yer: 'youtube' })
  assert.equal(bangOku('!i kapat', l)?.yer, 'islev')
  assert.deepEqual(bangOku('!', l), { k: '', kalan: '', yer: undefined })
  assert.equal(bangOku('!zz kedi', l)?.yer, undefined)
  assert.equal(bangOku('merhaba! dünya', l), null)
  assert.equal(araUrl(l[1], 'a&b ş'), 'https://tr.wikipedia.org/w/index.php?search=a%26b%20%C5%9F')
  assert.equal(yerUrl('https://a.com/ara?q=zation&dil=tr'), 'https://a.com/ara?q=%s&dil=tr')
  assert.equal(yerUrl('a.com/ara/%s'), 'https://a.com/ara/%s')
  assert.equal(yerUrl('www.example.com'), 'https://www.google.com/search?igu=1&q=site%3Aexample.com%20%s')
  assert.equal(yerUrl('https://zation.app/x'), 'https://www.google.com/search?igu=1&q=site%3Azation.app%20%s')
  for (const x of ['', 'iki söz', 'javascript:alert(1)', 'file:///etc', 'https://%s.com', 'kedi']) assert.equal(yerUrl(x), null, x)
  assert.equal(bosKisaltma('Vimeo', '', l), 'vi')
  assert.equal(bosKisaltma('Vimeo', '!v', l), 'vi')
  assert.equal(bosKisaltma('Vikipedi', 'v', l, 'vikipedi'), 'v')
  // birden çok kısaltma: ünlem kendiliğinden gelir, başkasında olan alınmaz
  assert.equal(kisaltmaYaz('yt, tube'), '!yt, !tube')
  assert.equal(kisaltmaYaz('!yt,'), '!yt, ')
  assert.equal(bosKisaltma('YouTube', '!yt, tube, g', l, 'youtube'), 'yt, tube')
  const iki = l.map((x) => (x.id === 'youtube' ? { ...x, k: 'yt, tube' } : x))
  assert.equal(bangOku('kedi !tube', iki)?.yer, 'youtube')
  assert.equal(bangOku('kedi !yt', iki)?.yer, 'youtube')
})
test('aramanın sırası: kullanıcınınki; adı yazılanla başlayan öne geçer, webin iki yanı karışmaz', () => {
  assert.deepEqual(araSirala([]), ARA_SIRA)
  // tanınmayan düşer, eksik olan web'den önce girer
  const y = araSirala(['gecmis', 'yok', 'web', 'gecmis'])
  // yapay zekâ sonradan geldi: kayıtta yoksa en sona girer
  assert.deepEqual([y[0], y.at(-2), y.at(-1), y.length], ['gecmis', 'web', 'yz', ARA_SIRA.length])
  assert.deepEqual(araSirala(['yz', 'web', 'gecmis']).filter((x) => ['yz', 'web', 'gecmis'].includes(x)), ['yz', 'web', 'gecmis'])
  const s = ['pencere', 'proje', 'web', 'gecmis', 'islev']
  assert.deepEqual(sonucSira(s, () => 3), s)
  assert.deepEqual(sonucSira(s, (x) => (x === 'proje' ? 0 : x === 'islev' ? 2 : 3)), ['proje', 'pencere', 'web', 'islev', 'gecmis'])
  // her türün bir adı ve kısaltması var
  for (const x of ARA_SIRA.filter((id) => !['web', 'yz'].includes(id))) assert.ok(IC_YER.find((z) => z.id === x)?.k, x)
})
test('uyum: adın kendisi, sözcük, başlangıç ya da eş anlam, yalnız içinde geçen', () => {
  assert.deepEqual([uyum('kapat', 'Kapat'), uyum('kapat', 'Pencereyi kapat'), uyum('kapat', 'Kapatılanlar'), uyum('çık', 'Açık siteler')], [0, 1, 2, 3])
  assert.equal(uyum('dark mode', 'Koyu', 'dark mode'), 2)
  assert.equal(uyum('koyu tema', 'Koyu', 'dark mode'), 3)
  assert.deepEqual([hesapla('240*%15'), hesapla('100+%20'), hesapla('100-20%'), hesapla('100+50*2%')], [36, 120, 80, 101])
})
test('yapay zekâ: soru adrese girer, kullanıcının kısaltması öne geçer', () => {
  assert.equal(araUrl(yzHazir('perplexity', YZ_YER), 'kedi & köpek'), 'https://www.perplexity.ai/search?q=kedi%20%26%20k%C3%B6pek')
  assert.equal(yzHazir('yok', YZ_YER).id, YZ_YER[0].id)
  // kullanıcının eklediği: soruyu taşıyan adres taşır, yalnız site yazılırsa site açılır
  assert.deepEqual([yzUrl('gemini.google.com'), yzUrl('https://a.b/ask?x=%s'), yzUrl('olmaz')], ['https://gemini.google.com', 'https://a.b/ask?x=%s', null])
  const y = (url: string) => yzKok({ id: 'y', ad: 'Y', k: 'y', url })
  assert.deepEqual([y('https://a.b/ask?x=%s'), y('https://a.b/c/%s'), y('https://gemini.google.com'), y(YZ_YER[3].url)], ['https://a.b/ask', 'https://a.b', 'https://gemini.google.com', 'https://www.google.com/search?igu=1&udm=50'])
  assert.equal(bosKisaltma('Gemini', 'gpt', tumSite(undefined, undefined)), bosKisaltma('Gemini', '', tumSite(undefined, undefined)))
  assert.equal(bangOku('kedi !cl', tumSite(undefined, undefined))?.yer, 'claude')
  assert.equal(bangOku('kedi !cl', tumSite([{ id: 'benim', ad: 'Benim', k: 'cl', url: 'https://a.b/%s' }], undefined))?.yer, 'benim')
  const k = [...IC_YER, ...tumSite(undefined, undefined)].map((x) => x.k).filter(Boolean)
  assert.equal(new Set(k).size, k.length)
})
test('aramada ne çıksın: türler ve projeler; yeni proje ayarı var olanları değiştirmez', () => {
  const a = { araSira: [], araKapali: ['gecmis', 'web'], araProje: { 'proje:st:pin': false }, araYeni: true }
  assert.deepEqual([araAcik(a, 'gecmis'), araAcik(a, 'site'), araAcik(a, 'web')], [false, true, true])
  assert.equal(komProje('is/st/proj/pin/2/1'), 'proje:st:pin')
  assert.equal(komProje('is/at/tool/x'), 'arac:at')
  const b = { ...a, ...yeniProje(a, ['proje:st:pin', 'proje:st:dizgi'], false) }
  assert.deepEqual([projeAcik(b, 'proje:st:pin'), projeAcik(b, 'proje:st:dizgi'), projeAcik(b, 'proje:st:sonra')], [false, true, false])
})
test('öneriler: sabitler başta, kapatılan ve açılan sırayla, aynı yer bir kez, açık olan hiç', () => {
  const a = (...l: string[]) => l.map((x) => ({ id: x, hedef: x.replace(/^k\d?\//, '') }))
  assert.deepEqual(onerilen([], [a('k/a', 'k/b'), a('c', 'd')], new Set(), 5), ['k/a', 'c', 'k/b', 'd'])
  // iki listede de olan ve birkaç kez kapatılan öne geçer, bir kez yazar
  assert.deepEqual(onerilen([], [a('k/a', 'k/b'), a('c', 'b')], new Set(), 5), ['k/b', 'k/a', 'c'])
  assert.deepEqual(onerilen([], [a('k/a', 'k/b', 'k2/b', 'k3/b'), []], new Set(), 5), ['k/b', 'k/a'])
  assert.deepEqual(onerilen(a('s'), [a('k/a', 'k/b'), a('c')], new Set(['a']), 2), ['s', 'c'])
  assert.deepEqual(onerilen([], [[], []], new Set(), 5), [])
})
test('öneriler: sabitlenen açık olsa da sayıya sığmasa da durur, işlevler ve kayıtlar önerilmez, siteden bir sayfa gelir', () => {
  const a = (...l: string[]) => l.map((x) => ({ id: x, hedef: x }))
  assert.deepEqual(onerilen(a('s', 't'), [a('x')], new Set(['s']), 1), ['s', 't'])
  assert.deepEqual(onerilen(a('s'), [a('x')], new Set(), 0), [])
  assert.deepEqual(['gecmis', 'indir', 'kg:hesap', 'kg:tarayici', 'pr:site', 'gr:web', 'kapali'].filter(onerilir), [])
  assert.deepEqual(['proje:st:pin', 'oz:a', 'yz'].filter(onerilir), ['proje:st:pin', 'oz:a', 'yz'])
  assert.deepEqual(siteBasina(a('web:https://www.a.com/x', 'web:https://a.com/y', 'web:https://b.com')).map((x) => x.id), ['web:https://www.a.com/x', 'web:https://b.com'])
  // sabitlenen kopya gitse de çubuktaki yeri ve kısayolu kalıcı komutadır
  assert.deepEqual(['proje:st:pin', 'web:https://a.b', 'term'].map(hedefAnahtar), ['kisa:proj:pin:st', 'web:https://a.b', undefined])
  assert.deepEqual(['kisa:proj:pin:st:2', 'web:https://a.b', 'mac:/A.app'].map(anahtarKom), ['is/st/proj/pin/2', 'gecmis/https://a.b', 'mac//A.app'])
})
test('konum ve çizgi görünümden gelir, seçilen her görünümde kalır', () => {
  assert.deepEqual([konumCoz('oto', HAZIR_OLCU.l), konumCoz('oto', HAZIR_OLCU.s), konumCoz('sag', HAZIR_OLCU.i)], ['sol', 'orta', 'sag'])
  assert.deepEqual([cizgiAcik({ cizgi: 'oto', gor: 'l' }), cizgiAcik({ cizgi: 'oto', gor: 'i' }), cizgiAcik({ cizgi: true, gor: 'i' }), cizgiAcik({ cizgi: false, gor: 'l' })], [true, false, true, false])
  const m = ayarYaz({}, {}, undefined, 'x', { altYer: 'sol' })
  assert.equal(m.x.altYer, 'sol')
  assert.deepEqual(ayarYaz(m, {}, undefined, 'x', { altYer: 'oto' }), {})
  assert.deepEqual(yerAyarOku({ x: { cizgi: 'oto', basYer: 'oto', altYer: 'capraz' } }), { x: { cizgi: 'oto', basYer: 'oto' } })
})
test('çubuğun boyu: üç boy, elle seçilen ikon öne geçer', () => {
  const kb = { firmaYer: 'alt', cubukBoyu: 'orta', cubukIkon: 0, cubukYazi: 0, gorunum: ILK_GORUNUM } as const
  assert.deepEqual(cubukBoy(kb), { boy: 54, ikon: 26, yazi: 17 })
  assert.deepEqual([cubukBoy({ ...kb, cubukBoyu: 'kucuk' }), cubukBoy({ ...kb, cubukBoyu: 'buyuk' }), cubukBoy({ ...kb, cubukIkon: 24 })].map((x) => [x.boy, x.ikon]), [[44, 20], [60, 30], [54, 24]])
  assert.deepEqual([{}, { cubukFerah: true }, { cubukFerah: false }, { cubukBoyu: 'kucuk', cubukFerah: true }, { cubukBoyu: 'x' }].map(cubukBoyuOku), ['kucuk', 'buyuk', 'kucuk', 'kucuk', 'kucuk'])
})
test('telefonda kaydırınca küçülme: yeterince inince küçülür, yukarı ya da başa gelince büyür, kısa sayfada ve sonda oynamaz', () => {
  const k0 = { kucuk: false, yol: 0 }
  const az = kaymaIsle(k0, 20, 20, 900, 920)
  assert.equal(az.kucuk, false)
  const k = kaymaIsle(az, 20, 40, 880, 920)
  assert.equal(k.kucuk, true)
  assert.equal(kaymaIsle(k, -10, 300, 600, 920).kucuk, true)
  assert.equal(kaymaIsle(k, -40, 300, 600, 920).kucuk, false)
  assert.equal(kaymaIsle(k, -2, 2, 918, 920).kucuk, false)
  assert.equal(kaymaIsle(k, -40, 919, 1, 920).kucuk, true)
  assert.equal(kaymaIsle(k0, 60, 60, 40, 100).kucuk, false)
})
test('ikinci satır: hazırda çubuğun üstünde ve kutuludur; eski kayıttaki ekranın üstü oraya iner, elle seçilen kalır; çubuk üstteyken ya da alternatif düzende yoktur', () => {
  const hazir = { islevYeri: 'satir', islevKutu: 'grup', ustSekme: 'yok' }
  assert.deepEqual([islevYeriOku({}), islevYeriOku({ surum: 34, islevYeri: 'ust', islevKutu: 'yok' }), islevYeriOku({ surum: 35, islevYeri: 3, islevKutu: 'x', ustSekme: 1 })], [hazir, hazir, hazir])
  assert.deepEqual(islevYeriOku({ surum: 34, islevYeri: 'alt', islevKutu: 'tek', ustSekme: 'alan' }), { islevYeri: 'alt', islevKutu: 'tek', ustSekme: 'alan' })
  assert.deepEqual(islevYeriOku({ surum: 35, islevYeri: 'ust', islevKutu: 'yok' }), { islevYeri: 'ust', islevKutu: 'yok', ustSekme: 'yok' })
  const kb = { acik: true, alt: true, islevYeri: 'satir', alternatif: '' } as const
  assert.deepEqual([ayriSatirMi(kb), ustSatirMi(kb), ustSatirMi({ ...kb, islevYeri: 'ust' }), ayriSatirMi({ ...kb, alt: false }), ayriSatirMi({ ...kb, islevYeri: 'alt' }), ayriSatirMi({ ...kb, alternatif: 'a' })], [true, false, true, false, false, false])
})
test('sağdaki kısayolların adı: hepsi sığarsa yazılır', () => {
  assert.deepEqual([adlarSigar(['Okuma', 'Paylaş'], 200), adlarSigar(['Okuma', 'Paylaş'], 60), adlarSigar([], 200), adlarSigar(['Çok uzun bir sayfa adı'], 900)], [true, false, false, false])
})
test('bağlantı nerede açılır: yerel adresin ayrı ayarı var', () => {
  const kb = { bagYer: 'dis', yerelYer: 'ic' } as const
  assert.deepEqual(['https://example.com/', 'http://localhost:5173/a', 'http://127.0.0.1:5191', 'https://proje.test/', 'https://localhost.example.com/', 'mailto:a@b.c'].map((u) => bagNere(u, kb)), ['dis', 'ic', 'ic', 'ic', 'dis', 'ic'])
  assert.equal(bagNere('http://[::1]:80/', { bagYer: 'ic', yerelYer: 'dis' }), 'dis')
})
test('öneriler: aynı yere götürenler aynı hedeftir', () => {
  const p = (x: object) => paneHedef({ fm: 'st', ref: null, ...x } as Parameters<typeof paneHedef>[0])
  assert.equal(p({ kind: 'web', ref: 'https://a.b/x/#y' }), kisaHedef('web:https://a.b/x', 'st'))
  assert.deepEqual([p({ kind: 'proj', ref: 'pin' }), kisaHedef('kisa:proj:pin:st', 'at'), kisaHedef('kisa:proj:pin:', 'st')], ['proje:st:pin', 'proje:st:pin', 'proje:st:pin'])
  assert.notEqual(kisaHedef('kisa:proj:pin:st:2', 'st'), 'proje:st:pin')
})
test('yirmi beşinci sürüm: Son kapatılanlar ve Son açılanlar menüden çıkar, yerlerine Öneriler geçer', () => {
  assert.deepEqual(dizilimOku({ ust: ['~alanlar', 'genel', 'sekme', '~acik'], alt: ['~son', 'yer:sik'] }), { ust: ['~alanlar', 'genel', 'sekme', '~oneri'], alt: ['yer:sik'] })
  assert.deepEqual(oneriTasi({ '~son': { goster: false }, '~acik': { goster: false, gor: 'i' }, sekme: { gor: 'k' } }), { sekme: { gor: 'k' }, '~oneri': { goster: false }, acilan: { gor: 'i' } })
  assert.deepEqual(oneriTasi({ '~son': { goster: false } }), {})
  assert.deepEqual(['acilan', 'kapali'].map(turOf), ['kayit', 'kayit'])
})
test('üst menünün stili ortak görünümden türer: satır aynıdır, kutucuk 44 sınırını geçmez, görünmeyen ikon kutusu yer kaplamaz', () => {
  const buyuk = (g: Gor) => ({ ...HAZIR_OLCU[g], boy: 36 })
  const satir = (o: Olcu) => Math.max(22, o.boy, o.logo) + 2 * o.ic - 2
  assert.deepEqual([satir(ustOlcu('l', HAZIR_OLCU.l)), satir(ustOlcu('l', buyuk('l')))], [44, 50])
  assert.equal(ustOlcu('l', HAZIR_OLCU.l), HAZIR_OLCU.l)
  const grup = ustOlcu('i', { ...buyuk('i'), zIkon: 'yok', zGrup: 'gri' })
  assert.deepEqual([grup.kutu, grup.ic, grup.boy], [0, 8, 36])
  // kutusu görünen ikon olduğu gibi; yalnız ikon 44'lük yere sığar
  assert.deepEqual(ustOlcu('i', buyuk('i')), buyuk('i'))
  assert.deepEqual([ustOlcu('n', HAZIR_OLCU.n).kutu, ustOlcu('n', { ...buyuk('n'), alan: 36 }).kutu], [12, 4])
})
test('yapay zekâ: adresinden tanınır, arama yapay zekâ sayılmaz', () => {
  const l = ['https://claude.ai/chat/1', 'https://www.chatgpt.com/', 'https://www.google.com/search?udm=50&q=a', 'https://www.google.com/search?q=a', 'bozuk', null]
  assert.deepEqual(l.map((u) => yzOf(u, YZ_YER)?.id), ['claude', 'chatgpt', 'googleai', undefined, undefined, undefined])
})
test('geri: son kalınan yere döner, aynı yer yığında bir kez durur', () => {
  const sekme: Yer = { t: 'sekme', y: 40 }
  const sik: Yer = { t: 'kisim', id: 'yer:sik', y: 120 }
  const hepsi: Yer = { t: 'hepsi', y: 0 }
  let l = geriKoy([], sekme, sik)
  l = geriKoy(l, sik, hepsi)
  assert.deepEqual(l, [sekme, sik])
  // Kısımlar'dan Emoji'ye: geri Kısımlar'dır. Emoji'den (kalınan yer değil) Arama'ya geçmek yığını değiştirmez
  l = geriKoy(l, hepsi, { t: 'kisim', id: 'emoji', y: 0 })
  assert.deepEqual(geriKoy(l, undefined, { t: 'kisim', id: 'ara', y: 0 }), [sekme, sik, hepsi])
  // yığındaki bir yere gidilince o çıkar, iki yer arasında dönüp durulmaz
  assert.deepEqual(geriKoy(l, hepsi, { ...sik, y: 0 }), [sekme, hepsi])
  // bulunulan yer yeniden açılırsa bir şey konmaz
  assert.deepEqual(geriKoy([sekme], sik, { ...sik, y: 0 }), [sekme])
})
test('uğranan kısımlar: ayarlar, arama ve emoji; listeler ve projeler ana kısımdır', () => {
  const ugrak = (id: string) => !!kalipOf(id).ilk.geri
  assert.deepEqual(['kg:bu', 'kg:gorunum', 'ara', 'emoji'].map(ugrak), [true, true, true, true])
  assert.deepEqual(['genel', 'indir', 'kapali', 'yer:sik', 'proje:st:pin', 'arac:st', 'oz:1', 'yz', 'term'].filter(ugrak), [])
})
test('aramadaki projeler ve site listeleri: verilen sıra durur, yeni gelen sona, silinen düşer', () => {
  assert.deepEqual(icSirala(['yer:b', 'yok', 'genel'], ['genel', 'yer:a', 'yer:b']), ['yer:b', 'genel', 'yer:a'])
  assert.deepEqual(['is/st/proj/pin/0', 'is/st/tool/not', 'genel/web:x', 'yer/sik/1', 'kapat'].map(icYer), ['proje:st:pin', 'arac:st', 'genel', 'yer:sik', ''])
})
test('emojiler: yinelenen yok, her birinin adı var', () => {
  const l = EMOJI.flat()
  assert.equal(new Set(l.map(([e]) => e)).size, l.length)
  assert.ok(l.length > 200 && l.every(([e, ad]) => e && ad && !/[a-z]/i.test(e)))
})
test('kullanıcının kısmı: kalıba uymayan alınmaz, tanınmayan ikon ve dil düşer', () => {
  assert.equal(kisimOku({ id: 'a', ad: 'İş' }), null)
  assert.deepEqual(kisimOku({ id: 'a', ad: 'İş', l: ['web:x', 3] }), { id: 'a', ad: 'İş', l: ['web:x'] })
  const x = kisimOku({ id: 'a', ad: 'İş', i: 'rocket', cev: { en: 'Work', xx: 'y', de: ' ' }, l: [], baska: 1 })!
  assert.deepEqual(x, { id: 'a', ad: 'İş', i: 'rocket', cev: { en: 'Work' }, l: [] })
  assert.equal(kisimOku({ ...x, i: 'yok-boyle' })?.i, undefined)
  assert.equal(kisimAd(x, 'en'), 'Work')
  assert.equal(kisimAd(x), 'İş')
})

test('öneri: Vikipedi doğrudan, Google ve ötekiler yalnız sunucu varken sorulur; yabancı adres alınmaz', () => {
  const v = HAZIR_YER.find((x) => x.id === 'vikipedi')!
  const g = HAZIR_YER[0]
  const u = oneriUrl(v, 'kedi & köpek')!
  assert.ok(u.startsWith('https://tr.wikipedia.org/w/api.php?') && u.endsWith('search=kedi%20%26%20k%C3%B6pek'))
  assert.ok(oneriUrl(v, 'istanbul')!.endsWith('search=' + encodeURIComponent('İstanbul')))
  assert.equal(oneriUrl(g, 'kedi', false), null)
  assert.equal(oneriUrl(g, 'kedi & köpek', true), '/oneri/google?q=kedi%20%26%20k%C3%B6pek')
  assert.equal(oneriUrl(HAZIR_YER.find((x) => x.id === 'harita')!, 'kedi', true), null)
  assert.equal(oneriUrl({ ...v, url: 'https://wikipedia.org.kotu.test/?q=%s' }, 'kedi'), null)
  assert.deepEqual(oneriOku(['k', ['Kedi', 'Kötü'], [], ['https://tr.wikipedia.org/wiki/Kedi', 'https://kotu.test/']], u, v), [{ n: 'Kedi', url: 'https://tr.wikipedia.org/wiki/Kedi' }])
  assert.deepEqual(oneriOku(['k', ['kedi sesi', 3, ''], []], '/oneri/google?q=k', g), [{ n: 'kedi sesi', url: araUrl(g, 'kedi sesi') }])
  assert.deepEqual(oneriOku({ hata: 1 }, u, v), [])
})

test('arama yeri logosu: aynı siteden ikinci yer kendi simgesinde kalır', () => {
  assert.equal(araLogo('google', HAZIR_YER), 'https://www.google.com')
  assert.equal(araLogo('harita', HAZIR_YER), undefined)
  assert.equal(araLogo('hepsi', HAZIR_YER), undefined)
})

test('aynı siteden bir pencere daha açılır', () => {
  let s = init()
  const a = (x: Action) => (s = reduce(s, x))
  a({ t: 'yerine', kind: 'web', ref: 'https://ornek.test/', yeni: true })
  const n = s.st.panes.length
  a({ t: 'yerine', kind: 'web', ref: 'https://ornek.test/', yeni: true })
  assert.equal(s.st.panes.length, n)
  a({ t: 'yerine', kind: 'web', ref: 'https://ornek.test/', ayrica: true })
  assert.equal(s.st.panes.length, n + 1)
})

test('projede ne görünsün: bölümler, içleri, alt bölümler', () => {
  const kok = 'is/st/proj/pin'
  const k = (y: string, n: string, ic = false) => ({ id: kok + y, n, ic })
  const l = [k('', 'Pin'), k('/0', 'Özet'), k('/0/1', 'Durum', true), k('/1', 'Board'), k('/2', 'Plan'), k('/2/1', 'Görevler', true)]
  const oz = (ne: 'bolum' | 'hepsi' | 'alt', grup = true) => projeParca(l, ne, { grup }).map((p) => p.ad + ':' + p.l.map((x) => x.n).join(' ')).join(' | ')
  assert.equal(oz('bolum'), ':Pin | :Özet Board Plan')
  assert.equal(oz('hepsi'), ':Pin | :Özet Durum | :Board | :Plan Görevler')
  // içi olmayan bölüm kaybolmaz
  assert.equal(oz('alt'), ':Pin | Özet:Durum | Plan:Görevler | :Board')
  assert.equal(oz('alt', false), ':Pin Durum Görevler Board')
})

test('açık projenin başka bölümü ayrı pencerede açılır', () => {
  let s = init()
  const [fm, f] = Object.entries(FIRMS).find(([, x]) => x.devs.length)!
  const ref = f.devs[0].id
  s = reduce(s, { t: 'projSayfa', fm, ref, i: 1, yeni: true })
  const [ilk, n] = [s.st.act, s.st.panes.length]
  s = reduce(s, { t: 'projSayfa', fm, ref, i: 2, yeni: true })
  assert.equal(s.st.panes.length, n)
  s = reduce(s, { t: 'projSayfa', fm, ref, i: 3, yeni: true, ayrica: true })
  assert.equal(s.st.panes.length, n + 1)
  assert.notEqual(s.st.act, ilk)
  assert.notEqual(s.st.panes.find((p) => p.id === ilk)!.pt, s.st.panes.find((p) => p.id === s.st.act)!.pt)
})

test('Bu pencere parçalarından kurulur: düzen korunur, yeni iş kendi parçasına girer, siteye özgü işler sitesiz pencerede çizilmez', () => {
  assert.deepEqual(parcalar([]), PARCALAR)
  const l = PARCALAR.flatMap((g) => g.l)
  assert.equal(new Set(l).size, l.length)
  // kullanıcı Gezinme'yi başa aldı, Yenile'yi kendi grubuna koydu; kayıtta Bul yoktu
  const y = parcalar([{ id: 'gezinme', ad: 'Gezin', l: ['geri', 'ileri'] }, { id: 'b1', ad: 'Benim', l: ['yenile'] }, { id: 'pencere', ad: 'Pencere', l: ['kapat'] }])
  assert.deepEqual([y[0].ad, y[1].l[0]], ['Gezin', 'yenile'])
  assert.ok(y[0].l.includes('bul'))
  assert.deepEqual(y.flatMap((g) => g.l).sort(), [...l].sort())
  assert.deepEqual([parcaOlur('web/yerimi', true, false), parcaOlur('web/yerimi', false, true), parcaOlur('geri', true, false), parcaOlur('web/kucult', true, false), parcaOlur('qr', false, false), parcaOlur('cikar', true, false)], [false, true, true, true, true, false])
})

test('MECE: her komutun ve her bölümün tek bir yeri var', () => {
  const tek = (l: string[], ne: string) => assert.deepEqual(l.filter((x, i) => l.indexOf(x) !== i), [], ne)
  const bolumler = Object.entries(ALTLAR).flatMap(([g, l]) => l.map(([ad]) => `${g} › ${ad}`))
  tek(Object.values(ALTLAR).flatMap((l) => l.flatMap(([, , ids]) => ids)), 'iki bölümde duran komut')
  // her bölüm ya bir işlev grubunda ya üç noktada ya da Arama kısmındadır, ikisinde birden değil
  const konan = [...GRUPLAR.flatMap(([, , p]) => p.flatMap(([g, adlar]) => (adlar ?? ALTLAR[g].map(([ad]) => ad)).map((ad) => `${g} › ${ad}`))), `${AYAR} › Menü`, `${AYAR} › Sunum`, `${AYAR} › Arama`, `${AYAR} › Pencereler`, `${AYAR} › Alanlar`, `${AYAR} › Kapatılanlar`, `${AYAR} › Yapay zekâ`, 'Pencere › Toplu', 'Pencere › Araçlar']
  tek(konan, 'iki grupta duran bölüm')
  assert.deepEqual([...konan].sort(), [...bolumler].sort(), 'hiçbir yerde durmayan bölüm')
  // üç noktadakiler Menü bölümünün komutlarıdır; orada olmayan yalnız aranır
  // Araçlar bölümü Kısımlar'ın en altındadır, Emoji ile birlikte
  assert.deepEqual(ALTLAR.Pencere.find(([ad]) => ad === 'Araçlar')?.[2], ['ekran-al', 'ses', 'tam-ekran', 'sunum', 'yz-mod', 'emoji'])
  assert.ok(ARAC_ISLEV.every((x) => ALTLAR.Pencere.some(([, , l]) => l.includes(x))) && !ARAC_ISLEV.includes('yz-mod'))
  // (Pencereler'in üç noktasında iki bölüm daha: toplu işler ve pencere ayarları)
  const menu = [...ALTLAR[AYAR].filter(([ad]) => ['Menü', 'Pencereler', 'Alanlar', 'Kapatılanlar', 'Yapay zekâ', 'Sunum'].includes(ad)), ...ALTLAR.Pencere.filter(([ad]) => ad === 'Toplu')].flatMap(([, , ids]) => ids)
  const ucnokta = Object.values(AYRI).flatMap((x) => (x.komut ?? []).flat())
  // birleşen gruplar var olan bir gruba döner
  for (const x of Object.values(YAP_ESKI)) assert.ok(YAP_GRUP.some(([id]) => id === x))
  tek(ucnokta, 'üç noktada iki kez duran komut')
  assert.deepEqual([...ucnokta, ...menu.filter((x) => YALNIZ_ARA.includes(x))].sort(), [...menu].sort())
  tek([...GRUPLAR.map(([, ad]) => ad), 'Listeler', 'Projeler', 'Alanlar'], 'aynı adı taşıyan iki yer')
})

test('üç noktanın kalıbı: söylemeyen yer hazır kalıbı alır, içindekiler yerin ayarlarından önce gelir', () => {
  const { gor, acar, duzen, komut } = kalipOf('oz:yeni')
  assert.deepEqual([gor, acar, duzen, komut], ['liste', true, true, []])
  assert.deepEqual([kalipOf('kg:hesap').gor, kalipOf('kg:cubuk').gor, kalipOf('emoji').gor], ['islev', '', ''])
  assert.deepEqual([kalipOf('~alanlar').icindeki, kalipOf('sekme').icindeki, kalipOf('genel').icindeki], ['alanlar', 'pencere', undefined])
  assert.ok(KATLAR.indexOf('icindeki') < KATLAR.indexOf('isler') && KATLAR.at(-1) === 'sil')
})

test('düzenek: yeni gelen kendi bölümüne girer, kullanıcının düzeni bozulmaz', () => {
  const ev = (x: string) => (x.startsWith('p') ? 'proje' : 'liste')
  const bos: Bolme[] = [{ id: 'liste', ad: 'L', l: [] }, { id: 'proje', ad: 'P', l: [] }]
  const ids = (b: Bolme[]) => b.map((g) => g.l.join(' '))
  assert.deepEqual(ids(bolmeYerlestir(bos, ['a', 'p1', 'b', 'p2'], ev)), ['a b', 'p1 p2'])
  // kullanıcı p1'i listelere almış, silinen düşer, yeni proje evine, yeni liste komşusunun ardına
  const elde: Bolme[] = [{ id: 'liste', ad: 'L', l: ['p1', 'b', 'yok', 'a'] }, { id: 'proje', ad: 'P', l: ['p2'] }]
  assert.deepEqual(ids(bolmeYerlestir(elde, ['a', 'c', 'p1', 'b', 'p2', 'p3'], ev)), ['p1 b a c', 'p2 p3'])
  // evi silinmişse komşusunun yanına
  assert.deepEqual(ids(bolmeYerlestir([{ id: 'x', ad: '', l: ['p1', 'a'] }], ['a', 'p1', 'p2'], ev)), ['p1 p2 a'])
  // aynı şey iki bölümde durmaz
  assert.deepEqual(ids(bolmeYerlestir([{ id: 'x', ad: '', l: ['a'] }, { id: 'y', ad: '', l: ['a'] }], ['a'], ev)), ['a', ''])
})

test('düzenek: başlığın üstünden geçen öteki bölüme girer, bölüm bütünüyle taşınır, silinenin içi kalır', () => {
  const b: Bolme[] = [{ id: '1', ad: '', l: ['a', 'b'] }, { id: '2', ad: '', l: ['c'] }, { id: '3', ad: '', l: [] }]
  const goster = (x: Bolme[]) => x.map((g) => `${g.id}:${g.l.join('')}`).join(' ')
  assert.equal(goster(bolmeTasi(b, 'b', '#2')), '1:a 2:bc 3:')
  assert.equal(goster(bolmeTasi(b, 'c', '#2')), '1:abc 2: 3:')
  assert.equal(goster(bolmeTasi(b, 'c', '#3')), '1:ab 2: 3:c')
  // ilk başlığın üstüne çıkılamaz
  assert.equal(goster(bolmeTasi(b, 'b', '#1')), '1:ba 2:c 3:')
  assert.equal(goster(bolmeTasi(b, '#1', 'c')), '2:c 1:ab 3:')
  assert.equal(goster(bolmeTasi(b, 'a', 'yok')), goster(b))
  assert.equal(goster(bolmeSil(b, '2')), '1:abc 3:')
  assert.equal(goster(bolmeSil(b, '1')), '2:abc 3:')
  assert.equal(bolmeSil([b[0]], '1').length, 1)
  assert.deepEqual(bolmeOku([{ id: 'x', l: ['a', 3] }, { l: [] }, 'y', { id: 'z', ad: 'Z', l: [], sag: true }]), [{ id: 'x', ad: '', l: ['a'] }, { id: 'z', ad: 'Z', l: [], sag: true }])
})

test('ikon: tablodaki simge ya da emoji; başka yazı alınmaz', () => {
  for (const x of ['😀', '👨‍💻', '🇹🇷', '❤️']) assert.ok(emojiMi(x), x)
  for (const x of ['a', '1', '<b>', '', 'star', 7]) assert.ok(!emojiMi(x), String(x))
  assert.ok(ikonOlur('star') && !ikonOlur('toString') && !ikonOlur('yokboyle'))
  assert.deepEqual(ikonlarOku({ a: '😀', b: 'yokboyle', c: 'star' }), { a: '😀', c: 'star' })
})

test('çubuk: öndeki pencerenin işi sağa, her yerde aynı olan sola; sığmayan dıştaki bölüm çizilmez', () => {
  for (const x of ['boyut', 'bol', 'web/okuma', 'bul', 'proj:pin/board', 'mac:/Applications/A.app/yeni']) assert.ok(sagaMi(x), x)
  for (const x of ['ses', 'emoji', 'terminal', 'yz/claude', 'b:indir', 'b:kg:bu', 'mac//Applications/A.app', 'genel/web:https://a.b/', 'is/st/proj/pin', 'yeni']) assert.ok(!sagaMi(x), x)
  assert.equal(siganlar([48, 136, 92], 400), 3)
  assert.equal(siganlar([48, 136, 92], 200), 2)
  assert.equal(siganlar([48], 20), 0)
})

test('türler: her kısım tam bir bölümde, yeni gelen türünü kimliğinden alır', () => {
  assert.deepEqual(['proje:st:yeni', 'arac:at', 'oz:ai', 'yer:sik', 'yer:oku', 'indir', 'gecmis', 'kapali', 'mac', 'yz', 'kg:bu', 'ara', 'emoji', 'is:ses'].map(turOf), ['proje', 'proje', 'liste', 'kayit', 'kayit', 'kayit', 'kayit', 'kayit', 'uyg', 'arac', 'pencere', 'ayar', 'arac', 'arac'])
  assert.deepEqual(['term', 'pr:site', 'pr:yerlesim', 'kg:gorunum'].map(turOf), ['kayit', 'web', 'pencere', 'ayar'])
  assert.ok(kalipOf('proje:st:yeni').ne && !kalipOf('arac:st').ne)
  // bölümün kalıbı içindekilerden çıkar
  assert.deepEqual([bolumKalibi(['kg:bu', 'ara']).gor, bolumKalibi(['mac', 'yz']).gor, bolumKalibi(['yz', 'term']).gor, bolumKalibi(['proje:st:a']).ne], ['islev', 'liste', '', true])
})

test('ayar yukarıdan gelir: tür, bölüm, kısım', () => {
  const coz = (m: YerAyarlar, id: string) => ayarCoz(m, kalipOf(id).ilk, 'proje', id)
  let m: YerAyarlar = {}
  assert.equal(coz(m, 'proje:a').gor, 'l')
  // kısımda değişen yalnız onundur
  m = ayarYaz(m, {}, 'proje', 'proje:a', { gor: 'i' })
  assert.deepEqual([coz(m, 'proje:a').gor, coz(m, 'proje:b').gor, ayriMi(m, 'proje:a')], ['i', 'l', true])
  // bölümde değişen hepsine geçer, sonradan gelene de; aynı ayardaki farklar kalkar, başka ayardakiler kalır
  m = ayarYaz(m, {}, 'proje', 'proje:a', { baslik: true })
  m = bolumeYaz(m, 'proje', ['proje:a', 'proje:b'], { gor: 'i' })
  assert.deepEqual([coz(m, 'proje:a').gor, coz(m, 'proje:yeni').gor, m['proje:a']], ['i', 'i', { baslik: true }])
  // bölümünkine dönen değer ayrıca yazılmaz
  m = ayarYaz(m, {}, 'proje', 'proje:b', { gor: 'l' })
  m = ayarYaz(m, {}, 'proje', 'proje:b', { gor: 'i' })
  assert.equal(m['proje:b'], undefined)
  // gizlenmek ayrılık değildir, bölüm gibi olunca da kalır
  m = ayarYaz(m, {}, 'proje', 'proje:b', { goster: false })
  assert.equal(ayriMi(m, 'proje:b'), false)
  assert.deepEqual(ayriSil(ayarYaz(m, {}, 'proje', 'proje:b', { cizgi: false }), 'proje:b')['proje:b'], { goster: false })
  assert.deepEqual([ortak(['i', 'i']), ortak(['i', 'l']), ortak([])], ['i', undefined, undefined])
})

test('eski ayar kayıtları yeni yerine geçer', () => {
  const m = eskiAyar({ gor: { 'proje:st:pin': 'i', uyg: 'i', bp: 'l', '~hepsi': 'i', 'bp:Bu': 'd' }, gorDugme: { 'yer:sik': true }, geriDon: { genel: true }, liste: { 'arac:st': { baslik: true, gizli: ['x'] } }, projeIc: { l: 'hepsi', i: 'bolum' }, yenisiz: ['gecmis'] })
  assert.deepEqual(m, { 'proje:st:pin': { gor: 'i' }, mac: { gor: 'i' }, '@ayar': { gor: 'l' }, '~hepsi': { gor: 'i' }, 'yer:sik': { dugme: true }, genel: { geri: true }, 'arac:st': { baslik: true }, '@proje': { ne: 'hepsi' }, gecmis: { goster: false } })
  assert.deepEqual(yerAyarOku({ a: { gor: 'x', dugme: 1 }, b: 3, c: { geri: true } }), { c: { geri: true } })
})

test('eski gruplar: site listeleri Kayıtlar\'a geçer, Hızlı erişim gruptan çıkar, kullanıcının verdiği ad ve taşıdığı yer kalır', () => {
  const y = kayitTopla([
    { id: 'liste', ad: 'Listeler', l: ['genel', 'oz:1', 'yer:sik', 'yer:oku'] },
    { id: 'kayit', ad: 'Arşivim', l: ['indir', 'kapali', 'gecmis'] },
    { id: 'ayar', ad: 'İşlevler ve ayarlar', l: ['kg:bu'] },
    { id: 'bx', ad: 'Benim', l: ['yer:is'] },
  ])
  assert.deepEqual(y.map((g) => [g.ad, g.l.join()]), [['Listelerim', 'oz:1'], ['Arşivim', 'yer:sik,yer:oku,indir,kapali,gecmis'], ['Ayarlar', 'kg:bu'], ['Benim', 'yer:is']])
  // Kayıtlar'ı kaldırmış kullanıcının listeleri kaybolmaz
  assert.deepEqual(kayitTopla([{ id: 'liste', ad: 'Listeler', l: ['yer:sik'] }])[0].l, ['yer:sik'])
  for (const id of SABIT_YER) assert.equal(kalipOf(id).gor, 'liste')
})

test('çubukta fareyle gelenler: ayracın altına geçen gizlenir, üstüne çıkan görünür', () => {
  const b = [{ id: 'a', ad: 'A', l: ['x', 'y', 'z'] }, { id: 'b', ad: 'B', l: ['k'] }]
  const l = fareAyir(b, ['y'])
  assert.deepEqual(l[0].l, ['x', 'z', ayracId('a'), 'y'])
  assert.deepEqual(fareBirles(l), { b: [{ id: 'a', ad: 'A', l: ['x', 'z', 'y'] }, b[1]], fare: ['y'] })
  assert.deepEqual(fareBirles(bolmeTasi(l, 'z', ayracId('a'))).fare, ['z', 'y'])
  assert.deepEqual(fareBirles(bolmeTasi(l, 'y', 'x')).fare, [])
  // öteki grubun başlığından geçince orada her zaman görünen olur
  assert.deepEqual(fareBirles(bolmeTasi(l, 'y', '#b')), { b: [{ id: 'a', ad: 'A', l: ['x', 'z'] }, { id: 'b', ad: 'B', l: ['y', 'k'] }], fare: [] })
})

test('on sekizinci sürüm: eski kullanıcının Yeni satırları sonda kalır, yapay zekâ, terminal ve Bu pencere yeni grubuna geçer', () => {
  assert.equal(ayarCoz({}, kalipOf('sekme').ilk, undefined, 'sekme').yeni, 'yok')
  const m = yeniSonda({ sekme: { gor: 'i' }, term: { yeni: 'yok' } })
  assert.deepEqual([m.sekme, m['~alanlar'], m.term], [{ yeni: 'son', gor: 'i' }, { yeni: 'son' }, { yeni: 'yok' }])
  assert.deepEqual(yerAyarOku({ sekme: { yeni: 'yok', tek: true }, x: { yeni: 'orta' } }), { sekme: { yeni: 'yok', tek: true } })
  const y = grupYenile([{ id: 'uyg', ad: 'U', l: ['yz', 'mac', 'term'] }, { id: 'kayit', ad: 'K', l: ['gecmis'] }, { id: 'ayar', ad: 'A', l: ['kg:bu', 'ara'] }, { id: 'arac', ad: 'R', l: ['emoji'] }])
  assert.deepEqual(y.map((g) => [g.id, g.l.join()]), [['uyg', 'mac'], ['kayit', 'gecmis'], ['pencere', ''], ['ayar', 'ara'], ['arac', 'emoji']])
  // kullanıcının başka gruba koyduğu ve yeni grubu olmayan yerinde kalır
  assert.deepEqual(grupYenile([{ id: 'uyg', ad: 'U', l: ['yz'] }, { id: 'bx', ad: 'B', l: ['term'] }]).map((g) => g.l.join()), ['yz', 'term', ''])
  assert.deepEqual(grupYenile([]), [])
})

test('gizlenenler düzenleme ekranında grubunun sonunda', () => {
  assert.deepEqual(sonaAl(['a', 'b', 'c', 'd'], new Set(['a', 'c'])), ['b', 'd', 'a', 'c'])
  assert.deepEqual(sonaAl([{ id: 'a' }, { id: 'b' }], new Set(['a']), (x) => x.id), [{ id: 'b' }, { id: 'a' }])
})

test('ikili kısayol: anahtar geri okunur; ikisi açılır, yan yana gelir, ikinci basışta yenisi açılmaz', () => {
  const l = ['web:https://a.b/?x=1|2', 'kisa:tool:gorev:st']
  assert.deepEqual(ikiliOku(ikiliKey(l, 'alt')), { yon: 'alt', l })
  assert.deepEqual([ikiliOku('web:https://a.b'), ikiliOku('ikili:yan:a')], [null, null])
  const ac: Action = { t: 'ikili', yon: 'yan', a: [{ t: 'yerine', kind: 'web', ref: 'https://a.b/', yeni: true }], b: [{ t: 'yerine', kind: 'web', ref: 'https://c.d/', yeni: true }] }
  const x = reduce(init(), ac)
  const b = x.st.bol?.at(-1)
  assert.deepEqual([b?.yon, b && [b.a, b.b].map((i) => x.st.panes.find((p) => p.id === i)?.ref)], ['yan', ['https://a.b/', 'https://c.d/']])
  assert.equal(reduce(x, ac).st.panes.length, x.st.panes.length)
})

test('yer ayarları ve sınır: kayıttan okunur, yalnız bilinen değer alınır', () => {
  assert.deepEqual(yerAyarOku({ genel: { adlar: false, dugme: false }, sekme: { adlarL: false, gor: 'd', secince: 'x', yeni: 'son' }, yz: { secince: 'geri' }, '~son': { kac: 40, sinir: 'x' }, '~acik': { kac: 2, sinir: 'satir' } }), {
    genel: { dugme: false }, sekme: { yeni: 'son' }, yz: { secince: 'geri' }, '~acik': { kac: 2, sinir: 'satir' },
  })
  assert.deepEqual(['~oneri', 'acilan', 'sekme', 'gecmis'].map((id) => [!!kalipOf(id).parca, !!kalipOf(id).ilk.baslik]), [[true, false], [false, false], [true, false], [false, false]])
})
test('en fazla: öğe ya da satır; satır görünüme göre sayılır', () => {
  const a = (x: Partial<YerAyar>) => ({ ...ILK_AYAR, kac: 2, ...x })
  assert.deepEqual([kacTane(a({}), 4), kacTane(a({ sinir: 'satir' }), 4), kacTane(a({ sinir: 'satir' }), 1), kacTane(a({ goster: false }), 4)], [2, 8, 2, 0])
  assert.deepEqual([sutunSay('l', HAZIR_OLCU.l), sutunSay('i', HAZIR_OLCU.i), sutunSay('i', { ...HAZIR_OLCU.i, sutun: 0 }), sutunSay('i', { ...HAZIR_OLCU.i, sutun: 0, ad: false }), sutunSay('i', { ...HAZIR_OLCU.i, sutun: 3 }), sutunSay('n', HAZIR_OLCU.n)], [1, 3, 2, 3, 3, 4])
  // eski ayrı ayarlar: Yok gizlemektir, Oto hazır hâldir
  assert.deepEqual(sayiTasi({}, { kapaliSon: 0, acikSon: 8 }), { '~son': { goster: false }, '~acik': { kac: 8 } })
  assert.deepEqual(sayiTasi({}, { kapaliSon: 'oto', acikSon: 4 }), {})
  assert.deepEqual(sayiTasi({}, { kapaliSon: 2 }), { '~son': { kac: 2 } })
})

test('temalar: her arka planın stili ve örneği vardır, çubuk tonu ailesini söyler', () => {
  assert.deepEqual(ARKALAR.filter((v) => !STILLER.some((x) => x.arka === v)), [])
  assert.deepEqual(STILLER.map((t) => stilSira(t)), STILLER.map((_, i) => i))
  assert.equal(CUBUK_RENK.length, 12)
  assert.deepEqual([cubukNitelik('sayfa'), cubukNitelik('dark'), cubukNitelik('buz')], [{}, { 'data-mod': 'dark' }, { 'data-mod': 'light', 'data-ton': 'buz' }])
  assert.deepEqual(['stil/0', 'arka/kor', 'cubuk-renk/sayfa', 'cubuk-renk/buz', 'alan-arka/genel'].map(ornekSinif), ['r-gece m-dark', 'r-kor m-light', 'r-genel', 'c-buz', 'r-genel'])
})
test('menünün hazır görünümleri: her biri kendini tanır, kullanıcının düzeni kaybolmaz', () => {
  assert.equal(menuTipOf({}), 'dengeli')
  // kullanıcının düzeni: başka yerlerin ayarı ve yönetilmeyen ayar da duruyor
  const benim = { sekme: { gor: 'i' as const, yeni: 'son' as const }, '~oneri': { kac: 6, baslik: false }, 'yer:sik': { gor: 'i' as const } }
  assert.equal(menuTipOf(benim), 'benim')
  let x: ReturnType<typeof menuTipYaz> = { yer: benim }
  for (const [id] of MENU_TIP.filter(([v]) => v !== 'benim')) {
    x = menuTipYaz(x.yer, x.menuBenim, id)
    assert.equal(menuTipOf(x.yer), id)
    // yönetmediği ayarlara dokunmaz
    assert.deepEqual([(x.yer as typeof benim).sekme.yeni, (x.yer as typeof benim)['~oneri'].kac, (x.yer as typeof benim)['yer:sik'].gor], ['son', 6, 'i'])
  }
  x = menuTipYaz(x.yer, x.menuBenim, 'benim')
  assert.deepEqual(x.yer, benim)
  // saklanan yoksa hiçbir şey değişmez
  assert.deepEqual(menuTipYaz({}, undefined, 'benim').yer, {})
})
test('yirminci sürüm: eski görünümler dörde çevrilir', () => {
  const tip = (id: string) => ({ islev: kalipOf(id).gor === 'islev', parca: !!kalipOf(id).parca, gor: kalipOf(id).ilk.gor })
  const eski = yerAyarOku({ 'kg:hesap': { gor: 'i' }, 'kg:bu': { gor: 'd' }, 'yer:sik': { gor: 'd' }, sekme: { adlarL: false }, genel: { adlarI: false, dugme: true }, '~son': { gor: 'i', adlarL: false }, gecmis: { adlarL: false } }, true)
  assert.deepEqual(gorTasi(eski, tip), { 'kg:hesap': { gor: 'k' }, 'kg:bu': { gor: 'i' }, 'yer:sik': { gor: 'i' }, sekme: { gor: 's' }, genel: { dugme: true, gor: 's' }, '~son': { gor: 'i' } })
})
test('adı da içi de boş kalan yeni liste görünmez', () => {
  assert.deepEqual([{ id: 'a', ad: ' ', l: [] }, { id: 'b', ad: 'İş', l: [] }, { id: 'c', ad: '', l: ['web:x'] }].map(bosListe), [true, false, false])
})
test('görünüm takımları: güncelle, yeni kaydet, sil; kaydedilmemiş değişiklik kaybolmaz', () => {
  assert.equal(degisti(ILK_GORUNUM), false)
  let x = olcuYaz(ILK_GORUNUM, 'i', { sutun: 5 })
  assert.deepEqual([degisti(x), x.o.l], [true, HAZIR_OLCU.l])
  // hazır takımın üstüne yazılmaz
  assert.equal(guncelle(x), x)
  // kaydetmeden başka takıma geçince taslak olarak durur, geri çağrılır, kaydedilince taslak kalkar
  x = takimSec(x, 'siki')
  assert.deepEqual([x.sec, degisti(x), takimlar(x).at(-1)!.id], ['siki', false, TASLAK])
  x = yeniKaydet(takimSec(x, TASLAK), 'a', ' Benimki ')
  assert.deepEqual([x.sec, x.o.i.sutun, x.kayit.map((t) => t.ad), x.taslak], ['a', 5, ['Benimki'], undefined])
  x = guncelle(olcuYaz(x, 'l', { ic: 16 }))
  assert.deepEqual([degisti(x), x.kayit[0].o.l.ic], [false, 16])
  assert.deepEqual(gorunumOku(JSON.parse(JSON.stringify(x))), x)
  x = takimSil(x, 'a')
  assert.deepEqual([x.sec, x.kayit, x.o], ['hazir', [], HAZIR_OLCU])
  // bozuk kayıt hazır değerine döner, sınır aşılmaz
  assert.deepEqual(gorunumOku({ sec: 'yok', o: { l: { ic: 900, dikey: 'x' }, s: { yon: 'capraz' } }, kayit: [3] }), { ...ILK_GORUNUM, o: { ...HAZIR_OLCU, l: { ...HAZIR_OLCU.l, ic: 24 } } })
  assert.deepEqual(['l', 'k', 'i', 's', 'n'].map((g) => sonrakiGor(g as 'l')), ['k', 'i', 's', 'n', 'l'])
  assert.deepEqual([olcuVar('l', 'sutun', HAZIR_OLCU.l), olcuVar('i', 'yon', { ...HAZIR_OLCU.i, ad: false }), olcuVar('i', 'aralik', { ...HAZIR_OLCU.i, ikon: false })], [false, false, false])
})

test('Dolu: öğeler sıralara eşit bölünür, bir sırada en çok ayardaki kadar durur', () => {
  assert.deepEqual([6, 7, 5, 4, 1, 0, 9].map((n) => esitBol(n, 4)), [[3, 3], [4, 3], [3, 2], [4], [1], [], [3, 3, 3]])
  for (let n = 0; n < 40; n++) for (let en = 1; en < 9; en++) {
    const l = esitBol(n, en)
    assert.equal(l.reduce((a, b) => a + b, 0), n)
    assert.ok(l.every((x) => x <= en && x >= Math.max(...l) - 1))
  }
  // kademeli: her sıra bir öncekinden azdır ya da aynıdır, kalan tekliğini korur
  assert.deepEqual([7, 5, 6, 8, 10, 11, 3, 4, 1, 0].map((n) => kademeBol(n, 4)), [[4, 2, 1], [4, 1], [4, 2], [4, 4], [4, 4, 2], [4, 4, 2, 1], [3], [4], [1], []])
  assert.deepEqual([5, 7, 4, 8].map((n) => kademeBol(n, 3)), [[3, 1, 1], [3, 3, 1], [3, 1], [3, 3, 1, 1]])
  for (let n = 0; n < 40; n++) for (let en = 1; en < 9; en++) {
    const l = kademeBol(n, en)
    assert.equal(l.reduce((a, b) => a + b, 0), n)
    assert.ok(l.every((x, i) => x > 0 && x <= en && (!i || x <= l[i - 1])))
  }
})
test('beş görünüm aynı ayarlardan türer: birinin ayarları ötekine verilince o olur', () => {
  const { i, s, n } = HAZIR_OLCU
  assert.deepEqual({ ...i, ad: false, ic: 0, dikey: 8, kalan: 'esit', hiza: 'orta' }, s)
  assert.deepEqual({ ...i, ad: false, doldur: false, sutun: 0, zIkon: 'yok', kutu: 12, ic: 0, hiza: 'sol', kalan: 'bos' }, n)
  const cins = (x: string) => x.replace(/ kb-g-./, '')
  assert.equal(cins(gorSinif('i', n)), cins(gorSinif('n', n)))
  assert.equal(cins(gorSinif('i', { ...s, doldur: false })), cins(gorSinif('s', { ...s, doldur: false })))
  assert.deepEqual([bolunurMu('s', s), bolunurMu('i', { ...i, kalan: 'esit' }), bolunurMu('n', n), bolunurMu('s', { ...s, doldur: false })], [true, false, false, false])
  // kendi eninde: hizalanır, bir sıradaki sayı eni sınırlar
  assert.deepEqual([olcuStil('n', n)['--g-hiza'], olcuStil('n', { ...n, hiza: 'orta', sutun: 3 }).maxWidth], ['flex-start', 3 * 44 + 2 * 8])
  // her görünümün her başlığının özeti vardır
  for (const [g] of GORLER) for (const [k] of OLCU_GRUP) assert.ok(grupOzet(g, HAZIR_OLCU[g], k))
})
test('yirmi üçüncü sürüm: yazısız Izgara İkon görünümüne geçer', () => {
  const x = ikonAyir(olcuYaz(ILK_GORUNUM, 'i', { ad: false, zIkon: 'yok', kutu: 12, ic: 0, sutun: 0, aralik: 0 }))
  assert.deepEqual([x.takas, x.gorunum.o], [true, HAZIR_OLCU])
  assert.deepEqual(ikonAyir(ILK_GORUNUM), { takas: false, gorunum: ILK_GORUNUM })
  assert.deepEqual(gorIkon({ a: { gor: 'i', kac: 2 }, b: { gor: 's' } }), { a: { gor: 'n', kac: 2 }, b: { gor: 's' } })
})
test('ikonun boyu ortaktır; son sıra yalnız yer boş kalıyorsa yaslanır; grubun kutusu bir sıraya sığanı azaltır', () => {
  const x = olcuYaz(ILK_GORUNUM, 'n', { boy: 28 })
  assert.deepEqual([...new Set(GORLER.map(([g]) => x.o[g].boy))], [28])
  const { i, l, s } = HAZIR_OLCU
  const yasli = (o: typeof i) => gorSinif('i', o).includes('kb-yasla')
  assert.deepEqual([yasli({ ...i, hiza: 'orta' }), yasli(i), gorSinif('s', s).includes('kb-yasla'), yasli({ ...i, hiza: 'orta', doldur: false })], [true, false, false, false])
  assert.deepEqual(GORLER.map(([g]) => olcuVar(g, 'hiza', HAZIR_OLCU[g])), [true, true, true, true, true])
  // hizalama her görünümde bir şey değiştirir: satırda ikonla ad, Dolu'da kutudaki ikon
  assert.deepEqual([gorSinif('l', { ...l, hiza: 'orta' }).includes('hz-orta'), gorSinif('l', { ...l, hiza: 'orta' }).includes('kb-yasla'), gorSinif('s', s).includes('hz-'), gorSinif('s', { ...s, hiza: 'sol' }).includes('hz-sol')], [true, false, false, true])
  // önceden etkisi olmayan kayıt hazır hâline döner, ötekiler kalır
  const acik = hizaAc({ ...ILK_GORUNUM, o: { ...HAZIR_OLCU, l: { ...l, hiza: 'sag' }, s: { ...s, hiza: 'sol' }, i: { ...i, hiza: 'orta' } } }).o
  assert.deepEqual([acik.l.hiza, acik.s.hiza, acik.i.hiza], ['sol', 'orta', 'orta'])
  // grubun arkası: yazısız ya da ikonsuz da olur; logo rengi ikonda kalır
  assert.ok(gorSinif('l', { ...l, zGrup: 'gri' }).endsWith(' z-grup') && gorSinif('i', { ...i, zIkon: 'renk' }).endsWith(' z-ikon z-renk'))
  assert.ok(sutunSay('n', { ...HAZIR_OLCU.n, zGrup: 'gri', grup: 12 }) < sutunSay('n', HAZIR_OLCU.n))
})
test('yirmi dördüncü sürüm: büyütülmüş ikon hepsine geçer, Izgara ortalanır', () => {
  const eski = { ...ILK_GORUNUM, o: { ...HAZIR_OLCU, i: { ...HAZIR_OLCU.i, kalan: 'bos' as const, hiza: 'sol' as const }, n: { ...HAZIR_OLCU.n, boy: 26 } } }
  const x = boyBirlestir(eski).o
  assert.deepEqual([GORLER.map(([g]) => x[g].boy), x.i.hiza, x.n.hiza], [[26, 26, 26, 26, 26], 'orta', 'sol'])
  assert.deepEqual(boyBirlestir({ ...ILK_GORUNUM, o: { ...HAZIR_OLCU, i: { ...HAZIR_OLCU.i, kalan: 'bos', hiza: 'sol' } } }).o.i, { ...HAZIR_OLCU.i, hiza: 'orta' })
})
test('birleşik grup: türü ve ayarları grubunkidir; başlık ayarları kayıttan sınırlarıyla okunur', () => {
  assert.deepEqual([turOf('gr:ayar'), turOf('gr:benim'), kalipOf('gr:ayar').gor, kalipOf('gr:liste').duzen], ['ayar', 'liste', 'islev', false])
  assert.deepEqual(yerAyarOku({ '@ayar': { tek: true, altYer: 'orta', altBoy: 60 }, genel: { basYer: 'x', basBoy: 18 } }), { '@ayar': { tek: true, altYer: 'orta' }, genel: { basBoy: 18 } })
})
test('üç kutu: renkleri ayrıdır, tek arka planlı eski kayıt yerine göre dağılır', () => {
  const oku = (g: Gor, y: object) => { const o = gorunumOku({ o: { [g]: y } }).o[g]; return [o.zIkon, o.zOge, o.zGrup] }
  assert.deepEqual([oku('i', { zemin: 'gri', yer: 'grup' }), oku('l', { zemin: 'gri', yer: 'oge' }), oku('i', { zemin: 'renk', yer: 'grup' }), oku('i', { zemin: 'yok', yer: 'ikon' }), oku('i', {}), oku('i', { zIkon: 'koyu', zGrup: 'vurgu', zOge: 'renk' })], [['yok', 'yok', 'gri'], ['yok', 'gri', 'yok'], ['renk', 'yok', 'yok'], ['yok', 'yok', 'yok'], ['gri', 'yok', 'yok'], ['koyu', 'yok', 'vurgu']])
  // gizlenen ikonun ya da adın rengini öteki alır
  const o = { ...HAZIR_OLCU.i, zIkon: 'yok' as const, zOge: 'gri' as const }
  assert.deepEqual([zeminOf('i', { ...o, ad: false }).zIkon, zeminOf('i', { ...HAZIR_OLCU.i, ikon: false }).zOge], ['gri', 'gri'])
})
test('otuz dördüncü sürüm: satır 44 olur; elle seçilen ve kaydedilen kalır', () => {
  const { l, k } = HAZIR_OLCU
  const eski = { ...ILK_GORUNUM, o: { ...HAZIR_OLCU, l: { ...l, ic: 10, aralik: 8 }, k: { ...k, ic: 10, aralik: 8 } } }
  assert.deepEqual(logoBuyut(eski), ILK_GORUNUM)
  assert.deepEqual(logoBuyut({ ...eski, o: { ...eski.o, l: { ...l, ic: 6, aralik: 8 } } }).o.l, { ...l, ic: 6 })
  const kayitli = { sec: 'a', o: eski.o, kayit: [{ id: 'a', ad: 'B', o: eski.o }] }
  assert.equal(logoBuyut(kayitli), kayitli)
})
test('ikonun yeri sabittir: ikon ya da logo büyüyünce kutusu ve sütunları kaymaz', () => {
  const kap = (o: Olcu) => olcuStil('i', o)['--g-kap']
  const i = HAZIR_OLCU.i
  assert.deepEqual([kap(i), kap({ ...i, boy: 36, logo: 48 }), kap({ ...i, alan: 0, logo: 48 })], ['48px', '48px', '76px'])
  assert.equal(sutunSay('n', { ...HAZIR_OLCU.n, logo: 48 }), sutunSay('n', HAZIR_OLCU.n))
  // büyütülmüş eski ikonun yeri de eskisi kadardır; sayı verilmeyen logo ikonla aynıdır
  assert.deepEqual([gorunumOku({ o: { i: { boy: 28 } } }).o.i.alan, olcuStil('l', { ...HAZIR_OLCU.l, logo: 0 })['--g-logo']], [28, '20px'])
  // 0 kendiliğindendir, 1 ile 15 arası yoktur
  assert.deepEqual([olcuSinir('logo', 2), olcuSinir('logo', 14), olcuSinir('logo', 90), olcuSinir('boy', 2)], [16, 0, 56, 16])
  // logo her görünümde aynı boydadır
  assert.deepEqual([...new Set(GORLER.map(([g]) => olcuYaz(ILK_GORUNUM, 'n', { logo: 40 }).o[g].logo))], [40])
})
test('kutucuk mu satır mı, yön ve yazıdan çıkar', () => {
  const o = HAZIR_OLCU.i
  assert.deepEqual([kutuMu('l', o), kutuMu('i', o), kutuMu('i', { ...o, yon: 'yatay' }), kutuMu('k', { ...HAZIR_OLCU.k, ad: false })], [false, true, false, true])
  // ikon ve yazı birlikte kapanmaz
  assert.deepEqual([gosterGizle({ ...o, ad: false }, 'ikon'), gosterGizle(o, 'ad'), gosterGizle({ ...o, ad: false }, 'ad')], [{ ikon: false, ad: true }, { ad: false, ikon: true }, { ad: true }])
  assert.deepEqual([yonSec('s', o, 'yatay'), yonSec('s', { ...o, yon: 'yatay', sutun: 2 }, 'dikey')], [{ yon: 'yatay', sutun: 2 }, { yon: 'dikey', sutun: 3 }])
  // logo rengi yalnız kutucukta; satırda düze döner
  assert.deepEqual([zeminler('i', o, 'zIkon').length, zeminler('i', o, 'zOge').length, zeminler('l', HAZIR_OLCU.l, 'zIkon').length], [5, 4, 4])
  assert.equal(zeminOf('k', { ...HAZIR_OLCU.k, zIkon: 'renk' }).zIkon, 'gri')
})
test('yirmi ikinci sürüm: dolduran ızgara Dolu’ya, ikon görünümü adsız Izgara’ya döner', () => {
  const eski = { sec: 'hazir', kayit: [], o: { i: { zemin: 'renk', doldur: true, sutun: 3 }, s: { doldur: false, ic: 12, sutun: 0 } } }
  const x = doluTasi(eski, 21, undefined, true)
  assert.deepEqual([x.takas, x.gorunum.o.s.sutun, x.gorunum.o.s.zIkon, x.gorunum.o.s.ad, x.gorunum.o.i.ad, x.gorunum.o.i.kutu, x.gorunum.o.i.ic], [true, 3, 'renk', false, false, 12, 0])
  assert.deepEqual(gorunumOku(JSON.parse(JSON.stringify(x.gorunum))), x.gorunum)
  // ikon görünümünü kullanan yoksa ızgara hazır hâliyle başlar; hiç değişiklik yoksa takım Standart'tır
  const y = doluTasi({ sec: 'hazir', o: { i: { doldur: true, zemin: 'gri', sutun: 3 } } }, 21, undefined, false)
  assert.deepEqual([y.gorunum.o, degisti(y.gorunum)], [HAZIR_OLCU, false])
  // doldurma kapatılmışsa ızgara ızgara kalır, hazır hâli Dolu olan kısımlar da
  const z = doluTasi({ o: { i: { doldur: false } } }, 21, undefined, false)
  assert.equal(z.takas, false)
  assert.deepEqual(gorTakas({ sekme: { gor: 's' }, genel: { dugme: true } }, false, ['genel']), { sekme: { gor: 's' }, genel: { dugme: true, gor: 'i' } })
  assert.deepEqual(gorTakas({ sekme: { gor: 's' }, a: { gor: 'i' }, b: { gor: 'k' } }, true, ['genel']), { sekme: { gor: 'i' }, a: { gor: 's' }, b: { gor: 'k' } })
  // yirminci sürümde Hızlı erişim'in kendi ayarıydı
  assert.equal(doluTasi({}, 20, { genel: { zemin: 'renk', doldur: false } }, false).gorunum.o.i.zIkon, 'renk')
})
test('firmalar: her biri bir kısım, projeleri tek satır, kendi ayarları kendi grubunda', () => {
  assert.deepEqual([kalipOf('projeler').duzen, kalipOf('arac:st').ilk.baslik, turOf('kg:hesap'), kalipOf('kg:hesap').gor, onerilir('kg:hesap')], [false, undefined, 'proje', 'islev', false])
  assert.deepEqual([grupAdi('arac:st', { id: FIRMA_PROJE }), grupAdi('arac:st', { id: 'is/st/tool/erisim' }), grupAdi('arac:st', { id: 'is/st/tool/gorev' })], ['', 'Firma ayarları', 'Çalışma'])
})
test('yirmi altıncı sürüm: başlıklar gizlenir, ad yazınca çizgi çizilmez, sayfanın parçaları Tarayıcı grubuna ayrılır', () => {
  assert.deepEqual(basliksiz({ sekme: { baslik: true }, 'oz:1': { baslik: true, gor: 'i' } }), { 'oz:1': { gor: 'i' } })
  assert.deepEqual([cizgiVar({ cizgi: true, baslik: false }), cizgiVar({ cizgi: true, baslik: true }), cizgiVar({ cizgi: false, baslik: false })], [true, false, false])
  assert.deepEqual(webAyir([{ id: 'pencere', ad: 'Pencere işlevleri', l: ['kg:bu', 'pr:site', 'pr:yeni'] }, { id: 'x', ad: 'X', l: ['pr:sayfa'] }]), [{ id: 'pencere', ad: 'Pencere', l: ['kg:bu', 'pr:yeni'] }, { id: 'web', ad: 'Tarayıcı', l: ['pr:site'] }, { id: 'x', ad: 'X', l: ['pr:sayfa'] }])
  assert.deepEqual(webAyir([]), [])
  // Tarayıcı'nın parçaları gerçekten var, ortak olanlardan sonra gelir
  const l = PARCALAR.map((g) => 'pr:' + g.id)
  assert.ok(WEB_PARCA.every((x) => l.includes(x)))
  assert.deepEqual(l.slice(-WEB_PARCA.length), WEB_PARCA)
})
test('Firmalar, Projeler ve İşlerim ayrı kısımlardır; hepsinin kendi Yeni satırı ve hizası vardır', () => {
  assert.deepEqual(['firmalar', 'projeler', 'islerim'].map((x) => [turOf(x), kalipOf(x).yeni]), [['proje', 'Yeni firma'], ['proje', 'Yeni proje'], ['proje', 'Yeni proje']])
  assert.deepEqual([kalipOf('~alanlar').ilk.yeni, kalipOf('~alanlar').ilk.hiza, ILK_AYAR.hiza], ['yok', 'orta', 'oto'])
  assert.deepEqual(yerAyarOku({ sekme: { hiza: 'sag' }, genel: { hiza: 'yan' } }), { sekme: { hiza: 'sag' } })
})
test('eski kısımlar: Çalıştıklarım Projeler olur, Firma ayarları firmaya girer; kayıt iki kez yazmaz', () => {
  assert.deepEqual(eskiAd({ yerSon: ['calistigim', 'fayar:st', 'projeler', 'arac:at'], dizilim: { alt: ['calistigim', 'is:yz-mod', 'yz'] } }), { yerSon: ['arac:st', 'projeler', 'arac:at'], dizilim: { alt: ['projeler', 'yz'] } })
  assert.deepEqual(eskiAd({ yer: { calistigim: { gor: 'i' }, projeler: { gor: 'k' } }, ikonlar: { 'b:fayar:at': 'star' } }), { yer: { projeler: { gor: 'k' } }, ikonlar: { 'b:arac:at': 'star' } })
  assert.deepEqual(eskiAd({ 'b:calistigim': [1], 'b:projeler': [2] }), { 'b:projeler': [2, 1] })
  assert.deepEqual(eskiAd({ kisimBol: [{ id: 'proje', ad: 'P', l: ['firmalar', 'calistigim'] }], x: null, y: 3 }), { kisimBol: [{ id: 'proje', ad: 'P', l: ['firmalar', 'projeler'] }], x: null, y: 3 })
})
test('menünün üç bölgesi: her parça bir kez durur, eksik kalan kendi bölgesine döner', () => {
  assert.deepEqual(dizilimOku(undefined), ILK_DIZILIM)
  assert.deepEqual(dizilimOku({ ust: ['sekme', 'is:ses', 'sekme', 3], alt: ['yer:sik', 'sekme'] }), { ust: ['sekme', '~alanlar', 'genel'], alt: ['yer:sik', '~oneri'] })
  let d = bolgeyeKoy(ILK_DIZILIM, 'yer:sik', 'ust')
  assert.deepEqual([bolgesi(d, 'yer:sik'), bolgesi(d, 'genel'), bolgesi(d, 'indir')], ['ust', 'ust', 'yok'])
  d = bolgeyeKoy(d, 'yer:sik', 'yok')
  assert.deepEqual(d, ILK_DIZILIM)
  // menünün kendi parçası bölgelerden çıkmaz
  assert.equal(bolgesi(bolgeyeKoy(d, 'genel', 'yok'), 'genel'), 'ust')
})
test('kısımları düzenle: bölgeye sürüklenen kısmın grubu değişmez, parça gruba girmez', () => {
  const g = [{ id: 'kayit', ad: 'K', l: ['yer:sik', 'indir'] }, { id: 'arac', ad: 'A', l: ['is:ses'] }]
  const b = dizilimBolme(ILK_DIZILIM, g)
  assert.deepEqual(b.map((x) => bolgeMi(x.id)), [false, false, true, true])
  // İndirilenler üste, Sesle yaz üste (olmaz), Alanlar gruba (olmaz)
  const y = dizilimAyir([{ ...b[0], l: ['yer:sik', '~alanlar'] }, { ...b[1], l: [] }, { ...b[2], l: ['genel', 'sekme', 'indir', 'is:ses'] }, b[3]], g)
  assert.deepEqual(y.dizilim, { ust: ['genel', 'sekme', 'indir', '~alanlar'], alt: ILK_DIZILIM.alt })
  assert.deepEqual(y.kisimBol.map((x) => x.l), [['yer:sik', 'indir'], ['is:ses']])
  assert.deepEqual(dizilimBolme(y.dizilim, y.kisimBol)[0].l, ['yer:sik'])
})

test('sohbet: adı ilk sorudan, bozuk kayıt yalnız kendisi atlanır, boş ve hatalı cevap gönderilmez', () => {
  assert.equal(adYap('  Kedi   neden\nmırlar'), 'Kedi neden')
  assert.ok(adYap('a'.repeat(80)).length === 48)
  const iyi = { id: 'x', ad: 'A', t: 1, m: [{ k: 'sen', y: 'a' }] }
  assert.deepEqual(sohbetOku([iyi, { ...iyi, m: 3 }, null, { ...iyi, m: [{ k: 'x', y: 'a' }] }]), [iyi])
  assert.deepEqual(sohbetOku('x'), [])
  assert.deepEqual(istekOf([{ k: 'sen', y: 'a' }, { k: 'yz', y: '', hata: 'x' }, { k: 'sen', y: 'b' }, { k: 'yz', y: 'yarım' }]), [{ role: 'user', content: 'a' }, { role: 'user', content: 'b' }])
})
test('sohbet: cevabın biçimi; akarken yarım gelen kod da kod, http olmayan bağlantı yazı kalır', () => {
  assert.deepEqual(mdOku('# Baş\n\niki\nsatır\n- a\n- b\n  - c\n\n```js\nx = 1'), [
    { t: 'bas', y: 'Baş' }, { t: 'p', y: 'iki\nsatır' }, { t: 'liste', sirali: false, bas: 1, l: ['a', 'b', 'c'] }, { t: 'kod', y: 'x = 1' },
  ])
  assert.deepEqual(mdOku('3. a\n   - c\n4. b'), [{ t: 'liste', sirali: true, bas: 3, l: ['a\n• c', 'b'] }])
  assert.deepEqual(mdOku('| a | b |\n|---|---|\n| 1 | 2 |'), [{ t: 'tablo', l: [['a', 'b'], ['1', '2']] }])
  assert.deepEqual(icOku('**a** ve `b*c*` 2 * 3 * 4 [d](https://e.f) [g](javascript:x)').map((x) => x.t), ['kalin', 'yazi', 'kod', 'yazi', 'bag', 'yazi'])
})
test('sohbet penceresi: bütün sohbetler tek pencerede, silinen boş sohbete döner ve kapatılanlardan da gider, gizli alanda saklanmaz', () => {
  let s = reduce(init(), { t: 'sohbet', ref: 'k1', ad: 'Bir' })
  const n = s.st.panes.length
  s = reduce(s, { t: 'sohbet', ref: 'k1', ad: 'İki' })
  assert.deepEqual([s.st.panes.length, info(s.st.panes.find((p) => p.id === s.st.act)!).n], [n, 'İki'])
  s = reduce(reduce(s, { t: 'sohbet', ref: 'k3', ad: 'Üç' }), { t: 'sohbet', ref: 'k1', ad: 'İki' })
  assert.equal(s.st.panes.filter((p) => p.kind === 'sohbet').length, 1)
  assert.equal(reduce(s, { t: 'sohbet', ref: 'k3', ad: 'Üç', ayrica: true }).st.panes.length, n + 1)
  assert.ok(geriYukle(JSON.parse(JSON.stringify(sakla(s))))!.st.panes.some((p) => p.kind === 'sohbet' && p.ref === 'k1'))
  s = reduce(s, { t: 'close', id: s.st.act! })
  assert.ok(s.kapali!.some((p) => p.ref === 'k1'))
  s = reduce(reduce(s, { t: 'sohbet', ref: 'k1', ad: 'İki' }), { t: 'sohbetSil', ref: 'k1', yeni: 'k9' })
  assert.ok(![...s.kapali!, ...s.st.panes].some((p) => p.ref === 'k1'))
  assert.equal(info(s.st.panes.find((p) => p.ref === 'k9')!).n, 'Yeni sohbet')
  s = reduce(reduce(s, { t: 'alanYeni', gizli: true }), { t: 'sohbet', ref: 'k2', ad: 'Gizli' })
  assert.ok(!JSON.stringify(sakla(s)).includes('k2'))
})
test('sohbetin şirketleri: anahtarı olanın modelleri listelenir, silinince kalanın modeli seçilir', () => {
  assert.ok(SIRKETLER.every((x) => SOHBET_MODEL.some((m) => m.s === x && m.id === SIRKET[x].ilk)))
  assert.ok(modeller([]).every((m) => m.s === 'claude'))
  assert.deepEqual([...new Set(modeller(['claude', 'gemini']).map((m) => m.s))], ['claude', 'gemini'])
  assert.equal(modelOf('claude-sonnet-5-6', ['claude', 'gpt']).id, 'claude-sonnet-5-6')
  assert.equal(modelOf('claude-sonnet-5-6', ['gpt']).id, SIRKET.gpt.ilk)
  assert.equal(modelOf('yok', []).id, SIRKET.claude.ilk)
})
test('sohbet akışı: yarım satır bekler, olaylar okunur, durma nedeni yazılır', () => {
  const a = sseBol('event: x\r\ndata: {"a":1}\r\n\r\ndata: {"b"')
  assert.deepEqual(a, { olay: [{ a: 1 }], kalan: 'data: {"b"' })
  assert.deepEqual(sseBol(a.kalan + ':2}\ndata: [DONE]\n').olay, [{ b: 2 }])
  assert.deepEqual([gptOku({ type: 'response.output_text.delta', delta: 'mer' }), gptOku({ type: 'response.created' }), gptOku({ type: 'response.completed' })], [{ metin: 'mer' }, {}, { son: true }])
  assert.equal(gptOku({ type: 'response.incomplete', response: { incomplete_details: { reason: 'max_output_tokens' } } }).hata, UZUN)
  assert.match(gptOku({ type: 'response.failed', response: { error: { message: 'olmadı' } } }).hata!, /olmadı/)
  assert.deepEqual(geminiOku({ candidates: [{ content: { parts: [{ text: 'gizli', thought: true }, { text: 'haba' }] } }] }), { metin: 'haba' })
  assert.deepEqual(geminiOku({ candidates: [{ content: { parts: [{ text: '.' }] }, finishReason: 'STOP' }] }), { metin: '.', son: true })
  assert.match(geminiOku({ promptFeedback: { blockReason: 'SAFETY' } }).hata!, /yanıtlamadı/)
  assert.equal(geminiOku({ candidates: [{ finishReason: 'OTHER' }] }).hata, YARIM)
  assert.deepEqual([gptOku(null), geminiOku('x')], [{}, {}])
})
test('sohbet isteği: anahtar yalnız başlıkta, konuşma saklanmaz; hata anlaşılır yazılır', () => {
  const l = [{ role: 'user' as const, content: 'a' }, { role: 'assistant' as const, content: 'b' }, { role: 'user' as const, content: 'c' }]
  for (const x of ['gpt', 'gemini'] as const) {
    const i = istek(x, 'm', 'ANAHTARIM', 's', l)
    assert.ok(!i.url.includes('ANAHTARIM') && !JSON.stringify(i.govde).includes('ANAHTARIM') && JSON.stringify(i.baslik).includes('ANAHTARIM'))
  }
  assert.equal((istek('gpt', 'm', 'k', 's', l).govde as { store: boolean }).store, false)
  assert.deepEqual((istek('gemini', 'm', 'k', 's', l).govde as { contents: { role: string }[] }).contents.map((c) => c.role), ['user', 'model', 'user'])
  assert.match(hataYaz('gemini', 400, [{ error: { message: 'API key not valid.' } }]), /geçersiz/)
  assert.match(hataYaz('gpt', 429, { error: { code: 'credit_balance_exhausted' } }), /bakiye/)
  assert.match(hataYaz('gpt', 429, null), /hızlı/)
  assert.match(hataYaz('claude', 529, { error: { message: 'dolu' } }), /529.*dolu/)
})

test('cihaz görünümü: genişlik cihazınki kalır, dar pencerede küçülür, kayıttan döner', () => {
  assert.deepEqual(cihazSig('telefon', 600, 700), { w: 390, h: 700, olcek: 1 })
  assert.deepEqual(cihazSig('telefon', 600, 1000), { w: 390, h: 844, olcek: 1 })
  assert.deepEqual(cihazSig('tablet', 410, 400), { w: 820, h: 800, olcek: 0.5 })
  let s = reduce(init(), { t: 'web', url: 'https://example.com' })
  const id = s.st.act!
  s = reduce(s, { t: 'cihaz', id, v: 'telefon' })
  const bul = (x: State) => x.st.panes.find((p) => p.id === id)!
  assert.equal(bul(s).cihaz, 'telefon')
  assert.equal(bul(geriYukle(JSON.parse(JSON.stringify(sakla(s))))!).cihaz, 'telefon')
  assert.equal(cihazOlur(bul(s), BASLA, false), true)
  assert.equal(bul(reduce(s, { t: 'cihaz', id })).cihaz, undefined)
})

test('tam adres: https ve sondaki çizgi yazılmaz, bozuk adres olduğu gibi kalır', () => {
  assert.equal(tamAdres('https://tr.wikipedia.org/wiki/%C3%87ay?a=1#b'), 'tr.wikipedia.org/wiki/Çay?a=1#b')
  assert.equal(tamAdres('http://127.0.0.1:5187/'), '127.0.0.1:5187')
  assert.equal(tamAdres('https://a.com/%E0%A4%A'), 'a.com/%E0%A4%A')
})

test('toplu seçim: ⇧ aradakileri de seçer, sıra listeninkidir', () => {
  const l = ['a', 'b', 'c', 'd']
  assert.deepEqual(secimBas(l, [], 'c'), ['c'])
  assert.deepEqual(secimBas(l, ['c'], 'a'), ['a', 'c'])
  assert.deepEqual(secimBas(l, ['c'], 'c'), [])
  assert.deepEqual(secimBas(l, ['a'], 'c', 'a'), ['a', 'b', 'c'])
  assert.deepEqual(secimBas(l, ['d'], 'b', 'd'), ['b', 'c', 'd'])
  assert.deepEqual([vurguYeri('Hava durumu', 'hava'), vurguYeri('Bugün hava', 'hava'), vurguYeri('x', '')], [4, 0, 0])
})

test('birden çok pencere birlikte taşınır: sıra korunur, bulunulan alanda kalınır', () => {
  let s = init()
  const a = (x: Action) => (s = reduce(s, x))
  a({ t: 'note' })
  a({ t: 'note' })
  a({ t: 'note' })
  const ids = s.st.panes.map((p) => p.id)
  const giden = [ids.at(-1)!, ids[0]]
  a({ t: 'topluTasi', ids: giden, alan: null })
  assert.equal(s.alan, 'a1')
  assert.equal(s.alanlar.length, 2)
  assert.deepEqual(s.st.panes.map((p) => p.id), ids.filter((x) => !giden.includes(x)))
  assert.ok(s.st.panes.some((p) => p.id === s.st.act))
  const yeni = s.alanlar.find((x) => x.id !== 'a1')!
  assert.deepEqual(yeni.st.panes.map((p) => p.id), [ids[0], ids.at(-1)])
  // hepsi gidince alan boş kalır, öndeki yoktur
  a({ t: 'topluTasi', ids, alan: yeni.id })
  assert.deepEqual([s.st.panes.length, s.st.act], [0, null])
  assert.equal(tumPanolar(s).length, ids.length)
})

test('birlikte kapatılanlar eski sıralarıyla geri gelir', () => {
  let s = init()
  const a = (x: Action) => (s = reduce(s, x))
  a({ t: 'note' })
  a({ t: 'note' })
  const sira = s.st.panes.map((p) => p.id)
  const act = s.st.act
  const ids = [sira[0], sira.at(-1)!]
  ids.forEach((id) => a({ t: 'close', id }))
  assert.equal(s.st.panes.length, sira.length - 2)
  a({ t: 'topluGeri', ids, sira, act })
  assert.deepEqual([s.st.panes.map((p) => p.id), s.st.act, s.kapali?.length], [sira, act, 0])
})

test('yirmi yedinci sürüm: standart ölçüler yenilenir, elle seçilen ve kaydedilen kalır', () => {
  const eski = JSON.parse(JSON.stringify(HAZIR_OLCU)) as typeof HAZIR_OLCU
  for (const g of ['l', 'k'] as const) Object.assign(eski[g], { boy: 20, aralik: 10, ara: 12 })
  for (const g of ['i', 's', 'n'] as const) Object.assign(eski[g], { boy: 20, kutu: g === 'n' ? 12 : 14, aralik: 6, yatay: 4, ara: 12, ...(g !== 'n' && { sutun: 4 }) })
  assert.deepEqual(iosTasi({ sec: 'hazir', o: eski, kayit: [] }), ILK_GORUNUM)
  const benim = { ...eski, i: { ...eski.i, sutun: 5, zIkon: 'renk' as const } }
  const x = iosTasi({ sec: 'hazir', o: benim, kayit: [] }).o.i
  assert.deepEqual([x.sutun, x.zIkon, x.boy], [5, 'renk', 20])
  const kayitli = { sec: 'a', o: eski, kayit: [{ id: 'a', ad: 'Benimki', o: eski }] }
  assert.equal(iosTasi(kayitli), kayitli)
})

test('site izinleri: site kendi seçtiğini, gerisinde varsayılanı kullanır', () => {
  let k = izinOku('{"varsayilan":{"kamera":false,"js":"x"},"siteler":{"a.com":{"js":false},"b.com":{},"<x>":{"js":false}}}')
  assert.deepEqual(k, { varsayilan: { kamera: false }, siteler: { 'a.com': { js: false } } })
  assert.deepEqual([izinCoz(k, 'a.com').js, izinCoz(k, 'a.com').kamera, izinCoz(k, 'c.com').js, izinCoz(k, 'constructor').konum], [false, false, true, true])
  k = siteYaz(k, 'a.com', 'kamera', true)
  assert.deepEqual(izinCoz(k, 'a.com').kamera, true)
  k = siteYaz(siteYaz(k, 'a.com', 'kamera', undefined), 'a.com', 'js', undefined)
  assert.deepEqual(k.siteler, {})
  assert.equal(siteYaz(k, 'kötü ad', 'js', false), k)
  assert.deepEqual(cerceveIzin(izinCoz(izinOku('{"varsayilan":{"kamera":false,"acilir":false}}'), 'a.com')), { allow: 'microphone; geolocation; fullscreen; clipboard-write', sandbox: 'allow-same-origin allow-forms allow-scripts' })
  assert.deepEqual([izinOku('bozuk'), izinOku('[]')], [{ varsayilan: {}, siteler: {} }, { varsayilan: {}, siteler: {} }])
})
test('otuzuncu sürüm: hazır ölçüler sıkılaşır, elle seçilen ve kaydedilen kalır', () => {
  const eski = JSON.parse(JSON.stringify(HAZIR_OLCU)) as typeof HAZIR_OLCU
  for (const g of ['l', 'k'] as const) Object.assign(eski[g], { boy: 22, aralik: 14, ic: 12, ara: 16 })
  for (const g of ['i', 's', 'n'] as const) Object.assign(eski[g], { boy: 22, kutu: g === 'n' ? 11 : 16, aralik: 8, ara: 16 })
  assert.deepEqual(sikilastir({ sec: 'hazir', o: eski, kayit: [] }), ILK_GORUNUM)
  assert.deepEqual(sikilastir({ sec: 'hazir', o: { ...eski, l: { ...eski.l, ic: 6 } }, kayit: [] }).o.l, { ...HAZIR_OLCU.l, ic: 6 })
  const kayitli = { sec: 'a', o: eski, kayit: [{ id: 'a', ad: 'Benimki', o: eski }] }
  assert.equal(sikilastir(kayitli), kayitli)
  assert.deepEqual(listeIslev({ 'kg:bu': { gor: 'i', kac: 3 }, '@web': { gor: 'k' }, sekme: { gor: 'i' } }), { 'kg:bu': { kac: 3 }, '@web': { gor: 'k' }, sekme: { gor: 'i' } })
})

test('yirmi sekizinci sürüm: sıralar eşit bölünür, Dolu yazısızdır, işlevler adlarını korur, Hesap firmaların altına iner', () => {
  const { i, s } = HAZIR_OLCU
  const eski = { ...ILK_GORUNUM, o: { ...HAZIR_OLCU, i: { ...i, kalan: 'bos' as const }, s: { ...i, kalan: 'kademe' as const, hiza: 'orta' as const } } }
  // Izgara'nın sütunları otuz birinci sürümde geri geldi, kaydedilmiş görünümde de
  const bolen = dengele(eski)
  assert.deepEqual([bolen.o.i.kalan, sutunaDon(bolen)], ['esit', { ...ILK_GORUNUM }])
  assert.deepEqual(sutunaDon({ sec: 'a', o: bolen.o, kayit: [{ id: 'a', ad: 'B', o: bolen.o }] }).kayit[0].o.i, i)
  const ortali = { ...ILK_GORUNUM, o: { ...HAZIR_OLCU, i: { ...i, hiza: 'orta' as const } } }
  assert.deepEqual(sutunaDon(ortali), ortali)
  assert.deepEqual([genelYazisiz({ genel: { gor: 'i' }, sekme: { gor: 'i' } }), genelYazisiz({ genel: { gor: 'k' } })], [{ sekme: { gor: 'i' } }, { genel: { gor: 'k' } }])
  // elle değiştirilmiş Dolu ve kaydedilen görünüm olduğu gibi kalır
  const benim = { ...s, ad: true, kalan: 'kademe' as const, ic: 10 }
  assert.deepEqual(dengele({ ...eski, o: { ...eski.o, s: benim } }).o.s, benim)
  const kayitli = { sec: 'a', o: eski.o, kayit: [{ id: 'a', ad: 'Benimki', o: eski.o }] }
  assert.equal(dengele(kayitli), kayitli)
  assert.deepEqual([3, 4, 5, 7].map((n) => esitBol(n, s.sutun)), [[3], [2, 2], [3, 2], [3, 2, 2]])
  assert.deepEqual(adliIslev({ 'kg:bu': { gor: 's' }, '@web': { gor: 's' }, sekme: { gor: 's' }, 'pr:site': { gor: 'l' } }), { 'kg:bu': { gor: 'i' }, '@web': { gor: 'i' }, sekme: { gor: 's' }, 'pr:site': { gor: 'l' } })
  const l = [{ id: 'proje', ad: 'Firmalar ve projeler', l: ['projeler'] }, { id: 'ayar', ad: 'Ayarlar', l: ['ara', 'kg:hesap'] }]
  assert.deepEqual(hesapAlta(l), [{ id: 'ayar', ad: 'Ayarlar', l: ['ara'] }, { id: 'proje', ad: 'Firmalar ve hesap', l: ['projeler', 'kg:hesap'] }])
  assert.deepEqual(hesapAlta([]), [])
})
test('kullanıcının firması ve projesi: eklenir, adı değişir, silinince sayılmaz ama adıyla bulunur', () => {
  const t = { st: { n: 'Stüdyo', c: '#000000', on: '#fff', role: '', tools: [], fav: [], devs: [{ id: 'pin', n: 'Pin', c: '#000000', on: '#fff', i: 'pin', d: '', k: '', ui: true }] } } as unknown as Record<string, Firm>
  const f = { id: 'f1', n: 'Deneme', c: '#112233' }
  ekKat(t, { firmalar: [f], projeler: [{ fm: 'f1', id: 'p1', n: 'Bir', c: '#112233' }, { fm: 'st', id: 'p2', n: 'İki', c: '#112233' }, { fm: 'yok', id: 'p3', n: 'Üç', c: '#112233' }] })
  assert.deepEqual(Object.entries(t).map(([k, x]) => [k, x.n, x.devs.map((d) => d.n)]), [['st', 'Stüdyo', ['Pin', 'İki']], ['f1', 'Deneme', ['Bir']]])
  ekKat(t, { firmalar: [{ ...f, n: 'Yeni ad' }], projeler: [] })
  assert.deepEqual(Object.values(t).map((x) => [x.n, x.devs.length]), [['Stüdyo', 1], ['Yeni ad', 0]])
  ekKat(t, { firmalar: [], projeler: [] })
  assert.deepEqual([Object.keys(t), t.f1.n], [['st'], 'Yeni ad'])
  assert.deepEqual(ekOku('bozuk'), { firmalar: [], projeler: [] })
  assert.deepEqual(ekOku(JSON.stringify({ firmalar: [f, { id: 'a:b', n: 'x', c: '#112233' }, { id: 'c', n: ' ', c: '#112233' }], projeler: [f] })), { firmalar: [f], projeler: [] })
})

test('menü kenarından çekilir: sınırında durur, pencereye sığar; bozuk kayıt hazır boya döner', () => {
  assert.deepEqual(olcuSigdir({ en: 100, boy: 100 }, 1400, 900), { en: 240, boy: 260 })
  assert.deepEqual(olcuSigdir({ en: 2000, boy: 2000 }, 1400, 900), { en: 760, boy: 790 })
  assert.deepEqual(olcuSigdir({ en: 700, boy: 400 }, 600, 900), { en: 568, boy: 400 })
  assert.deepEqual([panelOlcuOku({ en: 420, boy: 500 }), panelOlcuOku({ en: 'a' }), panelOlcuOku(undefined)], [{ en: 420, boy: 500 }, undefined, undefined])
})

test('Izgara yazısıyla açılır: yazısı kapalı kayıt açılır, öteki görünümler ve ölçüler kalır', () => {
  const o = { ...HAZIR_OLCU, i: { ...HAZIR_OLCU.i, ad: false, zIkon: 'yok' as const } }
  const x = izgaraYazili({ sec: 'hazir', o, kayit: [{ id: 'a', ad: 'A', o }] })
  assert.deepEqual([x.o.i.ad, x.o.i.zIkon, x.kayit[0].o.i.ad, x.o.s.ad], [true, 'yok', true, false])
})

test('öndekinin kısmı: proje kendi ekranlarını, terminal terminalleri, site tarayıcıyı getirir; notta yoktur', () => {
  const p = (kind: Pane['kind'], ref: string | null = null) => ilgiliKisimlar({ kind, fm: 'st', ref })[0]
  assert.deepEqual([p('proj', 'pin'), p('tool', 'board'), p('term'), p('web', 'https://a.com'), p('sohbet'), p('mac', 'x'), p('note'), ilgiliKisimlar(undefined)[0]], ['proje:st:pin', 'arac:st', 'term', 'gr:web', 'yz', 'mac', undefined, undefined])
  assert.ok(PEN_DUGME.every((id) => ALTLAR.Pencere.find(([ad]) => ad === 'Yerleşim')?.[2].includes(id)))
})

test('biriken pencereler: uzun süredir bakılmayanlar Bekleyenler klasörüne girer, hiçbiri kapanmaz', () => {
  const gun = 864e5
  const s = init()
  const ids = s.st.panes.map((p) => p.id)
  // ilk bakışta yalnız zaman yazılır, hemen ardından yazacak bir şey yoktur
  const bir = toplaStrip(s.st, 7, 0)
  assert.equal(bir.groups.length, s.st.groups.length)
  assert.equal(toplaStrip(bir, 7, 1000), bir)
  // kapalıyken toplanmaz
  assert.equal(toplaStrip(bir, 0, 30 * gun).groups.length, bir.groups.length)
  const iki = toplaStrip(bir, 7, 8 * gun)
  const g = iki.groups.find((x) => x.oto)!
  assert.deepEqual([g.n, g.open], [BEKLEYEN, false])
  assert.deepEqual(iki.panes.map((p) => p.id).sort(), [...ids].sort())
  const icinde = iki.panes.filter((p) => p.grp === g.id)
  assert.ok(icinde.length > 0)
  assert.ok(icinde.every((p) => p.id !== iki.act && p.kind !== 'term' && p.kind !== 'mac' && !p.pin))
  // oradan açılan pencere klasörden çıkar, ötekiler toplu kalır
  const y = reduce({ ...s, st: iki }, { t: 'focus', id: icinde[0].id })
  assert.equal(y.st.act, icinde[0].id)
  assert.equal(y.st.panes.find((p) => p.id === icinde[0].id)?.grp, null)
  assert.ok(y.st.groups.every((x) => !x.oto || !x.open))
  // ikinci kez toplanınca aynı klasör kullanılır
  const uc = toplaStrip(toplaStrip(iki, 7, 8 * gun + 1), 7, 9 * gun)
  assert.equal(uc.groups.filter((x) => x.oto).length, 1)
})

test('medya: çalan duyulur, durdurulan on dakika düğmesini korur, en son başlayan denetlenir', () => {
  const cal: MedyaHal = { caliyor: true, baslik: 'Şarkı', sonraki: true }
  const dur = { ...cal, caliyor: false }
  // köprü yazıyı bir kez daha tırnaklar; boş ve bozuk cevap yok sayılır
  assert.deepEqual(medyaOku(JSON.stringify(JSON.stringify({ c: true, ad: 'Şarkı', s: true }))), cal)
  // görüntülü olanda küçük pencere düğmesi çıkar; ses dosyasında çıkmaz
  assert.deepEqual([medyaOku('{"c":true,"g":true}')?.goruntu, medyaOku('{"c":true,"g":false}')?.goruntu], [true, undefined])
  assert.deepEqual([medyaOku('""'), medyaOku('{'), medyaOku(undefined), medyaOku('{"c":1}')], [null, null, null, null])
  // hiç çalmamış olan girmez
  const bos: Medya[] = []
  assert.equal(medyaIsle(bos, 'p1', dur, 0), bos)
  const l = medyaIsle(bos, 'p1', cal, 0)
  assert.equal(medyaIsle(l, 'p1', cal, 2000), l)
  const iki = medyaIsle(l, 'p2', { ...cal, baslik: 'Video' }, 5000)
  const hep = new Set(['p1', 'p2'])
  assert.equal(medyaSec(iki, hep)?.id, 'p2')
  // öndeki durunca çalan öteki seçilir; ikisi de durunca en son durdurulan
  const uc = medyaIsle(iki, 'p2', dur, 6000)
  assert.equal(medyaSec(uc, hep)?.id, 'p1')
  assert.equal(medyaSec(medyaIsle(uc, 'p1', dur, 7000), hep)?.id, 'p1')
  assert.equal(medyaSec(uc, new Set(['p2']))?.id, 'p2')
  // süresi dolan düşer ve durduğu sürece geri gelmez; kapanan hemen düşer
  const son = medyaIsle(uc, 'p2', dur, 6000 + MEDYA_SURE)
  assert.deepEqual(son.map((m) => m.id), ['p1'])
  assert.equal(medyaIsle(son, 'p2', dur, 7000 + MEDYA_SURE), son)
  assert.deepEqual(medyaIsle(l, 'p1', null, 10), [])
})

test('medya: YouTube videosu önizlemede gömme adresiyle açılır ve haberleri okunur', () => {
  assert.equal(ytGomme('https://www.youtube.com/watch?v=dQw4w9WgXcQ'), 'https://www.youtube.com/embed/dQw4w9WgXcQ?enablejsapi=1')
  assert.equal(ytGomme('https://www.youtube.com/watch?app=x&v=dQw4w9WgXcQ&list=PL1'), 'https://www.youtube.com/embed/dQw4w9WgXcQ?enablejsapi=1&list=PL1')
  assert.equal(ytGomme('https://youtu.be/dQw4w9WgXcQ?t=3'), 'https://www.youtube.com/embed/dQw4w9WgXcQ?enablejsapi=1')
  assert.deepEqual(['https://www.youtube.com/', 'https://kotu.com/youtu.be/dQw4w9WgXcQ', 'https://www.youtube.com.kotu.com/watch?v=dQw4w9WgXcQ'].map(ytGomme), [undefined, undefined, undefined])
  const a = ytOku(JSON.stringify({ event: 'initialDelivery', info: { playerState: 5, videoData: { title: 'Ad' }, playlist: null } }), null)
  assert.deepEqual(a, { caliyor: false, baslik: 'Ad', sonraki: false })
  const b = ytOku(JSON.stringify({ event: 'infoDelivery', info: { playerState: 1 } }), a)
  assert.equal(b?.caliyor, true)
  assert.equal(ytOku(JSON.stringify({ event: 'infoDelivery', info: { playerState: 3 } }), b)?.caliyor, true)
  assert.equal(ytOku('bozuk', b), b)
})

test('müzik: Mac uygulamasının cevabı okunur, pencere olmadan da denetlenir; düğmesi çubuğun solundan bir kez kalkar', () => {
  assert.deepEqual(muzikOku('playing\nŞarkı · Sanatçı'), { caliyor: true, baslik: 'Şarkı · Sanatçı', sonraki: true })
  assert.deepEqual([muzikOku('paused\n')?.caliyor, muzikOku(''), muzikOku(undefined)], [false, null, null])
  const l = medyaIsle([], 'uyg:Music', muzikOku('playing\nA'), 0)
  assert.equal(medyaSec(l, new Set())?.id, 'uyg:Music')
  assert.equal(medyaSec(medyaIsle([], 'uyg:Finder', muzikOku('playing\nA'), 0), new Set()), undefined)
  const g = [{ id: 'arac', ad: 'A', l: ['ses', 'emoji', 'yz-mod'] }, { id: 'kisa', ad: 'K', l: [] }]
  // düğmesi sağa geçti: soldaki bir kez kalkar, kullanıcı geri koyarsa durur
  const eski = [{ ...g[0], l: ['ses', 'emoji', 'b:muzik', 'yz-mod'] }, g[1]]
  assert.deepEqual(muzikAl(eski, 39), g)
  assert.equal(muzikAl(eski, 40), eski)
  // sesi üçüncü satırdadır
  assert.equal(muzikOku('playing\nA\n40')?.ses, 40)
  assert.equal('ses' in muzikOku('playing\nA\nmissing value')!, false)
})

test('müzik: hiç başlatılmamış video kısımda durur ama çubuğa düğme getirmez; tarayıcıdakiler Mac uygulamalarından önce', () => {
  const dur: MedyaHal = { caliyor: false, baslik: 'Video', sonraki: false }
  const l = hazirIsle([], 'p1', dur, 5)
  assert.deepEqual(l, [{ id: 'p1', ...dur, an: 0 }])
  assert.deepEqual(medyaIsle([], 'p1', dur, 5), [])
  assert.equal(hazirIsle(l, 'p1', dur, 9), l)
  assert.equal(hazirIsle(l, 'p1', { ...dur, caliyor: true }, 9)[0].an, 9)
  assert.deepEqual(hazirIsle(l, 'p1', null, 9), [])
  const iki = hazirIsle(hazirIsle(l, 'uyg:Music', { ...dur, caliyor: true }, 9), 'uyg:Music', dur, 12)
  assert.deepEqual(medyaSira(iki, new Set(['p1'])).map((m) => m.id), ['p1', 'uyg:Music'])
})

test('medya: kapatılan geri açılacak listede durur, saniyesi okunur', () => {
  const p = (id: string, ref: string, kind = 'web') => ({ id, ref, kind })
  const l = [p('a', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'), p('b', 'https://soundcloud.com/x'), p('c', 'https://example.com/'), p('d', 'x', 'proj')]
  assert.deepEqual(kapananMedya(l, new Map([['b', 'Şarkı'], ['d', '']])).map((x) => x.id), ['a', 'b'])
  assert.deepEqual([ytSaniye('{"info":{"currentTime":12.5}}'), ytSaniye('{"info":null}'), ytSaniye('{')], [12.5, undefined, undefined])
})

test('medya: menüde Terminal gibi Kayıtlar bölümündedir; hazır yerinde duran bir kez taşınır', () => {
  assert.equal(turOf('muzik'), turOf('term'))
  const g = [{ id: 'kayit', ad: 'K', l: ['term'] }, { id: 'arac', ad: 'A', l: ['emoji', 'muzik'] }]
  assert.deepEqual(medyaKayda(g, 37).map((x) => x.l), [['term'], ['emoji']])
  assert.equal(medyaKayda(g, 38), g)
  const kendi = [{ id: 'kayit', ad: 'K', l: [] }, { id: 'benim', ad: 'B', l: ['muzik'] }]
  assert.deepEqual(medyaKayda(kendi, 37)[1].l, ['muzik'])
})

test('sunum: çerçeve ortada kalır, kenarından çekince iki yanı birden oynar', () => {
  const E = [2000, 1000] as const
  const c = { en: 0.8, boy: 0.8, olcek: 1 }
  // sağ kenar 100 içeri: çerçeve 200 daralır, boyu değişmez
  assert.deepEqual(cerceveBoy(E, cerceveCek(E, c, [1, 0], -100, 50)), { w: 1400, h: 800, iw: 1400, ih: 800 })
  // sol kenar da aynı yönde çalışır
  assert.equal(cerceveBoy(E, cerceveCek(E, c, [-1, 0], 100, 0)).w, 1400)
  // kenara gelince ekranı doldurur, çok küçülmez
  assert.equal(cerceveCek(E, c, [1, 1], 195, 98).en, 1)
  // dar ekranda da: tutma yerinin 20 px'lik payı farenin son yolunu yer
  assert.equal(cerceveCek([700, 900], { en: 0.8, boy: 0.8, olcek: 1 }, [1, 0], 50, 0).en, 1)
  assert.equal(cerceveBoy(E, cerceveCek(E, c, [1, 0], -5000, 0)).w, 320)
})

test('sunum: büyüklük içerideki çözünürlüğü düşürür; bozuk kayıt hazır hâle döner', () => {
  assert.deepEqual(cerceveBoy([2000, 1000], { en: 0.8, boy: 0.8, olcek: 2 }), { w: 1600, h: 800, iw: 800, ih: 400 })
  const k = { c: { en: 0.5, boy: 0.6, olcek: 1.5 }, sec: 'a', kendi: [{ id: 'a', ad: 'Reel', c: { en: 0.5, boy: 0.6, olcek: 1.5 } }], tamBasla: false }
  assert.deepEqual(sunumOku(JSON.stringify(k)), k)
  assert.deepEqual(sunumOku(JSON.stringify({ ...k, kendi: [{ id: 'b', ad: 'x', c: { en: 9 } }, null] })).kendi, [])
  for (const x of [null, 'bozuk', 'null', '{"en":0.5,"boy":0.5}']) assert.deepEqual(sunumOku(x), ILK_SUNUM)
})

test('sunum: hazır boyut oranını her ekranda korur, elle çekince seçim ve oran kalkar', () => {
  for (const b of HAZIR_BOY.filter((x) => x.c.oran)) for (const e of [[2560, 1440], [1440, 900], [1000, 1200]] as const) {
    const { w, h } = cerceveBoy(e, { ...b.c, olcek: 1 })
    assert.ok(Math.abs(w / h - b.c.oran!) < 0.01 && w <= e[0] && h <= e[1], b.id)
  }
  assert.equal(cerceveCek([2000, 1000], { en: 0.5, boy: 0.5, oran: 1, olcek: 1 }, [1, 0], 10, 0).oran, undefined)
  // hazır olan büyüklüğü değiştirmez, kendi boyutu kendi büyüklüğüyle gelir
  const elle = { ...ILK_SUNUM, sec: '', c: { en: 0.4, boy: 0.7, olcek: 1.5 } }
  const kendi = boyEkle(elle, 'x')
  assert.deepEqual([kendi.sec, kendi.kendi[0].ad, boyEkle(kendi, 'y').kendi[1].ad], ['x', 'Boyut 1', 'Boyut 2'])
  assert.equal(boySec(elle, 'kare').c.olcek, 1.5)
  assert.deepEqual(boySec({ ...boySec(kendi, 'tam'), c: { en: 1, boy: 1, olcek: 2 } }, 'x').c, elle.c)
  assert.equal(boySec(elle, 'yok'), elle)
  // çerçevesiz pencereyi doldurur, içerinin büyüklüğü kalır
  assert.deepEqual(boySec(elle, 'tam').c, { en: 1, boy: 1, olcek: 1.5 })
})

test('oklar: sırayla gidince sütunun altındaki de sıradadır, sütun sütun gidince atlanır', () => {
  let s = init()
  s = { ...s, st: { ...s.st, panes: [], bol: undefined, act: null } }
  for (let i = 0; i < 4; i++) s = reduce(s, { t: 'term' })
  const [p1, p2, p3, p4] = vis(s.st).map((p) => p.id)
  // üstte 3, altında 1: şeritte 1'in yerinde durur
  s = reduce(s, { t: 'bol', id: p3, yon: 'alt', ile: p1 })
  const sira = sutunlar(s.st).map((x) => x.map((p) => p.id))
  assert.deepEqual(sira.find((x) => x.length === 2), [p3, p1])
  assert.deepEqual(sira.flat().toSorted(), [p1, p2, p3, p4].toSorted())
  const gez = (sutun: boolean) => {
    const l = [sira[0][0]]
    let y = { ...s, st: { ...s.st, act: l[0] as string | null } }
    for (let p = yandaki(y.st, 1, sutun); p; p = yandaki(y.st, 1, sutun)) {
      l.push(p.id)
      y = { ...y, st: { ...y.st, act: p.id } }
    }
    return l
  }
  assert.deepEqual(gez(false), sira.flat())
  assert.deepEqual(gez(true), sira.map((x) => x[0]))
  assert.equal(yandaki({ ...s.st, act: sira[0][0] }, -1, false), undefined)
})

test('pencereyi büyüt: önceki boyuna döner; bölmede yalnız o yarı kalır', () => {
  let s = init()
  s = { ...s, st: { ...s.st, panes: [], bol: undefined, act: null } }
  s = reduce(reduce(s, { t: 'term' }), { t: 'term' })
  const [a, b] = vis(s.st).map((p) => p.id)
  const w = (id: string) => s.st.panes.find((p) => p.id === id)!
  s = reduce(s, { t: 'px', id: a, px: 420 })
  s = reduce(s, { t: 'buyut', id: a })
  assert.deepEqual([w(a).w, buyukMu(s.st, w(a)), s.st.act], ['f', true, a])
  s = reduce(s, { t: 'buyut', id: a })
  assert.deepEqual([w(a).w, w(a).px, w(a).wo], ['c', 420, undefined])
  s = reduce(s, { t: 'bol', id: a, yon: 'alt', ile: b })
  s = reduce(s, { t: 'buyut', id: b })
  assert.deepEqual([bolOf(s.st, a)?.buyuk, w(a).w, s.st.act], [b, 'f', b])
  // elle boy seçmek büyütmeyi bırakır
  s = reduce(s, { t: 'ws', id: a, w: 'n' })
  assert.deepEqual([bolOf(s.st, a)?.buyuk, w(b).w, buyukMu(s.st, w(b))], [undefined, 'n', false])
})

test('bölme: sonuncu pencere solundakiyle bölününce yerler değişmez', () => {
  let s = init()
  s = { ...s, st: { ...s.st, panes: [], bol: undefined, act: null } }
  for (let i = 0; i < 3; i++) s = reduce(s, { t: 'term' })
  const once = vis(s.st).map((p) => p.id)
  const son = once[2]
  s = reduce(s, { t: 'bol', id: son, yon: 'alt' })
  assert.deepEqual([bolOf(s.st, son)?.a, bolOf(s.st, son)?.b, s.st.act], [once[1], son, son])
  assert.deepEqual(sutunlar(s.st).flat().map((p) => p.id), once)
  s = reduce(s, { t: 'ayir', id: son })
  assert.deepEqual(vis(s.st).map((p) => p.id), once)
})

test('medya: ses okunur, yalnız ses değişince de liste yenilenir', () => {
  const y = medyaOku('{"c":true,"ad":"A","s":false,"v":55}')!
  assert.equal(y.ses, 55)
  const l = medyaIsle([], 'p1', y, 0)
  assert.equal(medyaIsle(l, 'p1', { ...y }, 10), l)
  assert.equal(medyaIsle(l, 'p1', { ...y, ses: 20 }, 10)[0].ses, 20)
  const h = ytOku(JSON.stringify({ event: 'infoDelivery', info: { playerState: 1, volume: 70 } }), null)
  assert.equal(h?.ses, 70)
  assert.equal(ytOku(JSON.stringify({ event: 'infoDelivery', info: { muted: true } }), h)?.ses, 0)
  assert.equal(ytOku(JSON.stringify({ event: 'infoDelivery', info: { videoData: { title: 'B' } } }), h)?.ses, 70)
})

test('kapatılanlar alanıyla: her alan kendi kapattığını görür ve geri açar; alanı bilinmeyen eski kayıt kaybolmaz', () => {
  let s = init()
  const ilk = s.alan
  s = reduce(s, { t: 'yerine', kind: 'web', ref: 'https://bir.com/', yeni: true })
  const bir = s.st.act!
  s = reduce(s, { t: 'close', id: bir })
  s = reduce(s, { t: 'alanYeni' })
  assert.notEqual(s.alan, ilk)
  assert.deepEqual(alanKapali(s).map((p) => p.id), [])
  s = reduce(s, { t: 'yerine', kind: 'web', ref: 'https://iki.com/', yeni: true })
  const iki = s.st.act!
  s = reduce(s, { t: 'close', id: iki })
  assert.deepEqual(alanKapali(s).map((p) => p.id), [iki])
  const geri = reduce(reduce(s, { t: 'alan', id: ilk }), { t: 'geriac' })
  assert.equal(geri.st.act, bir)
  assert.equal(geri.st.panes.find((p) => p.id === bir)?.alani, undefined)
  const eski = { ...s, kapali: s.kapali!.map((p) => ({ ...p, alani: undefined })) }
  assert.equal(alanKapali(eski).length, 2)
})

test('Hızlı erişim açık olanı bulur: gezilen site, yönlendirilen adres, proje, toplu klasör, öteki alan', () => {
  const w = (id: string, ref: string, hist = [ref], ek: Partial<Pane> = {}) => ({ ...init().st.panes[0], id, kind: 'web', ref, hist, hi: hist.length - 1, ...ek }) as Pane
  const k = (u: string) => ({ id: 'genel/web:' + u, ara: u })
  const l = [w('p1', 'https://www.youtube.com/watch?v=1'), w('p2', 'https://github.com/a/bir/issues'), w('p3', 'https://mail.google.com/mail/u/0/#inbox', ['https://mail.google.com/mail/u/0/'], { kok: 'https://gmail.com/' })]
  assert.equal(acikPencere(k('https://youtube.com/'), l)?.id, 'p1')
  assert.equal(acikPencere(k('https://github.com/a/bir'), l)?.id, 'p2')
  // aynı sitenin başka sayfası kendisi sayılmaz
  assert.equal(acikPencere(k('https://github.com/a/iki'), l), undefined)
  assert.equal(acikPencere(k('https://gmail.com'), l)?.id, 'p3')
  const pr = { ...l[0], id: 'p4', kind: 'proj', ref: 'pin', fm: 'st', pt: 2 } as Pane
  assert.equal(acikPencere({ id: 'genel/is:proj:pin:st' }, [pr])?.id, 'p4')
  assert.equal(acikPencere({ id: 'genel/is:proj:pin:st:1' }, [pr]), undefined)
  const s0 = init()
  const s = { ...s0, alanlar: [...s0.alanlar, { id: 'b2', ad: 'B', st: { ...s0.st, panes: l } }] }
  assert.equal(acikOlan(k('https://youtube.com/'), { ...s, st: { ...s.st, panes: [] } })?.id, 'p1')
  s.alanlar[s.alanlar.length - 1] = { ...s.alanlar[s.alanlar.length - 1], gizli: true }
  assert.equal(acikOlan(k('https://youtube.com/'), { ...s, st: { ...s.st, panes: [] } }), undefined)
})

test('Başlangıç düzeni Alan 1, 2, 3’ü kurar, kullanıcının alanına dokunmaz, fazladan açılanı Kapatılanlar’a koyar', () => {
  const ilk = init()
  const eskiPencere = ilk.st.panes.length
  const a = reduce(ilk, { t: 'baslangic' })
  const gor = (s: typeof a) => s.st.panes.map((p) => [p.kind, p.ref, p.w])
  assert.deepEqual(gor(a), BAS_DUZEN.map((x) => [x.kind, x.ref, x.w]))
  assert.deepEqual([a.alan, a.alanlar.map((x) => x.ad), a.st.act], [BASLANGIC_ALAN, ['Alan 1', 'Alan 2', 'Alan 3'], a.st.panes[0].id])
  // Alan 1'deki örnek pencereler kaybolmaz
  assert.ok((a.kapali?.length ?? 0) > 0 && a.kapali!.length <= eskiPencere)
  assert.ok(a.alanlar[1].st.panes.every((p) => p.w === 'n'))
  // iki çift alt alta: Çeviri ile Duck.ai, terminal ile sözlük
  assert.deepEqual(a.st.bol?.map((b) => [a.st.panes.findIndex((p) => p.id === b.a), a.st.panes.findIndex((p) => p.id === b.b), b.yon]), [[1, 2, 'alt'], [4, 5, 'alt']])
  assert.ok(a.st.panes.filter((p) => p.kind === 'web').every((p) => p.durgun))
  // yeniden kurunca aynısı; eski ayrı "Başlangıç" alanı kalkar, kullanıcının alanı durur
  const ek = { id: 'a99', ad: 'İş', st: a.alanlar[1].st }
  const b = reduce(reduce(a, { t: 'yerine', kind: 'web', ref: 'https://ornek.test/', yeni: true }), { t: 'baslangic' })
  assert.deepEqual(gor(b), gor(a))
  assert.equal(b.kapali?.[0].ref, 'https://ornek.test/')
  const c = baslangicKur({ ...b, st: { ...b.st }, alanlar: [{ id: 'a0', ad: 'Başlangıç', st: b.alanlar[0].st }, ...b.alanlar, ek] })
  assert.deepEqual(c.alanlar.map((x) => x.ad), ['Alan 1', 'Alan 2', 'Alan 3', 'İş'])
})

test('Arka planlar: listede seçki durur, emekli olan yalnız seçiliyken; kendi arka planı denetlenir', () => {
  assert.equal(new Set(SECKI).size, SECKI.length)
  assert.deepEqual(gorunenStil().map((i) => STILLER[i]?.ad), SECKI)
  const eski = STILLER.find((x) => x.ad === 'Uzay')!
  assert.equal(STILLER[gorunenStil(eski)[0]].ad, 'Uzay')
  const iyi = { id: 'kendi-a1', ad: 'Benim', renk: ['#112233', '#445566', '#778899'], mod: 'dark' }
  const l = kendiOku([iyi, { ...iyi, id: 'kendi-a{}' }, { ...iyi, renk: ['red;}', '#445566', '#778899'] }, { ...iyi, id: 'kendi-a2', resim: 'url(https://x.test)' }, { ...iyi, id: 'kendi-a3', resim: 'data:image/jpeg;base64,AAAA' }, null])
  assert.deepEqual(l.map((x) => [x.id, !!x.resim]), [['kendi-a1', false], ['kendi-a2', false], ['kendi-a3', true]])
  assert.ok(kendiCss(l).includes('.app.arka-kendi-a1>.zemin') && !kendiCss(l).includes('x.test'))
  assert.deepEqual(temaOku(kendiTema(l[0])), kendiTema(l[0]))
  assert.equal(ornekSinif('stil/kendi-a1'), 'r-kendi-a1')
})

test('Windows’ta ⌘ yerine Ctrl', () => {
  assert.equal(tusYaziWin({ c: 'KeyP', ad: 'P', cmd: true, shift: true }), 'Ctrl+Shift+P')
  assert.deepEqual(yerel({ metaKey: false, ctrlKey: true }, true), { metaKey: true, ctrlKey: false })
  assert.deepEqual(yerel({ metaKey: false, ctrlKey: true }, false), { metaKey: false, ctrlKey: true })
})
