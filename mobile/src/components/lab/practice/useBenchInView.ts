// Keeps the right thing on screen on a phone: an open item sheet scrolls to the bench (which sticks to the top, with
// the sheet right under it), and a card over the bench scrolls back to the top, where cards are.
import { useCallback, useEffect, useRef, type ComponentRef } from 'react'
import { type LayoutChangeEvent, type ScrollView } from 'react-native'

import { type Sheet } from './useItemSheet'

export function useBenchInView({ covered, sheet }: { covered: boolean; sheet: Sheet | null }) {
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null)
  const sceneTop = useRef(0)
  const onSceneLayout = useCallback((event: LayoutChangeEvent) => {
    sceneTop.current = event.nativeEvent.layout.y
  }, [])

  useEffect(() => {
    if (covered) scrollRef.current?.scrollTo({ y: 0, animated: true })
  }, [covered])

  // Each step of the sheet (its actions, a place, the amount) starts at its top.
  useEffect(() => {
    if (sheet) scrollRef.current?.scrollTo({ y: sceneTop.current, animated: true })
  }, [sheet])

  return { scrollRef, onSceneLayout }
}
