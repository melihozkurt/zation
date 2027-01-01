// Yeni pencerede açılacak bağlantı nereye gider. Saf modül: testte denenir.
export type BagYer = 'ic' | 'dis'
/** bilgisayarda çalışan sunucu: geliştirilen site */
export const yerelMi = (url: string): boolean => /^https?:\/\/(localhost|127(\.\d+){3}|0\.0\.0\.0|\[::1\]|[^/:?#]+\.(localhost|local|test))([:/?#]|$)/i.test(url)
export const bagNere = (url: string, kb: { bagYer: BagYer; yerelYer: BagYer }): BagYer => (!/^https?:/i.test(url) ? 'ic' : yerelMi(url) ? kb.yerelYer : kb.bagYer)
