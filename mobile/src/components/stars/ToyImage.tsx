import { useState } from 'react'
import { Image } from 'expo-image'
import { StyleSheet, View } from 'react-native'

import { assetUrl } from '../../api/client'
import { tokens } from '../../theme/tokens'

/** A locked toy's silhouette colour. */
const LOCKED_TINT = tokens.color['line-strong']

type ToyImageProps = { url: string; size: number; locked?: boolean }

/**
 * A toy's front-right view, from the URL the API returns. A locked toy is the same image as a silhouette (a tint, as
 * the web's CSS filter). The views are SVG, which React Native's Image can't draw: expo-image can, and tints them.
 * If the image fails, the frame stays empty: no made-up placeholder art (the web's ToyImage, achievements.md).
 */
export function ToyImage({ url, size, locked = false }: ToyImageProps) {
  const [failed, setFailed] = useState<string | null>(null)
  return (
    <View style={[styles.frame, { width: size, height: size }]} aria-hidden>
      {failed !== url ? (
        <Image
          source={{ uri: assetUrl(url) }}
          style={styles.image}
          contentFit="contain"
          tintColor={locked ? LOCKED_TINT : undefined}
          onError={() => setFailed(url)}
        />
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  frame: { borderRadius: tokens.radius.default, backgroundColor: tokens.color['bg-2'], overflow: 'hidden' },
  image: { width: '100%', height: '100%' },
})
