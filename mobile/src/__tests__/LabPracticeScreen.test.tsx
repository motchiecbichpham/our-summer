import { act, fireEvent, screen, waitFor, within } from 'expo-router/testing-library'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { AccessibilityInfo } from 'react-native'

import { labModelOf, labRules, menuLabel, translatorFor, type HubModel, type ToScene } from '../shared'
import { API_URL, json } from '../testing/fakeApi'
import {
  add,
  bodiesOf,
  bottle,
  fromShelf,
  lastBench,
  openLab,
  pressIn,
  SAVE,
  saves,
  sceneReady,
  sessionWith,
  SET_UP,
  viewOf,
} from '../testing/labScreen'
import { trayHubDetail, volcanoItems, volcanoProgress } from '../testing/labSessionFixtures'
import { resetSecureStore } from '../testing/renderApp'
import { fromScene, scene, sentOf } from '../testing/scene'
import { SCENE_READY_TIMEOUT_MS } from '../components/lab/practice/useScene'

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
)
jest.mock('expo-image', () => {
  const { View } = jest.requireActual('react-native')
  const { createElement } = jest.requireActual('react')
  return { Image: (props: object) => createElement(View, { ...props, testID: 'expo-image' }) }
})
jest.mock('expo-localization', () => ({ getLocales: () => [{ languageCode: 'en' }] }))

const t = translatorFor('en')
const EMBED = `${API_URL}/embed.html?theme=light`
const WITH_SODA = [...SET_UP, add('baking-soda', 2, 1)]

beforeEach(async () => {
  resetSecureStore()
  scene.reset()
  await AsyncStorage.clear()
  jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true)
})

