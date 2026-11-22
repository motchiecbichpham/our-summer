import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { I18nContext } from './context'
import { initialLang, LANG_STORAGE_KEY, translatorFor, type LangCode } from './languages'

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<LangCode>(initialLang)

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const value = useMemo(
    () => ({
      lang,
      t: translatorFor(lang),
      setLang: (next: LangCode) => {
        setLangState(next)
        try {
          localStorage.setItem(LANG_STORAGE_KEY, next)
        } catch {
        }
      },
    }),
    [lang],
  )

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}
