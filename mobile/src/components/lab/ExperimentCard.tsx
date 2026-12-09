import { useRouter, type Href } from 'expo-router'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { CHEMISTRY_LAB_PATH } from '../../navigation/paths'
import { splitVisible, type ExperimentSummary } from '../../shared'
import { fontFamily } from '../../theme/fonts'
import { MIN_TOUCH_TARGET, tokens } from '../../theme/tokens'
import { Cover } from '../lifeScience/Cover'
import { Card, Pill } from '../ui'
import { materialKinds, topics } from './labDisplay'

/** One experiment in the list; the whole card opens it. */
export function ExperimentCard({ experiment }: { experiment: ExperimentSummary }) {
  const { t, lang } = useI18n()
  const router = useRouter()
  const topic = topics[experiment.topic]
  const stepsKey = new Intl.PluralRules(lang).select(experiment.stepCount) === 'one' ? 'lab.steps_one' : 'lab.steps_other'
  const { visible, hidden } = splitVisible(experiment.materials)

  return (
    <Pressable
      role="link"
      accessibilityLabel={experiment.name}
      onPress={() => router.push(`${CHEMISTRY_LAB_PATH}/${experiment.slug}` as Href)}
      style={styles.press}
    >
      <Card>
        <Cover url={experiment.coverImage.url} alt={experiment.coverImage.alt} />
        <Pill label={t(topic.labelKey)} tone={topic.tone} />
        <Text style={styles.meta}>
          {t(stepsKey, { count: experiment.stepCount })} · {t('cases.minutes', { n: experiment.estimatedMinutes })}
        </Text>
        <Text style={styles.name}>{experiment.name}</Text>
        <Text style={styles.desc} numberOfLines={2}>
          {experiment.shortDescription}
        </Text>
        <View role="list" accessibilityLabel={t('lab.materials')} style={styles.materials}>
          {visible.map((m) => (
            <View key={m.slug} role="listitem">
              <Pill label={`${materialKinds[m.kind].symbol} ${m.name}`} tone={materialKinds[m.kind].tone} />
            </View>
          ))}
          {hidden.length > 0 ? (
            <View role="listitem" accessibilityLabel={hidden.map((m) => m.name).join(', ')}>
              <Pill label={t('cases.moreDevices', { n: hidden.length })} />
            </View>
          ) : null}
        </View>
      </Card>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  press: { minHeight: MIN_TOUCH_TARGET },
  name: { fontFamily: fontFamily.extraBold, fontSize: tokens.font.lg, color: tokens.color.ink },
  desc: { fontFamily: fontFamily.regular, fontSize: tokens.font.md, color: tokens.color['ink-2'] },
  meta: { fontFamily: fontFamily.medium, fontSize: tokens.font.base, color: tokens.color.muted },
  materials: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.space[2] },
})
