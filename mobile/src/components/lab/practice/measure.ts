// Where the bench and the shelf are on screen, for a drag's window points. Read when a drag starts: the bench sticks to
// the top while the screen scrolls, so it can move between drags but not during one.
import { type ComponentRef, type RefObject } from 'react'
import { type View } from 'react-native'

import { type DragAreas, type Rect } from './useBenchDrag'

/** A View's ref (the native element, which can be measured). */
export type ViewRef = RefObject<ComponentRef<typeof View> | null>

function measureRect(view: ComponentRef<typeof View> | null): Promise<Rect | null> {
  if (!view) return Promise.resolve(null)
  return new Promise((resolve) => view.measureInWindow((x, y, width, height) => resolve({ x, y, width, height })))
}

export async function measureAreas(bench: ViewRef, shelf: ViewRef): Promise<DragAreas> {
  const [benchRect, shelfRect] = await Promise.all([measureRect(bench.current), measureRect(shelf.current)])
  return { bench: benchRect, shelf: shelfRect }
}
