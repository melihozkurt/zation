// SOHBETİN ŞİRKETLERİ: Claude, ChatGPT, Gemini. Modelleri, anahtarın alındığı yer ve gelen akışın okunması. Saf modül: testte denenir; isteği sohbet.ts yapar.

export type Sirket = 'claude' | 'gpt' | 'gemini'
/** ad · anahtarın alındığı sayfa · anahtarı eklenince seçilen model */
export const SIRKET: Record<Sirket, { ad: string; al: string; ilk: string }> = {
  claude: { ad: 'Claude', al: 'https://platform.claude.com/settings/keys', ilk: 'claude-opus-5-6' },
  gpt: { ad: 'ChatGPT', al: 'https://platform.openai.com/settings/organization/api-keys', ilk: 'gpt-6.2-sol' },
  gemini: { ad: 'Gemini', al: 'https://aistudio.google.com/apikey', ilk: 'gemini-helium' },
}
export const SIRKETLER = Object.keys(SIRKET) as Sirket[]
export const SOHBET_MODEL: { id: string; ad: string; s: Sirket }[] = [
  { id: 'claude-opus-5-6', ad: 'Opus 5.6', s: 'claude' },
  { id: 'claude-sonnet-5-6', ad: 'Sonnet 5.6', s: 'claude' },
  { id: 'claude-haiku-5-5', ad: 'Haiku 5.5', s: 'claude' },
  { id: 'gpt-6.3-astra', ad: 'GPT-6.3 Astra', s: 'gpt' },
  { id: 'gpt-6.2-sol', ad: 'GPT-6.2 Sol', s: 'gpt' },
  { id: 'gpt-6-luna', ad: 'GPT-6 Luna', s: 'gpt' },
  { id: 'gemini-4-carbon', ad: 'Gemini Carbon', s: 'gemini' },
  { id: 'gemini-helium', ad: 'Gemini Helium', s: 'gemini' },
]
/** Listede yalnız anahtarı olan şirketlerin modelleri durur; hiç anahtar yoksa Claude'unkiler */
export const modeller = (anahtarli: Sirket[]): typeof SOHBET_MODEL => SOHBET_MODEL.filter((m) => (anahtarli.length ? anahtarli : ['claude']).includes(m.s))
/** Seçili model; anahtarı silindiyse kalan şirketin ilk seçilecek modeli */
export const modelOf = (id: string, anahtarli: Sirket[]): (typeof SOHBET_MODEL)[number] => {
  const l = modeller(anahtarli)
  return l.find((m) => m.id === id) ?? l.find((m) => m.id === SIRKET[m.s].ilk) ?? l[0]
}

/** Akıştan gelen: yazı · bitti (sorunsuz) · neden durdu */
export type Gelen = { metin?: string; son?: true; hata?: string }
const RET = (s: Sirket) => `${SIRKET[s].ad} bu soruyu yanıtlamadı.`
export const UZUN = 'Cevap çok uzundu, burada kesildi.'
export const YARIM = 'Cevap yarıda kaldı.'
const nesne = (x: unknown): Record<string, unknown> => (x && typeof x === 'object' ? (x as Record<string, unknown>) : {})
const yazi = (x: unknown): string => (typeof x === 'string' ? x : '')

