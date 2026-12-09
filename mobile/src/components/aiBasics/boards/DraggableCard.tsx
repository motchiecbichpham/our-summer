import { useState, type ReactNode } from 'react'
import { Pressable, StyleSheet } from 'react-native'
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler'

import { board } from './boardStyles'

type DraggableCardProps = {
  label: string
  picked: boolean
  disabled: boolean
  /** The tap path: pick the card, then a bin's "Put it here" (works with a screen reader). */
  onPick: () => void
  /** The drag path: the card was let go at this screen point. */
  onDrop: (x: number, y: number) => void
  children: ReactNode
}

/** A Sort card that can be tapped to pick it, or dragged onto a bin. */
export function DraggableCard({ label, picked, disabled, onPick, onDrop, children }: DraggableCardProps) {
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const pan = usePanGesture({
    enabled: !disabled,
    runOnJS: true,
    disableReanimated: true,
    onUpdate: (e) => setOffset({ x: e.translationX, y: e.translationY }),
    onDeactivate: (e) => {
      setOffset({ x: 0, y: 0 })
      if (!e.canceled) onDrop(e.absoluteX, e.absoluteY)
    },
  })
  const dragging = offset.x !== 0 || offset.y !== 0
  return (
    <GestureDetector gesture={pan}>
      <Pressable
        role="button"
        accessibilityLabel={label}
        accessibilityState={{ selected: picked, disabled }}
        disabled={disabled}
        onPress={onPick}
        style={[board.tile, picked ? board.picked : null, dragging ? styles.lifted : null, { transform: [{ translateX: offset.x }, { translateY: offset.y }] }]}
      >
        {children}
      </Pressable>
    </GestureDetector>
  )
}

const styles = StyleSheet.create({
  // Above the bins while it moves.
  lifted: { zIndex: 1, elevation: 4 },
})
