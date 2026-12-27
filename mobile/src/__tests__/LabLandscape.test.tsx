// The lab's landscape bench (docs/specs/mobile-lab-landscape.md): orientation, the side panel, the fixed header, the
// popups and "Empty and rinse".
import { act, fireEvent, screen, waitFor, within } from 'expo-router/testing-library'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { router } from 'expo-router'
import { AccessibilityInfo, StyleSheet } from 'react-native'
import { createGestureController } from 'react-native-gesture-handler/jest-utils'

import * as measure from '../components/lab/practice/measure'
import { translatorFor, type LabFact, type ToScene } from '../shared'
import { json } from '../testing/fakeApi'
import { add, bodiesOf, bottle, fromShelf, lastBench, openLab, openSuggestion, pressIn, SAVE, saves, sceneReady, SESSION, sessionWith, SET_UP, spoon, viewOf } from '../testing/labScreen'
import { volcanoItems, volcanoProgress, volcanoSession } from '../testing/labSessionFixtures'
import { locks, refuseToTurn, resetOrientation, turnPhone } from '../testing/orientation'
import { resetSecureStore } from '../testing/renderApp'
import { fromScene, scene, sentOf } from '../testing/scene'

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'))
jest.mock('expo-localization', () => ({ getLocales: () => [{ languageCode: 'en' }] }))

const t = translatorFor('en')
const STRIP = 44
const AREAS = {
  bench: { x: 44, y: 44, width: 600, height: 300 },
  shelf: { x: 0, y: 44, width: STRIP, height: 300 },
  screen: { x: 0, y: 0, width: 667, height: 375 },
}
const ON_SPOON = { absoluteX: 400, absoluteY: 200 }
const ON_STRIP = { absoluteX: 20, absoluteY: 200 }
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
  resetOrientation()
  scene.reset()
  await AsyncStorage.clear()
  jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true)
  jest.spyOn(AccessibilityInfo, 'isScreenReaderEnabled').mockResolvedValue(false)
  jest.spyOn(measure, 'measureAreas').mockResolvedValue(AREAS)
})

const press = (name: string) => fireEvent.press(screen.getByRole('button', { name }))
const panelWidth = () => StyleSheet.flatten(screen.getByTestId('lab-panel').props.style).width
const practiceTab = () => screen.queryByRole('button', { name: /^Practice, tab/ })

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

describe('lab landscape: turning the screen', () => {
  it('turns to landscape once, when the lab has loaded, and hides the tab bar', async () => {
    await openPlaying()

    expect(locks()).toEqual(['landscape'])
    expect(practiceTab()).toBeNull()
  })

  it('stays in portrait when the lab does not load', async () => {
    await openLab(sessionWith(null), { [SESSION]: json(500, { error: { code: 'internal', message: 'x', details: [] } }) })
    await screen.findByText(t('labPractice.errorTitle'))

    expect(locks()).toEqual([])
    expect(practiceTab()).toBeTruthy()
  })

  it.each([
    ['the back button', '/learn', async () => fireEvent.press(screen.getByRole('link', { name: 'Exit' }))],
    ['Android back', '/learn', async () => act(async () => router.back())],
    ['"Back to Practice"', '/practice', async () => press(t('done.back'))],
    ['"Back to the experiment"', '/chemistry-lab/mini-volcano', async () => press(t('signin.backToExperiment'))],
  ])('returns to portrait, with the tab bar, on leaving by %s', async (_route, path, leave) => {
    await openLab(FINISHED)
    await screen.findByText(t('labDone.title'))

    await leave()

    await waitFor(() => expect(screen).toHavePathname(path))
    expect(locks()).toEqual(['landscape', 'portrait'])
    expect(practiceTab()).toBeTruthy()
  })

  it('still opens the lab when the turn is refused', async () => {
    refuseToTurn()
    await openPlaying()

    expect(screen.getByTestId('lab-scene')).toBeTruthy()
    expect(screen.getByTestId('lab-shelf')).toBeTruthy()
  })

  it('cancels a drag when the phone is turned over, and leaves the bench as it was', async () => {
    const fetchMock = await openPlaying()
    const pan = createGestureController('lab-drag-shelf-baking-soda')
    await act(async () => {
      pan.begin(ON_STRIP)
      pan.activate(ON_STRIP)
    })
    await act(async () => pan.update(ON_SPOON))
    await answerProbe('bottle-or-cup#1')
    expect(screen.getByTestId('lab-drag-ghost')).toBeTruthy()

    await act(async () => turnPhone())
    expect(screen.queryByTestId('lab-drag-ghost')).toBeNull()
    await act(async () => pan.end(ON_SPOON))

    expect(lastBench()).toEqual(viewOf(sessionWith(SET_UP), SET_UP))
    expect(bodiesOf(fetchMock, SAVE)).toHaveLength(0)
  })
})

