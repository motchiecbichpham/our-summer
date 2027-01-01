import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { badgeState, toGo, type StarLevel, type StarSummary } from '../../shared'
import { text } from '../../theme/text'
import { tokens } from '../../theme/tokens'
import { inRows } from '../layout/Grid'
import { Button, Card } from '../ui'
import { ToyImage } from './ToyImage'

const TOYS_PER_PLANK = 3
const TOY_SIZE = 84
const PLANK_HEIGHT = 14

/**
 * All the toys in level order, three to a wooden shelf: the awake ones in colour, the next one with the stars it still
 * needs, the others as silhouettes. Pressing a toy shows its details under its shelf.
 */
export function ToyShelf({ summary }: { summary: StarSummary }) {
  const [open, setOpen] = useState<number | null>(null)
  return (
    <Card testID="toy-shelf" style={styles.shelf}>
      {inRows(summary.levels, TOYS_PER_PLANK).map((row) => {
        const opened = row.find((l) => l.level === open)
        return (
          <View key={row[0]?.level} style={styles.row}>
            <View style={styles.toys}>
              {Array.from({ length: TOYS_PER_PLANK }, (_, i) => {
                const level = row[i]
                return (
                  <View key={i} style={styles.cell}>
                    {level ? <Toy level={level} summary={summary} open={open === level.level} onPress={() => setOpen(open === level.level ? null : level.level)} /> : null}
                  </View>
                )
              })}
            </View>
            <View aria-hidden style={styles.plank} />
            <View style={styles.toys}>
              {Array.from({ length: TOYS_PER_PLANK }, (_, i) => (
                <ToyLabel key={i} level={row[i]} summary={summary} />
              ))}
            </View>
            {opened ? <ToyDetails level={opened} locked={badgeState(opened.level, summary.level) !== 'earned'} onClose={() => setOpen(null)} /> : null}
          </View>
        )
      })}
    </Card>
  )
}

/** "Awake", "100 to go" for the next toy, "Level 5" for the ones after it. */
function useToyState(level: StarLevel | undefined, summary: StarSummary): string {
  const { t } = useI18n()
  if (!level) return ''
  const state = badgeState(level.level, summary.level)
  if (state === 'earned') return t('achievements.earned')
  return state === 'next' ? t('progress.toGo', { n: toGo(level, summary.total) }) : t('achievements.level', { n: level.level })
}

function Toy({ level, summary, open, onPress }: { level: StarLevel; summary: StarSummary; open: boolean; onPress: () => void }) {
  const { t } = useI18n()
  const state = useToyState(level, summary)
  const levelText = t('achievements.level', { n: level.level })
  return (
    <Pressable
      role="button"
      accessibilityLabel={[level.name, levelText, ...(state === levelText ? [] : [state])].join(', ')}
      accessibilityState={{ expanded: open }}
      onPress={onPress}
    >
      <ToyImage url={level.imageUrl} size={TOY_SIZE} locked={badgeState(level.level, summary.level) !== 'earned'} />
    </Pressable>
  )
}

/** Under the plank; the toy's button already reads it out. */
function ToyLabel({ level, summary }: { level: StarLevel | undefined; summary: StarSummary }) {
  const state = useToyState(level, summary)
  const awake = level !== undefined && badgeState(level.level, summary.level) === 'earned'
  return (
    <View style={styles.cell} aria-hidden>
      <Text style={styles.name}>{level?.name}</Text>
      <Text style={[styles.state, awake ? styles.awake : null]}>{state}</Text>
    </View>
  )
}

function ToyDetails({ level, locked, onClose }: { level: StarLevel; locked: boolean; onClose: () => void }) {
  const { t } = useI18n()
  return (
    <Card tint={locked ? 'sky-soft' : 'green-soft'}>
      <Text role="heading" style={text.cardTitle}>
        {t('stars.levelName', { n: level.level, name: level.name })}
      </Text>
      <Text style={text.body}>{level.tagline}</Text>
      <Text style={text.body}>{t('achievements.needed', { n: level.minStars })}</Text>
      <Button compact label={t('achievements.close')} variant="secondary" onPress={onClose} style={styles.close} />
    </Card>
  )
}

const styles = StyleSheet.create({
  shelf: { gap: tokens.space[5] },
  row: { gap: tokens.space[2] },
  toys: { flexDirection: 'row', gap: tokens.space[1] },
  cell: { flex: 1, alignItems: 'center' },
  plank: { height: PLANK_HEIGHT, marginTop: -tokens.space[2], borderRadius: PLANK_HEIGHT / 2, backgroundColor: tokens.color['sun-deep'] },
  name: { ...text.smallStrong, textAlign: 'center' },
  state: { ...text.small, textAlign: 'center' },
  awake: { color: tokens.color['green-ink'] },
  close: { alignSelf: 'flex-start' },
})
