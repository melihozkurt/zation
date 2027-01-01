// MAC UYGULAMALARI: Mac'te kurulu olanların hepsi. Projeler ve araçlar kendi listelerindedir (Sekmeler.tsx).
import { Ico } from './Ico.tsx'
import { kutuMu } from './gorunumler.ts'
import { Gorunum, TusHucre, useGor } from './Liste.tsx'
import { useSerit } from './ortam.ts'
import { masaustu } from './yerli.ts'
import { sonEkle, sonUygulamalar, uygAc, useUygulamalar } from './uygulamalar.ts'
import { kabukYaz, useKabuk } from './kabuk.ts'
import { ekranIste, izinIste, useMac } from './macPencere.ts'

type Oge = { k: string; /** komut kimliği: kısayol verilir */ kom: string; n: string; yer: string; acik: boolean; i?: string; resim?: string; go: () => void }

export function Uygulamalar({ kapat, liste }: { /** eski arayüzde: kendi seçimi */ liste?: boolean; kapat?: () => void }) {
  const kendi = useGor('mac')
  const gor = liste === undefined ? kendi : liste ? 'l' : 'i'
  const { d } = useSerit()
  const u = useUygulamalar()
  const kb = useKabuk()
  const ax = useMac()
  // oturtma açıksa uygulama şeritte bir yuva alır (izin yoksa yuva izni ister); kapalıysa kendi penceresinde açılır
  const oturur = masaustu && kb.acik && kb.yuvala
  const mac: Oge[] = u.liste.map((x) => ({
    k: x.yol,
    kom: 'mac/' + x.yol,
    n: x.ad,
    yer: 'Mac',
    resim: x.ikon,
    acik: u.acik.has(x.yol),
    go: () => {
      // içeride: yuva açılır, uygulamayı yuvanın kendisi başlatır (önce sahneye katılmak gerekir)
      if (oturur) {
        sonEkle(x.yol)
        d({ t: 'mac', yol: x.yol, ad: x.ad })
      }
      else uygAc(x.yol)
      kapat?.()
    },
  }))
  // en son açılanlar en üstte
  const son = sonUygulamalar().map((y) => mac.find((m) => m.k === y)).filter((m): m is Oge => !!m)
  const simge = (o: Oge, b: number) => (o.resim ? <img className="uyg-ik" src={o.resim} width={b} height={b} alt="" draggable={false} /> : <Ico n={o.i ?? 'app-window'} s={20} />)
  const ciz = (l: Oge[]) =>
    !kutuMu(gor, kb.gorunum.o[gor]) ? (
      <Gorunum id="mac" gor={gor}>{l.map((o) => (
        <button key={o.k} data-kom={o.kom} className="pr" onClick={o.go}>
          {simge(o, 24)}
          <span className="n">{o.n}</span>
          {gor === 'l' && <span className="alan">{o.yer}</span>}
          {o.acik && <span className="acik-nokta" aria-label="açık" />}
          <TusHucre id={o.kom} />
        </button>
      ))}</Gorunum>
    ) : (
      <Gorunum id="mac" gor={gor}>
        {l.map((o) => (
          <button key={o.k} data-kom={o.kom} className={'pi' + (o.acik ? ' acik-oge' : '')} onClick={o.go} aria-label={o.n + (o.acik ? ', açık' : '')}>
            <span className="tl">{simge(o, 48)}</span>
            <span className="uyg-ad">{o.n}</span>
          </button>
        ))}
      </Gorunum>
    )
  return (
    <>
      {son.length > 0 && (
        <div className="pks">
          <div className="bbas">
            <span>Son açılanlar</span>
            <i />
          </div>
          {ciz(son)}
        </div>
      )}
      <div className="pks">
        <div className="bbas">
          <span>Hepsi</span>
          <i />
        </div>
        {/* Mac uygulamaları şeritte bir yuvaya otursun mu */}
        {masaustu && kb.acik && (
          <>
            <button
              className="pr"
              aria-pressed={kb.yuvala}
              onClick={() => {
                kabukYaz({ yuvala: !kb.yuvala })
              }}
            >
              <Ico n="app-window" s={20} />
              <span className="n">Uygulamaları şeride oturt</span>
              <span className={'sw' + (kb.yuvala ? ' on' : '')} />
            </button>
            {/* seçmeli: kapalıyken Ekran Kaydı izni ne sorulur ne kullanılır */}
            {kb.yuvala && ax.izin && (
              <button
                className="pr"
                aria-pressed={kb.goruntu}
                onClick={() => {
                  kabukYaz({ goruntu: !kb.goruntu })
                  if (!kb.goruntu) void ekranIste()
                }}
              >
                <Ico n="image" s={20} />
                <span className="n">Kaydırırken görüntü kullan</span>
                <span className="s">Ekran Kaydı izni</span>
                <span className={'sw' + (kb.goruntu ? ' on' : '')} />
              </button>
            )}
            {kb.yuvala && !ax.izin && (
              <button className="pr" onClick={() => void izinIste()}>
                <Ico n="shield-check" s={20} />
                <span className="n">Erişilebilirlik izni gerekli</span>
                <span className="s">Ayarları aç</span>
              </button>
            )}
          </>
        )}
        {mac.length ? ciz(mac) : <div className="note">{!masaustu ? 'Mac uygulamaları masaüstü sürümünde görünür.' : u.hazir ? 'Uygulama bulunamadı.' : 'Uygulamalar okunuyor…'}</div>}
      </div>
    </>
  )
}
