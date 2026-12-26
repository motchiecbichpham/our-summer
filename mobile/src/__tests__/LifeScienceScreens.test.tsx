import { act, fireEvent, screen, testRouter, waitFor, within } from 'expo-router/testing-library'
import { router } from 'expo-router'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { Text } from 'react-native'

import { useI18n } from '../i18n/useI18n'
import { installFakeApi, json, student, type Routes } from '../testing/fakeApi'
import {
  courseList,
  howASeedGrows,
  howYourHeartPumps,
  seedDetail,
  whereAnimalsLive,
} from '../testing/lifeScienceFixtures'
import { openApp, resetSecureStore, storeToken } from '../testing/renderApp'

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
)
jest.mock('expo-localization', () => ({ getLocales: () => [{ languageCode: 'en' }] }))

const LIST = 'GET /api/life-science-courses'
const DETAIL = 'GET /api/life-science-courses/how-a-seed-grows'
const SERVER_ERROR = json(500, { error: { code: 'internal', message: 'boom', details: [] } })

const open = async (url: string, routes: Routes, stubs = {}) => {
  await storeToken()
  const fetchMock = installFakeApi({ 'GET /api/auth/me': json(200, { user: student() }), ...routes })
  await openApp(url, stubs)
  return fetchMock
}

const urlsOf = (fetchMock: jest.Mock, path: string) =>
  fetchMock.mock.calls.map(([url]) => String(url)).filter((url) => url.includes(path))

// A language switched in one test is stored; start each test from the device language.
beforeEach(async () => {
  resetSecureStore()
  await AsyncStorage.clear()
})

describe('Life Science list', () => {
  it('renders the API items', async () => {
    const fetchMock = await open('/life-science', {
      [LIST]: json(200, courseList([howASeedGrows, whereAnimalsLive, howYourHeartPumps])),
    })

    expect(await screen.findByText('How a seed grows')).toBeTruthy()
    expect(screen.getByText('Where animals live')).toBeTruthy()
    expect(screen.getByText('3 courses')).toBeTruthy()
    expect(screen.getByText('Plants')).toBeTruthy()
    expect(screen.getByText('Human body')).toBeTruthy()
    expect(screen.getAllByText('4 lessons · 20 min')).toHaveLength(2)
    expect(screen.getByText('Primary · ★★☆')).toBeTruthy()
    expect(screen.getByLabelText(howASeedGrows.coverImage.alt)).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Show more' })).toBeNull()
    const url = urlsOf(fetchMock, '/api/life-science-courses')[0]
    expect(url).toContain('page=1')
    expect(url).toContain('pageSize=12')
    expect(url).toContain('lang=en')
  })

  it('shows the empty state when the list is empty', async () => {
    await open('/life-science', { [LIST]: json(200, courseList([], 1, 0, 0)) })
    expect(await screen.findByText('No courses yet. Check back soon!')).toBeTruthy()
  })

  it('shows the error state with retry when the request fails', async () => {
    let failing = true
    await open('/life-science', {
      [LIST]: () => (failing ? SERVER_ERROR : json(200, courseList([howASeedGrows]))),
    })
    expect(await screen.findByText("We couldn't load the courses.")).toBeTruthy()

    failing = false
    await fireEvent.press(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByText('How a seed grows')).toBeTruthy()
  })

  it('says the app is unreachable when offline', async () => {
    await open('/life-science', { [LIST]: 'offline' })
    expect(await screen.findByText("Can't reach Our Summer. Check your connection and try again.")).toBeTruthy()
  })

  it('shows more courses by loading the next page', async () => {
    let calls = 0
    const fetchMock = await open('/life-science', {
      [LIST]: () => {
        calls += 1
        return calls === 1
          ? json(200, courseList([howASeedGrows, whereAnimalsLive], 1, 2, 3))
          : json(200, courseList([howYourHeartPumps], 2, 2, 3))
      },
    })
    expect(await screen.findByText('How a seed grows')).toBeTruthy()
    expect(screen.queryByText('How your heart pumps')).toBeNull()

    await fireEvent.press(screen.getByRole('button', { name: 'Show more' }))

    expect(await screen.findByText('How your heart pumps')).toBeTruthy()
    expect(screen.getByText('How a seed grows')).toBeTruthy()
    expect(urlsOf(fetchMock, '/api/life-science-courses')[1]).toContain('page=2')
    expect(screen.queryByRole('button', { name: 'Show more' })).toBeNull()
  })

  it('fetches the next page once when Show more is pressed twice in the same tick', async () => {
    let calls = 0
    const fetchMock = await open('/life-science', {
      [LIST]: () => {
        calls += 1
        return calls === 1
          ? json(200, courseList([howASeedGrows, whereAnimalsLive], 1, 2, 3))
          : json(200, courseList([howYourHeartPumps], 2, 2, 3))
      },
    })
    await screen.findByText('How a seed grows')
    const button = screen.getByRole('button', { name: 'Show more' })

    await act(async () => {
      fireEvent.press(button)
      fireEvent.press(button)
    })

    expect(await screen.findByText('How your heart pumps')).toBeTruthy()
    expect(screen.getAllByText('How your heart pumps')).toHaveLength(1)
    expect(urlsOf(fetchMock, '/api/life-science-courses').filter((url) => url.includes('page=2'))).toHaveLength(1)
  })

  it('keeps the loaded courses and offers a retry when the next page fails', async () => {
    let calls = 0
    await open('/life-science', {
      [LIST]: () => {
        calls += 1
        if (calls === 1) return json(200, courseList([howASeedGrows], 1, 2, 2))
        return calls === 2 ? SERVER_ERROR : json(200, courseList([whereAnimalsLive], 2, 2, 2))
      },
    })
    await screen.findByText('How a seed grows')
    await fireEvent.press(screen.getByRole('button', { name: 'Show more' }))
    expect(await screen.findByText("We couldn't load the courses.")).toBeTruthy()
    expect(screen.getByText('How a seed grows')).toBeTruthy()

    await fireEvent.press(screen.getByRole('button', { name: 'Show more' }))
    expect(await screen.findByText('Where animals live')).toBeTruthy()
  })

  it('refetches with the new lang after a language switch', async () => {
    const SwitchLanguage = () => {
      const { setLang } = useI18n()
      return <Text onPress={() => void setLang('fr')}>Switch to French</Text>
    }
    const fetchMock = await open(
      '/life-science',
      { [LIST]: json(200, courseList([howASeedGrows])) },
      { '(tabs)/profile/index': SwitchLanguage },
    )
    await screen.findByText('How a seed grows')
    expect(urlsOf(fetchMock, '/api/life-science-courses').at(-1)).toContain('lang=en')

    // The Learn tab stays mounted under another tab, so the list reacts to the new language.
    await testRouter.navigate('/profile')
    await fireEvent.press(await screen.findByText('Switch to French'))

    await waitFor(() => expect(urlsOf(fetchMock, '/api/life-science-courses').at(-1)).toContain('lang=fr'))
  })

  it('opens a course from its card', async () => {
    await open('/life-science', {
      [LIST]: json(200, courseList([howASeedGrows])),
      [DETAIL]: json(200, seedDetail()),
    })
    await fireEvent.press(await screen.findByRole('link', { name: /How a seed grows/ }))

    expect(await screen.findByText('What you\'ll learn')).toBeTruthy()
    expect(screen).toHavePathname('/life-science/how-a-seed-grows')
  })
})

