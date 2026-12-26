import { useLocalSearchParams, useRouter, type Href } from 'expo-router'
import { useCallback, useState } from 'react'
import { StyleSheet, Text } from 'react-native'

import { AiPlay } from '../../../../../components/aiBasics/play/AiPlay'
import { AiWhatIf } from '../../../../../components/aiBasics/play/AiWhatIf'
import { useAiSession } from '../../../../../components/aiBasics/play/useAiSession'
import { EmptyState, ErrorState, Screen, ScreenHeader, Spinner } from '../../../../../components/ui'
import { useI18n } from '../../../../../i18n/useI18n'
import { useGoBack } from '../../../../../navigation/useGoBack'
import { aiLessonPath, type AiWhatIfView } from '../../../../../shared'
import { fontFamily } from '../../../../../theme/fonts'
import { tokens } from '../../../../../theme/tokens'

// An AI lesson's activity (docs/specs/ai-basics.md, 4), or "Coming soon" for a lesson without one. `?again=1` (from a
// finished lesson) opens on "Start again?".

export default function AiPlayScreen() {
  const { t, lang } = useI18n()
  const router = useRouter()
  const { slug, again } = useLocalSearchParams<{ slug: string; again?: string }>()
  const { load, reload } = useAiSession(slug, lang)
  const [whatIf, setWhatIf] = useState<{ view: AiWhatIfView; guess: string } | null>(null)

  const goBack = useGoBack(aiLessonPath(slug))
  // "Back to the lesson" names where it goes: the lesson behind the activity, or a new one if it isn't there.
  const toLesson = useCallback(() => router.dismissTo(aiLessonPath(slug) as Href), [router, slug])
  const clearAgain = useCallback(() => router.setParams({ again: undefined }), [router])
  const exitWhatIf = useCallback(() => {
    // Back to the finished lesson, fresh from the server (the What if's ✓ included).
    setWhatIf(null)
    reload()
  }, [reload])

  const title = load.kind === 'ready' && load.data.kind === 'session' ? load.data.session.lesson.title : t('nav.ai')

  return (
    <Screen header={<ScreenHeader title={title} backFallback={aiLessonPath(slug)} />}>
      {load.kind === 'loading' ? <Spinner label={t('ai.play.loading')} /> : null}
      {load.kind === 'notFound' ? (
        <Text style={styles.message}>{t('ai.lesson.notFound')}</Text>
      ) : null}
      {load.kind === 'error' ? <ErrorState message={t(load.offline ? 'mobile.offline' : 'ai.play.error')} onRetry={reload} /> : null}
      {load.kind === 'ready' && load.data.kind === 'comingSoon' ? (
        <EmptyState title={t('caseStudy.comingSoon')} />
      ) : null}
      {load.kind === 'ready' && load.data.kind === 'session' ? (
        whatIf ? (
          <AiWhatIf slug={slug} activity={load.data.session.activity} whatIf={whatIf.view} guess={whatIf.guess} onExit={exitWhatIf} />
        ) : (
          <AiPlay
            key={`${slug}:${load.data.session.progress.attempt}`}
            session={load.data.session}
            again={again !== undefined}
            onAgainHandled={clearAgain}
            onBack={goBack}
            onToLesson={toLesson}
            onWhatIf={(view, guess) => setWhatIf({ view, guess })}
          />
        )
      ) : null}
    </Screen>
  )
}

const styles = StyleSheet.create({
  message: { fontFamily: fontFamily.medium, fontSize: tokens.font.md, color: tokens.color['ink-2'] },
})
