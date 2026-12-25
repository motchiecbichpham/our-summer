import { Image, StyleSheet, View } from 'react-native'

import { TILES, type TileSpot } from './sceneArt'

/** The icon tiles floating around Pin, placed by fractions of the frame they fill. Decorative and still. */
export function FloatingTiles({ spots }: { spots: readonly TileSpot[] }) {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none" aria-hidden>
      {spots.map(({ kind, x, y, size, tilt }) => (
        <Image
          key={kind}
          source={TILES[kind]}
          accessible={false}
          style={[
            styles.tile,
            {
              width: size,
              height: size,
              left: `${x * 100}%`,
              top: `${y * 100}%`,
              transform: [{ translateX: -size / 2 }, { translateY: -size / 2 }, { rotate: `${tilt}deg` }],
            },
          ]}
        />
      ))}
    </View>
  )
}

const styles = StyleSheet.create({ tile: { position: 'absolute' } })
