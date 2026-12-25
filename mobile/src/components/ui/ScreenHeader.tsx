import { useRouter, type Href } from 'expo-router'
import { StyleSheet, Text, View } from 'react-native'

import { fontFamily } from '../../theme/fonts'
import { MIN_TOUCH_TARGET, tokens } from '../../theme/tokens'
import { splitArrows } from './Icon'
import { IconButton } from './IconButton'

export type ScreenHeaderProps = {
  /** The page shown, once loaded; empty while it loads. */
  title: string
  /** Where back goes (a list), so it works after a deep link too. */
  backHref: string
  /** The back button's name for screen readers. */
  backLabel: string
}

/** A detail screen's bar, fixed above its scrolling content: back, the page's title, then a line. */
export function ScreenHeader({ title, backHref, backLabel }: ScreenHeaderProps) {
  const router = useRouter()
  return (
    <View style={styles.bar} testID="screen-header">
      <IconButton
        icon="back"
        role="link"
        accessibilityLabel={splitArrows(backLabel).text}
        onPress={() => router.navigate(backHref as Href)}
      />
      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>
    </View>
  )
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
  title: { flex: 1, fontFamily: fontFamily.bold, fontSize: tokens.font.md, color: tokens.color.ink },
})
