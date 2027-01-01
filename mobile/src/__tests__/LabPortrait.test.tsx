// The lab's upright bench (docs/specs/mobile-lab-portrait.md): the tab bar, the sheet, Pin, the popups and "Empty and
// rinse".
import { act, fireEvent, screen, waitFor, within } from 'expo-router/testing-library'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { router } from 'expo-router'
import { AccessibilityInfo, StyleSheet } from 'react-native'
import { createGestureController } from 'react-native-gesture-handler/jest-utils'

import * as measure from '../components/lab/practice/measure'
import { translatorFor, type LabFact, type ToScene } from '../shared'
import { json } from '../testing/fakeApi'
import { add, bodiesOf, bottle, fromShelf, lastBench, openLab, pinSays, pressIn, SAVE, saves, sceneReady, SESSION, sessionWith, SET_UP, spoon, viewOf } from '../testing/labScreen'
import { volcanoItems, volcanoProgress, volcanoSession } from '../testing/labSessionFixtures'
import { resetSecureStore } from '../testing/renderApp'
import { fromScene, scene, sentOf } from '../testing/scene'

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'))
jest.mock('expo-localization', () => ({ getLocales: () => [{ languageCode: 'en' }] }))

const t = translatorFor('en')
const AREAS = {
  bench: { x: 0, y: 130, width: 390, height: 300 },
  shelf: { x: 0, y: 480, width: 390, height: 364 },
  screen: { x: 0, y: 0, width: 390, height: 844 },
}
const ON_SPOON = { absoluteX: 200, absoluteY: 250 }
const ON_SHEET = { absoluteX: 60, absoluteY: 600 }
/** Vinegar first: the wrong order, so the bottle is red. */
const WRONG_MIX: LabFact[] = [...SET_UP, add('vinegar', 3, 1)]
const FINISHED = volcanoSession({
  progress: volcanoProgress({
    bench: [...SET_UP, add('baking-soda', 2, 1), add('food-colouring', 1, 2), add('dish-soap', 1, 3), add('vinegar', 3, 4)],
    benchVersion: 4,
    activeSeconds: 200,
    status: 'finished',
    attemptFinishedAt: '2026-12-09T10:05:00.000Z',
  }),
})

beforeEach(async () => {
  resetSecureStore()
  scene.reset()
  await AsyncStorage.clear()
  jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true)
  jest.spyOn(AccessibilityInfo, 'isScreenReaderEnabled').mockResolvedValue(false)
  jest.spyOn(measure, 'measureAreas').mockResolvedValue(AREAS)
})

const press = (name: string) => fireEvent.press(screen.getByRole('button', { name }))
const labsTab = () => screen.queryByRole('tab', { name: 'My labs' })

async function openPlaying(bench: LabFact[] = SET_UP) {
  const fetchMock = await openLab(sessionWith(bench), { [SAVE]: saves(3) })
  await screen.findByText(t('labPractice.welcomeBack'))
  await sceneReady()
  return fetchMock
}

const answerProbe = (key: string | null) => {
  const last = sentOf<Extract<ToScene, { type: 'probe' }>>('probe').at(-1)
  if (!last) throw new Error('no probe sent')
  return act(async () => fromScene({ type: 'probe-result', id: last.id, key }))
}

describe('lab: the whole screen', () => {
  it('hides the tab bar once the lab has loaded', async () => {
    await openPlaying()
    expect(labsTab()).toBeNull()
  })

  it('keeps the tab bar when the lab does not load', async () => {
    await openLab(sessionWith(null), { [SESSION]: json(500, { error: { code: 'internal', message: 'x', details: [] } }) })
    await screen.findByText(t('labPractice.errorTitle'))
    expect(labsTab()).toBeTruthy()
  })

  it.each([
    ['the ✕', '/learn', async () => fireEvent.press(screen.getAllByRole('link', { name: 'Exit' }).at(-1)!)],
    ['Android back', '/learn', async () => act(async () => router.back())],
    ['"Now try it for real"', '/chemistry-lab/mini-volcano', async () => fireEvent.press(screen.getByRole('link', { name: t('labDone.forReal') }))],
    ['"See your toy box"', '/achievements', async () => fireEvent.press(screen.getByRole('link', { name: t('stars.seeToyBox') }))],
  ])('brings the tab bar back on leaving by %s', async (_route, path, leave) => {
    await openLab(FINISHED)
    await screen.findByText(t('labDone.title'))

    await leave()

    await waitFor(() => expect(screen).toHavePathname(path))
    await waitFor(() => expect(labsTab()).toBeTruthy())
  })
})

