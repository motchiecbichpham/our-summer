import { type ReactNode } from 'react'
import { Image, StyleSheet, View } from 'react-native'

import { tokens } from '../../theme/tokens'
import { SCENE_ASPECT_RATIO, SCENES, type SceneName } from './sceneArt'

export type SceneHeroProps = {
  scene: SceneName
  /** The hero's height in points. The scene keeps its hills at the bottom: a shorter hero crops its sky. */
  height: number
  /** Pin, the bubble, the back button: laid over the scene. */
  children: ReactNode
  testID?: string
}

/** The illustrated top of welcome and sign-in, edge to edge and under the status bar. */
export function SceneHero({ scene, height, children, testID }: SceneHeroProps) {
  return (
    <View testID={testID} style={[styles.hero, { height }]}>
      <Image source={SCENES[scene]} accessible={false} aria-hidden resizeMode="cover" style={styles.scene} />
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  // The sky's top colour fills any room above the scene.
  hero: { overflow: 'hidden', backgroundColor: tokens.color['3d-liquid'] },
  scene: { position: 'absolute', left: 0, right: 0, bottom: 0, width: '100%', height: undefined, aspectRatio: SCENE_ASPECT_RATIO },
})
