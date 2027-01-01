// SOHBETİN YAZI ALANI: solda sorunun kime gideceği, ortada soru, sağda mikrofon ve gönder. Yazı bir satıra sığmayınca yukarı büyür: yazı üstte bütün genişlikte, düğmeler altında (Shift Enter yeni satır).
// Sohbet seçiliyse cevap bu pencerededir (sohbet.ts). Bir yapay zekâ sitesi seçiliyse soru o sitede, yeni pencerede açılır; oturum kullanıcınındır. Sitenin sesli kipi dışarıdan başlatılamaz: penceresi açılır.
import { useLayoutEffect, useRef, useState } from 'react'
import { SOHBET_YER, YZ_KONUSUR, araLogo, araUrl, yzHazir, yzlerOf } from './arayer.ts'
import { Ico } from './Ico.tsx'
import { useKabuk } from './kabuk.ts'
import { useKomlar } from './komlar.ts'
import { useSerit } from './ortam.ts'
import { SiteIko } from './PanoIko.tsx'
import { sesVar, soyle, useSes } from './ses.ts'
import { dur, kopruAl, sor, soruTasi, taslak, yzModeller } from './sohbet.ts'

/** bir satırın boyu ve kaydırmadan önce en çok kaç satır */
const SATIR = 24
const EN_COK = 8

export function SohbetGir({ id, akiyor }: { id: string; akiyor: boolean }) {
  const { d, menu } = useSerit()
  const kb = useKabuk()
  const kom = useKomlar()
  const ses = useSes()
  const alan = useRef<HTMLTextAreaElement>(null)
  const [yazi, setYazi] = useState(() => taslak.get(id) ?? '')
  const yaz = (y: string) => {
    setYazi(y)
    if (y) taslak.set(id, y)
    else taslak.delete(id)
  }
  const burada = kb.yzYer === SOHBET_YER
  const yzler = yzlerOf(kb.yzler)
  const x = burada ? { id: SOHBET_YER, ad: 'Sohbet' } : yzHazir(kb.yzYer, yzler)
  const modeller = yzModeller(kb)
  const q = yazi.trim()
  const dursun = burada && akiyor
  const gonder = () => {
    if (!q || dursun) return
    if (burada) sor(d, q, id)
    else {
      const y = yzHazir(x.id, yzler)
      soruTasi(y, q)
      d({ t: 'yerine', kind: 'web', ref: araUrl(y, q), yeni: true })
    }
    yaz('')
  }
  // boyu yazıya göre. Bir kez büyüyünce yazı silinene kadar öyle kalır: satır başı değiştikçe düğmeler oynamaz
  useLayoutEffect(() => {
    const e = alan.current
    const kutu = e?.parentElement
    if (!e || !kutu) return
    if (!yazi) kutu.classList.remove('cok')
    // boşken tek satır: pencere açılırken dardır, ipucu yazısı alt satırlara taşıp alanı uzatmasın
    if (!yazi) {
      e.style.height = `${SATIR}px`
      return
    }
    e.style.height = '0'
    if (e.scrollHeight > SATIR * 1.5) kutu.classList.add('cok')
    e.style.height = `${Math.min(e.scrollHeight, SATIR * EN_COK)}px`
    return () => kutu.classList.remove('cok')
  }, [yazi])
  const odak = () => alan.current?.focus({ preventScroll: true })
  return (
    <div className="sb-gir">
      <button
        className="kb-d"
        aria-label={`Model: ${modeller.find((m) => m.secili)?.ad ?? x.ad}`}
        aria-haspopup="menu"
        onClick={(e) => {
          const { adres } = kopruAl()
          menu(e, {
            t: 'liste',
            dugme: (e.currentTarget.parentElement ?? e.currentTarget).getBoundingClientRect(),
            l: [
              ...modeller.map((m) => ({ i: m.site ? 'globe' : 'message-circle', url: m.site ? araLogo(m.id, yzler) : undefined, n: m.ad, secili: m.secili, go: () => (m.sec(), odak()) })),
              ...(adres ? [null, { i: 'globe', n: 'Önceki sayfanın bağlantısını ekle', go: () => (yaz(q ? `${q} ${adres}` : `${adres} `), odak()) }] : []),
            ],
          })
        }}
      >
        {burada ? <Ico n="message-circle" s={20} /> : <SiteIko key={x.id} url={araLogo(x.id, yzler)} yoksa={<Ico n="sparkles" s={20} />} />}
      </button>
      <textarea
        ref={alan}
        rows={1}
        className="sb-yazi"
        value={yazi}
        placeholder={burada ? 'Mesaj yaz' : `Sor: ${x.ad}`}
        aria-label={burada ? 'Mesaj yaz' : `${x.ad}: soru yaz`}
        autoComplete="off"
        onChange={(e) => yaz(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault()
            gonder()
          }
        }}
      />
      {/* imleç yazı alanında kalır: söylenen oraya yazılır */}
      <button className={'kb-d' + (ses.dinliyor ? ' on' : '')} disabled={!sesVar} onMouseDown={(e) => e.preventDefault()} onClick={() => (odak(), kom.find((k) => k.id === 'ses')?.go())} aria-label="Sesle yaz" aria-pressed={ses.dinliyor}>
        <Ico n="mic" s={20} />
      </button>
      {!dursun && !q && YZ_KONUSUR.includes(x.id) ? (
        <button className="kb-d" onClick={() => (kopruAl().pencere?.(x.id), soyle('Sesi sitede başlat'))} aria-label={`Konuş: ${x.ad} penceresini aç`}>
          <Ico n="audio-lines" s={20} />
        </button>
      ) : dursun ? (
        <button className="kb-d" onClick={() => dur(id)} aria-label="Cevabı durdur">
          <Ico n="square" s={20} />
        </button>
      ) : (
        <button className="kb-d" disabled={!q} onClick={gonder} aria-label="Gönder">
          <Ico n="arrow-up" s={20} />
        </button>
      )}
    </div>
  )
}
