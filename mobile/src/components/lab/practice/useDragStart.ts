// Starts a drag once the bench and the shelf are measured (window points need their places). A gesture that ends
// before that never starts its drag.
import { useCallback, useMemo, useRef, useState } from 'react'

import { measureAreas, type ViewRef } from './measure'
import { type BenchDrag, type Point } from './useBenchDrag'

export function useDragStart(drag: BenchDrag) {
  const sceneBox: ViewRef = useRef(null)
  const shelfPanel: ViewRef = useRef(null)
  const screenBox: ViewRef = useRef(null)
  /** The lab screen's window position: window points minus this are screen points. */
  const [origin, setOrigin] = useState<Point>({ x: 0, y: 0 })
  /** Counts gestures: a measure that comes back after its gesture ended is dropped. */
  const gesture = useRef(0)

  const startWith = useCallback(
    (begin: () => void) => {
      const id = ++gesture.current
      void measureAreas(sceneBox, shelfPanel, screenBox).then(({ screen, ...areas }) => {
        if (gesture.current !== id) return
        drag.setAreas(areas)
        setOrigin(screen ? { x: screen.x, y: screen.y } : { x: 0, y: 0 })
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

  /** Drops a running drag, and one still waiting for its measure. */
  const cancel = useCallback(() => {
    gesture.current++
    drag.cancel()
  }, [drag])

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

  return { sceneBox, shelfPanel, screenBox, origin, cancel, ...handlers }
}
