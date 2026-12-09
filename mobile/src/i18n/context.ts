import { createContext } from 'react'

import { translatorFor, type LangCode, type Translate } from '../shared'

export type I18nValue = {
  lang: LangCode
  setLang: (lang: LangCode) => Promise<void>
  t: Translate
}

export const I18nContext = createContext<I18nValue>({
  lang: 'en',
  setLang: async () => {},
  t: translatorFor('en'),
})
