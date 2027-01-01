import { isValidElement, type ReactElement, type ReactNode } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'

import { shadows } from '../../theme/shadows'
import { tokens } from '../../theme/tokens'
import { Cover } from '../ui'

const PRESSED_OPACITY = 0.75
/** The cover's height on a card in a two-column grid. */
export const COVER_CARD_HEIGHT = 112

export type CoverCardProps = {
  /** The card's name for a screen reader. */
  label: string
  /** Opens the item; without it (nothing to open) the card only shows. */
  onPress?: () => void
  /** The item's own image, or a drawing for an item that has none. */
  cover: { url: string; alt: string } | ReactElement
  coverHeight: number
  children: ReactNode
}

/** A list's card: the item's own cover across its top, its words under it; the whole card opens it. */
export function CoverCard({ label, onPress, cover, coverHeight, children }: CoverCardProps) {
  const content = (
    <>
      {isValidElement(cover) ? <View style={[styles.cover, styles.art, { height: coverHeight }]}>{cover}</View> : <Cover url={cover.url} alt={cover.alt} style={[styles.cover, { height: coverHeight }]} />}
      <View style={styles.words}>{children}</View>
    </>
  )
  if (!onPress) {
    return (
      <View accessible accessibilityLabel={label} style={styles.card}>
        {content}
      </View>
    )
  }
  return (
    <Pressable role="link" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [styles.card, pressed ? styles.pressed : null]}>
      {content}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  card: { flexGrow: 1, borderRadius: tokens.radius.card, backgroundColor: tokens.color.surface, ...shadows.card },
  pressed: { opacity: PRESSED_OPACITY },
  cover: { aspectRatio: undefined, borderRadius: 0, borderTopLeftRadius: tokens.radius.card, borderTopRightRadius: tokens.radius.card },
  art: { overflow: 'hidden' },
  words: { flexGrow: 1, gap: tokens.space[1], padding: tokens.space[3], paddingBottom: tokens.space[4] },
})
