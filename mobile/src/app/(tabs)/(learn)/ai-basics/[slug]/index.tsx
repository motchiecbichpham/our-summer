import { useLocalSearchParams } from 'expo-router'
import { StyleSheet, Text } from 'react-native'

import { fetchAiLesson } from '../../../../../api/aiBasics'
import { AiLessonView } from '../../../../../components/aiBasics/AiLessonView'
import { useFocusedLoad } from '../../../../../components/data/useLoad'
import { ErrorState, Screen, ScreenHeader, Spinner } from '../../../../../components/ui'
import { useI18n } from '../../../../../i18n/useI18n'
import { AI_BASICS_PATH } from '../../../../../shared'
import { fontFamily } from '../../../../../theme/fonts'
import { tokens } from '../../../../../theme/tokens'

// An AI lesson (docs/specs/ai-basics.md, 4). Back goes to the list; the start button opens /ai-basics/:slug/play.

export default function AiLessonScreen() {
  const { t, lang } = useI18n()
  const { slug } = useLocalSearchParams<{ slug: string }>()
  // Back from the activity, the status, guess and recall may have changed: it refreshes, keeping the page meanwhile.
  const { load, reload } = useFocusedLoad(`${slug}:${lang}`, (signal) => fetchAiLesson(slug, lang, signal))
  return (
    <Screen header={<ScreenHeader title={load.kind === 'ready' ? load.data.title : ''} backHref={AI_BASICS_PATH} backLabel={t('ai.lesson.back')} />}>
      {load.kind === 'loading' ? <Spinner label={t('ai.lesson.loading')} /> : null}
      {load.kind === 'notFound' ? <Text style={styles.message}>{t('ai.lesson.notFound')}</Text> : null}
      {load.kind === 'error' ? <ErrorState message={t(load.offline ? 'mobile.offline' : 'ai.lesson.error')} onRetry={reload} /> : null}
      {load.kind === 'ready' ? <AiLessonView lesson={load.data} /> : null}
    </Screen>
  )
}

const styles = StyleSheet.create({
  message: { fontFamily: fontFamily.medium, fontSize: tokens.font.md, color: tokens.color['ink-2'] },
})