describe('lab: the sheet', () => {
  it('has every item in its shelf, the ones on the bench marked and read out', async () => {
    await openPlaying()

    const shelf = within(screen.getByTestId('lab-shelf'))
    for (const item of volcanoItems) expect(shelf.getByRole('button', { name: item.name })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Tray' })).toHaveAccessibilityValue({ text: t('mobile.lab.inUse') })
    expect(screen.getByRole('button', { name: 'Vinegar' })).not.toHaveAccessibilityValue({ text: t('mobile.lab.inUse') })
  })

  it('puts a bench item dropped on it back on the shelf', async () => {
    const fetchMock = await openPlaying()
    const pan = createGestureController('lab-drag-bench')
    await act(async () => {
      pan.begin(ON_SPOON)
      pan.activate(ON_SPOON)
    })
    await answerProbe('tablespoon#1')

    await act(async () => pan.update(ON_SHEET))
    await act(async () => pan.end(ON_SHEET))

    await waitFor(() => expect(bodiesOf(fetchMock, SAVE)).toHaveLength(1))
    expect(bodiesOf(fetchMock, SAVE)[0]).toMatchObject({ bench: SET_UP.slice(0, 2) })
  })

  it('shows an item’s actions in the shelf’s place, and the shelf again after', async () => {
    await openPlaying()
    await act(async () => fromScene({ type: 'error', message: 'WebGL is not available' }))

    await fireEvent.press(within(screen.getByTestId('bench-mirror')).getByRole('button', { name: /^Bottle or cup: / }))
    expect(within(screen.getByTestId('lab-panel')).getByTestId('item-sheet')).toBeTruthy()
    expect(screen.queryByTestId('lab-shelf')).toBeNull()

    await pressIn('item-sheet', t('labPractice.close'))
    expect(screen.getByTestId('lab-shelf')).toBeTruthy()
  })
})

describe('lab: tapping with the 3D bench', () => {
  it('has no camera buttons over the bench', async () => {
    await openPlaying()

    for (const key of ['labPractice.viewFront', 'labPractice.viewTop', 'labPractice.viewReset'] as const) {
      expect(screen.queryByRole('button', { name: t(key) })).toBeNull()
    }
  })

  it('opens nothing for a shelf item', async () => {
    await openPlaying()

    await pressIn('lab-shelf', 'Vinegar')

    expect(screen.queryByTestId('item-sheet')).toBeNull()
    expect(screen.queryByRole('button', { name: t('labAction.empty') })).toBeNull()
  })

  it('offers only "Empty and rinse" on a filled container, which empties it', async () => {
    const fetchMock = await openPlaying(WRONG_MIX)

    await act(async () => fromScene({ type: 'pick', ref: bottle }))
    expect(screen.queryByTestId('item-sheet')).toBeNull()
    await press(t('labAction.empty'))

    await waitFor(() => expect(bodiesOf(fetchMock, SAVE)).toHaveLength(1))
    expect(bodiesOf(fetchMock, SAVE)[0]).toMatchObject({ bench: SET_UP })
    expect(screen.queryByRole('button', { name: t('labAction.empty') })).toBeNull()
  })

  it('takes "Empty and rinse" away on a tap elsewhere, and offers it on nothing else', async () => {
    await openPlaying(WRONG_MIX)
    await act(async () => fromScene({ type: 'pick', ref: bottle }))

    await act(async () => fromScene({ type: 'pick', ref: spoon }))
    expect(screen.queryByRole('button', { name: t('labAction.empty') })).toBeNull()

    await act(async () => fromScene({ type: 'pick', ref: bottle }))
    await fireEvent(screen.getByTestId('lab-screen'), 'touchStart')
    expect(screen.queryByRole('button', { name: t('labAction.empty') })).toBeNull()
  })

  it('offers nothing on an empty container', async () => {
    await openPlaying()

    await act(async () => fromScene({ type: 'pick', ref: bottle }))

    expect(screen.queryByRole('button', { name: t('labAction.empty') })).toBeNull()
  })

  it('tells the learner to hold and drag, and to tap without 3D', async () => {
    await openLab(sessionWith(null))
    await screen.findByRole('button', { name: t('labIntro.go') })
    expect(screen.getByText(t('mobile.lab.introBody'))).toBeTruthy()

    await act(async () => fromScene({ type: 'error', message: 'WebGL is not available' }))

    expect(screen.getByText(t('mobile.lab.introBodyTap'))).toBeTruthy()
  })
})

describe('lab: the popups', () => {
  const openSteps = async () => {
    await openPlaying([...SET_UP, add('baking-soda', 2, 1)])
    await pressIn('lab-tools', t('labPractice.steps'))
    return within(screen.getByTestId('lab-popup'))
  }

  it('shows the steps with their ticks, at most 420 pt wide and 80% high', async () => {
    const popup = await openSteps()

    expect(popup.getAllByText(`✓ ${t('labSteps.ticked')}`)).toHaveLength(1)
    const style = StyleSheet.flatten(screen.getByTestId('lab-popup').props.style)
    expect(style.maxWidth).toBe(420)
    expect(style.maxHeight).toBeCloseTo(1334 * 0.8)
  })

  it.each([
    ['✕', async () => pressIn('lab-popup', t('labPractice.close'))],
    ['a tap outside', async () => fireEvent.press(screen.getByTestId('lab-popup-outside', { includeHiddenElements: true }))],
    ['Android back', async () => fireEvent(screen.getByTestId('lab-popup'), 'requestClose')],
  ])('closes with %s, still in the lab', async (_way, close) => {
    await openSteps()

    await close()

    expect(screen.queryByTestId('lab-popup')).toBeNull()
    expect(screen.getByTestId('lab-scene')).toBeTruthy()
  })

})

describe('lab: Pin', () => {
  it('says what to do until asked, then hints', async () => {
    await openPlaying()
    expect(pinSays().getByText(t('mobile.lab.hint'))).toBeTruthy()

    await press(t('mobile.lab.helpPin'))

    expect(pinSays().queryByText(t('mobile.lab.hint'))).toBeNull()
    expect(pinSays().getAllByText(/./).length).toBeGreaterThan(0)
  })

  it('says what went wrong with a drop', async () => {
    await openPlaying()
    const pan = createGestureController('lab-drag-shelf-baking-soda')
    await act(async () => {
      pan.begin(ON_SHEET)
      pan.activate(ON_SHEET)
    })
    await act(async () => pan.update(ON_SPOON))
    await answerProbe('table-left')
    await act(async () => pan.end(ON_SPOON))

    expect(pinSays().getByText(t('labWarn.into_container'), { exact: false })).toBeTruthy()
  })
})

describe('lab: the ✕', () => {
  it.each([
    ['the intro', () => sessionWith(null), 'labIntro.go'],
    ['the end', () => FINISHED, 'labCta.again'],
  ] as const)('goes back to the previous screen from %s', async (_phase, session, button) => {
    await openLab(session())
    await screen.findByRole('button', { name: t(button) })

    await fireEvent.press(screen.getAllByRole('link', { name: 'Exit' }).at(-1)!)

    await waitFor(() => expect(screen).toHavePathname('/learn'))
  })

  it('goes back to the previous screen while playing, with the bench saved', async () => {
    jest.spyOn(AccessibilityInfo, 'isScreenReaderEnabled').mockResolvedValue(true)
    const fetchMock = await openPlaying()
    await fromShelf('Baking soda', 'Scoop in: Add to…', 'Bottle or cup')

    await fireEvent.press(screen.getByRole('link', { name: 'Exit' }))

    await waitFor(() => expect(screen).toHavePathname('/learn'))
    await waitFor(() => expect(bodiesOf(fetchMock, SAVE)).toHaveLength(1))
    expect(bodiesOf(fetchMock, SAVE)[0]).toMatchObject({ bench: [...SET_UP, add('baking-soda', 1, 1)] })
  })
})
