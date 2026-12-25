import Ionicons from '@expo/vector-icons/Ionicons'
import { Pressable, StyleSheet, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { useI18n } from '../../i18n/useI18n'
import { MIN_TOUCH_TARGET, tokens } from '../../theme/tokens'
import { PinPicture } from '../brand/PinPicture'
import { SceneHero } from '../brand/SceneHero'
import { type SceneName } from '../brand/sceneArt'
import { SpeechBubble } from '../brand/SpeechBubble'

const BACK_ICON_SIZE = 22

/** How big the hero is in each mode: create account has the longer form, so its scene and Pin are smaller. */
export type HeroSize = { height: number; pinWidth: number }

export type PinHeroProps = {
  scene: SceneName
  size: HeroSize
  /** Pin's line, read once as plain text (Pin is decorative). */
  bubble: string
  onBack: () => void
}

/** The top of sign-in: the scene, the back button below the status bar, then Pin with a speech bubble. */
export function PinHero({ scene, size, bubble, onBack }: PinHeroProps) {
  const { t } = useI18n()
  const insets = useSafeAreaInsets()
  return (
    <SceneHero scene={scene} height={size.height + insets.top} testID="signin-hero">
      <Pressable
        role="button"
        accessibilityLabel={t('mobile.back')}
        onPress={onBack}
        testID="signin-back"
        style={[styles.back, { top: insets.top + tokens.space[2] }]}
      >
        <Ionicons name="chevron-back" size={BACK_ICON_SIZE} color={tokens.color.ink} />
      </Pressable>
      {/* Pin stands on the hills, above the sheet's rounded edge; the bubble speaks from its left. */}
      <View style={styles.row}>
        <SpeechBubble text={bubble} />
        <PinPicture width={size.pinWidth} />
      </View>
    </SceneHero>
  )
}

const styles = StyleSheet.create({
  back: {
    position: 'absolute',
    left: tokens.space[4],
    zIndex: 1,
    width: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: MIN_TOUCH_TARGET / 2,
    borderWidth: 1,
    borderColor: tokens.color.line,
    backgroundColor: tokens.color.raised,
  },
  row: {
    position: 'absolute',
    left: tokens.space[5],
    right: tokens.space[5],
    bottom: tokens.radius.lg + tokens.space[2],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: tokens.space[4],
  },
})
