import { act, fireEvent, screen, waitFor, within } from 'expo-router/testing-library'
import AsyncStorage from '@react-native-async-storage/async-storage'

import { homeWith, installFakeApi, json, rainbowMilk, student, type Routes } from '../testing/fakeApi'
import { openApp, resetSecureStore, storeToken } from '../testing/renderApp'
import { type Profile, type PublicUser } from '../shared'

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
)
jest.mock('expo-localization', () => ({ getLocales: () => [{ languageCode: 'en' }] }))

const PROFILE = 'GET /api/profile'
const PATCH = 'PATCH /api/profile'
const PASSWORD = 'POST /api/profile/password'
const DELETE = 'POST /api/profile/delete'
const SERVER_ERROR = json(500, { error: { code: 'internal', message: 'boom', details: [] } })
const CREATED = '2026-11-21T09:00:00.000Z'

const fieldError = (status: number, field: string) =>
  json(status, { error: { code: status === 403 ? 'forbidden' : 'validation_failed', message: 'nope', details: [{ field, message: 'nope', code: 'invalid' }] } })

/** A fake account the routes read and change, so /me follows the profile as on the server. */
function account(changes: Partial<PublicUser> = {}) {
  let user = student(changes)
  const profile = (): Profile => ({ ...user, createdAt: CREATED })
  return {
    me: () => json(200, { user }),
    profile: () => json(200, { profile: profile() }),
    patch: ({ lang, ...rest }: Partial<PublicUser> & { lang?: PublicUser['preferredLang'] }) => {
      user = { ...user, ...rest, ...(lang ? { preferredLang: lang } : {}) }
      return json(200, { profile: profile() })
    },
  }
}

const bodiesOf = (fetchMock: jest.Mock, route: string) =>
  fetchMock.mock.calls
    .filter(([url, init]) => `${init?.method ?? 'GET'} ${String(url).split('?')[0].replace('http://api.test:3001', '')}` === route)
    .map(([, init]) => JSON.parse(String(init?.body)))

const open = async (routes: Routes = {}, changes: Partial<PublicUser> = {}) => {
  await storeToken()
  const acc = account(changes)
  let lastPatch: Partial<PublicUser> & { lang?: PublicUser['preferredLang'] } = {}
  const fetchMock = installFakeApi({
    'GET /api/auth/me': acc.me,
    [PROFILE]: acc.profile,
    [PATCH]: () => acc.patch(lastPatch),
    ...routes,
  })
  // The PATCH route needs the body: read it from the latest call.
  const original = fetchMock.getMockImplementation()
  fetchMock.mockImplementation(async (url: string, init?: RequestInit) => {
    if (init?.method === 'PATCH') lastPatch = JSON.parse(String(init.body))
    return original?.(url, init)
  })
  await openApp('/profile')
  return fetchMock
}

beforeEach(async () => {
  resetSecureStore()
  await AsyncStorage.clear()
})

