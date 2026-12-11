import { useState } from 'react'
import { Image } from 'expo-image'
import { StyleSheet, View } from 'react-native'

import { assetUrl } from '../../api/client'
import { tokens } from '../../theme/tokens'

export type SvgImageProps = {
  /** The API path of the image (`imageUrl`, a Device Hub view). */
  url: string
  /** The frame is a square of this size. */
  size: number
  /** Paints the drawing in one colour (a locked toy's silhouette). */
  tintColor?: string
  /** What the drawing shows. Without it the frame is hidden from screen readers (its name is text beside it). */
  label?: string
}

/**
 * An SVG the API serves (a Device Hub object's view, a toy). React Native's Image can't draw SVG; expo-image can, and
 * tints it. If the image fails, the frame stays empty: no made-up placeholder art.
 */
export function SvgImage({ url, size, tintColor, label }: SvgImageProps) {
  const [failed, setFailed] = useState<string | null>(null)
  const a11y = label ? { accessible: true, accessibilityRole: 'image' as const, accessibilityLabel: label } : { 'aria-hidden': true }
  return (
    <View style={[styles.frame, { width: size, height: size }]} {...a11y}>
      {failed !== url ? (
        <Image source={{ uri: assetUrl(url) }} style={styles.image} contentFit="contain" tintColor={tintColor} onError={() => setFailed(url)} />
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  frame: { borderRadius: tokens.radius.default, backgroundColor: tokens.color['bg-2'], overflow: 'hidden' },
  image: { width: '100%', height: '100%' },
})