describe('lab landscape: the side panel', () => {
  it('collapses to a 44 pt strip and opens again with every item, without mounting the 3D bench again', async () => {
    await openPlaying()
    const posted = scene.posted().length
    const bench = screen.getByTestId('lab-scene')

    await press(t('mobile.lab.hideItems'))
    expect(panelWidth()).toBe(STRIP)
    expect(screen.queryByTestId('lab-shelf')).toBeNull()

    await press(t('mobile.lab.showItems'))
    // One column of 72 pt tiles, with 8 pt on each side.
    expect(panelWidth()).toBe(88)
    const shelf = within(screen.getByTestId('lab-shelf'))
    for (const item of volcanoItems) expect(shelf.getByRole('button', { name: item.name })).toBeTruthy()
    expect(screen.getByTestId('lab-scene')).toBe(bench)
    expect(scene.posted()).toHaveLength(posted)
    expect(screen.getByText('Step 0 of 3')).toBeTruthy()
  })

  it('puts a bench item dropped on the collapsed strip back on the shelf', async () => {
    const fetchMock = await openPlaying()
    await press(t('mobile.lab.hideItems'))
    const pan = createGestureController('lab-drag-bench')
    await act(async () => {
      pan.begin(ON_SPOON)
      pan.activate(ON_SPOON)
    })
    await answerProbe('tablespoon#1')

    await act(async () => pan.update(ON_STRIP))
    await act(async () => pan.end(ON_STRIP))

    await waitFor(() => expect(bodiesOf(fetchMock, SAVE)).toHaveLength(1))
    expect(bodiesOf(fetchMock, SAVE)[0]).toMatchObject({ bench: SET_UP.slice(0, 2) })
  })

  it('marks an item that is on the bench, read out in full', async () => {
    await openPlaying()

    expect(screen.getByRole('button', { name: 'Tray' })).toHaveAccessibilityValue({ text: t('mobile.lab.inUse') })
    expect(screen.getByRole('button', { name: 'Vinegar' })).not.toHaveAccessibilityValue({ text: t('mobile.lab.inUse') })
  })

  it('opens for the item actions when it was collapsed, and collapses again after', async () => {
    await openPlaying()
    await press(t('mobile.lab.hideItems'))
    await act(async () => fromScene({ type: 'error', message: 'WebGL is not available' }))

    await fireEvent.press(within(screen.getByTestId('bench-mirror')).getByRole('button', { name: /^Bottle or cup: / }))
    expect(panelWidth()).toBe(168)
    expect(within(screen.getByTestId('lab-panel')).getByTestId('item-sheet')).toBeTruthy()

    await pressIn('item-sheet', t('labPractice.close'))
    expect(panelWidth()).toBe(STRIP)
  })
})

describe('lab landscape: tapping with the 3D bench', () => {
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

describe('lab landscape: the popups', () => {
  const openSteps = async () => {
    await openPlaying([...SET_UP, add('baking-soda', 2, 1)])
    await pressIn('lab-bar', t('labPractice.steps'))
    return within(screen.getByTestId('lab-popup'))
  }

  it('shows the steps with their ticks, at most 420 pt wide and 80% high', async () => {
    const popup = await openSteps()

    expect(popup.getByText(/^✓ 1\./)).toBeTruthy()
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

describe('lab landscape: the suggestion', () => {
  const bulb = () => screen.getByRole('button', { name: t('mobile.lab.suggestion') })

  it('stays an icon, with nothing written over the bench, until it is tapped', async () => {
    await openPlaying()

    expect(bulb()).toBeTruthy()
    expect(screen.queryByText(t('mobile.coach.empty'))).toBeNull()
    expect(screen.queryByRole('button', { name: t('coach.help') })).toBeNull()
  })

  it("opens a popup with Pin's hint, and more help on request", async () => {
    await openPlaying()

    await openSuggestion()
    const lines = () => within(screen.getByTestId('coach-chat')).getAllByText(/./).length
    expect(lines()).toBe(1)
    expect(screen.queryByText(/💡/)).toBeNull()

    await pressIn('lab-popup', t('coach.help'))
    expect(lines()).toBe(2)
    await pressIn('lab-popup', t('labPractice.close'))
    expect(screen.queryByTestId('lab-popup')).toBeNull()
  })

  it('marks a message not read yet, until it is opened', async () => {
    await openPlaying()
    expect(screen.queryByTestId('lab-suggestion-new')).toBeNull()
    const pan = createGestureController('lab-drag-shelf-baking-soda')
    await act(async () => {
      pan.begin(ON_STRIP)
      pan.activate(ON_STRIP)
    })
    await act(async () => pan.update(ON_SPOON))
    await answerProbe('table-left')
    await act(async () => pan.end(ON_SPOON))
    expect(screen.getByTestId('lab-suggestion-new')).toBeTruthy()

    await openSuggestion()
    expect(within(screen.getByTestId('coach-chat')).getByText(t('labWarn.into_container'), { exact: false })).toBeTruthy()
    await pressIn('lab-popup', t('labPractice.close'))

    expect(screen.queryByTestId('lab-suggestion-new')).toBeNull()
  })
})

describe('lab landscape: the header', () => {
  it.each([
    ['the intro', () => sessionWith(null), 'labIntro.go'],
    ['the end card', () => FINISHED, 'done.back'],
  ] as const)('goes back to the previous screen from %s', async (_phase, session, button) => {
    await openLab(session())
    await screen.findByRole('button', { name: t(button) })

    await fireEvent.press(screen.getByRole('link', { name: 'Exit' }))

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
