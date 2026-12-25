import { StyleSheet, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { PinPicture } from '../brand/PinPicture'
import { SceneHero } from '../brand/SceneHero'
import { Avatar } from '../ui'
import { tokens } from '../../theme/tokens'

/** The scene's height below the status bar: the hills and Pin, then the sheet's rounded edge. */
const HERO_HEIGHT = 220
const PIN_WIDTH = 92
/** The initial's circle, half over the scene and half over the sheet. */
const AVATAR_SIZE = 104
/** The sheet-coloured ring that lifts the circle off the scene. */
const AVATAR_RING = 6

/** The top of Profile: the meadow under the status bar, with Pin standing on the hills at the right. */
export function ProfileHero() {
  const insets = useSafeAreaInsets()
  return (
    <SceneHero scene="meadow" height={HERO_HEIGHT + insets.top} testID="profile-hero">
      <View style={styles.pin}>
        <PinPicture width={PIN_WIDTH} />
      </View>
    </SceneHero>
  )
}

/** The shared avatar, large, on a sheet-coloured ring; it rises out of the sheet over the scene. */
export function ProfileAvatar({ nickname }: { nickname: string }) {
  return (
    <View style={styles.ring}>
      <Avatar nickname={nickname} size={AVATAR_SIZE} />
    </View>
  )
}

const RING_SIZE = AVATAR_SIZE + AVATAR_RING * 2

const styles = StyleSheet.create({
  pin: { position: 'absolute', right: tokens.space[5], bottom: tokens.radius.lg + tokens.space[1] },
  ring: {
    alignSelf: 'center',
    // Half the circle sits over the scene: up past the sheet's padding and its overlap.
    marginTop: -(RING_SIZE / 2 + tokens.space[5]),
    width: RING_SIZE,
    height: RING_SIZE,
    borderRadius: RING_SIZE / 2,
    padding: AVATAR_RING,
    backgroundColor: tokens.color.sheet,
  },
})