/** OpenAI Responses akışının bir olayı */
export function gptOku(x: unknown): Gelen {
  const e = nesne(x)
  const cevap = nesne(e.response)
  switch (e.type) {
    case 'response.output_text.delta':
    case 'response.refusal.delta':
      return { metin: yazi(e.delta) }
    case 'response.completed':
      return { son: true }
    case 'response.incomplete': {
      const neden = nesne(cevap.incomplete_details).reason
      return { hata: neden === 'max_output_tokens' ? UZUN : neden === 'content_filter' ? RET('gpt') : YARIM }
    }
    case 'response.failed':
      return { hata: `ChatGPT hata verdi: ${yazi(nesne(cevap.error).message) || YARIM}` }
    case 'error':
      return { hata: `ChatGPT hata verdi: ${yazi(e.message) || YARIM}` }
  }
  return {}
}
/** Gemini generateContent akışının bir parçası. Düşünce parçaları (thought) gösterilmez */
export function geminiOku(x: unknown): Gelen {
  const e = nesne(x)
  if (e.error) return { hata: `Gemini hata verdi: ${yazi(nesne(e.error).message) || YARIM}` }
  if (nesne(e.promptFeedback).blockReason) return { hata: RET('gemini') }
  const aday = nesne(Array.isArray(e.candidates) ? e.candidates[0] : undefined)
  const parca = nesne(aday.content).parts
  const metin = (Array.isArray(parca) ? parca : []).map(nesne).filter((p) => !p.thought).map((p) => yazi(p.text)).join('')
  const son = aday.finishReason
  return {
    ...(metin && { metin }),
    ...(son === 'STOP' ? { son: true as const } : son === 'MAX_TOKENS' ? { hata: UZUN } : ['SAFETY', 'RECITATION', 'BLOCKLIST', 'PROHIBITED_CONTENT', 'SPII'].includes(son as string) ? { hata: RET('gemini') } : son ? { hata: YARIM } : {}),
  }
}
/** Akıştan biriken yazıyı olaylara böler; yarım kalan satır sonraki parçayı bekler */
export function sseBol(birikmis: string): { olay: unknown[]; kalan: string } {
  const l = birikmis.split(/\r?\n/)
  const kalan = l.pop() ?? ''
  return {
    kalan,
    olay: l.flatMap((x) => {
      if (!x.startsWith('data:')) return []
      try {
        return [JSON.parse(x.slice(5)) as unknown]
      } catch {
        // [DONE] ve boş satırlar
        return []
      }
    }),
  }
}

type Istek = { url: string; baslik: Record<string, string>; govde: unknown; oku: (x: unknown) => Gelen }
type Soz = { role: 'user' | 'assistant'; content: string }
/** Claude dışındakilerin isteği; Claude'unki kendi paketiyle gider (sohbet.ts) */
export const istek = (s: Exclude<Sirket, 'claude'>, model: string, anahtar: string, sistem: string, l: Soz[]): Istek =>
  s === 'gpt'
    ? {
        url: 'https://api.openai.com/v1/responses',
        baslik: { authorization: `Bearer ${anahtar}` },
        // store: konuşma orada saklanmasın
        govde: { model, instructions: sistem, input: l, stream: true, store: false },
        oku: gptOku,
      }
    : {
        url: `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse`,
        // anahtar adrese yazılmaz: adres kayıtlara düşebilir
        baslik: { 'x-goog-api-key': anahtar },
        govde: { systemInstruction: { parts: [{ text: sistem }] }, contents: l.map((x) => ({ role: x.role === 'user' ? 'user' : 'model', parts: [{ text: x.content }] })) },
        oku: geminiOku,
      }

/** İstek kabul edilmediyse nedeni, kullanıcının anlayacağı dille */
export function hataYaz(s: Sirket, kod: number, govde: unknown): string {
  const e = nesne(nesne(Array.isArray(govde) ? govde[0] : govde).error)
  const m = yazi(e.message)
  if (kod === 401 || (kod === 400 && /api key/i.test(m))) return 'API anahtarı geçersiz. Yeni alındıysa bir dakika bekleyip yeniden dene.'
  if (kod === 403 || kod === 404) return 'Bu anahtar seçili modeli kullanamıyor.'
  if (kod === 429) return /exhausted|limit_exceeded|quota/i.test(`${yazi(e.code)} ${m}`) ? 'Anahtarın hesabında kullanım sınırı ya da bakiye dolmuş.' : 'Çok hızlı sorduk. Biraz bekleyip yeniden dene.'
  return `${SIRKET[s].ad} hata verdi (${kod})${m ? `: ${m}` : ''}`
}
