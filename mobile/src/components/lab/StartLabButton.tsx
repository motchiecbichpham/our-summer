import { useRouter, type Href } from 'expo-router'

import { useI18n } from '../../i18n/useI18n'
import { labCtaLabelKey, labPracticePath, type ExperimentDetail } from '../../shared'
import { Button } from '../ui'

/** The way into the virtual lab: start, continue or try again. */
export function StartLabButton({ experiment }: { experiment: ExperimentDetail }) {
  const { t } = useI18n()
  const router = useRouter()
  // A finished lab starts over, as the web does (`?again=1`).
  const again = experiment.myStatus === 'finished' ? '?again=1' : ''
  return <Button label={t(labCtaLabelKey(experiment.myStatus))} onPress={() => router.push(`${labPracticePath(experiment.slug)}${again}` as Href)} />
}
