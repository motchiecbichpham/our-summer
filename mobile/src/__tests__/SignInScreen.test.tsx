import { fireEvent, render, screen, waitFor } from '@testing-library/react-native'
import * as SecureStore from 'expo-secure-store'

import SignInScreen from '../app/sign-in'
import { SessionProvider } from '../auth/SessionProvider'
import { I18nProvider } from '../i18n/I18nProvider'

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
)
jest.mock('expo-localization', () => ({ getLocales: () => [{ languageCode: 'en' }] }))

const mockReplace = jest.fn()
let mockParams: Record<string, string> = {}
jest.mock('expo-router', () => ({
  useLocalSearchParams: () => mockParams,
  useRouter: () => ({ replace: mockReplace }),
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

const mount = async () => {
  await render(
    <I18nProvider>
      <SessionProvider>
        <SignInScreen />
      </SessionProvider>
    </I18nProvider>,
  )
  await screen.findByText('Welcome back')
}

beforeEach(() => {
  store.__reset()
  mockReplace.mockReset()
  mockParams = {}
  fetchMock.mockReset()
  global.fetch = fetchMock as unknown as typeof fetch
  process.env.EXPO_PUBLIC_API_URL = 'http://api.test:3001'
})

describe('SignInScreen', () => {
  it('keeps the mode tabs below the status bar and Dynamic Island (top safe area)', async () => {
    await mount()
    const frame = screen.getByTestId('signin-screen')
    expect(frame.props.edges).toMatchObject({ top: 'additive', left: 'additive', right: 'additive' })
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
    await render(
      <I18nProvider>
        <SessionProvider>
          <SignInScreen />
        </SessionProvider>
      </I18nProvider>,
    )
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
})
