import { Image, StyleSheet, View } from 'react-native'

import { SCENES, type SceneName } from './sceneArt'

/** A scene filling the view it is in, cropped to its shape. Decorative. */
export function SceneImage({ scene }: { scene: SceneName }) {
  return (
    <View style={StyleSheet.absoluteFill}>
      <Image source={SCENES[scene]} accessible={false} aria-hidden resizeMode="cover" style={styles.fill} />
    </View>
  )
}

// `width`/`height`: the art's own size would win over the edges alone. They are shares of the wrapper, which covers its
// parent's padding too.
const styles = StyleSheet.create({ fill: { width: '100%', height: '100%' } })
