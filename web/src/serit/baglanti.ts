// Yeni pencerede açılacak bağlantılar (sitenin yeni sekme istediği, sohbetin içindeki): ayara göre Zation'da ya da varsayılan tarayıcıda.
import { bagNere } from './bagyer.ts'
import { kabukSimdi } from './kabuk.ts'
import type { Action } from './model.ts'
import { disAc, masaustu } from './yerli.ts'

/** Gizli pencereden çıkan bağlantı hep Zation'da kalır: dışarıda geçmişe yazılırdı */
export function bagAc(url: string, d: (a: Action) => void, ek: { gizli?: boolean; profil?: string | null } = {}): void {
  if (ek.gizli || bagNere(url, kabukSimdi()) === 'ic') return d({ t: 'web', url, ...ek })
  if (masaustu) disAc(url)
  else window.open(url, '_blank', 'noopener')
}
