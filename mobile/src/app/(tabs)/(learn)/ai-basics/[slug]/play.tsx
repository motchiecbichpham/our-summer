import { Link, useLocalSearchParams, useRouter, type Href } from 'expo-router'
import { useCallback, useState } from 'react'
import { StyleSheet, Text } from 'react-native'

import { AiPlay } from '../../../../../components/aiBasics/play/AiPlay'
import { AiWhatIf } from '../../../../../components/aiBasics/play/AiWhatIf'
import { useAiSession } from '../../../../../components/aiBasics/play/useAiSession'
import { ErrorState, Screen, Spinner } from '../../../../../components/ui'
import { useI18n } from '../../../../../i18n/useI18n'
import { PRACTICE_PATH } from '../../../../../navigation/paths'
import { AI_BASICS_PATH, aiLessonPath, type AiWhatIfView } from '../../../../../shared'
import { fontFamily } from '../../../../../theme/fonts'
import { MIN_TOUCH_TARGET, tokens } from '../../../../../theme/tokens'

// An AI lesson's activity (docs/specs/ai-basics.md, 4), or "Coming soon" for a lesson without one. `?again=1` (from a
// finished lesson) opens on "Start again?".

export default function AiPlayScreen() {
  const { t, lang } = useI18n()
  const router = useRouter()
  const { slug, again } = useLocalSearchParams<{ slug: string; again?: string }>()
  const { load, reload } = useAiSession(slug, lang)
  const [whatIf, setWhatIf] = useState<{ view: AiWhatIfView; guess: string } | null>(null)

  const leave = useCallback(() => {
    if (router.canGoBack()) router.back()
    else router.replace(aiLessonPath(slug) as Href)
  }, [router, slug])
  // Exit leaves the activity for the Practice tab, as the web's AiPlay does; the lesson's own buttons go back.
  const exit = useCallback(() => router.navigate(PRACTICE_PATH as Href), [router])
  const clearAgain = useCallback(() => router.setParams({ again: undefined }), [router])
  const exitWhatIf = useCallback(() => {
    // Back to the finished lesson, fresh from the server (the What if's ✓ included).
    setWhatIf(null)
    reload()
  }, [reload])

  return (
    <Screen>
      {load.kind === 'loading' ? <Spinner label={t('ai.play.loading')} /> : null}
      {load.kind === 'notFound' ? (
        <>
          <Text style={styles.message}>{t('ai.lesson.notFound')}</Text>
          <BackLink href={AI_BASICS_PATH} label={t('ai.lesson.back')} />
        </>
      ) : null}
      {load.kind === 'error' ? <ErrorState message={t(load.offline ? 'mobile.offline' : 'ai.play.error')} onRetry={reload} /> : null}
      {load.kind === 'ready' && load.data.kind === 'comingSoon' ? (
        <>
          <Text role="heading" style={styles.title}>
            {t('caseStudy.comingSoon')}
          </Text>
          <BackLink href={aiLessonPath(slug)} label={t('ai.play.backToLesson')} />
        </>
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
            onLeave={leave}
            onExit={exit}
            onWhatIf={(view, guess) => setWhatIf({ view, guess })}
          />
        )
      ) : null}
    </Screen>
  )
}

function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href as Href} role="link" accessibilityLabel={label} style={styles.back}>
      ← {label}
    </Link>
  )
}

const styles = StyleSheet.create({
  title: { fontFamily: fontFamily.extraBold, fontSize: tokens.font.xl, color: tokens.color.ink },
  message: { fontFamily: fontFamily.medium, fontSize: tokens.font.md, color: tokens.color['ink-2'] },
  back: { minHeight: MIN_TOUCH_TARGET, paddingVertical: tokens.space[3], fontFamily: fontFamily.bold, fontSize: tokens.font.md, color: tokens.color.ink },
})
