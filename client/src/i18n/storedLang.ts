import { isLangCode, type LangCode } from './languages'

/** The web app keeps the chosen language in localStorage; kept apart from `languages.ts` so that stays DOM-free. */
export const LANG_STORAGE_KEY = 'our-summer:lang'

export function initialLang(): LangCode {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY)
    if (isLangCode(saved)) return saved
  } catch {
  }
  return 'en'
}
