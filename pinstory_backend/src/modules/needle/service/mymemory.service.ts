import { createHash } from 'node:crypto'
import { env } from '../../../config/env.js'
import { AppError } from '../../../utils/appError.js'

type MyMemoryResponse = {
  responseStatus?: number | string
  responseDetails?: string | number
  responseData?: {
    translatedText?: string
    match?: number
    detectedLanguage?: string
  }
  matches?: Array<{
    id?: string | number
    segment?: string
    translation?: string
    source?: string | false
    target?: string
  }>
}

export function hashSourceText(text: string) {
  return createHash('sha256').update(text).digest('hex')
}

function normalizeLang(code: string | null | undefined) {
  if (!code) return null
  return code.trim().toLowerCase().split(/[-_]/)[0] ?? null
}

export async function translateWithMyMemory(
  text: string,
  targetLang: string,
): Promise<{
  translatedText: string
  detectedSourceLang: string | null
  sameLanguage: boolean
}> {
  const trimmed = text.trim()
  if (!trimmed) {
    throw new AppError('Nothing to translate', 400)
  }

  const target = normalizeLang(targetLang) ?? targetLang
  // MyMemory q limiti ~500 byte; mesajlar max 280 char
  const q = trimmed.slice(0, 450)
  const params = new URLSearchParams({
    q,
    langpair: `Autodetect|${target}`,
  })

  if (env.MYMEMORY_EMAIL) {
    params.set('de', env.MYMEMORY_EMAIL)
  }

  const response = await fetch(
    `https://api.mymemory.translated.net/get?${params.toString()}`,
  )

  if (!response.ok) {
    throw new AppError('Translation service unavailable', 502)
  }

  const data = (await response.json()) as MyMemoryResponse
  const status = Number(data.responseStatus)
  const details =
    typeof data.responseDetails === 'string' ? data.responseDetails : ''

  const detectedSourceLang = normalizeLang(
    data.responseData?.detectedLanguage ??
      (typeof data.matches?.[0]?.source === 'string'
        ? data.matches[0].source
        : null),
  )

  // Kaynak dil = hedef dil (MyMemory: PLEASE SELECT TWO DISTINCT LANGUAGES)
  if (
    details.toUpperCase().includes('TWO DISTINCT LANGUAGES') ||
    (detectedSourceLang !== null && detectedSourceLang === target)
  ) {
    return {
      translatedText: trimmed,
      detectedSourceLang: detectedSourceLang ?? target,
      sameLanguage: true,
    }
  }

  if (status !== 200 || !data.responseData?.translatedText) {
    throw new AppError(details || 'Translation failed', 502)
  }

  const translatedText = data.responseData.translatedText.trim()

  return {
    translatedText,
    detectedSourceLang,
    sameLanguage: translatedText === trimmed,
  }
}
