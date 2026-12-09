import { Link, useFocusEffect, useLocalSearchParams, type Href } from 'expo-router'
import { useCallback, useRef } from 'react'
import { StyleSheet, Text } from 'react-native'

import { fetchAiLesson } from '../../../../../api/aiBasics'
import { AiLessonView } from '../../../../../components/aiBasics/AiLessonView'
import { useLoad } from '../../../../../components/aiBasics/useLoad'
import { ErrorState, Screen, Spinner } from '../../../../../components/ui'
import { useI18n } from '../../../../../i18n/useI18n'
import { AI_BASICS_PATH } from '../../../../../shared'
import { fontFamily } from '../../../../../theme/fonts'
import { MIN_TOUCH_TARGET, tokens } from '../../../../../theme/tokens'

// An AI lesson (docs/specs/ai-basics.md, 4). Back goes to the list; the start button opens /ai-basics/:slug/play.

export default function AiLessonScreen() {
  const { t, lang } = useI18n()
  const { slug } = useLocalSearchParams<{ slug: string }>()
  const { load, reload } = useLoad(`${slug}:${lang}`, (signal) => fetchAiLesson(slug, lang, signal))
  const back = `← ${t('ai.lesson.back')}`
  // Back from the activity, the status, guess and recall may have changed: ask again (not on the first focus).
  const focused = useRef(false)
  useFocusEffect(
    useCallback(() => {
      if (focused.current) reload()
      focused.current = true
    }, [reload]),
  )
  return (
    <Screen>
      <Link href={AI_BASICS_PATH as Href} role="link" accessibilityLabel={back} style={styles.back}>
        {back}
      </Link>
      {load.kind === 'loading' ? <Spinner label={t('ai.lesson.loading')} /> : null}
      {load.kind === 'notFound' ? <Text style={styles.message}>{t('ai.lesson.notFound')}</Text> : null}
      {load.kind === 'error' ? <ErrorState message={t(load.offline ? 'mobile.offline' : 'ai.lesson.error')} onRetry={reload} /> : null}
      {load.kind === 'ready' ? <AiLessonView lesson={load.data} /> : null}
    </Screen>
  )
}

const styles = StyleSheet.create({
  back: { minHeight: MIN_TOUCH_TARGET, paddingVertical: tokens.space[3], fontFamily: fontFamily.bold, fontSize: tokens.font.md, color: tokens.color.ink },
  message: { fontFamily: fontFamily.medium, fontSize: tokens.font.md, color: tokens.color['ink-2'] },
})
