import { type Translations } from '../content/shapes.js'
import { type ContentLang } from '../types/caseStudy.js'

export function localize<T extends { translations?: Translations<F> }, F extends string>(
  item: T,
  lang: ContentLang,
  fields: readonly F[],
): Omit<T, 'translations'> {
  const { translations, ...rest } = item
  if (lang === 'en' || !translations) return rest
  const own = translations[lang]
  const result: Record<string, unknown> = rest
  for (const field of fields) {
    const value = own?.[field]
    if (typeof value === 'string') result[field] = value
  }
  return rest
}
