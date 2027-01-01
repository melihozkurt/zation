// KİLİT: "Şifre iste" açık olan alana girince şeridin yerinde bu durur. Kilidi Mac açar (parmak izi, yoksa bilgisayarın şifresi).
import { useCallback, useEffect, useRef, useState } from 'react'
import { Ico } from './Ico.tsx'
import type { Alan } from './model.ts'
import { useSerit } from './ortam.ts'
import { kilitSor } from './yerli.ts'

export function Kilit({ alan, sor }: { alan: Alan; /** kilitliyken bir şey açılmak istendikçe artar: şifre kendiliğinden sorulur */ sor: number }) {
  const { d } = useSerit()
  const [not, setNot] = useState('')
  const soruluyor = useRef(false)
  const { id } = alan
  const ac = useCallback(async () => {
    if (soruluyor.current) return
    soruluyor.current = true
    const h = await kilitSor()
    soruluyor.current = false
    setNot(h)
    d(h ? { t: 'kilitVazgec' } : { t: 'kilitAc', id })
  }, [d, id])
  useEffect(() => {
    if (sor) void ac()
  }, [sor, ac])
  return (
    <div className="kilit" role="group" aria-label={`${alan.ad} kilitli`}>
      <Ico n="lock" s={36} />
      <b>{alan.ad}</b>
      <button className="cam" autoFocus onClick={() => void ac()}>
        Kilidi aç
      </button>
      <span role="status">{not}</span>
    </div>
  )
}
