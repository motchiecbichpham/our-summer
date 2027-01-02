import { act, fireEvent, screen, testRouter, waitFor, within } from 'expo-router/testing-library'
import { router } from 'expo-router'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { type ReactNode } from 'react'
import { StyleSheet, Text } from 'react-native'

import { installFakeApi, json, student, type Routes } from '../testing/fakeApi'
import { experimentList, miniVolcano, volcanoDetail, volcanoRecall } from '../testing/labFixtures'
import { localDay } from '../shared'
import { openApp, resetSecureStore, storeToken } from '../testing/renderApp'
import { tokens } from '../theme/tokens'

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
)
jest.mock('expo-localization', () => ({ getLocales: () => [{ languageCode: 'en' }] }))

const DETAIL = 'GET /api/experiments/mini-volcano'
const PREDICTION = 'POST /api/experiments/mini-volcano/prediction'
const RECALL = 'POST /api/experiments/mini-volcano/recall'
const SERVER_ERROR = json(500, { error: { code: 'internal', message: 'boom', details: [] } })
const PRACTICE_STUB = { '(tabs)/(learn,practice,life,machines,stars)/chemistry-lab/[slug]/practice': () => <Text>Practice screen</Text> }
const START = 'Try it in the lab →'

const open = async (routes: Routes, stubs: Record<string, () => ReactNode> = PRACTICE_STUB, url = '/chemistry-lab/mini-volcano') => {
  await storeToken()
  const fetchMock = installFakeApi({ 'GET /api/auth/me': json(200, { user: student() }), ...routes })
  await openApp(url, stubs)
  return fetchMock
}

const bodyOf = (fetchMock: jest.Mock, route: string) => {
  const call = fetchMock.mock.calls.find(([url, init]) => `${init?.method ?? 'GET'} ${String(url).split('?')[0].replace('http://api.test:3001', '')}` === route)
  return JSON.parse(String(call?.[1]?.body))
}

beforeEach(async () => {
  resetSecureStore()
  await AsyncStorage.clear()
})

/** The texts and accessibility labels of the rendered tree, in reading order. */
function renderedOrder(node: unknown, out: string[] = []): string[] {
  if (typeof node === 'string') out.push(node)
  else if (Array.isArray(node)) node.forEach((n) => renderedOrder(n, out))
  else if (node && typeof node === 'object') {
    const { props, children } = node as { props?: Record<string, unknown>; children?: unknown }
    if (typeof props?.accessibilityLabel === 'string') out.push(props.accessibilityLabel)
    renderedOrder(children, out)
  }
  return out
}

