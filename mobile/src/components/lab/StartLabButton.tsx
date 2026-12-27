import { useRouter, type Href } from 'expo-router'
import { StyleSheet } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { labCtaLabelKey, labPracticePath, type ExperimentDetail } from '../../shared'
import { tokens } from '../../theme/tokens'
import { Button } from '../ui'

/** The way into the virtual lab: start, continue or try again. Compact, to fit beside the topic tag. */
export function StartLabButton({ experiment }: { experiment: ExperimentDetail }) {
  const { t } = useI18n()
  const router = useRouter()
  const finished = experiment.myStatus === 'finished'
  // A finished lab starts over, as the web does (`?again=1`).
  const href = `${labPracticePath(experiment.slug)}${finished ? '?again=1' : ''}`
  return (
    <Button
      compact
      label={t(labCtaLabelKey(experiment.myStatus))}
      variant={finished ? 'amber' : 'pop'}
      onPress={() => router.push(href as Href)}
      style={styles.button}
    />
  )
}

const styles = StyleSheet.create({
  // Stays at the right, also when a long label wraps it under the tag.
  button: { marginLeft: 'auto', paddingHorizontal: tokens.space[3] },
})