describe('Life Science course', () => {
  it('shows the header, the meta line and the lessons in order, with no links or buttons in the list', async () => {
    const fetchMock = await open('/life-science/how-a-seed-grows', { [DETAIL]: json(200, seedDetail()) })

    expect(await screen.findByRole('heading', { name: 'How a seed grows' })).toBeTruthy()
    expect(screen.getByText('Plants')).toBeTruthy()
    expect(screen.getByText('20 min · 4 lessons · Primary · ★☆☆')).toBeTruthy()
    expect(screen.getByLabelText(howASeedGrows.coverImage.alt)).toBeTruthy()
    const lessons = screen.getAllByTestId('lesson-title').map((title) => title.props.children)
    expect(lessons).toEqual([
      'What is inside a seed',
      'Water wakes the seed up',
      'Roots go down, the shoot goes up',
      'Leaves make food from sunlight',
    ])
    expect(screen.getByText('Lessons are coming soon.')).toBeTruthy()
    expect(screen.queryByRole('link', { name: 'What is inside a seed' })).toBeNull()
    expect(screen.queryByRole('button', { name: /start/i })).toBeNull()
    expect(urlsOf(fetchMock, '/api/life-science-courses/how-a-seed-grows')[0]).toContain('lang=en')
  })

  it('shows not found for an unknown course', async () => {
    await open('/life-science/no-such-course', {
      'GET /api/life-science-courses/no-such-course': json(404, { error: { code: 'not_found', message: 'Course not found', details: [] } }),
    })
    expect(await screen.findByText("We couldn't find this course.")).toBeTruthy()
  })

  it('shows the error state and retries', async () => {
    let failing = true
    await open('/life-science/how-a-seed-grows', { [DETAIL]: () => (failing ? SERVER_ERROR : json(200, seedDetail())) })
    expect(await screen.findByText("We couldn't load the course.")).toBeTruthy()

    failing = false
    await fireEvent.press(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('heading', { name: 'How a seed grows' })).toBeTruthy()
  })

  it('goes back to the list', async () => {
    await open('/life-science', {
      [DETAIL]: json(200, seedDetail()),
      [LIST]: json(200, courseList([howASeedGrows])),
    })
    await act(async () => router.push('/life-science/how-a-seed-grows'))
    await screen.findByRole('heading', { name: 'How a seed grows' })
    // The fixed bar above the content: back, then the course's title.
    expect(within(screen.getByTestId('screen-header')).getByText('How a seed grows')).toBeTruthy()
    await fireEvent.press(screen.getByRole('link', { name: 'Back' }))

    expect(await screen.findByText('1 course')).toBeTruthy()
    expect(screen).toHavePathname('/life-science')
  })

  it('refetches with the new lang after a language switch', async () => {
    const SwitchLanguage = () => {
      const { setLang } = useI18n()
      return <Text onPress={() => void setLang('fr')}>Switch to French</Text>
    }
    const fetchMock = await open(
      '/life-science/how-a-seed-grows',
      { [DETAIL]: json(200, seedDetail()) },
      { '(tabs)/profile/index': SwitchLanguage },
    )
    await screen.findByRole('heading', { name: 'How a seed grows' })
    // The router keeps the open course's slug as a param on the other tab's URL.
    await testRouter.navigate('/profile?slug=how-a-seed-grows')
    await fireEvent.press(await screen.findByText('Switch to French'))

    await waitFor(() => expect(urlsOf(fetchMock, '/api/life-science-courses/how-a-seed-grows').at(-1)).toContain('lang=fr'))
  })
})
