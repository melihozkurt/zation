// SIRA: yan yana ikonların kullanıcı sırası (alanların yanındaki işlevler, Aç'taki yerler, Yap'taki gruplar).

/** kayit: kullanıcının sırası; onda olmayan doğal komşusunun ardına girer, bilinmeyen düşer. */
export function menuSira(dogal: string[], kayit: string[]): string[] {
  const o = [...new Set(kayit)].filter((id) => dogal.includes(id))
  dogal.forEach((id, i) => {
    if (!o.includes(id)) o.splice(i ? o.indexOf(dogal[i - 1]) + 1 : 0, 0, id)
  })
  return o
}
export function menuTasi(sira: string[], id: string, yere: string | undefined): string[] {
  const yer = yere ? sira.indexOf(yere) : -1
  if (yer < 0 || yere === id || !sira.includes(id)) return sira
  const y = sira.filter((x) => x !== id)
  y.splice(yer, 0, id)
  return y
}
