// Route parameters shared by every router.
import { type ContentLang } from '../../types/lang.js'

/** A content slug in a path (`/api/.../:slug`): lowercase words joined by single hyphens. */
export const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/

const LANGS: readonly ContentLang[] = ['en', 'fr', 'vi']

export const LANG_ERROR = `lang must be one of ${LANGS.join(', ')}`

/** `?lang=`: defaults to English when absent; null when invalid. */
export function parseLang(value: unknown): ContentLang | null {
  if (value === undefined) return 'en'
  return typeof value === 'string' && (LANGS as readonly string[]).includes(value)
    ? (value as ContentLang)
    : null
}
