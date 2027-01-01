import { StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { useGoBack } from '../../navigation/useGoBack'
import { centred, text } from '../../theme/text'
import { tokens } from '../../theme/tokens'
import { IconButton } from './IconButton'

const TITLE_LINES = 2
const SIDE_WIDTH = 46

export type ScreenHeaderProps = {
  /** The page shown, once loaded; empty while it loads. */
  title: string
  /** Shows the back button. Back is always the previous screen; this is only where it goes when there is none. */
  backFallback?: string
}

/** The bar of a page without a scene, fixed above the scrolling content: back (if any), then the page's title in the centre. */
export function ScreenHeader({ title, backFallback }: ScreenHeaderProps) {
  return (
    <View style={styles.bar} testID="screen-header">
      <View style={styles.side} testID="screen-header-left">
        {backFallback !== undefined ? <BackButton fallback={backFallback} /> : null}
      </View>
      <Text role={title ? 'heading' : undefined} style={styles.title} numberOfLines={TITLE_LINES}>
        {title}
      </Text>
      {/* As wide as the left side, so the title sits in the middle of the screen. */}
      <View style={styles.side} testID="screen-header-right" />
    </View>
  )
}

function BackButton({ fallback }: { fallback: string }) {
  const { t } = useI18n()
  const goBack = useGoBack(fallback)
  return <IconButton raised icon="back" role="link" accessibilityLabel={t('mobile.back')} onPress={goBack} />
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', gap: tokens.space[2], minHeight: 62, paddingHorizontal: tokens.space[5], paddingVertical: tokens.space[2], backgroundColor: tokens.color.bg },
  side: { width: SIDE_WIDTH },
  title: { ...centred(text.heading), flex: 1, textAlign: 'center' },
})
