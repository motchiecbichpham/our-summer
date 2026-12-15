import { act, renderHook } from '@testing-library/react-native'
import { AccessibilityInfo } from 'react-native'

import { type LabItem } from '../../../shared'
import { useScene, type SceneLink } from './useScene'

/** One array for every render: a new one each time would set the scene up again each time. */
const NO_ITEMS: LabItem[] = []

const LINK: { current: SceneLink } = {
  current: { view: () => ({ placed: [], containers: [], glow: [], highlight: null }), replay: () => [], pick: () => {}, pickSpot: () => {} },
}

beforeAll(() => {
  process.env.EXPO_PUBLIC_API_URL = 'http://api.test:3001'
})

beforeEach(() => {
  jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(false)
})

/** The hook with a fake WebView that records what the app posts. */
async function setUp() {
  const hook = await renderHook(() => useScene(NO_ITEMS, LINK))
  const posted: unknown[] = []
  ;(hook.result.current.webRef as { current: unknown }).current = { postMessage: (raw: string) => posted.push(JSON.parse(raw)) }
  const probes = () => posted.filter((m) => (m as { type: string }).type === 'probe')
  const ready = () => act(async () => hook.result.current.onMessage({ v: 1, type: 'ready' }))
  return { hook, probes, ready }
}

describe('probing the scene', () => {
  it('sends nothing before the scene is ready', async () => {
    const { hook, probes } = await setUp()

    await act(async () => hook.result.current.probe(10, 20, () => {}))

    expect(probes()).toEqual([])
  })

  it('asks the scene what is under a point and hands back its answer', async () => {
    const { hook, probes, ready } = await setUp()
    await ready()
    const onKey = jest.fn()

    await act(async () => hook.result.current.probe(10, 20, onKey))
    await act(async () => hook.result.current.onMessage({ v: 1, type: 'probe-result', id: 1, key: 'bottle-or-cup#1' }))

    expect(probes()).toEqual([{ v: 1, type: 'probe', id: 1, x: 10, y: 20 }])
    expect(onKey).toHaveBeenCalledWith('bottle-or-cup#1')
  })

  it('drops an answer to an older probe', async () => {
    const { hook, ready } = await setUp()
    await ready()
    const first = jest.fn()
    const second = jest.fn()

    await act(async () => hook.result.current.probe(1, 1, first))
    await act(async () => hook.result.current.probe(2, 2, second))
    await act(async () => hook.result.current.onMessage({ v: 1, type: 'probe-result', id: 1, key: 'tray#1' }))

    expect(first).not.toHaveBeenCalled()
    expect(second).not.toHaveBeenCalled()

    await act(async () => hook.result.current.onMessage({ v: 1, type: 'probe-result', id: 2, key: 'tray#1' }))
    expect(second).toHaveBeenCalledWith('tray#1')
  })
})
