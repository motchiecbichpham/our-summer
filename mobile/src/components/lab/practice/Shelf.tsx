import { Pressable, ScrollView, StyleSheet, Text } from 'react-native'

import { useI18n } from '../../../i18n/useI18n'
import { type ShelfTile } from '../../../shared'
import { fontFamily } from '../../../theme/fonts'
import { MIN_TOUCH_TARGET, tokens } from '../../../theme/tokens'

/** Every item given for the experiment, in a row to scroll; a tap opens the item sheet. */
export function Shelf({ tiles, onOpen }: { tiles: ShelfTile[]; onOpen: (slug: string) => void }) {
  const { t } = useI18n()
  return (
    <ScrollView horizontal accessibilityLabel={t('labPractice.shelfLabel')} contentContainerStyle={styles.row} testID="lab-shelf">
      {tiles.map(({ item, left, inUse }) => (
        <Pressable key={item.slug} role="button" accessibilityLabel={item.name} onPress={() => onOpen(item.slug)} style={[styles.tile, left === 0 ? styles.used : null]}>
          <Text style={styles.name}>{item.name}</Text>
          {inUse ? <Text style={styles.state}>{t('mobile.lab.inUse')}</Text> : null}
        </Pressable>
      ))}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  row: { gap: tokens.space[2], paddingVertical: tokens.space[1] },
  tile: {
    minHeight: MIN_TOUCH_TARGET,
    justifyContent: 'center',
    paddingHorizontal: tokens.space[3],
    paddingVertical: tokens.space[2],
    borderRadius: tokens.radius.default,
    borderWidth: 1,
    borderColor: tokens.color['line-strong'],
    backgroundColor: tokens.color.raised,
  },
  used: { backgroundColor: tokens.color['bg-2'] },
  name: { fontFamily: fontFamily.bold, fontSize: tokens.font.md, color: tokens.color.ink },
  state: { fontFamily: fontFamily.regular, fontSize: tokens.font.sm, color: tokens.color.muted },
})
