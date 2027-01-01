// Menünün ortak parçaları: görünümün kabı (Gorunum), satır, açılan şeylerin listesi, görünüm düğmesi, kısayol hücresi.
// data-kom: satırın komutu. ⌘↩ ya da Düzenle kipinde basmak o komuta kısayol tuşu verir (Panel.tsx).
import { useContext, useLayoutEffect, useRef, useState, type CSSProperties, type HTMLAttributes, type MouseEvent, type ReactNode } from 'react'
import { Ico } from './Ico.tsx'
import { KomIko } from './PanoIko.tsx'
import { bitisikMi, kisimOlcu, yerAyar } from './bolumler.ts'
import { useKabuk } from './kabuk.ts'
import { bolunurMu, gorSinif, kutuMu, olcuStil, siraBol, type Gor, type Hiza, type Olcu } from './gorunumler.ts'
import { AYAR } from './islevyer.ts'
import { DuzenKip, OndeKip, SecinceKip, kayitAc, useKayit } from './kayit.ts'
import { anaGrup, type Komut } from './komut.ts'
import { useOgeMenu } from './ogemenu.ts'
import type { MenuOge } from './ortam.ts'
import { ornekSinif } from './tema.ts'
import { kalipOf } from './kalip.ts'
import { cizgiAcik, konumCoz, type YerAyar } from './yerayar.ts'
import { tusGoster, tusYazi, useTuslar } from './tus.ts'

/** Satırın kısayolları, değerinin solunda. Artı (yeni kısayol) yalnız Düzenle'deyken; `hep`: verilmiş olanlar her zaman yazar. */
export function TusHucre({ id, hep }: { id: string; hep?: boolean }) {
  const duzen = useContext(DuzenKip)
  const kayit = useKayit()
  const l = tusGoster(useTuslar(), id)
  const bekler = kayit?.id === id && !kayit.bitti
  if (!duzen && !bekler && !(hep && l.length)) return null
  const bas = (e: MouseEvent) => (e.stopPropagation(), e.preventDefault(), kayitAc(id))
  return (
    <span className="kb-tuslar">
      {bekler ? <kbd className="kb-tus bekler">{kayit.not || 'Bekliyor'}</kbd> : duzen && <kbd className="kb-tus" onClick={bas}>+</kbd>}
      {l.map((t) => <kbd key={tusYazi(t)} className="kb-tus" onClick={bas}>{tusYazi(t)}</kbd>)}
    </span>
  )
}

