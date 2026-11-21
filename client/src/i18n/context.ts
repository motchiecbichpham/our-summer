import { createContext, useContext } from 'react'
import { translatorFor, type LangCode, type Translate } from './languages'

export type I18nValue = {
  lang: LangCode
  setLang: (lang: LangCode) => void
  t: Translate
}

export const I18nContext = createContext<I18nValue>({
  lang: 'en',
  setLang: () => {},
  t: translatorFor('en'),
})

/** Current language, a setter and the translate function. */
export function useI18n() {
  return useContext(I18nContext)
}
