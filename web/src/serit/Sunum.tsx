// SUNUM EKRANI: arka plan, ortada çerçeve. Kenarından ya da köşesinden çekilir, iki yanı birden oynar; çift tıklayınca ekranı doldurur, bir daha tıklayınca Yatay'a döner.
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import { Canli } from './canli/Canli.tsx'
import { ILK_SUNUM, TAM, boySec, cerceveBoy, cerceveCek, type Cerceve } from './sunum.ts'
import { sunumSimdi, sunumYaz, useSunum, zeminOku, zeminYaz } from './sunumOlay.ts'
import { arayuzYakin } from './yerli.ts'

const KENAR = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]] as const
const IZIN = 'fullscreen; autoplay; microphone; camera; geolocation; clipboard-read; clipboard-write; encrypted-media; picture-in-picture'

export function Sunum() {
  const { c, zemin } = useSunum()
  const [ekran, setEkran] = useState<[number, number]>(() => [innerWidth, innerHeight])
  const [cekilen, setCekilen] = useState<{ x: number; y: number; c: Cerceve } | null>(null)
  const ic = useRef<HTMLIFrameElement>(null)
  // arayüzün yakınlığı çerçevenin içinde uygulanır
  useLayoutEffect(() => arayuzYakin(1), [])
  useLayoutEffect(() => {
    if (zemin.mod) document.documentElement.dataset.mod = zemin.mod
  }, [zemin.mod])
  useEffect(() => {
    const boy = () => setEkran([innerWidth, innerHeight])
    // içeride tema değişince arka plan da değişir
    const tema = () => setTimeout(() => ic.current?.contentDocument && zeminYaz(zeminOku(ic.current.contentDocument)), 50)
    window.addEventListener('resize', boy)
    window.addEventListener('storage', tema)
    return () => {
      window.removeEventListener('resize', boy)
      window.removeEventListener('storage', tema)
    }
  }, [])
  const { w, h, iw, ih } = cerceveBoy(ekran, c)
  const dolu = c.en === 1 && c.boy === 1
  const odak = () => ic.current?.contentWindow?.focus()
  const tut = (e: PointerEvent<HTMLElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    setCekilen({ x: e.clientX, y: e.clientY, c: { en: w / ekran[0], boy: h / ekran[1], olcek: c.olcek } })
  }
  const birak = () => (setCekilen(null), odak())
  return (
    <div className={'app sunum ' + zemin.sinif + (cekilen ? ' cekiliyor' : '') + (dolu ? ' dolu' : '')}>
      <div className="zemin" aria-hidden><Canli arka={zemin.sinif.replace('arka-', '')} /></div>
      <div className="sunum-kap" style={{ width: w, height: h }}>
        <iframe ref={ic} title="Zation" src="?sunum" allow={IZIN} onLoad={odak} style={{ width: iw, height: ih, transform: `scale(${w / iw},${h / ih})` }} />
        {KENAR.map(([x, y]) => (
          <span
            key={`${x}${y}`}
            className={'sunum-tut' + (x && y ? ' kose' : x ? ' yan' : ' dik')}
            data-x={x}
            data-y={y}
            onPointerDown={tut}
            onPointerMove={(e) => cekilen && !e.buttons ? birak() : cekilen && (e.clientX !== cekilen.x || e.clientY !== cekilen.y) && sunumYaz({ sec: '', c: cerceveCek(ekran, cekilen.c, [x, y], e.clientX - cekilen.x, e.clientY - cekilen.y) })}
            onPointerUp={birak}
            onPointerCancel={birak}
            onLostPointerCapture={() => setCekilen(null)}
            onDoubleClick={() => sunumYaz(boySec(sunumSimdi(), dolu ? ILK_SUNUM.sec : TAM))}
          />
        ))}
      </div>
    </div>
  )
}
