import { useFocusEffect, useNavigation } from 'expo-router'
import { useCallback } from 'react'

/**
 * No tab bar while this screen is the one shown (the lab, an AI activity): it gets the whole screen. The screen can
 * stay mounted under another tab, so this follows the focus, not the mount.
 */
export function useHiddenTabBar(on = true) {
  const navigation = useNavigation()
  useFocusEffect(
    useCallback(() => {
      if (!on) return
      const tabs = navigation.getParent()
      tabs?.setOptions({ tabBarStyle: { display: 'none' } })
      return () => tabs?.setOptions({ tabBarStyle: undefined })
    }, [on, navigation]),
  )
}
