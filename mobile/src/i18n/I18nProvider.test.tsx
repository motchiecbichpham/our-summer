import AsyncStorage from '@react-native-async-storage/async-storage'
import { act, render, screen, waitFor } from '@testing-library/react-native'
import { getLocales } from 'expo-localization'
import { Text } from 'react-native'

import { I18nProvider } from './I18nProvider'
import { useI18n } from './useI18n'
import { en, fr, vi } from '../shared'

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
)
jest.mock('expo-localization', () => ({ getLocales: jest.fn() }))

const mockLocales = getLocales as jest.Mock

let setLangFromTree: (lang: 'en' | 'fr' | 'vi') => Promise<void>

function Probe() {
  const { lang, t, setLang } = useI18n()
  setLangFromTree = setLang
  return (
    <>
      <Text testID="lang">{lang}</Text>
      <Text testID="name">{t('mobile.appName')}</Text>
    </>
  )
}

const renderProvider = (userLang?: 'en' | 'fr' | 'vi' | null) =>
  render(
    <I18nProvider userLang={userLang}>
      <Probe />
    </I18nProvider>,
  )

describe('I18nProvider', () => {
  beforeEach(async () => {
    await AsyncStorage.clear()
    mockLocales.mockReturnValue([{ languageCode: 'en' }])
  })

  it('picks the device language when supported', async () => {
    mockLocales.mockReturnValue([{ languageCode: 'fr' }])
    await renderProvider()
    await waitFor(() => expect(screen.getByTestId('lang').props.children).toBe('fr'))
    expect(screen.getByTestId('name').props.children).toBe(fr['mobile.appName'])
  })

  it('falls back to en for unsupported device languages', async () => {
    mockLocales.mockReturnValue([{ languageCode: 'de' }])
    await renderProvider()
    await waitFor(() => expect(screen.getByTestId('name').props.children).toBe(en['mobile.appName']))
    expect(screen.getByTestId('lang').props.children).toBe('en')
  })

  it('prefers the stored language over the device language', async () => {
    await AsyncStorage.setItem('os_lang', 'vi')
    mockLocales.mockReturnValue([{ languageCode: 'fr' }])
    await renderProvider()
    await waitFor(() => expect(screen.getByTestId('lang').props.children).toBe('vi'))
  })

  it('lets the userLang prop override the stored language', async () => {
    await AsyncStorage.setItem('os_lang', 'vi')
    await renderProvider('fr')
    await waitFor(() => expect(screen.getByTestId('lang').props.children).toBe('fr'))
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(screen.getByTestId('lang').props.children).toBe('fr')
  })

  it('persists the language and notifies subscribers', async () => {
    await renderProvider()
    await waitFor(() => expect(screen.getByTestId('lang').props.children).toBe('en'))
    await act(async () => {
      await setLangFromTree('vi')
    })
    expect(screen.getByTestId('name').props.children).toBe(vi['mobile.appName'])
    expect(await AsyncStorage.getItem('os_lang')).toBe('vi')
  })

  it('keeps an explicit setLang over a late stored read', async () => {
    let release: (value: string | null) => void = () => {}
    const pending = new Promise<string | null>((resolve) => {
      release = resolve
    })
    jest.spyOn(AsyncStorage, 'getItem').mockReturnValueOnce(pending)
    await renderProvider()
    await act(async () => {
      await setLangFromTree('vi')
    })
    await act(async () => {
      release('fr')
      await pending
    })
    expect(screen.getByTestId('lang').props.children).toBe('vi')
  })
})
