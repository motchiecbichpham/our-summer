import { useState } from 'react'
import { Image } from 'expo-image'
import { StyleSheet, Text, View, type ImageStyle, type StyleProp, type ViewStyle } from 'react-native'

import { assetUrl } from '../../api/client'
import { text } from '../../theme/text'
import { tokens } from '../../theme/tokens'

// The covers are 1280x720 (docs/specs/life-science-list.md, "Card cover").
export const COVER_ASPECT_RATIO = 16 / 9

/**
 * A cover (course, experiment, case); if the image fails, its alt text shows on a neutral background (spec E-4).
 * expo-image, not React Native's Image: most covers are SVG, which React Native's Image cannot draw.
 */
export function Cover({ url, alt, style }: { url: string; alt: string; style?: StyleProp<ImageStyle & ViewStyle> }) {
  const [failed, setFailed] = useState(false)
  if (failed) {
    return (
      <View style={[styles.cover, styles.fallback, style]}>
        <Text style={styles.alt}>{alt}</Text>
      </View>
    )
  }
  return (
    <Image
      accessible
      accessibilityLabel={alt}
      source={{ uri: assetUrl(url) }}
      style={[styles.cover, style]}
      contentFit="cover"
      onError={() => setFailed(true)}
    />
  )
}

const styles = StyleSheet.create({
  cover: { width: '100%', aspectRatio: COVER_ASPECT_RATIO, borderRadius: tokens.radius.tile, backgroundColor: tokens.color['sky-soft'] },
  fallback: { justifyContent: 'center', padding: tokens.space[3] },
  alt: { ...text.small, color: tokens.color.muted, textAlign: 'center' },
})
