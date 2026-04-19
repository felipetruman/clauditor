import en from './locales/en.json'
import es from './locales/es.json'
import ptBr from './locales/pt-br.json'

type Messages = Record<string, string>

const BUNDLES: Record<string, Messages> = {
  en: en as Messages,
  es: es as Messages,
  'pt-br': ptBr as Messages,
}

let active: Messages = BUNDLES.en

function normalize(code: string | undefined | null): string {
  if (!code) return 'en'
  // Strip encoding suffix (e.g. .UTF-8), normalize separators to hyphens, lowercase
  const normalized = code.toLowerCase().replace(/\..*$/, '').replace(/_/g, '-')
  // Try full compound code first (e.g. 'pt-br'), then base language (e.g. 'pt' → 'pt-br')
  if (BUNDLES[normalized]) return normalized
  const base = normalized.split('-')[0]
  // Find a bundle whose key starts with base (covers pt → pt-br)
  const match = Object.keys(BUNDLES).find((k) => k === base || k.startsWith(`${base}-`))
  return match ?? 'en'
}

export function setLocale(code: string | undefined | null): void {
  active = BUNDLES[normalize(code)]
}

export function initLocaleFromEnv(configLocale?: string): void {
  setLocale(configLocale ?? process.env.LANG ?? 'en')
}

export function t(key: string, params?: Record<string, string | number>): string {
  let str = active[key] ?? (BUNDLES.en as Messages)[key] ?? key
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      str = str.replaceAll(`{${k}}`, String(v))
    }
  }
  return str
}
