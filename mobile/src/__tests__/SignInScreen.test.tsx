import { fireEvent, render, screen, waitFor, within } from '@testing-library/react-native'
import * as SecureStore from 'expo-secure-store'
import { type ReactNode } from 'react'
import { StyleSheet } from 'react-native'
import { SafeAreaProvider } from 'react-native-safe-area-context'

import SignInScreen from '../app/sign-in'
import { SessionProvider } from '../auth/SessionProvider'
import { I18nProvider } from '../i18n/I18nProvider'

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
)
jest.mock('expo-localization', () => ({ getLocales: () => [{ languageCode: 'en' }] }))

const mockReplace = jest.fn()
const mockBack = jest.fn()
let mockCanGoBack = false
let mockParams: Record<string, string> = {}
jest.mock('expo-router', () => ({
  useLocalSearchParams: () => mockParams,
  useRouter: () => ({ replace: mockReplace, back: mockBack, canGoBack: () => mockCanGoBack }),
  Redirect: ({ href }: { href: string }) => {
    mockReplace(href)
    return null
  },
}))

const store = SecureStore as unknown as { __reset: () => void; __dump: () => Record<string, string> }
const fetchMock = jest.fn()
const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
const user = { id: 1, nickname: 'Mai', email: 'mai@example.com', preferredLang: 'en', isAdmin: false, ageGroup: 'primary' }

// A phone with a status bar 47 pt tall: expo-router gives the app this provider at its root.
const TOP_INSET = 47
const METRICS = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: TOP_INSET, left: 0, right: 0, bottom: 34 } }
const Providers = ({ children }: { children: ReactNode }) => (
  <SafeAreaProvider initialMetrics={METRICS}>
    <I18nProvider>
      <SessionProvider>{children}</SessionProvider>
    </I18nProvider>
  </SafeAreaProvider>
)

const mount = async () => {
  await render(<SignInScreen />, { wrapper: Providers })
  await screen.findByText('Welcome back')
}

beforeEach(() => {
  store.__reset()
  mockReplace.mockReset()
  mockBack.mockReset()
  mockCanGoBack = false
  mockParams = {}
  fetchMock.mockReset()
  global.fetch = fetchMock as unknown as typeof fetch
  process.env.EXPO_PUBLIC_API_URL = 'http://api.test:3001'
})

