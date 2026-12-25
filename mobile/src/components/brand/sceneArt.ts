import { type ImageSourcePropType } from 'react-native'

// The scenes and floating tiles around Pin (docs/specs/mobile-splash-login-home.md, "Art"): drawn by
// tools/draw-scenes.py, rendered to PNGs by tools/render-art.sh. Interface art shipped with the app, not content.

export type SceneName = 'meadow' | 'rainbow'

/** A hero scene: 390 x 460, the hills along its bottom edge. */
export const SCENES: Record<SceneName, ImageSourcePropType> = {
  meadow: require('../../../assets/images/scene-meadow.png'),
  rainbow: require('../../../assets/images/scene-rainbow.png'),
}
export const SCENE_ASPECT_RATIO = 390 / 460

/** The splash's scene: the whole screen, 390 x 844, with Pin's spot at its centre. */
export const SPLASH_SCENE: ImageSourcePropType = require('../../../assets/images/scene-splash.png')
export const SPLASH_SCENE_ASPECT_RATIO = 390 / 844

export type TileKind = 'flask' | 'bolt' | 'atom' | 'magnet'

export const TILES: Record<TileKind, ImageSourcePropType> = {
  flask: require('../../../assets/images/tile-flask.png'),
  bolt: require('../../../assets/images/tile-bolt.png'),
  atom: require('../../../assets/images/tile-atom.png'),
  magnet: require('../../../assets/images/tile-magnet.png'),
}

/** Where a tile floats: a fraction of its frame's width and height (0..1, its centre) and a tilt in degrees. */
export type TileSpot = { kind: TileKind; x: number; y: number; size: number; tilt: number }
