import { Redirect, useLocalSearchParams, type Href } from 'expo-router'

import { fetchAiMix } from '../../../../../api/aiBasics'
import { AiPracticeView } from '../../../../../components/aiBasics/AiPracticeView'
import { useI18n } from '../../../../../i18n/useI18n'
import { AGE_GROUPS, AI_BASICS_PATH } from '../../../../../shared'

// Questions from a level's finished AI lessons, mixed (docs/specs/ai-basics.md, "Practice").

export default function AiMixScreen() {
  const { t } = useI18n()
  const params = useLocalSearchParams<{ level: string }>()
  const level = AGE_GROUPS.find((g) => g === params.level)
  if (!level) return <Redirect href={AI_BASICS_PATH as Href} />
  return (
    <AiPracticeView
      mixed
      loadKey={level}
      load={(lang, signal) => fetchAiMix(level, lang, signal)}
      title={t('ai.mix.title')}
      lead={t('ai.mix.lead')}
      locked={t('ai.mix.locked')}
      backTo={AI_BASICS_PATH}
      exitLabel={t('ai.practice.toLessons')}
    />
  )
}
