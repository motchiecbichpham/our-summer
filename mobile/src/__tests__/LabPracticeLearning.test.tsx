import { act, fireEvent, screen, waitFor, within } from 'expo-router/testing-library'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { AccessibilityInfo } from 'react-native'

import { LabCoachBrain, labCoachKey, labCoachParams, labModelOf, labText, runBeforeSignOut, translatorFor, type LabFact, type StarResult } from '../shared'
import { json } from '../testing/fakeApi'
import {
  add,
  bodiesOf,
  fromShelf,
  openLab,
  openSuggestion,
  PREDICTION,
  pressIn,
  RESTART,
  SAVE,
  saves,
  sceneReady,
  sessionWith,
  SET_UP,
  SETTINGS,
  WHAT_IF,
} from '../testing/labScreen'
import { volcanoProgress, volcanoSession } from '../testing/labSessionFixtures'
import { resetSecureStore } from '../testing/renderApp'
import { scene, sentOf } from '../testing/scene'

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
)
jest.mock('expo-localization', () => ({ getLocales: () => [{ languageCode: 'en' }] }))

const t = translatorFor('en')
const STARS: StarResult = {
  awards: [{ kind: 'first', stars: 20, contentKind: 'experiment', contentSlug: 'mini-volcano', contentTitle: 'Mini volcano', awardedAt: '2026-12-09T10:05:00.000Z' }],
  totalBefore: 0,
  totalAfter: 20,
  levelBefore: 1,
  levelAfter: 1,
}
const VOLCANO: LabFact[] = [...SET_UP, add('baking-soda', 2, 1), add('food-colouring', 1, 2), add('dish-soap', 1, 3), add('vinegar', 3, 4)]

beforeEach(async () => {
  resetSecureStore()
  scene.reset()
  await AsyncStorage.clear()
  jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true)
  // The tap path: the item sheet is for a screen reader or a phone without 3D (docs/specs/mobile-lab-landscape.md, FR-8).
  jest.spyOn(AccessibilityInfo, 'isScreenReaderEnabled').mockResolvedValue(true)
})

describe('lab practice: Pin, the coach', () => {
  it("the suggestion opens with Pin's hint", async () => {
    const session = sessionWith(null)
    await openLab(session)
    await fireEvent.press(await screen.findByRole('button', { name: t('labIntro.go') }))

    await openSuggestion()

    // The shared brain on an empty bench: the first missing step, at level 1.
    const model = labModelOf(session)
    const decision = new LabCoachBrain(model, session.steps.length, 0).ask([], null, 0)
    const hint = t(labCoachKey(model, decision), labCoachParams(model, labText(t, 'en', model), decision))
    expect(within(screen.getByTestId('coach-chat')).getByText(hint, { exact: false })).toBeTruthy()
  })

  it('shows a move\'s warning in the suggestion, also once Pin is off (saved)', async () => {
    const fetchMock = await openLab(sessionWith(SET_UP.slice(0, 2)), { [SETTINGS]: json(200, { coachEnabled: false }) })
    await screen.findByText(t('labPractice.welcomeBack'))
    const warning = 'You need the tablespoon to measure the baking soda. Put it on the table first.'

    await fromShelf('Baking soda', 'Scoop in: Add to…', 'Bottle or cup')
    await openSuggestion()
    expect(within(screen.getByTestId('coach-chat')).getByText(warning, { exact: false })).toBeTruthy()
    await pressIn('lab-popup', t('labPractice.close'))

    await pressIn('lab-bar', t('coach.settingOn'))
    await waitFor(() => expect(bodiesOf(fetchMock, SETTINGS)).toEqual([{ coachEnabled: false }]))
    expect(within(screen.getByTestId('lab-bar')).getByRole('button', { name: t('coach.settingOff') })).toBeTruthy()
    await openSuggestion()
    expect(screen.queryByTestId('coach-chat')).toBeNull()
    expect(within(screen.getByTestId('lab-popup')).getByText(warning)).toBeTruthy()
  })
})

