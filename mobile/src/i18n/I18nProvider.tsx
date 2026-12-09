import AsyncStorage from '@react-native-async-storage/async-storage'
import { getLocales } from 'expo-localization'
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'

import { isLangCode, translatorFor, type LangCode } from '../shared'
import { I18nContext } from './context'

export const LANG_STORAGE_KEY = 'os_lang'

type Props = {
  children: ReactNode
  /** The signed-in user's preferred language; when set it wins over the stored and device language. */
  userLang?: LangCode | null
}

async function storedOrDeviceLang(): Promise<LangCode> {
  try {
    const saved = await AsyncStorage.getItem(LANG_STORAGE_KEY)
    if (isLangCode(saved)) return saved
  } catch {
    // Storage unavailable: fall through to the device language.
  }
  const device = getLocales()[0]?.languageCode
  return isLangCode(device) ? device : 'en'
}

export function I18nProvider({ children, userLang }: Props) {
  const [lang, setLangState] = useState<LangCode>(userLang ?? 'en')

  const explicitRef = useRef(false)

  useEffect(() => {
    if (userLang) {
      setLangState(userLang)
      return
    }
    let cancelled = false
    void storedOrDeviceLang().then((next) => {
      if (!cancelled && !explicitRef.current) setLangState(next)
    })
    return () => {
      cancelled = true
    }
  }, [userLang])

  const setLang = useCallback(async (next: LangCode) => {
    explicitRef.current = true
    setLangState(next)
    try {
      await AsyncStorage.setItem(LANG_STORAGE_KEY, next)
    } catch {
      // The choice still applies for this session if it cannot be saved.
    }
  }, [])

  const value = useMemo(() => ({ lang, t: translatorFor(lang), setLang }), [lang, setLang])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}
