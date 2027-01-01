// Sekmenin ikonu: Mac uygulamasında uygulamanın kendi ikonu, ötekilerde türünün simgesi.
import { useState, type ReactNode } from 'react'
import { Ico } from './Ico.tsx'
import { projeIko } from './bolumler.ts'
import type { Komut } from './komut.ts'
import { info, type Pane } from './model.ts'
import { useUygulamalar } from './uygulamalar.ts'

export function PanoIko({ p, boy, yoksa }: { p: Pane; boy: number; /** uygulama ikonu yoksa çizilecek simge */ yoksa: (ad: string) => ReactNode }) {
  const { liste } = useUygulamalar()
  const ikon = p.kind === 'mac' ? liste.find((x) => x.yol === p.ref)?.ikon : ''
  return ikon ? <img className="pano-iko" src={ikon} width={boy} height={boy} alt="" draggable={false} /> : <>{yoksa(p.kind === 'proj' && p.ref ? projeIko(p.fm, p.ref) : info(p).i)}</>
}

/** Sitenin kendi ikonu (favicon), sitenin kendisinden; yoksa simge. Öndeki açık site ve arama yerleri için istenir; gizli sekmede ve gizli alanda istenmez. */
export function SiteIko({ url, yoksa, boy = 20 }: { url?: string | null; yoksa: ReactNode; boy?: number }) {
  const [olmadi, setOlmadi] = useState(false)
  const kok = url && URL.canParse(url) && /^https?:/.test(url) ? new URL(url).origin : ''
  if (!kok || olmadi) return yoksa
  return <img className="pano-iko" src={kok + '/favicon.ico'} width={boy} height={boy} alt="" draggable={false} referrerPolicy="no-referrer" onError={() => setOlmadi(true)} />
}

/** Çubuktaki kısayolun ikonu: kullanıcının seçtiği, yoksa uygulamanın ya da sitenin kendisi, o da yoksa simgesi. */
export function KomIko({ k, i, logosuz }: { k: Komut; i?: string; /** gizli alanda sitelerin logosu istenmez */ logosuz?: boolean }) {
  if (i) return <Ico n={i} s={20} />
  if (k.resim) return <img className="uyg-ik" src={k.resim} width={20} height={20} alt="" draggable={false} />
  const url = k.oge && !logosuz ? k.ara : undefined
  return <SiteIko key={url} url={url} yoksa={<Ico n={k.i} s={20} />} />
}