describe('SignInScreen', () => {
  it('runs the scene under the status bar but keeps Back below it and the Dynamic Island', async () => {
    await mount()
    // The scene starts at the very top; what lies over it starts below the inset.
    expect(StyleSheet.flatten(screen.getByTestId('scene-hero').props.style).paddingTop).toBeGreaterThanOrEqual(TOP_INSET)
    expect(within(screen.getByTestId('scene-hero')).getByRole('link', { name: 'Back' })).toBeTruthy()
  })

  it('shows the field error under the field the API names', async () => {
    await mount()
    fetchMock.mockResolvedValueOnce(
      json(422, { error: { code: 'validation_failed', message: 'Bad', details: [{ field: 'email', message: 'x', code: 'invalid' }] } }),
    )
    await fireEvent.changeText(screen.getByLabelText('Email'), 'mai@example.com')
    await fireEvent.changeText(screen.getByLabelText('Password'), 'secret-pass')
    await fireEvent.press(screen.getByRole('button', { name: 'Sign in →' }))

    const error = await screen.findByTestId('signin-email-error')
    expect(error).toHaveTextContent('Enter an email address like name@example.com.')
    expect(screen.queryByTestId('signin-password-error')).toBeNull()
  })

  it('validates on the device before calling the API', async () => {
    await mount()
    await fireEvent.changeText(screen.getByLabelText('Email'), 'nope')
    await fireEvent.press(screen.getByRole('button', { name: 'Sign in →' }))
    expect(await screen.findByTestId('signin-email-error')).toBeTruthy()
    expect(screen.getByTestId('signin-password-error')).toBeTruthy()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('a wrong password shows a notice and clears the password', async () => {
    await mount()
    fetchMock.mockResolvedValueOnce(json(401, { error: { code: 'unauthorized', message: 'No', details: [] } }))
    await fireEvent.changeText(screen.getByLabelText('Email'), 'mai@example.com')
    await fireEvent.changeText(screen.getByLabelText('Password'), 'secret-pass')
    await fireEvent.press(screen.getByRole('button', { name: 'Sign in →' }))

    expect(await screen.findByText("Couldn't sign you in")).toBeTruthy()
    expect(screen.getByLabelText('Password').props.value).toBe('')
  })

  it('creates an account with the age group and goes to a safe next path', async () => {
    mockParams = { mode: 'sign-up', next: '/experiments/mini-volcano' }
    await render(<SignInScreen />, { wrapper: Providers })
    await screen.findByText('Start your first mission')
    fetchMock.mockResolvedValueOnce(json(201, { user, token: 'tok' }))
    await fireEvent.changeText(screen.getByLabelText('Nickname'), ' Mai ')
    await fireEvent.press(screen.getAllByRole('radio')[0])
    await fireEvent.changeText(screen.getByLabelText('Email'), 'mai@example.com')
    await fireEvent.changeText(screen.getByLabelText('Password'), 'secret-pass')
    await fireEvent.press(screen.getByRole('button', { name: 'Create account →' }))

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/experiments/mini-volcano'))
    const body = JSON.parse(fetchMock.mock.calls[0][1].body)
    expect(body).toMatchObject({ nickname: 'Mai', email: 'mai@example.com', ageGroup: 'primary', lang: 'en' })
    expect(store.__dump()).toEqual({ os_session: 'tok' })
  })

  it('ignores an off-site next path', async () => {
    mockParams = { next: '//evil.example/x' }
    await mount()
    fetchMock.mockResolvedValueOnce(json(200, { user, token: 'tok' }))
    await fireEvent.changeText(screen.getByLabelText('Email'), 'mai@example.com')
    await fireEvent.changeText(screen.getByLabelText('Password'), 'secret-pass')
    await fireEvent.press(screen.getByRole('button', { name: 'Sign in →' }))
    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/'))
  })

  it('shows Pin’s bubble and no mode tabs; the bottom link switches to create account and clears errors (AC-4)', async () => {
    await mount()
    expect(screen.getByText('Hi again!')).toBeTruthy()
    expect(screen.queryByRole('tab')).toBeNull()
    expect(screen.queryByLabelText('Nickname')).toBeNull()
    await fireEvent.press(screen.getByRole('button', { name: 'Sign in →' }))
    expect(await screen.findByTestId('signin-email-error')).toBeTruthy()

    expect(screen.getByText('New here?')).toBeTruthy()
    await fireEvent.press(screen.getByRole('button', { name: 'Create an account' }))

    expect(screen.getByText("Hi, I'm Pin!")).toBeTruthy()
    expect(screen.getByText('Start your first mission')).toBeTruthy()
    expect(screen.getByLabelText('Nickname')).toBeTruthy()
    expect(screen.getAllByRole('radio')).toHaveLength(3)
    expect(screen.queryByTestId('signin-email-error')).toBeNull()
    expect(screen.queryByRole('button', { name: 'Forgot it?' })).toBeNull()

    await fireEvent.press(screen.getByRole('button', { name: 'Sign in' }))
    expect(screen.getByText('Welcome back')).toBeTruthy()
  })

  it('locks the form and says Signing in… while waiting, then opens next (AC-2)', async () => {
    mockParams = { next: '/learn' }
    await mount()
    let answer: (response: Response) => void = () => undefined
    fetchMock.mockReturnValueOnce(new Promise<Response>((resolve) => (answer = resolve)))
    await fireEvent.changeText(screen.getByLabelText('Email'), 'mai@example.com')
    await fireEvent.changeText(screen.getByLabelText('Password'), 'secret-pass')
    await fireEvent.press(screen.getByRole('button', { name: 'Sign in →' }))

    expect(await screen.findByRole('button', { name: 'Signing in…' })).toBeTruthy()
    expect(screen.getByLabelText('Email').props.editable).toBe(false)
    expect(screen.getByLabelText('Password').props.editable).toBe(false)

    answer(json(200, { user, token: 'tok' }))
    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/learn'))
  })

  it('the eye shows and hides the password, named for screen readers', async () => {
    await mount()
    expect(screen.getByLabelText('Password').props.secureTextEntry).toBe(true)
    await fireEvent.press(screen.getByRole('button', { name: 'Show password' }))
    expect(screen.getByLabelText('Password').props.secureTextEntry).toBe(false)
    expect(screen.getByRole('button', { name: 'Hide password' })).toBeTruthy()
  })

  it('Forgot? says password reset is coming soon', async () => {
    await mount()
    expect(screen.queryByText('Coming soon')).toBeNull()
    await fireEvent.press(screen.getByRole('button', { name: 'Forgot it?' }))
    expect(screen.getByText('Coming soon')).toBeTruthy()
  })

  it('Back goes back, or to the start when there is nothing behind', async () => {
    await mount()
    await fireEvent.press(screen.getByRole('link', { name: 'Back' }))
    expect(mockReplace).toHaveBeenCalledWith('/')
    mockCanGoBack = true
    await fireEvent.press(screen.getByRole('link', { name: 'Back' }))
    expect(mockBack).toHaveBeenCalledTimes(1)
  })
})
