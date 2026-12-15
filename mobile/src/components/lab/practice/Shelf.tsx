import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { GestureDetector } from 'react-native-gesture-handler'

import { useI18n } from '../../../i18n/useI18n'
import { type ShelfTile } from '../../../shared'
import { fontFamily } from '../../../theme/fonts'
import { tokens } from '../../../theme/tokens'
import { frontViewUrl } from '../../hub/hubViews'
import { SvgImage } from '../../ui'
import { type Point } from './useBenchDrag'
import { type ViewRef } from './measure'
import { useDragPan } from './useDragPan'

const PICTURE_SIZE = 56
const TILE_WIDTH = 104

/** Dragging from the shelf: off when drag is (a screen reader, the 2D bench). */
export type ShelfDrag = {
  enabled: boolean
  onStart: (slug: string, at: Point) => void
  onMove: (at: Point) => void
  onEnd: (at: Point, canceled: boolean) => void
}

type ShelfProps = { tiles: ShelfTile[]; onOpen: (slug: string) => void; drag: ShelfDrag; rowRef: ViewRef }

/** Every item given for the experiment, drawn as on the bench, in a row to scroll; a tap opens the item sheet, a hold drags it. */
export function Shelf({ tiles, onOpen, drag, rowRef }: ShelfProps) {
  const { t } = useI18n()
  return (
    <View ref={rowRef} collapsable={false}>
      <ScrollView horizontal accessibilityLabel={t('labPractice.shelfLabel')} contentContainerStyle={styles.row} testID="lab-shelf">
        {tiles.map((tile) => (
          <Tile key={tile.item.slug} tile={tile} onOpen={onOpen} drag={drag} />
        ))}
      </ScrollView>
    </View>
  )
}

function Tile({ tile: { item, left, inUse }, onOpen, drag }: { tile: ShelfTile; onOpen: (slug: string) => void; drag: ShelfDrag }) {
  const { t } = useI18n()
  const pan = useDragPan({
    testID: `lab-drag-shelf-${item.slug}`,
    enabled: drag.enabled,
    onStart: (at) => drag.onStart(item.slug, at),
    onMove: drag.onMove,
    onEnd: drag.onEnd,
  })
  return (
    <GestureDetector gesture={pan}>
      <Pressable role="button" accessibilityLabel={item.name} onPress={() => onOpen(item.slug)} style={[styles.tile, left === 0 ? styles.used : null]}>
        <SvgImage url={frontViewUrl(item.hubDevice)} size={PICTURE_SIZE} />
        <Text numberOfLines={2} style={styles.name}>
          {item.name}
        </Text>
        {inUse ? <Text style={styles.state}>{t('mobile.lab.inUse')}</Text> : null}
      </Pressable>
    </GestureDetector>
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
