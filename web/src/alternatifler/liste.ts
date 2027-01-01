// ALTERNATİFLER: denenen başka düzenler. Her biri kendi klasöründedir; seçilmedikçe yüklenmez ve asıl arayüzde izi olmaz.
/** kimlik (klasörün adı), menüdeki adı, yapan, ikonu */
export const ALTERNATIFLER: [id: string, ad: string, yapan: string, i: string][] = [['sag-panel', 'Sağ panel', 'ChatGPT', 'panel-right']]
/** '' asıl arayüzdür */
export const alternatifOku = (x: unknown): string => (ALTERNATIFLER.some(([id]) => id === x) ? (x as string) : '')
