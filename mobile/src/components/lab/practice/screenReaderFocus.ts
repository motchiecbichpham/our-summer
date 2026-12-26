import { type RefObject, type ComponentRef } from 'react'
import { AccessibilityInfo, type View } from 'react-native'

/** Moves the screen reader to a view (for a container, to the first thing in it). */
export function focusScreenReader(ref: RefObject<ComponentRef<typeof View> | null>) {
  if (ref.current) AccessibilityInfo.sendAccessibilityEvent(ref.current, 'focus')
}
