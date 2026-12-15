// Drag and drop on the mobile lab bench (docs/superpowers/specs/2026-12-15-mobile-lab-drag-design.md), driven through
// the real gestures; the scene's answers to `probe` come from the WebView mock.
import { act, screen, waitFor, within } from 'expo-router/testing-library'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { AccessibilityInfo } from 'react-native'
import { createGestureController } from 'react-native-gesture-handler/jest-utils'

import * as measure from '../components/lab/practice/measure'
import { translatorFor, type ToScene } from '../shared'
import { add, bodiesOf, lastBench, openLab, SAVE, saves, sceneReady, sessionWith, SET_UP } from '../testing/labScreen'
import { resetSecureStore } from '../testing/renderApp'
import { fromScene, scene, sentOf } from '../testing/scene'

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'))
jest.mock('expo-image', () => {
  const { View } = jest.requireActual('react-native')
  const { createElement } = jest.requireActual('react')
  return {
    Image: (props: object) => createElement(View, { ...props, testID: 'expo-image' }),
  }
})
jest.mock('expo-localization', () => ({
  getLocales: () => [{ languageCode: 'en' }],
}))

const t = translatorFor('en')
/** Where the bench, the shelf row and the lab screen are on screen (Jest has no layout). */
const AREAS = {
  bench: { x: 16, y: 100, width: 300, height: 280 },
  shelf: { x: 16, y: 520, width: 300, height: 120 },
  /** The lab screen itself starts under the app's header. */
  screen: { x: 0, y: 80, width: 332, height: 700 },
}
const ON_SHELF = { absoluteX: 60, absoluteY: 560 }
const OVER_BOTTLE = { absoluteX: 166, absoluteY: 240 }

beforeEach(async () => {
  resetSecureStore()
  scene.reset()
  await AsyncStorage.clear()
  jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true)
  jest.spyOn(measure, 'measureAreas').mockResolvedValue(AREAS)
})

/** The scene answers the last probe with this key. */
const answerProbe = (key: string | null) => {
  const last = sentOf<Extract<ToScene, { type: 'probe' }>>('probe').at(-1)
  if (!last) throw new Error('no probe sent')
  return act(async () => fromScene({ type: 'probe-result', id: last.id, key }))
}

async function openReady() {
  const fetchMock = await openLab(sessionWith(SET_UP), { [SAVE]: saves(3) })
  await screen.findByText(t('labPractice.welcomeBack'))
  await sceneReady()
  return fetchMock
}

/** Holds a shelf tile, drags it over the bottle (the scene says so), and keeps holding. */
async function dragSodaOverBottle() {
  const pan = createGestureController('lab-drag-shelf-baking-soda')
  await act(async () => {
    pan.begin(ON_SHELF)
    pan.activate(ON_SHELF)
  })
  await act(async () => pan.update(OVER_BOTTLE))
  await waitFor(() => expect(sentOf('probe').at(-1)).toMatchObject({ x: 150, y: 140 }))
  await answerProbe('bottle-or-cup#1')
  return pan
}

describe('lab practice: drag and drop', () => {
  it('glows where the dragged item can go and highlights the one under the finger', async () => {
    await openReady()

    await dragSodaOverBottle()

    expect(lastBench()?.glow).toEqual(['bottle-or-cup#1'])
    expect(lastBench()?.highlight).toBe('bottle-or-cup#1')
  })

  it("draws the dragged item under the finger, in the screen's own coordinates", async () => {
    await openReady()

    await dragSodaOverBottle()

    const style = screen.getByTestId('lab-drag-ghost').props.style
    const flat = Object.assign({}, ...[style].flat(Infinity).filter(Boolean))
    expect({ left: flat.left, top: flat.top }).toEqual({ left: 166 - 32, top: 240 - 80 - 32 })
  })

  it('adds a substance dropped on the bottle, saves it and opens its stepper', async () => {
    const fetchMock = await openReady()
    const pan = await dragSodaOverBottle()

    await act(async () => pan.end(OVER_BOTTLE))

    await waitFor(() => expect(bodiesOf(fetchMock, SAVE)).toHaveLength(1))
    expect(bodiesOf(fetchMock, SAVE)[0]).toMatchObject({
      bench: [...SET_UP, add('baking-soda', 1, 1)],
    })
    expect(within(screen.getByTestId('item-sheet')).getByText('Baking soda in the bottle or cup')).toBeTruthy()
    expect(lastBench()?.glow).toEqual([])
  })

  it('does not open the item sheet for the tap a drag ends with', async () => {
    await openReady()
    const pan = await dragSodaOverBottle()
    await act(async () => pan.end(OVER_BOTTLE))

    await act(async () => fromScene({ type: 'pick', ref: { item: 'tablespoon', instance: 1 } }))

    expect(within(screen.getByTestId('item-sheet')).queryByText('Actions for Tablespoon')).toBeNull()
  })

  it('has no drag while a screen reader is on', async () => {
    jest.spyOn(AccessibilityInfo, 'isScreenReaderEnabled').mockResolvedValue(true)
    await openReady()
    await screen.findByText(t('labMirror.table'))
    const pan = createGestureController('lab-drag-shelf-baking-soda')

    await act(async () => {
      pan.begin(ON_SHELF)
      pan.activate(ON_SHELF)
      pan.update(OVER_BOTTLE)
    })

    expect(sentOf('probe')).toEqual([])
  })
})
