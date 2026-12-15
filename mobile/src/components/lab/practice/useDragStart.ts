// Starts a drag once the bench and the shelf are measured (window points need their places). A gesture that ends
// before that never starts its drag.
import { useCallback, useMemo, useRef } from 'react'

import { measureAreas, type ViewRef } from './measure'
import { type BenchDrag, type Point } from './useBenchDrag'

export function useDragStart(drag: BenchDrag) {
  const sceneBox: ViewRef = useRef(null)
  const shelfRow: ViewRef = useRef(null)
  /** Counts gestures: a measure that comes back after its gesture ended is dropped. */
  const gesture = useRef(0)

  const startWith = useCallback(
    (begin: () => void) => {
      const id = ++gesture.current
      void measureAreas(sceneBox, shelfRow).then((areas) => {
        if (gesture.current !== id) return
        drag.setAreas(areas)
        begin()
      })
    },
    [drag],
  )

  const onEnd = useCallback(
    (at: Point, canceled: boolean) => {
      gesture.current++
      drag.end(at, canceled)
    },
    [drag],
  )

  const handlers = useMemo(
    () => ({
      bench: {
        onStart: (at: Point) => startWith(() => drag.startBench(at)),
        onMove: drag.move,
        onEnd,
      },
      shelf: {
        onStart: (slug: string, at: Point) => startWith(() => drag.startShelf(slug, at)),
        onMove: drag.move,
        onEnd,
      },
    }),
    [startWith, drag, onEnd],
  )

  return { sceneBox, shelfRow, ...handlers }
}
