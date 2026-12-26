import { StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { useGoBack } from '../../navigation/useGoBack'
import { fontFamily } from '../../theme/fonts'
import { MIN_TOUCH_TARGET, tokens } from '../../theme/tokens'
import { IconButton } from './IconButton'

const TITLE_LINES = 2

export type ScreenHeaderProps = {
  /** The page shown, once loaded; empty while it loads. */
  title: string
  /**
   * Shows the back button. Back is always the previous screen; this is only where it goes when there is none.
   * Left out on a tab's own page, opened from the tab bar.
   */
  backFallback?: string
}

/** Every page's bar but Home's, fixed above the scrolling content: back (if any), the page's title in the centre, then a line. */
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
  return <IconButton icon="back" role="link" accessibilityLabel={t('mobile.back')} onPress={goBack} />
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: tokens.space[2],
    minHeight: MIN_TOUCH_TARGET + tokens.space[3],
    paddingHorizontal: tokens.space[3],
    paddingVertical: tokens.space[1],
    borderBottomWidth: 1,
    borderBottomColor: tokens.color.line,
    backgroundColor: tokens.color.bg,
  },
  side: { width: MIN_TOUCH_TARGET },
  title: { flex: 1, fontFamily: fontFamily.extraBold, fontSize: tokens.font.lg, color: tokens.color.ink, textAlign: 'center' },
})
