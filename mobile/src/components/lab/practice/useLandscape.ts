// Turns the phone for the lab (docs/specs/mobile-lab-landscape.md, FR-1, FR-2, BR-2): landscape, either way up, and no
// tab bar while the lab is the screen shown; portrait and the tab bar again on leaving by any route. The lab can stay
// mounted under another tab, so this follows the focus, not the mount.
import { useFocusEffect, useNavigation } from 'expo-router'
import * as ScreenOrientation from 'expo-screen-orientation'
import { useCallback } from 'react'

import { hiddenTabBarStyle, tabBarStyle } from '../../../theme/tabBar'

async function turnTo(lock: ScreenOrientation.OrientationLock) {
  try {
    await ScreenOrientation.lockAsync(lock)
  } catch {
    // The phone refused to turn (E-5): the lab's layout also fits a portrait screen, so it goes on.
  }
}

export function useLandscape(on: boolean) {
  const navigation = useNavigation()
  useFocusEffect(
    useCallback(() => {
      if (!on) return
      const tabs = navigation.getParent()
      tabs?.setOptions({ tabBarStyle: hiddenTabBarStyle })
      void turnTo(ScreenOrientation.OrientationLock.LANDSCAPE)
      return () => {
        tabs?.setOptions({ tabBarStyle })
        void turnTo(ScreenOrientation.OrientationLock.PORTRAIT_UP)
      }
    }, [on, navigation]),
  )
}