describe('lab practice: the scene and the bench', () => {
  it('restores the bench from the server session on mount', async () => {
    const session = sessionWith(WITH_SODA)
    await openLab(session)

    expect(await screen.findByText(t('labPractice.welcomeBack'))).toBeTruthy()
    expect(screen.getByText('Step 1 of 3')).toBeTruthy()
    await sceneReady()
    expect(lastBench()).toEqual(viewOf(session, WITH_SODA))
  })

  it('draws each shelf item with its Device Hub picture', async () => {
    await openLab(sessionWith(WITH_SODA))
    await screen.findByText(t('labPractice.welcomeBack'))

    const pictures = within(screen.getByTestId('lab-shelf')).getAllByTestId('expo-image', { includeHiddenElements: true })

    const urls = pictures.map((p) => JSON.stringify(p.props.source))
    expect(urls).toHaveLength(volcanoItems.length)
    volcanoItems.forEach((item, i) => expect(urls[i]).toContain(`${API_URL}/api/device-hub/${item.hubDevice}/images/front-right`))
  })

  it('keeps the bench stuck to the top only while the 3D scene is shown', async () => {
    await openLab(sessionWith(WITH_SODA))
    await screen.findByText(t('labPractice.welcomeBack'))
    await sceneReady()
    expect(screen.getByTestId('lab-scroll').props.stickyHeaderIndices).toEqual([1])

    await act(async () => fromScene({ type: 'error', message: 'WebGL is not available' }))

    expect(screen.getByTestId('lab-scroll').props.stickyHeaderIndices).toBeUndefined()
  })

  it('a pick from the scene opens the item sheet with labBench.menuOptions', async () => {
    const session = sessionWith(WITH_SODA)
    await openLab(session)
    await screen.findByText(t('labPractice.welcomeBack'))
    await sceneReady()

    await act(async () => fromScene({ type: 'pick', ref: bottle }))

    const sheet = await screen.findByTestId('item-sheet')
    expect(within(sheet).getByText('Actions for Bottle or cup')).toBeTruthy()
    const model = labModelOf(session)
    const options = labRules.menuOptions(model, WITH_SODA, bottle, true)
    expect(options.map((o) => o.id)).toEqual(['place', 'put_back', 'stir', 'empty', 'look'])
    for (const o of options) expect(within(sheet).getByRole('button', { name: menuLabel(t, model, bottle, o.id) })).toBeTruthy()
  })

  it('applying an action sends the new bench to the scene and saves it', async () => {
    const session = sessionWith(WITH_SODA)
    const fetchMock = await openLab(session, { [SAVE]: saves(3) })
    await screen.findByText(t('labPractice.welcomeBack'))
    await sceneReady()

    await fromShelf('Food colouring', 'Add a drop: Add to…', 'Bottle or cup')

    const next = [...WITH_SODA, add('food-colouring', 1, 2)]
    await waitFor(() => expect(bodiesOf(fetchMock, SAVE)).toHaveLength(1))
    expect(bodiesOf(fetchMock, SAVE)[0]).toEqual({ benchVersion: 3, bench: next, seconds: expect.any(Number) })
    expect(lastBench()).toEqual(viewOf(session, next))
    expect(lastBench()?.containers[0]?.tint).toBe('--color-3d-lava')
    // The amount stepper stays open under the container.
    expect(within(screen.getByTestId('item-sheet')).getByText('Food colouring in the bottle or cup')).toBeTruthy()
    await pressIn('item-sheet', 'Done')
    expect(screen.queryByTestId('item-sheet')).toBeNull()
  })

  it('shows a 2D bench list (BenchMirror) when the scene posts error', async () => {
    await openLab(sessionWith(WITH_SODA))
    await screen.findByText(t('labPractice.welcomeBack'))
    await act(async () => scene.load())

    await act(async () => fromScene({ type: 'error', message: 'WebGL is not available' }))

    expect(screen.queryByTestId('lab-scene')).toBeNull()
    expect(screen.getByText(t('labMirror.table'))).toBeTruthy()
    expect(screen.getByText(t('labPractice.noWebgl'))).toBeTruthy()
    // An item and a free spot: open the bottle's sheet from the list.
    expect(screen.getByRole('button', { name: 'the table, on the left: free' })).toBeTruthy()
    await fireEvent.press(within(screen.getByTestId('bench-mirror')).getByRole('button', { name: /^Bottle or cup: / }))
    expect(within(screen.getByTestId('item-sheet')).getByText('Actions for Bottle or cup')).toBeTruthy()
    // Without the scene there is nothing to look closer at.
    expect(within(screen.getByTestId('item-sheet')).queryByRole('button', { name: 'Look closer' })).toBeNull()
  })

  describe('when the scene never says ready', () => {
    afterEach(() => jest.useRealTimers())

    it('falls back to the 2D bench after SCENE_READY_TIMEOUT_MS', async () => {
      await openLab(sessionWith(WITH_SODA))
      await screen.findByText(t('labPractice.welcomeBack'))
      jest.useFakeTimers()
      await act(async () => scene.load())

      await act(async () => jest.advanceTimersByTimeAsync(SCENE_READY_TIMEOUT_MS - 1))
      expect(screen.getByTestId('lab-scene')).toBeTruthy()
      await act(async () => jest.advanceTimersByTimeAsync(1))

      expect(screen.queryByTestId('lab-scene')).toBeNull()
      expect(screen.getByText(t('labMirror.table'))).toBeTruthy()
      // Final, as after an error: a late ready changes nothing.
      await act(async () => fromScene({ type: 'ready' }))
      expect(screen.queryByTestId('lab-scene')).toBeNull()
    })

    it('keeps the 3D bench when ready comes before the timeout', async () => {
      await openLab(sessionWith(WITH_SODA))
      await screen.findByText(t('labPractice.welcomeBack'))
      jest.useFakeTimers()
      await act(async () => scene.load())
      await act(async () => jest.advanceTimersByTimeAsync(SCENE_READY_TIMEOUT_MS / 2))
      await act(async () => fromScene({ type: 'ready' }))

      await act(async () => jest.advanceTimersByTimeAsync(SCENE_READY_TIMEOUT_MS * 2))

      expect(screen.getByTestId('lab-scene')).toBeTruthy()
      expect(screen.queryByText(t('labMirror.table'))).toBeNull()
    })
  })

  it('ignores bridge messages that fail parseBridgeMessage', async () => {
    await openLab(sessionWith(WITH_SODA))
    await screen.findByText(t('labPractice.welcomeBack'))
    await act(async () => scene.load())
    await waitFor(() => expect(sentOf('setup')).toHaveLength(1))

    await act(async () => {
      scene.post('not json')
      scene.post('{"v":2,"type":"ready"}')
      scene.post('{"type":"ready"}')
      scene.post('{"v":1,"type":"pick","ref":{"item":"bottle-or-cup"}}')
      scene.post('{"v":1,"type":"bench","bench":{"placed":[],"containers":[],"glow":[],"highlight":null}}')
      // A good message from a page that isn't the embed.
      scene.post('{"v":1,"type":"ready"}', 'https://evil.example/embed.html')
    })

    expect(sentOf('bench')).toHaveLength(0)
    expect(screen.getByText(t('sim.loading3d'))).toBeTruthy()
    expect(screen.queryByTestId('item-sheet')).toBeNull()
    expect(screen.getByTestId('lab-scene')).toBeTruthy()
  })

  it('locks the WebView to the embed page of the API origin', async () => {
    await openLab(sessionWith(WITH_SODA))
    await screen.findByText(t('labPractice.welcomeBack'))

    const props = scene.props()
    expect(props?.source).toEqual({ uri: EMBED })
    expect(props?.originWhitelist).toEqual([API_URL])
    expect(props?.injectedJavaScriptForMainFrameOnly).toBeUndefined()
    expect(scene.navigate(EMBED)).toBe(true)
    expect(scene.navigate(`${API_URL}/api/auth/me`)).toBe(false)
    expect(scene.navigate('https://evil.example/embed.html')).toBe(false)
  })

  it('sends setup once, then the bench, the camera and the reactions on every ready', async () => {
    // Vinegar before the colouring and the soap: the bubbles play, weakly (the order is wrong).
    const bench = [...WITH_SODA, add('vinegar', 3, 2)]
    const session = sessionWith(bench)
    await openLab(session)
    await screen.findByText(t('labPractice.welcomeBack'))
    await sceneReady()

    const [setup] = sentOf<Extract<ToScene, { type: 'setup' }>>('setup')
    expect(setup?.hubModels).toEqual({ tray: trayHubDetail().model satisfies HubModel })
    expect(setup?.roles).toEqual(Object.fromEntries(volcanoItems.map((i) => [i.hubDevice, i.roles])))
    expect(setup?.reducedMotion).toBe(true)
    const replay = { v: 1, type: 'effect', key: 'bottle-or-cup#1', effect: 'bubbles', strength: 'weak', tint: null, instant: true }
    const afterReady = (from: number) => scene.posted().slice(from)
    const firstReady = scene.posted().findIndex((m) => (m as { type: string }).type === 'bench')
    expect(afterReady(firstReady)).toEqual([
      { v: 1, type: 'bench', bench: viewOf(session, bench) },
      { v: 1, type: 'camera', view: 'reset' },
      replay,
    ])

    // The WebGL context came back: the scene mounted again from its last setup and lost the drawn reactions.
    const before = scene.posted().length
    await act(async () => fromScene({ type: 'ready' }))
    expect(afterReady(before)).toEqual([
      { v: 1, type: 'bench', bench: viewOf(session, bench) },
      { v: 1, type: 'camera', view: 'reset' },
      replay,
    ])
    expect(sentOf('setup')).toHaveLength(1)
  })

  it('stays on the 2D bench after an error, even if the scene says ready again', async () => {
    await openLab(sessionWith(WITH_SODA))
    await screen.findByText(t('labPractice.welcomeBack'))
    await sceneReady()
    const sent = scene.posted().length

    await act(async () => fromScene({ type: 'error', message: 'The WebGL context was lost' }))
    await act(async () => fromScene({ type: 'ready' }))
    await act(async () => fromScene({ type: 'pick', ref: bottle }))

    expect(screen.queryByTestId('lab-scene')).toBeNull()
    expect(screen.getByText(t('labMirror.table'))).toBeTruthy()
    expect(screen.queryByTestId('item-sheet')).toBeNull()
    expect(scene.posted()).toHaveLength(sent)
  })

  it('shows the 2D bench next to the scene when a screen reader is on', async () => {
    jest.spyOn(AccessibilityInfo, 'isScreenReaderEnabled').mockResolvedValue(true)
    await openLab(sessionWith(WITH_SODA))
    await screen.findByText(t('labPractice.welcomeBack'))

    expect(await screen.findByText(t('labMirror.table'))).toBeTruthy()
    expect(screen.getByTestId('lab-scene')).toBeTruthy()
    expect(screen.queryByText(t('labPractice.noWebgl'))).toBeNull()
  })

  it('reloads the server bench when another device saved first (409 with its progress)', async () => {
    const session = sessionWith(WITH_SODA)
    const theirs = [...SET_UP, add('vinegar', 3, 1)]
    const conflict = json(409, {
      error: { code: 'stale_progress', message: 'changed', details: [] },
      progress: volcanoProgress({ bench: theirs, benchVersion: 7, activeSeconds: 60 }),
    })
    const fetchMock = await openLab(session, { [SAVE]: conflict })
    await screen.findByText(t('labPractice.welcomeBack'))
    await sceneReady()

    await fromShelf('Food colouring', 'Add a drop: Add to…', 'Bottle or cup')

    expect(await screen.findByText(t('labPractice.reloaded'))).toBeTruthy()
    expect(bodiesOf(fetchMock, SAVE)).toHaveLength(1)
    await waitFor(() => expect(lastBench()).toEqual(viewOf(session, theirs)))
  })

  it('flashes a warning and shows it, without saving', async () => {
    const fetchMock = await openLab(sessionWith(SET_UP.slice(0, 2)), { [SAVE]: saves(3) })
    await screen.findByText(t('labPractice.welcomeBack'))
    await sceneReady()
    await fromShelf('Baking soda', 'Scoop in: Add to…', 'Bottle or cup')

    expect(await screen.findByText('You need the tablespoon to measure the baking soda. Put it on the table first.')).toBeTruthy()
    expect(sentOf('flash')).toEqual([{ v: 1, type: 'flash', keys: ['baking-soda', 'tablespoon'] }])
    expect(bodiesOf(fetchMock, SAVE)).toHaveLength(0)
    // The bench is unchanged; the sheet still offers the containers (they glow) to try again.
    expect(lastBench()).toEqual({ ...viewOf(sessionWith(null), SET_UP.slice(0, 2)), glow: ['bottle-or-cup#1'] })
  })
})
