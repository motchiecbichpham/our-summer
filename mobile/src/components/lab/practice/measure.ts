// Where the bench, the side panel (the shelf) and the lab screen are on screen, for a drag's window points. Read when a
// drag starts: collapsing the panel or turning the phone moves them between drags, and turning it cancels one.
import { type ComponentRef, type RefObject } from 'react'
import { type View } from 'react-native'

import { type DragAreas, type Rect } from './useBenchDrag'

/** A View's ref (the native element, which can be measured). */
export type ViewRef = RefObject<ComponentRef<typeof View> | null>

function measureRect(view: ComponentRef<typeof View> | null): Promise<Rect | null> {
  if (!view) return Promise.resolve(null)
  return new Promise((resolve) => view.measureInWindow((x, y, width, height) => resolve({ x, y, width, height })))
}

/** The drop areas, and the lab screen's own place (the floating picture is drawn in its coordinates). */
export type MeasuredAreas = DragAreas & { screen: Rect | null }

export async function measureAreas(bench: ViewRef, shelf: ViewRef, screen: ViewRef): Promise<MeasuredAreas> {
  const [benchRect, shelfRect, screenRect] = await Promise.all([measureRect(bench.current), measureRect(shelf.current), measureRect(screen.current)])
  return { bench: benchRect, shelf: shelfRect, screen: screenRect }
}
