// Aramanın bulduğu satırlar.
// Üstünde durulan satır seçilidir: ↩ çalıştırır, ⇧↩ öteki yerde açar (öndeki pencere ya da yeni), ⌘↩ kısayol tuşu verir (kayit.ts).
import { useRef, useState, type KeyboardEvent as Tuslama } from 'react'
import { Ico } from './Ico.tsx'
import type { Komut } from './komut.ts'
import { kayitAc, useKayit } from './kayit.ts'
import { TusHucre } from './Liste.tsx'

export type Sonuc = { /** adın başından bu kadarı yazılandır: o koyu, kalanı soluk */ vurgu?: number; /** satırın sonundaki ok: aramadan yazı alanına koyar */ doldur?: () => void; k: string; grup: string; n: string; sub?: string; i: string; /** web sonucu: hangi arama yerinden (arayer.ts) */ yer?: string; resim?: string; /** komutsa: değeri, anahtarı ve kısayolu gösterilir */ kom?: Komut; /** yazılana uyan seçenek: ilk grup onunkiyse ↩ ilk satırı değil bunu seçer */ uyan?: boolean; burada?: () => void; go: () => void }

/** Şu an çalışmayan komut da listededir (soluk): varlığı görünür, kısayolu verilebilir. */
export const komSonuc = (l: Komut[], calis: (k: Komut) => void): Sonuc[] => l.map((k) => ({ k: 'k' + k.id, grup: k.grup, n: k.n, i: k.i, resim: k.resim, kom: k, burada: k.burada && (() => calis({ ...k, go: k.burada! })), go: () => void (!k.dis && calis(k)) }))

// oxlint-disable-next-line react/only-export-components
export function useSonuclar(ham: Sonuc[], { duzen = false, onde = false }: { /** ↩ öndeki pencereyi değiştirir, ⇧↩ yeni pencerede açar (yoksa tersi) */ onde?: boolean; /** Düzenle açık: basmak çalıştırmaz, tuş verir */ duzen?: boolean } = {}) {
  const sonuclar = onde ? ham.map((x) => (x.burada ? { ...x, go: x.burada, burada: x.go } : x)) : ham
  const [sec, setSec] = useState<number | null>(null)
  const uyan = sonuclar.findIndex((x) => x.uyan)
  const ilk = uyan > 0 && sonuclar[uyan].grup === sonuclar[0].grup ? uyan : 0
  const sel = Math.min(sec ?? ilk, Math.max(0, sonuclar.length - 1))
  const secKom = sonuclar[sel]?.kom
  const kipte = useKayit()
  const kayit = kipte && kipte.bitti === undefined ? kipte : null
  const kisayol = () => secKom && kayitAc(secKom.id)
  const git = (x: Sonuc) => (duzen && x.kom ? kayitAc(x.kom.id) : x.go())
  // okla gezerken seçili satır görünür kalır
  const secYer = useRef<HTMLButtonElement>(null)

  const satir = (i: number) => {
    const x = sonuclar[i]
    return (
      <div key={x.k}>
        {x.grup && (i === 0 || sonuclar[i - 1].grup !== x.grup) && <div className="kb-bas">{x.grup}</div>}
        <div className={x.doldur && 'kb-onsat'}>
        <button ref={i === sel ? secYer : undefined} className={'pr' + (i === sel ? ' sel' : '') } role="option" data-kom={x.kom?.id} aria-selected={i === sel} aria-disabled={x.kom?.dis || undefined} onClick={() => git(x)} onMouseMove={() => i !== sel && !kayit && setSec(i)}>
          {x.resim ? <img className="uyg-ik" src={x.resim} width={24} height={24} alt="" /> : <Ico n={x.i} s={20} />}
          <span className="n">{x.vurgu ? <><span className="kb-vurgu">{x.n.slice(0, x.vurgu)}</span>{x.n.slice(x.vurgu)}</> : x.n}</span>
          {x.kom && <TusHucre id={x.kom.id} hep />}
          {(x.sub ?? x.kom?.val) && <span className="s">{x.sub ?? x.kom?.val}</span>}
          {x.kom?.on !== undefined && <span className={'sw' + (x.kom.on ? ' on' : '')} />}
          {x.kom?.secenek && x.kom.secili && <Ico n="check" s={20} />}
          {x.kom?.ekran && <Ico n="chevron-right" s={20} />}
        </button>
        {x.doldur && (
          <button className="kb-d" tabIndex={-1} aria-label={`${x.n}: yazı alanına koy`} onMouseDown={(e) => e.preventDefault()} onClick={x.doldur}>
            <Ico n="arrow-up-left" s={20} />
          </button>
        )}
        </div>
      </div>
    )
  }
  const liste = (
    <div className={'kb-liste' + (duzen ? ' duzen' : '')} role="listbox">
      {sonuclar.map((_, i) => satir(i))}
      {!sonuclar.length && <div className="kb-bas">Eşleşen yok</div>}
    </div>
  )
  const tusla = (e: Tuslama) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (e.metaKey || e.altKey) return
      e.preventDefault()
      setSec(Math.max(0, Math.min(sonuclar.length - 1, sel + (e.key === 'ArrowDown' ? 1 : -1))))
      requestAnimationFrame(() => secYer.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' }))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (e.metaKey || e.ctrlKey) kisayol()
      else if (e.shiftKey && sonuclar[sel]?.burada) sonuclar[sel].burada()
      else if (sonuclar[sel]) git(sonuclar[sel])
    }
  }
  return { liste, tusla, yer: sonuclar[sel]?.yer, basa: () => setSec(null) }
}
