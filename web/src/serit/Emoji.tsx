// EMOJİ KISMI: basınca son yazılan yere konur, yazılan bir yer yoksa kopyalanır. Mac'te çubuktaki emoji düğmesi sistemin penceresini açar; bu kısım orada da aranır.
import { Fragment, useState } from 'react'
import { EMOJI } from './emojiler.ts'
import { eslesir } from './esles.ts'
import { yaziKoy } from './sayfa.ts'
import { soyle } from './ses.ts'

const ANAHTAR = 'zation-emoji'
const sonlar = (): string[] => {
  try {
    const l: unknown = JSON.parse(localStorage.getItem(ANAHTAR) || '[]')
    return Array.isArray(l) ? l.filter((x) => typeof x === 'string').slice(0, 16) : []
  } catch {
    return []
  }
}

export function Emoji({ q, kapat }: { /** menünün yazı alanındaki */ q: string; kapat: () => void }) {
  const [son] = useState(sonlar)
  const yaz = q.trim()
  const bas = (e: string) => {
    try {
      localStorage.setItem(ANAHTAR, JSON.stringify([e, ...sonlar().filter((x) => x !== e)].slice(0, 16)))
    } catch {
      /* hatırlanmaz */
    }
    kapat()
    // menü kapanıp odak bırakılınca
    requestAnimationFrame(() => yaziKoy(e) === 'kopyalandi' && soyle(`${e} kopyalandı`))
  }
  const izgara = (l: [string, string][]) => (
    <div className="pig kb-emo">
      {l.map(([e, ad]) => (
        <button key={e} className="pi" aria-label={ad.split(',')[0]} onClick={() => bas(e)}>
          {e}
        </button>
      ))}
    </div>
  )
  const hepsi = EMOJI.flat()
  if (yaz) {
    const l = hepsi.filter(([, ad]) => eslesir(yaz, ad))
    return l.length ? izgara(l) : <div className="kb-not">Emoji bulunamadı</div>
  }
  const parca = [son.flatMap((e) => hepsi.filter((x) => x[0] === e)), ...EMOJI].filter((l) => l.length)
  return parca.map((l, i) => (
    <Fragment key={i}>
      {i > 0 && <div className="kb-cizgi" />}
      {izgara(l)}
    </Fragment>
  ))
}
