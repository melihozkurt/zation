// Yeni açılan pencere klasörünün adı bir kez, listede yerinde sorulur. Klasörü açan söyler, liste çizilince sorar.
let sor = false
export const adSor = (): void => void (sor = true)
export const adSoruldu = (): boolean => {
  const x = sor
  sor = false
  return x
}
