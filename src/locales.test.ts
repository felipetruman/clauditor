import { describe, it, expect } from 'vitest'
import en from './locales/en.json' with { type: 'json' }
import es from './locales/es.json' with { type: 'json' }
import ptBr from './locales/pt-br.json' with { type: 'json' }

const LOCALES: Record<string, Record<string, string>> = { es, 'pt-br': ptBr }

const placeholderRe = /\{(\w+)\}/g
const extract = (s: string): Set<string> => new Set([...s.matchAll(placeholderRe)].map((m) => m[1]))

describe('locales key parity', () => {
  const enKeys = Object.keys(en).sort()

  for (const [locale, messages] of Object.entries(LOCALES)) {
    const localeKeys = Object.keys(messages).sort()

    it(`${locale} has every en key (no missing translations)`, () => {
      const missing = enKeys.filter((k) => !(k in messages))
      expect(missing).toEqual([])
    })

    it(`${locale} has no extra keys not present in en (no dead translations)`, () => {
      const extra = localeKeys.filter((k) => !(k in en))
      expect(extra).toEqual([])
    })

    it(`every ${locale} value is a string`, () => {
      for (const [key, value] of Object.entries(messages)) {
        expect(typeof value, `${locale}.${key}`).toBe('string')
      }
    })

    it(`interpolation placeholders match between en and ${locale}`, () => {
      for (const key of enKeys) {
        const enVars = extract((en as Record<string, string>)[key])
        const localeVars = extract(messages[key])
        expect([...enVars].sort(), `placeholders in "${key}"`).toEqual([...localeVars].sort())
      }
    })
  }
})