describe('lab practice: the learning loop', () => {
  it('asks the guess before the vinegar, then compares it in "What happened?", then shows the stars', async () => {
    const before = [...SET_UP, add('baking-soda', 2, 1), add('food-colouring', 1, 2), add('dish-soap', 1, 3)]
    let count = 0
    const fetchMock = await openLab(sessionWith(before), {
      [SAVE]: () => {
        count += 1
        const finished = count === 3
        const progress = volcanoProgress({ benchVersion: 3 + count, activeSeconds: 90, ...(finished ? { status: 'finished', attemptFinishedAt: '2026-12-09T10:05:00.000Z' } : {}) })
        return json(200, { progress, done: finished, ...(finished ? { stars: STARS } : {}) })
      },
      [PREDICTION]: json(200, { myGuess: { optionId: 'foam', correct: true }, correctOptionId: 'foam', phenomenon: 'The foam rises.' }),
    })
    await screen.findByText(t('labPractice.welcomeBack'))
    await sceneReady()

    await fromShelf('Vinegar', 'Pour: Add to…', 'Bottle or cup')
    expect(await screen.findByText(t('learn.beforeTitle'))).toBeTruthy()
    expect(bodiesOf(fetchMock, SAVE)).toHaveLength(0)
    await fireEvent.press(screen.getByRole('radio', { name: 'Foam rises and pours out' }))
    await fireEvent.press(screen.getByRole('button', { name: t('learn.thatsMyGuess') }))

    await waitFor(() => expect(bodiesOf(fetchMock, PREDICTION)).toEqual([{ optionId: 'foam', attempt: 1 }]))
    // The add waited for the guess, then went through.
    await waitFor(() => expect(bodiesOf(fetchMock, SAVE)).toHaveLength(1))
    await fromShelf('Vinegar', 'Pour: Add to…', 'Bottle or cup')
    await pressIn('item-sheet', t('labStepper.more'))

    expect(await screen.findByText(t('labWhat.title'))).toBeTruthy()
    expect(screen.getByText('You guessed it: Foam rises and pours out ✓')).toBeTruthy()
    expect(sentOf('effect').at(-1)).toMatchObject({ key: 'bottle-or-cup#1', effect: 'foam', strength: 'full', instant: false })
    await fireEvent.press(screen.getByRole('button', { name: t('labWhat.next') }))
    expect(await screen.findByText(t('labDone.title'))).toBeTruthy()
    expect(screen.getByText(t('stars.earned', { n: 20 }))).toBeTruthy()
  })

  it('runs a What if from the completion card: a fresh bench without the soap, then the result', async () => {
    const finished = volcanoSession({
      progress: volcanoProgress({ bench: VOLCANO, benchVersion: 4, activeSeconds: 200, status: 'finished', attemptFinishedAt: '2026-12-09T10:05:00.000Z' }),
    })
    const fetchMock = await openLab(finished, {
      [WHAT_IF('no-soap')]: json(200, { correct: true, correctOptionId: 'bubbles', why: 'Nothing traps the gas.' }),
    })
    await fireEvent.press(await screen.findByRole('button', { name: "What if there's no dish soap?" }))
    await fireEvent.press(screen.getByRole('radio', { name: 'Bubbles, but no foam rising out' }))
    await fireEvent.press(screen.getByRole('button', { name: t('learn.tryIt') }))

    expect(await screen.findByText("Trying: What if there's no dish soap?")).toBeTruthy()
    expect(screen.getByText('Not in this What if: Dish soap')).toBeTruthy()
    expect(within(screen.getByTestId('lab-shelf')).queryByRole('button', { name: 'Dish soap' })).toBeNull()
    expect(screen.queryByTestId('coach-chat')).toBeNull()

    await fromShelf('Tray', 'Put down', 'the table, in the middle')
    await fromShelf('Bottle or cup', 'Put down', 'Tray')
    await fromShelf('Tablespoon', 'Put down', 'the table, on the right')
    await fromShelf('Baking soda', 'Scoop in: Add to…', 'Bottle or cup')
    await pressIn('item-sheet', t('labStepper.more'))
    await pressIn('item-sheet', t('labStepper.done'))
    await fromShelf('Food colouring', 'Add a drop: Add to…', 'Bottle or cup')
    await pressIn('item-sheet', t('labStepper.done'))
    await fromShelf('Vinegar', 'Pour: Add to…', 'Bottle or cup')
    await pressIn('item-sheet', t('labStepper.more'))
    await pressIn('item-sheet', t('labStepper.more'))

    expect(await screen.findByText('You guessed: Bubbles, but no foam rising out ✓')).toBeTruthy()
    expect(screen.getByText('Nothing traps the gas.')).toBeTruthy()
    const [body] = bodiesOf(fetchMock, WHAT_IF('no-soap')) as { guessOptionId: string; bench: LabFact[] }[]
    expect(body?.guessOptionId).toBe('bubbles')
    expect(body?.bench.filter((f) => f.action === 'add').map((f) => f.subject.item)).toEqual(['baking-soda', 'food-colouring', 'vinegar'])
    // A What if never saves the attempt.
    expect(bodiesOf(fetchMock, SAVE)).toHaveLength(0)

    const sessions = fetchMock.mock.calls.filter(([url]) => String(url).includes('/session?')).length
    await fireEvent.press(screen.getByRole('button', { name: t('learn.backToResults') }))
    await waitFor(() => expect(fetchMock.mock.calls.filter(([url]) => String(url).includes('/session?')).length).toBe(sessions + 1))
    expect(await screen.findByText(t('labDone.title'))).toBeTruthy()
  })
})

describe('lab practice: saves and restarts', () => {
  it('sends the bench still pending before signing out', async () => {
    const fetchMock = await openLab(sessionWith(SET_UP), {
      // The first save fails (offline): the bench stays pending.
      [SAVE]: () => (bodiesOf(fetchMock, SAVE).length === 1 ? 'offline' : saves(3)()),
    })
    await screen.findByText(t('labPractice.welcomeBack'))
    await fromShelf('Baking soda', 'Scoop in: Add to…', 'Bottle or cup')
    expect(await screen.findByText(t('labPractice.offline'), { exact: false })).toBeTruthy()

    await act(async () => runBeforeSignOut())

    const sent = bodiesOf(fetchMock, SAVE) as { bench: LabFact[] }[]
    expect(sent).toHaveLength(2)
    expect(sent[1]?.bench).toEqual([...SET_UP, add('baking-soda', 1, 1)])
  })

  it('"Start over" restarts on the server, clears the reactions in the scene and empties the bench', async () => {
    const bench = [...SET_UP, add('baking-soda', 2, 1), add('vinegar', 3, 2)]
    const fetchMock = await openLab(sessionWith(bench), {
      [RESTART]: json(200, { progress: volcanoProgress({ attempt: 2, benchVersion: 10 }) }),
    })
    await screen.findByText(t('labPractice.welcomeBack'))
    await sceneReady()

    await pressIn('lab-bar', t('labPractice.reset'))
    await fireEvent.press(screen.getByRole('button', { name: t('restart.yes') }))

    await waitFor(() => expect(bodiesOf(fetchMock, RESTART)).toHaveLength(1))
    expect(sentOf('clear')).toEqual([{ v: 1, type: 'clear', keys: ['bottle-or-cup#1'] }])
    await waitFor(() => expect(screen.getByText('Step 0 of 3')).toBeTruthy())
    expect(screen.queryByTestId('lab-suggestion-new')).toBeNull()
  })
})