const basStil = (yer: Hiza, boy: number): CSSProperties => ({ justifyContent: { sol: 'flex-start', orta: 'center', sag: 'flex-end' }[yer], textAlign: ({ sol: 'left', orta: 'center', sag: 'right' } as const)[yer], fontSize: boy })
/** ALT BAŞLIK: kısmın içindeki bir grubun adı. Yeri ve boyutu kısmın ayarındadır (yerayar.ts altYer, altBoy) */
export function AltBas({ id, ad, bas }: { id: string; ad: string; bas?: () => void }) {
  const kb = useKabuk()
  const a = yerAyar(kb, id)
  const stil = basStil(konumCoz(a.altYer, kisimOlcu(kb, id, a.gor)), a.altBoy)
  return bas ? <button className="kb-bas kb-basd" style={stil} onClick={bas}>{ad}</button> : <div className="kb-bas" style={stil}>{ad}</div>
}
/** MENÜDEKİ KISMIN BAŞLIĞI: yalnız adı. Adına basmak ayarlarını açar; görünüm düğmesi ve üç nokta en üstte bir tanedir, hangi parçaya bakılıyorsa onundur. Yazıp yazmayacağı ayarlardadır (hazırda yazmaz); yazmazsa üstündeki çizgi ayırır */
export function YerBas({ id, ad, sayfasi }: { id: string; ad: string; sayfasi?: (id: string) => void }) {
  const kb = useKabuk()
  const a = yerAyar(kb, id)
  if (!basVar(id, a)) return null
  const stil = basStil(konumCoz(a.basYer, kisimOlcu(kb, id, a.gor)), a.basBoy)
  if (!sayfasi) return <div className="kb-bas" style={stil}>{ad}</div>
  return (
    <div className="kb-basl">
      <button className="kb-bas kb-basd" style={stil} onClick={() => sayfasi(id)}>{ad}</button>
    </div>
  )
}
/** Kısmın o anki görünümü. Düzenle'deyken satır: kısayollar satırda yazar */
// oxlint-disable-next-line react/only-export-components
export function useGor(id: string): Gor {
  const duzen = useContext(DuzenKip)
  const { gor } = yerAyar(useKabuk(), id)
  return duzen ? 'l' : gor
}
/** Kısım o anki görünümünde kutucuklarla mı çizilir */
// oxlint-disable-next-line react/only-export-components
export const useKutu = (id: string): boolean => {
  const g = useGor(id)
  return kutuMu(g, useKabuk().gorunum.o[g])
}
/** bütün sırayı kaplayanlar: öğe sayılmaz */
const TAM_SIRA = '.kb-altina,.kb-secenek,.kb-onay,.kb-kl,.kb-bas,.kb-adgir,.kb-cizgi'
/** Kabın kendisi. Her sıra dolacaksa öğeler sıralara eşit bölünür: her öğeye, sırasında kaç kişi olduğu yazılır (--g-say), CSS enini ondan bulur. Bir sırada en çok kaç tane duracağı ölçüdendir */
export function Kap({ g, o, cls = '', children }: { g: Gor; o: Olcu; cls?: string; children: ReactNode }) {
  const yer = useRef<HTMLDivElement>(null)
  const stil = olcuStil(g, o)
  const en = bolunurMu(g, o) ? Number(stil['--g-say']) : 0
  useLayoutEffect(() => {
    const x = yer.current
    if (!x) return
    const bol = () => {
      let grup: HTMLElement[] = []
      const yaz = () => {
        let i = 0
        for (const m of en ? siraBol(o.kalan, grup.length, en) : []) for (let j = 0; j < m; j++) grup[i++].style.setProperty('--g-say', String(m))
        if (!en) for (const y of grup) y.style.removeProperty('--g-say')
        grup = []
      }
      for (const y of x.children) {
        if (y.matches(TAM_SIRA)) yaz()
        else grup.push(y as HTMLElement)
      }
      yaz()
    }
    bol()
    if (!en) return
    const izle = new MutationObserver(bol)
    izle.observe(x, { childList: true })
    return () => izle.disconnect()
  }, [en, o.kalan])
  return <div ref={yer} className={gorSinif(g, o) + cls} style={stil as CSSProperties}>{children}</div>
}
/** GÖRÜNÜMÜN KABI: bir grubun öğeleri. Ölçüler (boşluklar, sütun, ikon) seçili görünümden gelir, menüdeki her liste ve işlev bunun içinde çizilir.
 *  gor: kısmınki yerine */
export function Gorunum({ id, gor, cls, children }: { id: string; gor?: Gor; cls?: string; children: ReactNode }) {
  const kb = useKabuk()
  const kendi = useGor(id)
  const g = gor ?? kendi
  return <Kap g={g} o={kisimOlcu(kb, id, g)} cls={cls}>{children}</Kap>
}

/** Menünün tek satır kalıbı: ikon · ad · kısayollar · değer · son (anahtar, onay, ok). `sag`: satırın kendi düğmeleri; `gizli` ise değerin yerinde, fare ya da klavye gelince. */
export function Satir({ n, iko, resim, deger, kom, on, secim, ic, dis, hep, son, bas, sag, gizli, cls = '', sar, acik, gir, nokta }: {
  /** ikonun köşesinde: yeni bir şey var */
  nokta?: boolean
  n: string
  /** basınca kendi sayfası açılır: klavyeyle içine geçilir, dönünce bu satırda durulur */
  gir?: string
  /** altına açılan içi var; açık mı */
  acik?: boolean
  /** ikonun adı ya da kendisi; '' yeri boş durur, hiç verilmezse ad en soldan başlar */
  iko?: ReactNode
  resim?: string
  deger?: string
  /** satırın komutu: kısayol alabilir */
  kom?: string
  on?: boolean
  /** birkaç seçenekten biri: seçili olanın sonunda tik durur */
  secim?: boolean
  /** bir üstteki satırın içinde: ikonsuz, soluk */
  ic?: boolean
  /** o an basılamaz: soluk durur, kısayolu yine verilebilir */
  dis?: boolean
  /** verilmiş kısayolları her zaman yaz */
  hep?: boolean
  son?: ReactNode
  bas: () => void
  sag?: ReactNode
  gizli?: boolean
  cls?: string
  /** sürükleyip sıralama */
  sar?: HTMLAttributes<HTMLDivElement>
}) {
  const secince = useContext(SecinceKip)
  return (
    <div className={'kb-asat' + (on ? ' on' : '') + (ic ? ' ic' : '') + cls} {...sar}>
      <button className="pr" data-kom={kom} data-gir={gir} role={secim ? 'menuitemradio' : undefined} aria-checked={secim ? !!on : undefined} aria-disabled={dis || undefined} aria-expanded={acik} onClick={dis ? undefined : secim ? () => (bas(), secince()) : bas}>
        {(iko !== undefined || resim) && <span className="kb-ik">{ic || iko === '' ? null : resim ? <img src={resim} alt="" draggable={false} /> : typeof iko === 'string' ? <Ico n={iko} s={20} /> : iko}{nokta && <i className="kb-nokta" />}</span>}
        <span className="n">{n}</span>
        {kom && <TusHucre id={kom} hep={hep} />}
        {deger && <span className="s">{deger}</span>}
        {secim ? on && <Ico n="check" s={20} /> : son}
      </button>
      {sag && (gizli ? <span className="kb-aekle">{sag}</span> : sag)}
    </div>
  )
}

