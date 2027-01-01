import { useLocalSearchParams, useRouter, type Href } from 'expo-router'
import { useCallback, useState } from 'react'
import { Text } from 'react-native'

import { AiPlay } from '../../../../../components/aiBasics/play/AiPlay'
import { AiWhatIf } from '../../../../../components/aiBasics/play/AiWhatIf'
import { useAiSession } from '../../../../../components/aiBasics/play/useAiSession'
import { EmptyState, ErrorState, Screen, ScreenHeader, Spinner } from '../../../../../components/ui'
import { useI18n } from '../../../../../i18n/useI18n'
import { useHiddenTabBar } from '../../../../../navigation/useHiddenTabBar'
import { useGoBack } from '../../../../../navigation/useGoBack'
import { aiLessonPath, aiPracticePath, type AiWhatIfView } from '../../../../../shared'
import { text } from '../../../../../theme/text'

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
  // In place of the finished activity, so Back from the practice is the lesson.
  const toPractice = useCallback(() => router.replace(aiPracticePath(slug) as Href), [router, slug])
  const clearAgain = useCallback(() => router.setParams({ again: undefined }), [router])
  const exitWhatIf = useCallback(() => {
    // Back to the finished lesson, fresh from the server (the What if's ✓ included).
    setWhatIf(null)
    reload()
  }, [reload])

  const session = load.kind === 'ready' && load.data.kind === 'session' ? load.data.session : null
  useHiddenTabBar(session !== null)

  if (session && whatIf) return <AiWhatIf slug={slug} activity={session.activity} whatIf={whatIf.view} guess={whatIf.guess} onExit={exitWhatIf} />
  if (session) {
    return (
      <AiPlay
        key={`${slug}:${session.progress.attempt}`}
        session={session}
        again={again !== undefined}
        onAgainHandled={clearAgain}
        onBack={goBack}
        onToLesson={toLesson}
        onPractise={toPractice}
        onWhatIf={(view, guess) => setWhatIf({ view, guess })}
      />
    )
  }
  return (
    <Screen header={<ScreenHeader title={t('nav.ai')} backFallback={aiLessonPath(slug)} />}>
      {load.kind === 'loading' ? <Spinner label={t('ai.play.loading')} /> : null}
      {load.kind === 'notFound' ? <Text style={text.body}>{t('ai.lesson.notFound')}</Text> : null}
      {load.kind === 'error' ? <ErrorState message={t(load.offline ? 'mobile.offline' : 'ai.play.error')} onRetry={reload} /> : null}
      {load.kind === 'ready' ? <EmptyState title={t('caseStudy.comingSoon')} /> : null}
    </Screen>
  )
}
