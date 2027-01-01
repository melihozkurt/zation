// İKİLİ: bölünmüş iki pencere tek kısayol olarak saklanır (Hızlı erişim, kendi listelerin). Basınca ikisi de açılır, zaten açıksa bulunur, yine yan yana ya da alt alta gelir.
// Anahtarı iki kısayolun anahtarından yapılır; içindekiler kodlanır, ayraçlarla karışmaz. Saf modül: testte denenir.
export type Yon = 'yan' | 'alt'
export const ikiliKey = (l: string[], yon: Yon): string => `ikili:${yon}:${l.map(encodeURIComponent).join('|')}`
export function ikiliOku(k: string): { yon: Yon; l: string[] } | null {
  const m = /^ikili:(yan|alt):([^|]+)\|([^|]+)$/.exec(k)
  try {
    return m && { yon: m[1] as Yon, l: [decodeURIComponent(m[2]), decodeURIComponent(m[3])] }
  } catch {
    return null
  }
}
