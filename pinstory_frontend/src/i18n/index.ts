import type { Locale, MessageKey, Messages } from './types'
import { en } from './locales/en'
import { tr } from './locales/tr'

export const LOCALES: Locale[] = ['tr', 'en']

export const messagesByLocale: Record<Locale, Messages> = {
  tr,
  en,
}

const STORAGE_KEY = 'pinstory_locale'

export function detectLocale(): Locale {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored === 'tr' || stored === 'en') return stored
  } catch {
    // ignore
  }

  const language = navigator.language || navigator.languages?.[0] || 'en'
  return language.toLowerCase().startsWith('tr') ? 'tr' : 'en'
}

export function persistLocale(locale: Locale) {
  try {
    localStorage.setItem(STORAGE_KEY, locale)
  } catch {
    // ignore
  }
}

export function translate(
  locale: Locale,
  key: MessageKey,
  vars?: Record<string, string | number>,
): string {
  let text = messagesByLocale[locale][key] ?? messagesByLocale.en[key] ?? key
  if (vars) {
    for (const [name, value] of Object.entries(vars)) {
      text = text.replaceAll(`{${name}}`, String(value))
    }
  }
  return text
}
