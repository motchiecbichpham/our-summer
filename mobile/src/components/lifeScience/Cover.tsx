import { useState } from 'react'
import { Image } from 'expo-image'
import { StyleSheet, Text, View } from 'react-native'

import { assetUrl } from '../../api/client'
import { fontFamily } from '../../theme/fonts'
import { tokens } from '../../theme/tokens'

// The covers are 1280x720 (docs/specs/life-science-list.md, "Card cover").
export const COVER_ASPECT_RATIO = 16 / 9

/**
 * A cover (course, experiment, case); if the image fails, its alt text shows on a neutral background (spec E-4).
 * expo-image, not React Native's Image: most covers are SVG, which React Native's Image cannot draw.
 */
export function Cover({ url, alt }: { url: string; alt: string }) {
  const [failed, setFailed] = useState(false)
  if (failed) {
    return (
      <View style={[styles.cover, styles.fallback]}>
        <Text style={styles.alt}>{alt}</Text>
      </View>
    )
  }
  return (
    <Image
      accessible
      accessibilityLabel={alt}
      source={{ uri: assetUrl(url) }}
      style={styles.cover}
      contentFit="cover"
      onError={() => setFailed(true)}
    />
  )
}

const styles = StyleSheet.create({
  cover: { width: '100%', aspectRatio: COVER_ASPECT_RATIO, borderRadius: tokens.radius.default, backgroundColor: tokens.color['bg-2'] },
  fallback: { justifyContent: 'center', padding: tokens.space[3] },
  alt: { fontFamily: fontFamily.regular, fontSize: tokens.font.sm, color: tokens.color.muted, textAlign: 'center' },
})
