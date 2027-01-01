// Boş pencere: ortada arama ve son kapatılanlar (Bos.tsx). Seçilen bu pencerede açılır. Esc pencereyi iz bırakmadan kapatır (başka pencere varsa).
import { useEffect } from 'react'
import { Bos } from './Bos.tsx'
import { useKomlar } from './komlar.ts'
import type { Pane } from './model.ts'
import { useSerit } from './ortam.ts'

export function Baslangic({ p, mini }: { p: Pane; mini?: boolean }) {
  const { d } = useSerit()
  const kom = useKomlar()

  useEffect(() => {
    if (mini) return
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented || document.querySelector('.pop,.kb-panel')) return
      if (document.querySelector('.pane.act')?.getAttribute('data-id') !== p.id || document.querySelectorAll('.pane').length < 2) return
      d({ t: 'close', id: p.id, iz: false })
    }
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [d, p.id, mini])

  // yazmaya başlayınca öne gelir: seçilen bunun yerine geçsin
  return (
    <div className={'bs' + (mini ? ' mini' : '')} inert={mini} onFocusCapture={() => !mini && d({ t: 'focus', id: p.id })}>
      <Bos kom={kom} gizli={!!p.gizli} />
    </div>
  )
}
