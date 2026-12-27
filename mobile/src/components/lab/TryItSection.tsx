import { StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { experimentProofKeys, learnerLine, type ExperimentDetail } from '../../shared'
import { fontFamily } from '../../theme/fonts'
import { tokens } from '../../theme/tokens'
import { Card, IconText } from '../ui'

/** "Try it first": what the lab offers (docs/specs/experiment-detail.md, "Side bar: the CTA"). Its button is at the top of the page (StartLabButton). */
export function TryItSection({ experiment }: { experiment: ExperimentDetail }) {
  const { t, lang } = useI18n()
  const count = experiment.materials.length
  const materialsKey = new Intl.PluralRules(lang).select(count) === 'one' ? 'labCta.materials_one' : 'labCta.materials_other'
  const proof = learnerLine(experiment.learnerCount, experimentProofKeys)

  return (
    <Card eyebrow={t('labCta.eyebrow')}>
      <Text role="heading" style={styles.heading}>
        {t('experiment.tryFirst')}
      </Text>
      <Text style={styles.text}>{t('experiment.tryFirstText')}</Text>
      <Text style={styles.text}>{t('labCta.lead')}</Text>
      <View style={styles.facts}>
        <IconText icon="timer" text={t('cta.minutes', { n: experiment.estimatedMinutes })} style={styles.fact} />
        <IconText icon="materials" text={t(materialsKey, { n: count })} style={styles.fact} />
        <IconText icon="kitchen" text={t('labCta.kitchen')} style={styles.fact} />
      </View>
      <Text style={styles.fact}>{t(proof.key, proof.n === undefined ? undefined : { n: new Intl.NumberFormat(lang).format(proof.n) })}</Text>
      <Text style={styles.fact}>{t('cta.reassure')}</Text>
    </Card>
  )
}

const styles = StyleSheet.create({
  heading: { fontFamily: fontFamily.bold, fontSize: tokens.font.lg, color: tokens.color.ink },
  text: { fontFamily: fontFamily.regular, fontSize: tokens.font.md, color: tokens.color['ink-2'] },
  facts: { gap: tokens.space[1] },
  fact: { fontFamily: fontFamily.medium, fontSize: tokens.font.base, color: tokens.color.muted },
})