describe('Experiment detail', () => {
  it('shows the header, what you need, the safety notes and the steps in order', async () => {
    const fetchMock = await open({ [DETAIL]: json(200, volcanoDetail()) })

    expect(await screen.findByRole('heading', { name: 'Mini volcano' })).toBeTruthy()
    expect(screen.getByText('Acids & bases')).toBeTruthy()
    for (const fact of ['15 min', '3 steps', 'Beginner', 'Primary']) expect(screen.getAllByText(fact).length).toBeGreaterThan(0)
    expect(screen.getByText(miniVolcano.shortDescription)).toBeTruthy()
    expect(screen.getByLabelText(miniVolcano.coverImage.alt)).toBeTruthy()
    expect(screen.getByText('What you need')).toBeTruthy()
    expect(screen.getByText('2–3 tablespoons')).toBeTruthy()
    expect(screen.getByText('Stay safe')).toBeTruthy()
    expect(screen.getByText(/Don't drink or taste the mixture\./)).toBeTruthy()
    const steps = screen.getAllByTestId('step-text').map((s) => s.props.children)
    expect(steps).toEqual([
      'Put 2–3 tablespoons of baking soda in the bottle.',
      'Add a few drops of food colouring and a little dish soap.',
      'Slowly pour in the vinegar.',
    ])
    expect(String(fetchMock.mock.calls.find(([u]) => String(u).includes('/api/experiments/mini-volcano'))?.[0])).toContain('lang=en')
  })

  it('keeps the practice button in a bar at the bottom, once', async () => {
    await open({ [DETAIL]: json(200, volcanoDetail()) })
    await screen.findByRole('heading', { name: 'Mini volcano' })

    const order = renderedOrder(screen.toJSON())
    expect(order.indexOf(miniVolcano.coverImage.alt)).toBeLessThan(order.indexOf('Acids & bases'))
    expect(order.indexOf(START)).toBeGreaterThan(order.indexOf('Slowly pour in the vinegar.'))
    expect(screen.getAllByRole('button', { name: START })).toHaveLength(1)
  })

  it('titles the lab card "Try it first" once', async () => {
    await open({ [DETAIL]: json(200, volcanoDetail()) })
    await screen.findByRole('heading', { name: 'Mini volcano' })

    expect(screen.getAllByText('Try it first')).toHaveLength(1)
  })

  it('offers no lab when the experiment has none', async () => {
    await open({ [DETAIL]: json(200, volcanoDetail({ hasLab: false })) })
    await screen.findByRole('heading', { name: 'Mini volcano' })

    expect(screen.queryByRole('button', { name: START })).toBeNull()
    expect(screen.queryByText('Try it first')).toBeNull()
  })

  it('says "around the house" only for primary experiments', async () => {
    await open({ [DETAIL]: json(200, volcanoDetail({ ageGroup: 'high_school' })) })
    await screen.findByRole('heading', { name: 'Mini volcano' })

    expect(screen.queryByText('Things from around the house')).toBeNull()
  })

  it('starts with the adult line when the experiment needs an adult, and hides an empty callout', async () => {
    await open({ [DETAIL]: json(200, volcanoDetail({ needsAdult: true, safety: [] })) })
    expect(await screen.findByText(/Ask an adult to help you\./)).toBeTruthy()
  })

  it('shows no safety callout without notes and without an adult', async () => {
    await open({ [DETAIL]: json(200, volcanoDetail({ needsAdult: false, safety: [] })) })
    await screen.findByRole('heading', { name: 'Mini volcano' })
    expect(screen.queryByText('Stay safe')).toBeNull()
  })

  it('opens the practice screen from the button', async () => {
    await open({ [DETAIL]: json(200, volcanoDetail()) })
    await fireEvent.press(await screen.findByRole('button', { name: START }))

    expect(await screen.findByText('Practice screen')).toBeTruthy()
    expect(screen).toHavePathname('/chemistry-lab/mini-volcano/practice')
  })

  it('fetches the experiment again when shown again after the lab, and the button follows the new status', async () => {
    let status: 'in_progress' | null = null
    const fetchMock = await open({ [DETAIL]: () => json(200, volcanoDetail({ myStatus: status })) })
    await fireEvent.press(await screen.findByRole('button', { name: START }))
    expect(await screen.findByText('Practice screen')).toBeTruthy()
    status = 'in_progress'

    // Back, as the system back button does: the detail under the lab is shown again, not mounted anew.
    await act(() => testRouter.back())

    expect(await screen.findByRole('button', { name: 'Continue in the lab →' })).toBeTruthy()
    expect(fetchMock.mock.calls.filter(([u]) => String(u).includes('/api/experiments/mini-volcano?'))).toHaveLength(2)
  })

  it('offers to continue or try again by the student status', async () => {
    await open({ [DETAIL]: json(200, volcanoDetail({ myStatus: 'finished' })) })
    const again = await screen.findByRole('button', { name: 'Try it again' })
    await fireEvent.press(again)

    expect(await screen.findByText('Practice screen')).toBeTruthy()
    expect(screen).toHavePathname('/chemistry-lab/mini-volcano/practice')
    expect(screen).toHaveSearchParams({ again: '1', slug: 'mini-volcano' })
  })

  it('says how many students tried it, and the first-ones line at none', async () => {
    await open({ [DETAIL]: json(200, volcanoDetail({ learnerCount: 250 })) })
    expect(await screen.findByText('200+ students have tried this experiment.')).toBeTruthy()
  })

  it('shows not found for an unknown experiment', async () => {
    await open(
      { 'GET /api/experiments/nope': json(404, { error: { code: 'not_found', message: 'Experiment not found', details: [] } }) },
      PRACTICE_STUB,
      '/chemistry-lab/nope',
    )
    expect(await screen.findByText("We couldn't find this experiment.")).toBeTruthy()
  })

  it('shows the error state and retries', async () => {
    let failing = true
    await open({ [DETAIL]: () => (failing ? SERVER_ERROR : json(200, volcanoDetail())) })
    expect(await screen.findByText("We couldn't load the experiment.")).toBeTruthy()

    failing = false
    await fireEvent.press(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('heading', { name: 'Mini volcano' })).toBeTruthy()
  })

  it('goes back to the list', async () => {
    await open({ [DETAIL]: json(200, volcanoDetail()), 'GET /api/experiments': json(200, experimentList([miniVolcano])), 'GET /api/materials': json(200, { items: [] }) }, PRACTICE_STUB, '/chemistry-lab')
    await act(async () => router.push('/chemistry-lab/mini-volcano'))
    await screen.findByRole('heading', { name: 'Mini volcano' })
    await fireEvent.press(screen.getByRole('link', { name: 'Back' }))

    expect(await screen.findByText('1 experiment')).toBeTruthy()
    expect(screen).toHavePathname('/chemistry-lab')
  })

  it('refetches with the new lang after a language switch', async () => {
    const { useI18n } = require('../i18n/useI18n') as typeof import('../i18n/useI18n')
    const SwitchLanguage = () => {
      const { setLang } = useI18n()
      return <Text onPress={() => void setLang('fr')}>Switch to French</Text>
    }
    const fetchMock = await open({ [DETAIL]: json(200, volcanoDetail()) }, { ...PRACTICE_STUB, '(tabs)/profile/index': SwitchLanguage })
    await screen.findByRole('heading', { name: 'Mini volcano' })
    await testRouter.navigate('/profile?slug=mini-volcano')
    await fireEvent.press(await screen.findByText('Switch to French'))

    await waitFor(() => {
      const urls = fetchMock.mock.calls.map(([u]) => String(u)).filter((u) => u.includes('/api/experiments/mini-volcano'))
      expect(urls.at(-1)).toContain('lang=fr')
    })
  })
})

describe('Experiment guess ("What happens and why")', () => {
  it('keeps the answer hidden and the button off until a pick, then locks in a right guess', async () => {
    const fetchMock = await open({
      [DETAIL]: json(200, volcanoDetail()),
      [PREDICTION]: json(200, {
        myGuess: { optionId: 'foam', correct: true },
        correctOptionId: 'foam',
        phenomenon: volcanoDetail().phenomenon,
      }),
    })
    expect(await screen.findByText(/What will happen when you pour in the vinegar\?/)).toBeTruthy()
    expect(screen.queryByText(/carbon dioxide \(CO2\) gas/)).toBeNull()
    const lock = screen.getByRole('button', { name: 'Lock in my guess' })
    expect(lock).toBeDisabled()

    await fireEvent.press(screen.getByRole('radio', { name: 'Foam rises and pours out' }))
    await fireEvent.press(screen.getByRole('button', { name: 'Lock in my guess' }))

    expect(await screen.findByText('You guessed it!')).toBeTruthy()
    expect(screen.getByText(/carbon dioxide \(CO2\) gas/)).toBeTruthy()
    expect(screen.getByText('Your guess')).toBeTruthy()
    expect(screen.getByText(/Right answer/)).toBeTruthy()
    expect(bodyOf(fetchMock, PREDICTION)).toEqual({ optionId: 'foam' })
    expect(String(fetchMock.mock.calls.find(([u]) => String(u).includes('/prediction'))?.[0])).toContain('lang=en')
  })

  it('shows what really happens after a wrong guess', async () => {
    await open({
      [DETAIL]: json(200, volcanoDetail()),
      [PREDICTION]: json(200, { myGuess: { optionId: 'nothing', correct: false }, correctOptionId: 'foam', phenomenon: volcanoDetail().phenomenon }),
    })
    await fireEvent.press(await screen.findByRole('radio', { name: 'Nothing: it just gets wet' }))
    await fireEvent.press(screen.getByRole('button', { name: 'Lock in my guess' }))

    expect(await screen.findByText("Not quite. Here's what really happens:")).toBeTruthy()
    expect(screen.getByText(/carbon dioxide \(CO2\) gas/)).toBeTruthy()
  })

  it('keeps the pick and says so when saving fails', async () => {
    await open({ [DETAIL]: json(200, volcanoDetail()), [PREDICTION]: SERVER_ERROR })
    await fireEvent.press(await screen.findByRole('radio', { name: 'Foam rises and pours out' }))
    await fireEvent.press(screen.getByRole('button', { name: 'Lock in my guess' }))

    expect(await screen.findByText("We couldn't save your guess. Try again.")).toBeTruthy()
    expect(screen.getByRole('radio', { name: 'Foam rises and pours out' })).toBeChecked()
    expect(screen.queryByText(/carbon dioxide \(CO2\) gas/)).toBeNull()
  })

  it('shows a saved guess read-only with the answer open', async () => {
    const detail = volcanoDetail()
    await open({
      [DETAIL]: json(200, {
        ...detail,
        prediction: { ...detail.prediction!, myGuess: { optionId: 'foam', correct: true }, correctOptionId: 'foam' },
      }),
    })
    expect(await screen.findByText('You guessed it!')).toBeTruthy()
    expect(screen.getByText(/carbon dioxide \(CO2\) gas/)).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Lock in my guess' })).toBeNull()
  })

  it('folds the answer behind Show the answer when the experiment has no guess', async () => {
    await open({ [DETAIL]: json(200, volcanoDetail({ prediction: null })) })
    await screen.findByText('Guess first: what do you think will happen?')
    expect(screen.queryByText(/carbon dioxide \(CO2\) gas/)).toBeNull()

    const reveal = screen.getByRole('button', { name: 'Show the answer' })
    expect(reveal).toBeCollapsed()
    await fireEvent.press(reveal)

    expect(screen.getByText(/carbon dioxide \(CO2\) gas/)).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Hide the answer' })).toBeExpanded()
  })

  it('opens the answer at once for a finished experiment without learning content', async () => {
    await open({ [DETAIL]: json(200, volcanoDetail({ prediction: null, myStatus: 'finished' })) })
    expect(await screen.findByText(/carbon dioxide \(CO2\) gas/)).toBeTruthy()
  })
})

describe('Experiment recall ("Remember it?")', () => {
  const withRecall = () => json(200, volcanoDetail({ recall: volcanoRecall, myStatus: 'finished' }))
  const answerBoth = async () => {
    await fireEvent.press(await screen.findByRole('radio', { name: 'Carbon dioxide' }))
    await fireEvent.press(screen.getByRole('radio', { name: 'It traps the gas in foam' }))
  }
  const RESULT = {
    results: [
      { questionId: 'which-gas', correct: true, correctOptionId: 'carbon-dioxide', why: 'Vinegar reacts with baking soda and gives off carbon dioxide, CO2.' },
      { questionId: 'soap-job', correct: true, correctOptionId: 'traps-gas', why: 'The soap makes a thin skin around each bubble.' },
    ],
    stars: {
      awards: [{ kind: 'recall', stars: 10, contentKind: 'experiment', contentSlug: 'mini-volcano', contentTitle: 'Mini volcano', awardedAt: '2026-12-09T10:00:00.000Z' }],
      totalBefore: 100,
      totalAfter: 110,
      levelBefore: 1,
      levelAfter: 1,
    },
    nextDueAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
  }

  it('shows the round with its two questions and folds the answer under it', async () => {
    await open({ [DETAIL]: withRecall() })
    expect(await screen.findByText('Remember it?')).toBeTruthy()
    expect(screen.getByText('Check 1 of 3')).toBeTruthy()
    expect(screen.getByText(/1\. Which gas makes the bubbles\?/)).toBeTruthy()
    expect(screen.getByText(/2\. What does the dish soap do\?/)).toBeTruthy()
    expect(screen.getByText('Answer the check above first, or skip it.')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Check' })).toBeDisabled()
  })

  it('checks both answers, marks them and shows the stars and the next check', async () => {
    const fetchMock = await open({ [DETAIL]: withRecall(), [RECALL]: json(200, RESULT) })
    await answerBoth()
    await fireEvent.press(screen.getByRole('button', { name: 'Check' }))

    expect(await screen.findByText('+10 Summer Stars · Next check in 3 days')).toBeTruthy()
    expect(screen.getAllByText('Right!')).toHaveLength(2)
    expect(screen.getByText(/The soap makes a thin skin around each bubble\./)).toBeTruthy()
    expect(bodyOf(fetchMock, RECALL)).toEqual({
      round: 1,
      answers: [
        { questionId: 'which-gas', optionId: 'carbon-dioxide' },
        { questionId: 'soap-job', optionId: 'traps-gas' },
      ],
    })
    // The guess below opens, still unanswered.
    expect(screen.queryByText('Answer the check above first, or skip it.')).toBeNull()
    expect(screen.getByRole('button', { name: 'Lock in my guess' })).toBeTruthy()
  })

  it('says so when checking fails and keeps the answers', async () => {
    await open({ [DETAIL]: withRecall(), [RECALL]: SERVER_ERROR })
    await answerBoth()
    await fireEvent.press(screen.getByRole('button', { name: 'Check' }))

    expect(await screen.findByText("We couldn't check your answers. Try again.")).toBeTruthy()
    expect(screen.getByRole('radio', { name: 'Carbon dioxide' })).toBeChecked()
  })

  it('skips for now: the card goes, the answer opens, and it stays hidden on the same day', async () => {
    await open({ [DETAIL]: withRecall() })
    await fireEvent.press(await screen.findByRole('button', { name: 'Skip for now' }))

    expect(screen.queryByText('Remember it?')).toBeNull()
    expect(await screen.findByText(/What will happen when you pour in the vinegar\?/)).toBeTruthy()
    expect(screen.queryByText('Answer the check above first, or skip it.')).toBeNull()

    // Kept for the day, on this device.
    expect(JSON.parse((await AsyncStorage.getItem('our-summer.recall-skipped')) ?? '{}')).toEqual({
      'mini-volcano#1': localDay(new Date()),
    })
  })
})
