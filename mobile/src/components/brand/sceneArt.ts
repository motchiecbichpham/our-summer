import { type ImageSourcePropType } from 'react-native'

// The scenes behind the pages' tops: interface art shipped with the app, not content. To add one: the SVG in
// assets/art/, a line in tools/render-art.sh, a line here.
export const SCENES = {
  splash: require('../../../assets/images/scene-splash.png'),
  welcome: require('../../../assets/images/scene-welcome.png'),
  signIn: require('../../../assets/images/scene-sign-in.png'),
  meadow: require('../../../assets/images/scene-home.png'),
  toyBox: require('../../../assets/images/scene-toy-box.png'),
  guess: require('../../../assets/images/scene-guess.png'),
  me: require('../../../assets/images/scene-me.png'),
  lab: require('../../../assets/images/scene-lab-header.png'),
  labBench: require('../../../assets/images/scene-lab-bench.png'),
  life: require('../../../assets/images/scene-life-science.png'),
  ai: require('../../../assets/images/scene-ai-header.png'),
  aiLesson: require('../../../assets/images/scene-ai-lesson.png'),
  done: require('../../../assets/images/scene-done.png'),
} satisfies Record<string, ImageSourcePropType>

export type SceneName = keyof typeof SCENES
