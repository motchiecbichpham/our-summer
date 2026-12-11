import { useEffect, useState } from 'react'
import { AccessibilityInfo } from 'react-native'

/** Whether a screen reader (VoiceOver, TalkBack) is on: the 3D bench can't be read, so the 2D list shows too. */
export function useScreenReader(): boolean {
  const [on, setOn] = useState(false)
  useEffect(() => {
    let live = true
    AccessibilityInfo.isScreenReaderEnabled()
      .then((value) => live && setOn(value))
      .catch(() => {
        // Unknown: keep the list hidden; the 3D bench still works by touch.
      })
    const sub = AccessibilityInfo.addEventListener('screenReaderChanged', setOn)
    return () => {
      live = false
      sub.remove()
    }
  }, [])
  return on
}
