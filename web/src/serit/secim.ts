// TOPLU SEÇİM: pencereleri seçme ekranı (Secim.tsx) her yerden, istenirse biri seçili gelerek açılır.
let ilk: string[] = []
let acan: (() => void) | undefined
/** Kabuk ekranı nasıl açacağını söyler */
export const secimBagla = (f: () => void): void => void (acan = f)
export const secimAc = (ids: string[] = []): void => ((ilk = ids), acan?.())
/** ekran açılırken seçili gelenler; bir kez okunur */
export const secimIlk = (): string[] => ilk
export const secimBitti = (): void => void (ilk = [])

/** ⇧ ile basınca son basılanla arasındakilerin hepsi seçilir; tek basış açar kapar */
export function secimBas(l: string[], secili: string[], id: string, son?: string): string[] {
  const [a, b] = [son ? l.indexOf(son) : -1, l.indexOf(id)]
  if (a >= 0 && b >= 0 && a !== b) {
    const ara = l.slice(Math.min(a, b), Math.max(a, b) + 1)
    return l.filter((x) => secili.includes(x) || ara.includes(x))
  }
  return secili.includes(id) ? secili.filter((x) => x !== id) : l.filter((x) => x === id || secili.includes(x))
}

/** Aramada yazılan kısım koyu, tamamlanan kısım soluk: adın neresinden bölündüğü; başı uymuyorsa 0 */
export const vurguYeri = (n: string, yazi: string): number => (yazi && n.toLocaleLowerCase('tr').startsWith(yazi.toLocaleLowerCase('tr')) ? yazi.length : 0)
