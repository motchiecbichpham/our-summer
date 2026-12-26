import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { GestureDetector } from 'react-native-gesture-handler'

import { useI18n } from '../../../i18n/useI18n'
import { type ShelfTile } from '../../../shared'
import { fontFamily } from '../../../theme/fonts'
import { tokens } from '../../../theme/tokens'
import { frontViewUrl } from '../../hub/hubViews'
import { Icon, SvgImage } from '../../ui'
import { type Point } from './useBenchDrag'
import { useDragPan } from './useDragPan'

const PICTURE_SIZE = 32
const TILE_SIZE = 72
const BADGE_SIZE = 12

/** Dragging from the shelf: off when drag is (a screen reader, the 2D bench). */
export type ShelfDrag = {
  enabled: boolean
  onStart: (slug: string, at: Point) => void
  onMove: (at: Point) => void
  onEnd: (at: Point, canceled: boolean) => void
}

type ShelfProps = { tiles: ShelfTile[]; onOpen: (slug: string) => void; drag: ShelfDrag }

/** Every item given for the experiment, drawn as on the bench, in one column in the side panel, which scrolls by itself; a hold drags one. */
export function Shelf({ tiles, onOpen, drag }: ShelfProps) {
  const { t } = useI18n()
  return (
    <ScrollView accessibilityLabel={t('labPractice.shelfLabel')} style={styles.shelf} contentContainerStyle={styles.column} testID="lab-shelf">
      {tiles.map((tile) => (
        <Tile key={tile.item.slug} tile={tile} onOpen={onOpen} drag={drag} />
      ))}
    </ScrollView>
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
      <Pressable
        role="button"
        accessibilityLabel={item.name}
        accessibilityValue={inUse ? { text: t('mobile.lab.inUse') } : undefined}
        onPress={() => onOpen(item.slug)}
        style={[styles.tile, left === 0 ? styles.used : null]}
      >
        <SvgImage url={frontViewUrl(item.hubDevice)} size={PICTURE_SIZE} />
        <Text numberOfLines={2} style={styles.name}>
          {item.name}
        </Text>
        {inUse ? (
          <View style={styles.badge}>
            <Icon name="check" size={BADGE_SIZE} color={tokens.color['success-ink']} bold />
          </View>
        ) : null}
      </Pressable>
    </GestureDetector>
  )
}

const styles = StyleSheet.create({
  shelf: { flex: 1 },
  column: { alignItems: 'center', gap: tokens.space[2], paddingHorizontal: tokens.space[2], paddingBottom: tokens.space[2] },
  // `minHeight`: a larger system text makes the tile taller instead of cutting its picture.
  tile: {
    width: TILE_SIZE,
    minHeight: TILE_SIZE,
    alignItems: 'center',
    padding: tokens.space[1],
    borderRadius: tokens.radius.sm,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: tokens.color['line-strong'],
    backgroundColor: tokens.color.raised,
  },
  used: { backgroundColor: tokens.color['bg-2'] },
  name: { textAlign: 'center', fontFamily: fontFamily.bold, fontSize: tokens.font.sm, lineHeight: tokens.space[4], color: tokens.color.ink },
  badge: { position: 'absolute', top: tokens.space[1], right: tokens.space[1], padding: 2, borderRadius: tokens.radius.sm, backgroundColor: tokens.color.green },
})
