import { Pressable, ScrollView, StyleSheet, Text } from 'react-native'

import { useI18n } from '../../../i18n/useI18n'
import { type ShelfTile } from '../../../shared'
import { fontFamily } from '../../../theme/fonts'
import { tokens } from '../../../theme/tokens'
import { frontViewUrl } from '../../hub/hubViews'
import { SvgImage } from '../../ui'

const PICTURE_SIZE = 56
const TILE_WIDTH = 104

/** Every item given for the experiment, drawn as on the bench, in a row to scroll; a tap opens the item sheet. */
export function Shelf({ tiles, onOpen }: { tiles: ShelfTile[]; onOpen: (slug: string) => void }) {
  const { t } = useI18n()
  return (
    <ScrollView horizontal accessibilityLabel={t('labPractice.shelfLabel')} contentContainerStyle={styles.row} testID="lab-shelf">
      {tiles.map(({ item, left, inUse }) => (
        <Pressable key={item.slug} role="button" accessibilityLabel={item.name} onPress={() => onOpen(item.slug)} style={[styles.tile, left === 0 ? styles.used : null]}>
          <SvgImage url={frontViewUrl(item.hubDevice)} size={PICTURE_SIZE} />
          <Text numberOfLines={2} style={styles.name}>
            {item.name}
          </Text>
          {inUse ? <Text style={styles.state}>{t('mobile.lab.inUse')}</Text> : null}
        </Pressable>
      ))}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  row: { gap: tokens.space[2], paddingVertical: tokens.space[1] },
  tile: {
    width: TILE_WIDTH,
    alignItems: 'center',
    gap: tokens.space[1],
    paddingHorizontal: tokens.space[2],
    paddingVertical: tokens.space[2],
    borderRadius: tokens.radius.default,
    borderWidth: 1,
    borderColor: tokens.color['line-strong'],
    backgroundColor: tokens.color.raised,
  },
  used: { backgroundColor: tokens.color['bg-2'] },
  name: { textAlign: 'center', fontFamily: fontFamily.bold, fontSize: tokens.font.sm, color: tokens.color.ink },
  state: { fontFamily: fontFamily.regular, fontSize: tokens.font.sm, color: tokens.color.muted },
})
