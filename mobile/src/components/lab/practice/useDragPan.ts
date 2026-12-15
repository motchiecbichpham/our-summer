// The drag gesture of the lab's shelf tiles and 3D bench: a pan that starts only after a hold, so a swipe still
// scrolls and a quick tap stays a tap (as the AI Basics cards). It reports window points.
import { useRef } from 'react'
import { usePanGesture } from 'react-native-gesture-handler'

import { DRAG_AFTER_HOLD_MS } from '../../aiBasics/boards/DraggableCard'
import { type Point } from './useBenchDrag'

export type DragPanHandlers = {
  onStart: (at: Point) => void
  onMove: (at: Point) => void
  onEnd: (at: Point, canceled: boolean) => void
}

type DragPanOptions = DragPanHandlers & { testID: string; enabled: boolean }

const pointOf = (e: { absoluteX: number; absoluteY: number }): Point => ({
  x: e.absoluteX,
  y: e.absoluteY,
})

export function useDragPan({ testID, enabled, ...handlers }: DragPanOptions) {
  // The gesture may keep the callbacks it was created with: it reads the latest through a ref.
  const latest = useRef(handlers)
  latest.current = handlers
  return usePanGesture({
    testID,
    enabled,
    activateAfterLongPress: DRAG_AFTER_HOLD_MS,
    runOnJS: true,
    disableReanimated: true,
    onActivate: (e) => latest.current.onStart(pointOf(e)),
    onUpdate: (e) => latest.current.onMove(pointOf(e)),
    onDeactivate: (e) => latest.current.onEnd(pointOf(e), e.canceled),
  })
}
