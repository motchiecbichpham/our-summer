import { useState } from 'react'
import { Image, StyleSheet, View } from 'react-native'

import { assetUrl } from '../../api/client'
import { tokens } from '../../theme/tokens'

type ToyImageProps = { url: string; size: number; locked?: boolean }

/**
 * A toy's front-right view, from the URL the API returns. A locked toy is the same image as a silhouette (a tint, as
 * the web's CSS filter). If the image fails, the frame stays empty: no made-up placeholder art (the web's ToyImage).
 */
export function ToyImage({ url, size, locked = false }: ToyImageProps) {
  const [failed, setFailed] = useState<string | null>(null)
  return (
    <View style={[styles.frame, { width: size, height: size }]} aria-hidden>
      {failed !== url ? (
        <Image
          source={{ uri: assetUrl(url) }}
          style={[styles.image, locked ? styles.locked : null]}
          onError={() => setFailed(url)}
        />
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  frame: { borderRadius: tokens.radius.default, backgroundColor: tokens.color['bg-2'], overflow: 'hidden' },
  image: { width: '100%', height: '100%', resizeMode: 'contain' },
  locked: { tintColor: tokens.color['line-strong'] },
})
