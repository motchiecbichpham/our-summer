import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { badgeBar, badgeState, toGo, type StarLevel, type StarSummary } from '../../shared'
import { fontFamily } from '../../theme/fonts'
import { MIN_TOUCH_TARGET, tokens } from '../../theme/tokens'
import { Button, Card } from '../ui'
import { StarBar } from './StarBar'
import { ToyImage } from './ToyImage'

/** A shelf toy's size: the web's .toy-shelf image (stars.css). */
const SHELF_TOY_SIZE = 64
/** Two toys a row on a phone, with the gap between them. */
const BADGE_WIDTH = '47%'

/**
 * All 8 toys in level order (the web's ToyShelf): earned ones in colour with a ✓, the next one with its bar, the
 * others as silhouettes. Pressing a toy shows its details under the shelf. Every student sees the same shelf.
 */
export function ToyShelf({ summary }: { summary: StarSummary }) {
  const { t } = useI18n()
  const [open, setOpen] = useState<number | null>(null)
  const currentMin = summary.levels.find((l) => l.level === summary.level)?.minStars ?? 0
  const opened = summary.levels.find((l) => l.level === open)

  return (
    <View style={styles.shelf}>
      <Text role="heading" style={styles.title}>
        {t('achievements.shelf')}
      </Text>
      <View style={styles.grid}>
        {summary.levels.map((level) => {
          const state = badgeState(level.level, summary.level)
          const bar = badgeBar(level, summary.total, summary.levels)
          return (
            <View key={level.level} style={styles.badge}>
              <Pressable
                role="button"
                accessibilityLabel={`${level.name}, ${t('achievements.level', { n: level.level })}`}
                accessibilityState={{ expanded: open === level.level }}
                onPress={() => setOpen(open === level.level ? null : level.level)}
                style={styles.toy}
              >
                <ToyImage url={level.imageUrl} size={SHELF_TOY_SIZE} locked={state !== 'earned'} />
                <Text style={styles.name}>{level.name}</Text>
                <Text style={styles.level}>
                  {t('achievements.level', { n: level.level })}
                  {state === 'earned' ? <Text accessibilityLabel={t('achievements.earned')}> ✓</Text> : null}
                </Text>
              </Pressable>
              {bar ? <StarBar bar={bar} min={state === 'next' ? currentMin : 0} name={level.name} /> : null}
              {state === 'next' ? <Text style={styles.level}>{t('stars.toGo', { n: toGo(level, summary.total) })}</Text> : null}
            </View>
          )
        })}
      </View>
      {opened ? <ToyDetails level={opened} locked={badgeState(opened.level, summary.level) !== 'earned'} onClose={() => setOpen(null)} /> : null}
    </View>
  )
}

function ToyDetails({ level, locked, onClose }: { level: StarLevel; locked: boolean; onClose: () => void }) {
  const { t } = useI18n()
  return (
    <Card highlighted>
      <ToyImage url={level.imageUrl} size={SHELF_TOY_SIZE} locked={locked} />
      <Text role="heading" style={styles.name}>
        {t('stars.levelName', { n: level.level, name: level.name })}
      </Text>
      <Text style={styles.level}>{level.tagline}</Text>
      <Text style={styles.level}>{t('achievements.needed', { n: level.minStars })}</Text>
      <Button label={t('achievements.close')} variant="ghost" onPress={onClose} style={styles.close} />
    </Card>
  )
}

const styles = StyleSheet.create({
  shelf: { gap: tokens.space[3] },
  title: { fontFamily: fontFamily.bold, fontSize: tokens.font.sm, color: tokens.color.muted, textTransform: 'uppercase' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.space[3] },
  badge: { width: BADGE_WIDTH, gap: tokens.space[1] },
  toy: { minHeight: MIN_TOUCH_TARGET, alignItems: 'center', gap: tokens.space[1] },
  name: { fontFamily: fontFamily.bold, fontSize: tokens.font.md, color: tokens.color.ink, textAlign: 'center' },
  level: { fontFamily: fontFamily.regular, fontSize: tokens.font.base, color: tokens.color['ink-2'] },
  close: { alignSelf: 'flex-start' },
})
