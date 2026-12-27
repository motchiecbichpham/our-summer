import { Pressable, StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../../i18n/useI18n'
import { type MirrorEntry } from '../../../shared'
import { fontFamily } from '../../../theme/fonts'
import { MIN_TOUCH_TARGET, tokens } from '../../../theme/tokens'

type BenchMirrorProps = {
  entries: MirrorEntry[]
  onOpen: (key: string) => void
  /** The scene failed: say why the list stands in for it. */
  fallback: boolean
  /** What the last reaction looks like, in words, where the scene can't show it. */
  reaction: string | null
}

/** The 2D bench, when the 3D scene can't run or can't be read: each item with its place and contents, and each free spot. */
export function BenchMirror({ entries, onOpen, fallback, reaction }: BenchMirrorProps) {
  const { t } = useI18n()
  return (
    <View style={styles.box} testID="bench-mirror">
      {fallback ? <Text style={styles.note}>{t('labPractice.noWebgl')}</Text> : null}
      {reaction ? (
        <Text accessibilityLiveRegion="polite" style={styles.text}>
          {reaction}
        </Text>
      ) : null}
      <Text role="heading" style={styles.title}>
        {t('labMirror.table')}
      </Text>
      <View role="list" style={styles.list}>
        {entries.map((entry) => (
          <Pressable key={entry.key} role="button" accessibilityLabel={entry.label} onPress={() => onOpen(entry.key)} style={[styles.item, entry.wrong ? styles.wrong : null]}>
            <Text style={styles.text}>{entry.label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  box: { gap: tokens.space[2] },
  note: { fontFamily: fontFamily.regular, fontSize: tokens.font.base, color: tokens.color.muted },
  title: { fontFamily: fontFamily.bold, fontSize: tokens.font.md, color: tokens.color.ink },
  list: { gap: tokens.space[2] },
  item: { minHeight: MIN_TOUCH_TARGET, justifyContent: 'center', padding: tokens.space[3], borderRadius: tokens.radius.default, borderWidth: 1, borderColor: tokens.color['line-strong'], backgroundColor: tokens.color.raised },
  wrong: { backgroundColor: tokens.color['red-tile'], borderColor: tokens.color['red-tile-line'] },
  text: { fontFamily: fontFamily.medium, fontSize: tokens.font.md, color: tokens.color.ink },
})