describe('Profile', () => {
  it('shows the profile: name, member since, private note, email and language', async () => {
    await open()
    expect(await screen.findByText('Member since Nov 21, 2026')).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Mai' })).toBeTruthy()
    expect(screen.getByText('🔒 Only you can see this.')).toBeTruthy()
    expect(screen.getByText('mai@example.com')).toBeTruthy()
    expect(screen.getByText('English')).toBeTruthy()
  })

  it('shows the error state with retry when the profile fails to load', async () => {
    let fail = true
    const acc = account()
    await open({ [PROFILE]: () => (fail ? SERVER_ERROR : acc.profile()) })
    expect(await screen.findByText("We couldn't load your profile.")).toBeTruthy()
    fail = false
    await fireEvent.press(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByText('Member since Nov 21, 2026')).toBeTruthy()
  })

  it('edits the nickname: sends the PATCH, says Saved and shows the new name', async () => {
    const fetchMock = await open()
    await fireEvent.press(await screen.findByRole('button', { name: 'Edit Nickname' }))
    await fireEvent.changeText(screen.getByLabelText('Nickname'), '  Minh ')
    await fireEvent.press(screen.getByRole('button', { name: 'Save' }))

    expect(await screen.findByText('✓ Saved')).toBeTruthy()
    expect(bodiesOf(fetchMock, PATCH)).toEqual([{ nickname: 'Minh' }])
    expect(screen.getByRole('heading', { name: 'Minh' })).toBeTruthy()
  })

  it('checks the nickname before sending, with the sign-in rules', async () => {
    const fetchMock = await open()
    await fireEvent.press(await screen.findByRole('button', { name: 'Edit Nickname' }))
    await fireEvent.changeText(screen.getByLabelText('Nickname'), '   ')
    await fireEvent.press(screen.getByRole('button', { name: 'Save' }))

    expect(within(screen.getByTestId('field-nickname')).getByText('Enter a nickname.')).toBeTruthy()
    expect(bodiesOf(fetchMock, PATCH)).toEqual([])
  })

  it('Cancel closes the form and keeps the old value', async () => {
    await open()
    await fireEvent.press(await screen.findByRole('button', { name: 'Edit Nickname' }))
    await fireEvent.changeText(screen.getByLabelText('Nickname'), 'Minh')
    await fireEvent.press(screen.getByRole('button', { name: 'Cancel' }))
    expect(screen.queryByLabelText('Nickname')).toBeNull()
    expect(screen.getByRole('heading', { name: 'Mai' })).toBeTruthy()
  })

  it('changes the password; a wrong current password shows under that field', async () => {
    let wrong = true
    const acc = account()
    const fetchMock = await open({ [PASSWORD]: () => (wrong ? fieldError(403, 'currentPassword') : acc.profile()) })
    await fireEvent.press(await screen.findByRole('button', { name: 'Edit Password' }))
    await fireEvent.changeText(screen.getByLabelText('Current password'), 'old-secret')
    await fireEvent.changeText(screen.getByLabelText('New password'), 'new-secret-1')
    await fireEvent.press(screen.getByRole('button', { name: 'Save' }))

    expect(await within(screen.getByTestId('field-currentPassword')).findByText("That password isn't right.")).toBeTruthy()

    wrong = false
    await fireEvent.press(screen.getByRole('button', { name: 'Save' }))
    expect(await screen.findByText("✓ Password changed. You've been signed out on your other devices.")).toBeTruthy()
    expect(bodiesOf(fetchMock, PASSWORD)).toEqual([
      { currentPassword: 'old-secret', newPassword: 'new-secret-1' },
      { currentPassword: 'old-secret', newPassword: 'new-secret-1' },
    ])
  })

  it('checks the new password length before sending', async () => {
    const fetchMock = await open()
    await fireEvent.press(await screen.findByRole('button', { name: 'Edit Password' }))
    await fireEvent.changeText(screen.getByLabelText('Current password'), 'old-secret')
    await fireEvent.changeText(screen.getByLabelText('New password'), 'short')
    await fireEvent.press(screen.getByRole('button', { name: 'Save' }))
    expect(within(screen.getByTestId('field-newPassword')).getByText('Use at least 8 characters.')).toBeTruthy()
    expect(bodiesOf(fetchMock, PASSWORD)).toEqual([])
  })

  it('changing the language saves it on the profile and switches the app', async () => {
    const fetchMock = await open()
    await fireEvent.press(await screen.findByRole('button', { name: 'Edit Language' }))
    await fireEvent.press(screen.getByRole('radio', { name: 'Français' }))
    await fireEvent.press(screen.getByRole('button', { name: 'Save' }))

    expect(await screen.findByText('Mes infos')).toBeTruthy()
    expect(bodiesOf(fetchMock, PATCH)).toEqual([{ lang: 'fr' }])
    expect(await AsyncStorage.getItem('os_lang')).toBe('fr')
  })

  it('sign-out ends the session and leaves for sign-in', async () => {
    const fetchMock = await open({ 'POST /api/auth/sign-out': json(204) })
    await fireEvent.press(await screen.findByRole('button', { name: 'Sign out' }))
    expect(await screen.findByText('Sign-in screen')).toBeTruthy()
    expect(bodiesOf(fetchMock, 'POST /api/auth/sign-out')).toHaveLength(1)
  })

  it('deleting the account asks for the password in the app, then lands on Start with the message', async () => {
    let wrong = true
    const fetchMock = await open({ [DELETE]: () => (wrong ? fieldError(403, 'password') : json(204)) })
    await fireEvent.press(await screen.findByRole('button', { name: 'Delete my account' }))
    expect(screen.getByText('Delete your account?')).toBeTruthy()

    await fireEvent.press(screen.getByRole('button', { name: 'Cancel' }))
    expect(screen.queryByText('Delete your account?')).toBeNull()

    await fireEvent.press(screen.getByRole('button', { name: 'Delete my account' }))
    await fireEvent.changeText(screen.getByLabelText('Password'), 'secret-pass')
    await fireEvent.press(screen.getByRole('button', { name: 'Delete my account' }))
    expect(await within(screen.getByTestId('field-password')).findByText("That password isn't right.")).toBeTruthy()

    wrong = false
    await fireEvent.press(screen.getByRole('button', { name: 'Delete my account' }))
    expect(await screen.findByText('Your account has been deleted.')).toBeTruthy()
    expect(screen.getByText('Science you can touch, this summer.')).toBeTruthy()
    expect(bodiesOf(fetchMock, DELETE)).toEqual([{ password: 'secret-pass' }, { password: 'secret-pass' }])
  })

  it('Take the tour runs the coach marks on Home again', async () => {
    const fetchMock = await open({ 'GET /api/home': json(200, homeWith(rainbowMilk())), 'POST /api/profile/tour': json(200, { profile: {} }) })
    await fireEvent.press(await screen.findByRole('button', { name: 'Take the tour' }))
    expect(await screen.findByText('Your first mission')).toBeTruthy()
    await fireEvent.press(screen.getByRole('button', { name: 'Skip' }))
    await waitFor(() => expect(bodiesOf(fetchMock, 'POST /api/profile/tour')).toHaveLength(1))
    expect(screen.queryByText('Your first mission')).toBeNull()
  })

  it('profile never shows admin controls for an admin user', async () => {
    const fetchMock = await open({}, { isAdmin: true })
    await screen.findByText('Member since Nov 21, 2026')
    await act(async () => {})

    expect(screen.queryByText(/admin/i)).toBeNull()
    expect(screen.queryAllByRole('link').filter((el) => /admin|new|edit content/i.test(String(el.props.accessibilityLabel ?? '')))).toEqual([])
    const buttons = screen.queryAllByRole('button').map((el) => String(el.props.accessibilityLabel ?? ''))
    expect(buttons.filter((name) => /admin|new |create|publish/i.test(name))).toEqual([])
    expect(fetchMock.mock.calls.some(([url]) => String(url).includes('/api/admin'))).toBe(false)
  })
})
