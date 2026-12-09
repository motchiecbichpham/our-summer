import { StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { amountText, splitMaterials, type ExperimentDetailMaterial, type MaterialKind, type MessageKey } from '../../shared'
import { fontFamily } from '../../theme/fonts'
import { tokens } from '../../theme/tokens'
import { materialKinds } from './labDisplay'

const COLUMNS: { kind: MaterialKind; titleKey: MessageKey }[] = [
  { kind: 'ingredient', titleKey: 'experiment.ingredients' },
  { kind: 'equipment', titleKey: 'experiment.equipment' },
]

/** "What you need": ingredients, then equipment, each in order with its amount; a kind with none is left out. */
export function MaterialsList({ materials }: { materials: ExperimentDetailMaterial[] }) {
  const { t, lang } = useI18n()
  const { ingredients, equipment } = splitMaterials(materials)
  const byKind = { ingredient: ingredients, equipment }
  return (
    <View style={styles.groups}>
      {COLUMNS.filter(({ kind }) => byKind[kind].length > 0).map(({ kind, titleKey }) => (
        <View key={kind} style={styles.group}>
          <Text role="heading" style={styles.groupTitle}>
            {t(titleKey)}
          </Text>
          <View role="list" style={styles.list}>
            {byKind[kind].map((m) => {
              const amount = amountText(m, t, lang)
              return (
                <View key={m.slug} role="listitem" style={styles.row}>
                  <Text style={styles.mark} aria-hidden>
                    {materialKinds[kind].symbol}
                  </Text>
                  <Text style={styles.name}>{m.name}</Text>
                  {amount ? <Text style={styles.amount}>{amount}</Text> : null}
                </View>
              )
            })}
          </View>
        </View>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  groups: { gap: tokens.space[4] },
  group: { gap: tokens.space[2] },
  groupTitle: { fontFamily: fontFamily.bold, fontSize: tokens.font.md, color: tokens.color.ink },
  list: { gap: tokens.space[2] },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', gap: tokens.space[2] },
  mark: { fontSize: tokens.font.base, color: tokens.color['ink-2'] },
  name: { fontFamily: fontFamily.medium, fontSize: tokens.font.md, color: tokens.color.ink },
  amount: { fontFamily: fontFamily.regular, fontSize: tokens.font.base, color: tokens.color.muted },
})
