// Menünün elle verilen ölçüsünün sınırları. Saf modül: testte denenir.
export type PanelOlcu = { en: number; boy: number }
/** en az, en çok: en, boy */
export const PANEL_SINIR = { en: [240, 760], boy: [260, 1100] } as const
const arasi = (v: number, a: number, b: number): number => Math.round(Math.max(a, Math.min(v, Math.max(a, b))))
/** pencereye de sığar: yanlarda 16, altta çubuk */
export const olcuSigdir = (o: PanelOlcu, w: number, h: number): PanelOlcu => ({ en: arasi(o.en, PANEL_SINIR.en[0], Math.min(PANEL_SINIR.en[1], w - 32)), boy: arasi(o.boy, PANEL_SINIR.boy[0], Math.min(PANEL_SINIR.boy[1], h - 110)) })
/** Kayıttan: bozuksa hazır boy geçer */
export const panelOlcuOku = (x: unknown): PanelOlcu | undefined => {
  const o = (x ?? {}) as PanelOlcu
  return Number.isFinite(o.en) && Number.isFinite(o.boy) ? olcuSigdir(o, Infinity, Infinity) : undefined
}
