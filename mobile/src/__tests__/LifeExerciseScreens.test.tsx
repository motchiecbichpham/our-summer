import AsyncStorage from '@react-native-async-storage/async-storage'
import { fireEvent, screen, waitFor } from 'expo-router/testing-library'
import { Linking } from 'react-native'

import { type LifeScienceExerciseDetail } from '../shared'
import { installFakeApi, json, student, type Routes } from '../testing/fakeApi'
import { courseList, howASeedGrows } from '../testing/lifeScienceFixtures'
import { openApp, resetSecureStore, storeToken } from '../testing/renderApp'

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
)
jest.mock('expo-localization', () => ({ getLocales: () => [{ languageCode: 'en' }] }))

const LIST = 'GET /api/life-science-exercises'
const DETAIL = 'GET /api/life-science-exercises/who-am-i'

// Seeded exercise 11 (docs/life-science/exercises/exercises-03-08.json).
const whoAmI: LifeScienceExerciseDetail = {
  id: 11,
  slug: 'who-am-i',
  name: 'Who am I?',
  task: 'I have eight legs, but I do not spin a web to catch food. I hide in a flower that matches my colour. Who am I: a moth, a crab spider or a bullfrog?',
  coverImage: { url: '/api/life-science-exercises/who-am-i/images/cover', alt: 'A large yellow flower with a question mark above it and two eyes peeking out' },
  topic: 'animals',
  ageRange: '6-8',
  difficulty: 2,
  kind: 'riddle',
  durationMinutes: null,
  answer: 'A crab spider.',
  questions: [
    { type: 'text', prompt: 'Who am I? Write my name.', accept: ['crab spider'] },
    // From seeded exercise 7, to have both kinds of question.
    { type: 'choice', prompt: 'What does the plant need?', options: ['Sunlight', 'A sock', 'Water', 'A spoon'], correct: [0, 2] },
  ],
  credit: {
    title: 'Where Am I?',
    people: 'written by Priya Venkatesh, illustrated by Karthikeyan S., published by Pratham Books on StoryWeaver, © Pratham Books, 2018',
    licence: 'CC BY 4.0',
    licenceUrl: 'https://creativecommons.org/licenses/by/4.0/',
    sourceUrl: 'https://freekidsbooks.org/wp-content/uploads/2019/10/Where-am-i-Pratham-FKB_stories.pdf',
    adapted: true,
  },
}

const page = (items: LifeScienceExerciseDetail[], total = items.length) => ({ items, page: 1, pageSize: 12, total, totalPages: Math.ceil(total / 12) })

const open = async (url: string, routes: Routes) => {
  await storeToken()
  const fetchMock = installFakeApi({ 'GET /api/auth/me': json(200, { user: student() }), ...routes })
  await openApp(url)
  return fetchMock
}

const listUrls = (fetchMock: jest.Mock) => fetchMock.mock.calls.map(([url]) => String(url)).filter((url) => url.includes('/api/life-science-exercises?'))

beforeEach(async () => {
  resetSecureStore()
  await AsyncStorage.clear()
})

describe('Life Science exercises', () => {
  it('opens from the Exercises tab and shows each card with its cover, category, age and difficulty', async () => {
    await open('/life-science', {
      'GET /api/life-science-courses': json(200, courseList([howASeedGrows])),
      [LIST]: json(200, page([whoAmI])),
    })
    await fireEvent.press(await screen.findByRole('radio', { name: 'Exercises' }))

    expect(await screen.findByText('Who am I?')).toBeTruthy()
    expect(screen).toHavePathname('/life-science/exercises')
    expect(screen.getByText('1 exercise')).toBeTruthy()
    expect(screen.getByText('Animals')).toBeTruthy()
    expect(screen.getByText('Ages 6–8 · Intermediate')).toBeTruthy()
    expect(screen.getByLabelText(whoAmI.coverImage.alt)).toBeTruthy()
  })

  it('asks the server for one age range', async () => {
    const fetchMock = await open('/life-science/exercises', { [LIST]: (url) => json(200, page(url.includes('age=3-5') ? [] : [whoAmI])) })
    await screen.findByText('Who am I?')
    expect(listUrls(fetchMock)[0]).not.toMatch(/[?&]age=/)

    await fireEvent.press(screen.getByRole('radio', { name: 'Ages 3–5' }))
    expect(await screen.findByText('No exercises for this age yet.')).toBeTruthy()
    await waitFor(() => expect(listUrls(fetchMock).at(-1)).toContain('age=3-5'))
  })

  it('shows the error state when the list fails', async () => {
    await open('/life-science/exercises', { [LIST]: json(500, { error: { code: 'internal', message: 'boom', details: [] } }) })
    expect(await screen.findByText("We couldn't load the exercises.")).toBeTruthy()
  })

  it('hides the answer until it is asked for, and links to the credit', async () => {
    const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined)
    await open('/life-science/exercises/who-am-i', { [DETAIL]: json(200, whoAmI) })

    expect(await screen.findByText(whoAmI.task)).toBeTruthy()
    expect(screen.queryByText('A crab spider.')).toBeNull()
    await fireEvent.press(screen.getByRole('button', { name: 'Show the answer' }))
    expect(screen.getByText('A crab spider.')).toBeTruthy()

    expect(screen.getByText(/^Adapted from "Where Am I\?", written by Priya Venkatesh/)).toBeTruthy()
    await fireEvent.press(screen.getByRole('link', { name: 'Licence: CC BY 4.0' }))
    expect(openURL).toHaveBeenCalledWith(whoAmI.credit.licenceUrl)
  })

  it('checks typed and picked answers, and opens the answer once all are right', async () => {
    await open('/life-science/exercises/who-am-i', { [DETAIL]: json(200, whoAmI) })
    const field = await screen.findByLabelText('Who am I? Write my name.')
    expect(screen.getByRole('button', { name: 'Check my answers' })).toBeDisabled()

    await fireEvent.changeText(field, 'a moth')
    await fireEvent.press(screen.getByRole('checkbox', { name: 'Sunlight' }))
    await fireEvent.press(screen.getByRole('checkbox', { name: 'Water' }))
    await fireEvent.press(screen.getByRole('button', { name: 'Check my answers' }))
    expect(screen.getByText('1 of 2 right')).toBeTruthy()
    expect(screen.getByText('Not quite. Try again.')).toBeTruthy()
    expect(screen.queryByText('A crab spider.')).toBeNull()

    await fireEvent.changeText(field, 'Crab Spider')
    expect(screen.queryByText('Not quite. Try again.')).toBeNull()
    await fireEvent.press(screen.getByRole('button', { name: 'Check my answers' }))
    expect(screen.getByText('Well done! Everything is right.')).toBeTruthy()
    expect(screen.getByText('A crab spider.')).toBeTruthy()
  })

  it('shows not found for an unknown exercise', async () => {
    await open('/life-science/exercises/nope', {
      'GET /api/life-science-exercises/nope': json(404, { error: { code: 'not_found', message: 'Exercise not found', details: [] } }),
    })
    expect(await screen.findByText("We couldn't find this exercise.")).toBeTruthy()
  })
})