/** Altına açılan satırın sonundaki ok */
export const AcOk = ({ acik }: { acik: boolean }) => <span className="kb-ok"><Ico n={acik ? 'chevron-down' : 'chevron-right'} s={20} /></span>
/** Kısmın adı üstünde yazıyor mu */
const basVar = (id: string, a: YerAyar): boolean => (kalipOf(id).parca ? a.baslik : a.adi)
/** Kısmın üstündeki çizgi: ayarı kapalıysa ya da adı yazıyorsa yalnız boşluğu kalır */
export function YerCizgi({ id }: { id: string }) {
  const kb = useKabuk()
  const a = yerAyar(kb, id)
  // bitişikse öğelerin kendi arası kadar
  if (bitisikMi(kb, id)) return <div aria-hidden style={{ height: kisimOlcu(kb, id, a.gor).dikey }} />
  return <div className={'kb-cizgi' + (cizgiAcik(a) && !basVar(id, a) ? '' : ' bos')} />
}

/** Geri alınamayan iş. Basınca aynı satır ikiye bölünür: Vazgeç ve Sil. Altına yeni satır gelmez, hiçbir şey kaymaz. Esc vazgeçer. */
export function OnayliSatir({ n, iko, bas, kom, dis }: { n: string; iko?: string; bas: () => void; kom?: string; dis?: boolean }) {
  const [sor, setSor] = useState(false)
  if (!sor || dis) return <Satir n={n} iko={iko} kom={kom} dis={dis} cls=" sil" bas={() => setSor(true)} />
  return <Onay ad={n} vazgec={() => setSor(false)} sil={() => (setSor(false), bas())} />
}
/** Satırın yerinde: Vazgeç · Sil */
export function Onay({ ad, vazgec, sil }: { ad: string; vazgec: () => void; sil: () => void }) {
  return (
    <div
      className="kb-onay"
      role="group"
      aria-label={`${ad}: emin misin?`}
      onKeyDown={(e) => {
        if (e.key !== 'Escape') return
        e.stopPropagation()
        e.nativeEvent.stopImmediatePropagation()
        vazgec()
      }}
    >
      <div className="kb-asat">
        {/* klavyeyle gelindiyse Vazgeç'te durulur */}
        <button className="pr" autoFocus onClick={vazgec}>
          <span className="n">Vazgeç</span>
        </button>
      </div>
      <div className="kb-asat sil">
        {/* çift basmak onay sayılmaz */}
        <button className="pr" onClick={(e) => e.detail < 2 && sil()}>
          <span className="n">Sil</span>
        </button>
      </div>
    </div>
  )
}

/** Bir işlevin satırı. gor: listede değeri ve anahtarıyla; ötekilerde kısa adıyla, kutucukta o anki seçimi. */
/** Bu pencere'nin içinde pencere sözü tekrar yazılmaz: Pencereyi kapat → Kapat */
const OZ_AD = new Set(['kapat', 'cogalt', 'ad', 'favori', 'sabitle', 'cikar'])
export function KomSatir({ k, kapat, hep, gor = 'l', acik, oz }: { k: Komut; kapat: () => void; hep?: boolean; gor?: Gor; acik?: boolean; /** başlığı neyin işi olduğunu zaten söylüyor */ oz?: boolean }) {
  const secince = useContext(SecinceKip)
  const { gorunum } = useKabuk()
  const kisa = gor !== 'l'
  if (k.onay && !kisa) return <OnayliSatir n={k.n} iko={k.i} kom={k.id} dis={k.dis} bas={() => (k.go(), !k.kal && kapat())} />
  const dort = kutuMu(gor, gorunum.o[gor])
  const secim = dort && k.val && (k.id === 'boyut' || k.id === 'web/gercek' || k.secili) ? k.val : undefined
  // öndeki uygulamanın açık olan sayfası: ızgarada yazı değil renk söyler
  const acikSayfa = kisa && !!k.val && anaGrup(k) === 'ic'
  const son = kisa && k.on !== undefined ? k.on && <Ico n="check" s={20} /> : k.on !== undefined ? <span className={'sw' + (k.on ? ' on' : '')} /> : k.secenek && k.secili ? <Ico n="check" s={20} /> : k.ekran && !kisa ? <Ico n="chevron-right" s={20} /> : null
  return (
    <Satir
      n={secim ?? (((kisa || (oz && OZ_AD.has(k.id))) && k.kn) || k.n)}
      iko={k.i}
      resim={k.resim}
      deger={secim || acikSayfa ? undefined : k.val}
      kom={k.id}
      on={acikSayfa || (dort && (!!k.on || !!k.secili))}
      dis={k.dis}
      hep={hep}
      acik={acik}
      son={dort ? undefined : son}
      cls={(k.secenek ? ' icte' : '') + (k.grup === AYAR && !kisa ? ' kb-ays' : '') + (k.sil ? ' sil' : '')}
      bas={() => {
        k.go()
        if (k.secenek) secince()
        else if (!k.kal && !k.ekran) kapat()
      }}
    />
  )
}

