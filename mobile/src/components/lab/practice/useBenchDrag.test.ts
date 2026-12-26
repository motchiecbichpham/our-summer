import { act, renderHook } from '@testing-library/react-native'

import { labModelOf, labRules, POUR_MS, SHELF, type LabFact, type LabRef } from '../../../shared'
import { volcanoSession } from '../../../testing/labSessionFixtures'
import { PICK_AFTER_DRAG_MS, useBenchDrag, type BenchDragOptions, type Rect } from './useBenchDrag'

const model = labModelOf(volcanoSession())
const tray: LabRef = { item: 'tray', instance: 1 }
const bottle: LabRef = { item: 'bottle-or-cup', instance: 1 }
const spoon: LabRef = { item: 'tablespoon', instance: 1 }
/** The tray in the middle, the bottle on it and the spoon on the right. */
const SET_UP: LabFact[] = [
  { action: 'place', subject: tray, target: { spot: 'table-centre' } },
  { action: 'place', subject: bottle, target: tray },
  { action: 'place', subject: spoon, target: { spot: 'table-right' } },
]
const BENCH: Rect = { x: 0, y: 100, width: 300, height: 280 }
const SHELF_ROW: Rect = { x: 0, y: 500, width: 300, height: 120 }
/** Window points over the bench, and what the scene says is under each (bench-relative). */
const OVER_BOTTLE = { x: 150, y: 200 }
const OVER_SPOT = { x: 40, y: 200 }
const OVER_SPOON = { x: 250, y: 200 }
const OVER_SHELF = { x: 100, y: 550 }
const OUTSIDE = { x: 100, y: 450 }
const SCENE: Record<string, string> = { '150,100': 'bottle-or-cup#1', '40,100': 'table-left', '250,100': 'tablespoon#1' }

type Props = { playing: boolean; enabled: boolean }

async function setUp(start: LabFact[] = SET_UP, initialProps: Props = { playing: true, enabled: true }) {
  const benchRef = { current: start }
  const performed: labRules.LabIntent[] = []
  /** Answers held back until `answer()`, to test stale answers. */
  const pending: (() => void)[] = []
  let holdAnswers = false
  const options = {
    model,
    benchRef,
    perform: jest.fn((intent: labRules.LabIntent) => {
      const outcome = labRules.apply(model, benchRef.current, intent)
      if (outcome.kind !== 'applied') return outcome.kind
      performed.push(intent)
      benchRef.current = outcome.bench
      return 'applied' as const
    }),
    probe: (x: number, y: number, onKey: (key: string | null) => void) => {
      const reply = () => onKey(SCENE[`${x},${y}`] ?? null)
      if (holdAnswers) pending.push(reply)
      else reply()
    },
    onWarn: jest.fn(),
    onGesture: jest.fn(),
  } satisfies Omit<BenchDragOptions, keyof Props>
  const hook = await renderHook((props: Props) => useBenchDrag({ ...options, ...props }), { initialProps })
  const drag = () => hook.result.current
  await act(async () => drag().setAreas({ bench: BENCH, shelf: SHELF_ROW }))
  const hold = () => {
    holdAnswers = true
  }
  const answer = (i: number) => act(async () => pending[i]())
  return { drag, performed, options, hook, benchRef, hold, answer }
}

beforeEach(() => jest.useFakeTimers())
afterEach(() => jest.useRealTimers())

