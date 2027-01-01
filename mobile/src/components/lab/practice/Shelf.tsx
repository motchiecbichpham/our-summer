import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { GestureDetector } from 'react-native-gesture-handler'

import { useI18n } from '../../../i18n/useI18n'
import { type ShelfTile } from '../../../shared'
import { text } from '../../../theme/text'
import { tokens } from '../../../theme/tokens'
import { frontViewUrl } from '../../hub/hubViews'
import { Icon, SvgImage } from '../../ui'
import { type Point } from './useBenchDrag'
import { useDragPan } from './useDragPan'

const PICTURE_SIZE = 56
const TILE = { width: 94, minHeight: 112 }
const BADGE_SIZE = 14

/** Dragging from the shelf: off when drag is (a screen reader, the 2D bench). */
export type ShelfDrag = {
  enabled: boolean
  onStart: (slug: string, at: Point) => void
  onMove: (at: Point) => void
  onEnd: (at: Point, canceled: boolean) => void
}

type ShelfProps = { tiles: ShelfTile[]; onOpen: (slug: string) => void; drag: ShelfDrag }

/** Every item given for the experiment, drawn as on the bench, in one row that scrolls sideways; a hold drags one. */
export function Shelf({ tiles, onOpen, drag }: ShelfProps) {
  const { t } = useI18n()
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} accessibilityLabel={t('labPractice.shelfLabel')} style={styles.shelf} contentContainerStyle={styles.row} testID="lab-shelf">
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
        style={[styles.tile, inUse ? styles.inUse : null, left === 0 ? styles.used : null]}
      >
        <SvgImage url={frontViewUrl(item.hubDevice)} size={PICTURE_SIZE} />
        <Text numberOfLines={2} style={styles.name}>
          {item.name}
        </Text>
        {inUse ? (
          <View style={styles.badge}>
            <Icon name="check" size={BADGE_SIZE} color={tokens.color.surface} />
          </View>
        ) : null}
      </Pressable>
    </GestureDetector>
  )
}

const styles = StyleSheet.create({
  // Its own height in the sheet, never stretched.
  shelf: { flexGrow: 0 },
  row: { gap: 10, paddingHorizontal: tokens.space[5], paddingTop: 6 },
  // `minHeight`: a larger system text makes the tile taller instead of cutting its picture.
  tile: {
    ...TILE,
    alignItems: 'center',
    gap: tokens.space[1],
    padding: tokens.space[2],
    borderRadius: tokens.radius.button,
    borderWidth: 3,
    borderColor: tokens.color.surface,
    backgroundColor: tokens.color.surface,
  },
  inUse: { borderColor: tokens.color.green },
  used: { backgroundColor: tokens.color['green-soft'] },
  name: { ...text.tiny, textAlign: 'center' },
  badge: { position: 'absolute', top: -8, right: -6, padding: tokens.space[1], borderRadius: tokens.radius.tile, backgroundColor: tokens.color['green-ink'] },
})
