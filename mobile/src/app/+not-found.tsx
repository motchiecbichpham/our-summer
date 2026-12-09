import { Redirect, type Href } from 'expo-router'

import { LEARN_PATH } from '../navigation/paths'

/** An unknown path opens Learn (docs/specs/mobile-app.md, F3). */
export default function NotFoundScreen() {
  return <Redirect href={LEARN_PATH as Href} />
}