describe('useBenchDrag', () => {
  it('adds one unit of a substance dropped on the bottle', async () => {
    const { drag, performed } = await setUp()

    await act(async () => drag().startShelf('baking-soda', OVER_SHELF))
    await act(async () => drag().move(OVER_BOTTLE))
    await act(async () => drag().end(OVER_BOTTLE, false))

    expect(performed).toEqual([{ kind: 'add', substance: 'baking-soda', container: bottle }])
  })

  it('glows the targets and highlights the one under the finger while dragging', async () => {
    const { drag } = await setUp()

    await act(async () => drag().startShelf('baking-soda', OVER_SHELF))
    await act(async () => drag().move(OVER_BOTTLE))

    expect(drag().glow).toEqual(['bottle-or-cup#1'])
    expect(drag().highlight).toBe('bottle-or-cup#1')
    expect(drag().ghost).toEqual({ slug: 'baking-soda', at: OVER_BOTTLE, units: null })
  })

  it('warns when a substance is dropped on a table spot', async () => {
    const { drag, performed, options } = await setUp()

    await act(async () => drag().startShelf('baking-soda', OVER_SHELF))
    await act(async () => drag().move(OVER_SPOT))
    await act(async () => drag().end(OVER_SPOT, false))

    expect(performed).toEqual([])
    expect(options.onWarn).toHaveBeenCalledWith('into_container')
  })

  it('puts a bench item back when dropped on the shelf', async () => {
    const { drag, performed } = await setUp()

    await act(async () => drag().startBench(OVER_SPOON))
    await act(async () => drag().move(OVER_SHELF))
    await act(async () => drag().end(OVER_SHELF, false))

    expect(performed).toEqual([{ kind: 'put_back', item: spoon }])
  })

  it('does nothing when let go outside the bench and the shelf', async () => {
    const { drag, performed, options } = await setUp()

    await act(async () => drag().startShelf('baking-soda', OVER_SHELF))
    await act(async () => drag().move(OUTSIDE))
    await act(async () => drag().end(OUTSIDE, false))

    expect(performed).toEqual([])
    expect(options.onWarn).not.toHaveBeenCalled()
    expect(drag().ghost).toBeNull()
    expect(drag().glow).toBeNull()
  })

  it('does not start a drag from a table spot', async () => {
    const { drag } = await setUp()

    await act(async () => drag().startBench(OVER_SPOT))

    expect(drag().ghost).toBeNull()
  })

  it('pours a liquid held over the bottle, one unit each POUR_MS, and adds no more on release', async () => {
    const { drag, performed } = await setUp()

    await act(async () => drag().startShelf('vinegar', OVER_SHELF))
    await act(async () => drag().move(OVER_BOTTLE))
    await act(async () => jest.advanceTimersByTime(POUR_MS * 2 + 100))
    await act(async () => drag().end(OVER_BOTTLE, false))

    expect(performed).toHaveLength(3)
    expect(drag().ghost).toBeNull()
  })

  it('stops pouring when the finger leaves the bottle', async () => {
    const { drag, performed } = await setUp()

    await act(async () => drag().startShelf('vinegar', OVER_SHELF))
    await act(async () => drag().move(OVER_BOTTLE))
    await act(async () => drag().move(OUTSIDE))
    await act(async () => jest.advanceTimersByTime(POUR_MS * 3))

    expect(performed).toHaveLength(1)
  })

  it('ignores an answer to an older probe', async () => {
    const { drag, hold, answer } = await setUp()
    await act(async () => drag().startShelf('baking-soda', OVER_SHELF))
    hold()

    await act(async () => drag().move(OVER_BOTTLE))
    await act(async () => drag().move(OUTSIDE))
    await answer(0)

    expect(drag().highlight).toBeNull()
  })

  it('cancels the drag and the pour when the phase leaves playing', async () => {
    const { drag, hook, performed } = await setUp()
    await act(async () => drag().startShelf('vinegar', OVER_SHELF))
    await act(async () => drag().move(OVER_BOTTLE))

    await hook.rerender({ playing: false, enabled: true })
    await act(async () => jest.advanceTimersByTime(POUR_MS * 3))

    expect(performed).toHaveLength(1)
    expect(drag().ghost).toBeNull()
    expect(drag().glow).toBeNull()
  })

  it('drops the drag without a move when it is cancelled', async () => {
    const { drag, performed } = await setUp()
    await act(async () => drag().startShelf('baking-soda', OVER_SHELF))
    await act(async () => drag().move(OVER_BOTTLE))

    await act(async () => drag().cancel())
    await act(async () => drag().end(OVER_BOTTLE, false))

    expect(performed).toEqual([])
    expect(drag().ghost).toBeNull()
  })

  it('stops pouring when unmounted', async () => {
    const { drag, hook, options } = await setUp()
    await act(async () => drag().startShelf('vinegar', OVER_SHELF))
    await act(async () => drag().move(OVER_BOTTLE))

    await hook.unmount()
    await act(async () => jest.advanceTimersByTime(POUR_MS * 3))

    expect(options.perform).toHaveBeenCalledTimes(1)
  })

  it('does not start while disabled', async () => {
    const { drag } = await setUp(SET_UP, { playing: true, enabled: false })

    await act(async () => drag().startShelf('baking-soda', OVER_SHELF))

    expect(drag().ghost).toBeNull()
  })

  it('says a drag just ended for a moment, so the tap it ends with is ignored', async () => {
    const { drag } = await setUp()
    await act(async () => drag().startShelf('baking-soda', OVER_SHELF))
    await act(async () => drag().end(OVER_SHELF, false))

    expect(drag().justEnded()).toBe(true)
    await act(async () => jest.advanceTimersByTime(PICK_AFTER_DRAG_MS + 1))
    expect(drag().justEnded()).toBe(false)
  })

  it('tells the coach while a drag runs', async () => {
    const { drag, options } = await setUp()

    await act(async () => drag().startShelf('baking-soda', OVER_SHELF))
    await act(async () => drag().end(OUTSIDE, true))

    expect(options.onGesture.mock.calls).toEqual([[true, 'baking-soda'], [false, 'baking-soda']])
    expect(SHELF).toBe('shelf')
  })
})
