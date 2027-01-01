// Pano: şeritteki bir parça. Üstünde başlık çubuğu yok: boyut, gizle ve kapat üst çubukta ve sekme listesinde,
// geri/ileri ve adres üst çubukta. Aynı işler sekmeye sağ tıkla da yapılır.
import { memo, type CSSProperties, type MouseEvent } from 'react'
import { FIRMS } from './data.ts'
import { Body } from './Body.tsx'
import { Ico } from './Ico.tsx'
import { WI, WN, YAPIS_AD, YAPIS_IC, info, type Bol, type Pane } from './model.ts'
import { boylar } from './kabuk.ts'
import { SAYFA_OLAYI } from './ayar.ts'
import { useSerit } from './ortam.ts'
import { useEtiket } from './durum.ts'
import { yapisEylem } from './yerli.ts'

// boyut düğmesi bu boylar arasında döner

export const PaneView = memo(function PaneView({ p, on, bol }: { p: Pane; on: boolean; bol?: Bol['yon'] }) {
  const f = FIRMS[p.fm]
  // pano kendi alanının rengini taşır
  const style = {
    '--acc': f.c,
    '--on': f.on,
    width: p.w === 'c' ? p.px : undefined,
  } as CSSProperties
  return (
    <section className={`pane w${p.w}${on ? ' act' : ''}${p.yapis && !bol ? ' yapis-' + p.yapis : ''}${p.gizli ? ' gizli' : ''}${p.okuma ? ' okuma' : ''}`} data-id={p.id} style={style}>
      <Etiket p={p} bol={bol} />
      <div className="pb" style={p.zoom !== 1 ? { zoom: p.zoom } : undefined}>
        <Body p={p} />
      </div>
      <div className="rzp" data-rz={p.id} aria-label="Sürükleyerek genişliği ayarla" />
    </section>
  )
})

/** Bölme: iki sekme tek kutuda, yan yana ya da alt alta. Kutunun genişliği ilk sekmenin boyutudur;
 *  aradaki çizgi sürüklenince oran değişir (surukle.ts), kenardaki tutamaç kutunun genişliğini değiştirir. */
export const BolmeView = memo(function BolmeView({ x, a, b, act }: { x: Bol; a: Pane; b: Pane; act: string | null }) {
  const style = { '--o1': x.o, '--o2': 1 - x.o, width: a.w === 'c' ? a.px : undefined } as CSSProperties
  // büyütülen yarı kutuyu doldurur; ötekine geçilince o görünür
  const tek = !x.buyuk ? '' : (act === a.id || act === b.id ? act : x.buyuk) === b.id ? ' tek-b' : ' tek-a'
  return (
    <div className={`bolme ${x.yon}${tek} w${a.w}${a.yapis ? ' yapis-' + a.yapis : ''}`} data-id={a.id} data-ids={`${a.id} ${b.id}`} style={style}>
      <PaneView p={a} on={act === a.id} bol={x.yon} />
      <div className="bolme-ay" data-bolme-ay={a.id} role="separator" aria-orientation={x.yon === 'yan' ? 'vertical' : 'horizontal'} aria-label="Sürükleyerek iki yarının oranını değiştir" />
      <PaneView p={b} on={act === b.id} bol={x.yon} />
      <div className="rzp" data-rz={a.id} aria-label="Sürükleyerek genişliği ayarla" />
    </div>
  )
})

/** Şerit ve Izgara'da panonun üst kenarında iki cam parça: solda ad, sağda boyut ve kapat. Fareyle gelince çıkar.
 *  Ada basınca (ya da sağ tıklayınca) üst çubuktaki sayfa menüsünün aynısı adın altında açılır. */
function Etiket({ p, bol }: { p: Pane; bol?: Bol['yon'] }) {
  const { d } = useSerit()
  const ayar = useEtiket()
  const x = info(p)
  const uygulama = p.kind === 'tool' || p.kind === 'proj'
  const MENU_AD = { '': 'Menüyü daralt', dar: 'Menüyü gizle', gizli: 'Menüyü aç' } as const
  const boy = boylar()
  const i = boy.indexOf(p.w)
  const git = (n: number) => d({ t: 'ws', id: p.id, w: boy[n] })
  const menu = (e: MouseEvent<HTMLElement>) => {
    e.preventDefault()
    d({ t: 'seen', id: p.id })
    const r = e.currentTarget.getBoundingClientRect()
    window.dispatchEvent(new CustomEvent(SAYFA_OLAYI, { detail: { x: r.left, y: r.bottom + 6 } }))
  }
  return (
    <>
      {/* panonun üstündeki ince şerit: fare buraya gelince etiket çıkar */}
      <div className="etkz" aria-hidden />
      <div className="etk">
        {ayar.ad && <button className="etk-ad" data-ac onClick={menu} onContextMenu={menu} aria-label={`${x.n} sayfa menüsü`}>
          <span className="n">
            <Ico n={x.i} s={18} />
            <span>{x.n}</span>
          </span>
        </button>}
        <div className="etk-dg">
        {/* uygulamanın sol menüsü: açık → dar → gizli */}
        {uygulama && (
          <button onClick={() => d({ t: 'menu', id: p.id })} aria-label={`${x.n}: ${MENU_AD[p.menu ?? '']}`}>
            <Ico n={p.menu ? 'panel-left-dar' : 'panel-left'} s={18} />
          </button>
        )}
        {/* sabitle: kayarken solda ya da sağda durur */}
        <button className={'etk-yon' + (p.yapis ? ' on' : '')} onClick={() => d(yapisEylem(p.id))} aria-label={YAPIS_AD[p.yapis ?? '']} aria-pressed={!!p.yapis}>
          <Ico n={YAPIS_IC[p.yapis ?? '']} s={18} />
        </button>
        {/* bölme, basıldıkça: altına yeni sekme → yan yana → bölmeyi kaldır */}
        <button
          className="etk-yon"
          onClick={() => d(bol === 'yan' ? { t: 'ayir', id: p.id } : { t: 'bol', id: p.id, yon: bol ? 'yan' : 'alt' })}
          aria-label={!bol ? 'Yandakiyle alt alta' : bol === 'alt' ? 'Yan yana diz' : 'Bölmeyi kaldır'}
        >
          <Ico n={!bol ? 'bol-alt' : bol === 'alt' ? 'bol-yan' : 'bol-yok'} s={18} />
        </button>
        {/* boyut: üst çubuktaki düğmenin aynısı, basıldıkça Dar → Yarım → Geniş */}
        {ayar.boyut && <button className="etk-boy" onClick={() => git((i + 1) % boy.length)} aria-label={`${x.n} boyutu: ${WN[p.w]}`}>
          <Ico n={WI[p.w]} s={18} />
        </button>}
        {ayar.kapat && !p.pin && (
          <button onClick={() => d({ t: 'close', id: p.id })} aria-label={`${x.n} kapat`}>
            <Ico n="x" s={18} />
          </button>
        )}
        </div>
      </div>
    </>
  )
}
