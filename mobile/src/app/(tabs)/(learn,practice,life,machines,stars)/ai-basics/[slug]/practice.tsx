import { useLocalSearchParams } from 'expo-router'

import { fetchAiPractice } from '../../../../../api/aiBasics'
import { AiPracticeView } from '../../../../../components/aiBasics/AiPracticeView'
import { useI18n } from '../../../../../i18n/useI18n'
import { aiLessonPath } from '../../../../../shared'

// A finished AI lesson's 8 practice questions (docs/specs/ai-basics.md, "Practice").

export default function AiPracticeScreen() {
  const { t } = useI18n()
  const { slug } = useLocalSearchParams<{ slug: string }>()
  return (
    <AiPracticeView
      loadKey={slug}
      load={(lang, signal) => fetchAiPractice(slug, lang, signal)}
      title={t('ai.practice.title')}
      lead={t('ai.practice.lead')}
      locked={t('ai.practice.locked')}
      backTo={aiLessonPath(slug)}
      exitLabel={t('ai.play.backToLesson')}
    />
  )
}
