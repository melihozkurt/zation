// KOYU CAM hazır görünümdür. Yeni kurulumda ve bu sürüme ilk geçişte bir kez kurulur; sonra kullanıcının seçtiği kalır.
// Kayıtlar okunmadan önce çalışması gerekir: durum.ts ve ayar.ts en başta bunu alır.
const ANAHTAR = 'zation-koyucam'
try {
  if (typeof localStorage !== 'undefined' && !localStorage.getItem(ANAHTAR)) {
    const ayar = JSON.parse(localStorage.getItem('zation-ayar') || '{}') as Record<string, unknown>
    localStorage.setItem('zation-ayar', JSON.stringify({ ...ayar, mod: 'dark' }))
    localStorage.setItem('zation-arka', 'akis')
    localStorage.setItem('zation-malzeme', 'cam')
    localStorage.setItem(ANAHTAR, '1')
  }
} catch {
  /* saklanamıyorsa açık temayla açılır */
}
export {}