/** Temaların örnek renkleri: basınca o seçilir */
export function Ornekler({ n, l }: { n: string; l: Komut[] }) {
  const secince = useContext(SecinceKip)
  return (
    <div className="kb-secenek" role="radiogroup" aria-label={n}>
      {l.map((k) => (
        <button key={k.id} className={'kb-renk' + (k.secili ? ' on' : '')} role="radio" aria-checked={!!k.secili} aria-label={k.n} disabled={!!k.dis} onClick={() => (k.go(), secince())}>
          <i className={ornekSinif(k.id)} />
        </button>
      ))}
    </div>
  )
}

/** Açılan şeyler, bölümün görünümüyle: satırlar ya da ikonlar. `~` ile başlayan kimlik geçicidir, kısayol almaz. */
export function OgeListe({ id, l, kapat, ek, logo, yalin, imi }: { /** başka bir kısmın kabında duruyorsa ilk öğesi kısmın yerini söyler (Panel.tsx data-yer) */ imi?: string; /** kabı çağıran çizer (Gorunum) */ yalin?: boolean; /** siteler kendi logosuyla */ logo?: boolean; id: string; l: Komut[]; kapat: () => void; /** sağ tıkta o listenin kendi işleri */ ek?: (k: Komut) => MenuOge[] }) {
  const ogeMenu = useOgeMenu(kapat)
  const kb = useKabuk()
  const gor = useGor(id)
  const kutu = kutuMu(gor, kb.gorunum.o[gor])
  const renkli = logo && kutu && kb.gorunum.o[gor].zIkon === 'renk'
  const komId = (k: Komut) => (k.id.startsWith('~') ? undefined : k.id)
  // menünün içinde bir yer açan (Yeni pencere) menüyü kapatmaz
  const onde = useContext(OndeKip)
  const ac = (k: Komut) => {
    ;((onde && k.burada) || k.go)()
    if (!k.ekran) kapat()
  }
  const oge = kutu
    ? l.map((k, i) => (
          <button key={k.id} data-yer={i ? undefined : imi} className={'pi' + (k.secili || k.val === 'Öndeki' ? ' on' : '') + (k.acikta ? ' acikta' : '')} data-kom={komId(k)} onClick={() => ac(k)} onContextMenu={(e) => ogeMenu(e, k, ek?.(k))} aria-label={k.acikta ? `${k.n}, açık` : k.n}>
            <span className="tl">{renkli && <span className="kb-zemin" aria-hidden><KomIko k={k} /></span>}{k.resim ? <img className="uyg-ik" src={k.resim} width={48} height={48} alt="" draggable={false} /> : logo ? <KomIko k={k} /> : <Ico n={k.i} s={20} />}</span>
            <span className="uyg-ad">{k.n}</span>
          </button>
      ))
    : l.map((k, i) => <Satir key={k.id} n={k.n} iko={logo ? <KomIko k={k} /> : k.i} resim={k.resim} cls={k.acikta ? ' acikta' : ''} deger={gor === 'l' ? k.val : undefined} on={k.secili || (gor !== 'l' && k.val === 'Öndeki')} kom={komId(k)} ic={gor === 'l' && k.ic} bas={() => ac(k)} sar={{ onContextMenu: (e) => ogeMenu(e, k, ek?.(k)), ...(imi && !i && { 'data-yer': imi }) }} />)
  return yalin ? oge : <Gorunum id={id}>{oge}</Gorunum>
}
