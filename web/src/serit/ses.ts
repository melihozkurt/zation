// SES: imlecin olduğu yere sesle yazmak. Mac'te sistemin kendi Dikte'si çağrılır; tarayıcıda tarayıcının konuşma tanıması (Chrome sesi Google'a gönderir, o yüzden gizli alanda çalışmaz).
// Bir kez dinler, susunca yazar. Durumu çubuktaki ad yerinde görünür.
import { useSyncExternalStore } from 'react'
import { invoke } from '@tauri-apps/api/core'
import { masaustu } from './yerli.ts'

type Tanima = { lang: string; start: () => void; abort: () => void; onresult: ((e: { results: { transcript: string }[][] }) => void) | null; onerror: ((e: { error: string }) => void) | null; onend: (() => void) | null }
const w = globalThis as unknown as { SpeechRecognition?: new () => Tanima; webkitSpeechRecognition?: new () => Tanima }
const Tur = w.SpeechRecognition ?? w.webkitSpeechRecognition
export const sesVar: boolean = masaustu || !!Tur

type Durum = { dinliyor: boolean; yazi: string }
let durum: Durum = { dinliyor: false, yazi: '' }
let acik: Tanima | null = null
let sil: ReturnType<typeof setTimeout> | undefined
const dinleyen = new Set<() => void>()
const yaz = (y: Durum) => {
  durum = y
  clearTimeout(sil)
  if (y.yazi && !y.dinliyor) sil = setTimeout(() => yaz({ dinliyor: false, yazi: '' }), 3500)
  dinleyen.forEach((f) => f())
}
export const useSes = (): Durum => useSyncExternalStore((f) => (dinleyen.add(f), () => void dinleyen.delete(f)), () => durum)

const HATA: Record<string, string> = { 'not-allowed': 'Mikrofon izni yok', 'service-not-allowed': 'Ses burada tanınmıyor', network: 'Ses burada tanınmıyor', 'audio-capture': 'Mikrofon bulunamadı', 'no-speech': 'Ses duyulmadı' }
const yazilir = (e: Element | null): e is HTMLElement => e instanceof HTMLElement && e.matches('input:not([type=checkbox],[type=radio],[type=range]),textarea,[contenteditable=true]')

/** İmleç bir yazı alanındaysa oraya, değilse menünün arama alanına yazar. Dinlerken basmak durdurur. */
export function sesleYaz(o: { gizli: boolean; /** arama alanını açar */ ara: () => void }): void {
  if (acik) return acik.abort()
  if (!masaustu && o.gizli) return yaz({ dinliyor: false, yazi: 'Gizli alanda ses kapalı' })
  const simdi = document.activeElement
  if (!yazilir(simdi)) o.ara()
  // menü açılıp alanı odaklanana kadar
  setTimeout(() => {
    const e = yazilir(simdi) ? simdi : document.querySelector<HTMLElement>('.kb-girdi')
    e?.focus({ preventScroll: true })
    if (masaustu) return void invoke('dikte').catch(() => yaz({ dinliyor: false, yazi: 'Dikte açılamadı' }))
    if (!Tur) return yaz({ dinliyor: false, yazi: 'Ses burada tanınmıyor' })
    const t = new Tur()
    t.lang = document.documentElement.lang || 'tr'
    let sonuc = ''
    t.onresult = (x) => {
      const metin = x.results[0]?.[0]?.transcript.trim()
      if (!metin || !e?.isConnected) return
      e.focus({ preventScroll: true })
      document.execCommand('insertText', false, metin)
    }
    t.onerror = (x) => (sonuc = x.error === 'aborted' ? '' : (HATA[x.error] ?? 'Ses alınamadı'))
    t.onend = () => ((acik = null), yaz({ dinliyor: false, yazi: sonuc }))
    acik = t
    yaz({ dinliyor: true, yazi: 'Dinliyor…' })
    try {
      t.start()
    } catch {
      t.onend()
    }
  }, 80)
}
/** Sistemin emoji ve simge penceresi; seçilen imlecin olduğu yere yazılır */
export const emojiAc = (): void => void (masaustu && invoke('emoji').catch(() => yaz({ dinliyor: false, yazi: 'Emoji açılamadı' })))
/** Çubuktaki ad yerinde kısa bir söz */
export const soyle = (yazi: string): void => yaz({ dinliyor: false, yazi })
