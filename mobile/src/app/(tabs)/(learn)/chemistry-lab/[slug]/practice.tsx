import { Link, useLocalSearchParams, useRouter, type Href } from 'expo-router'
import { useCallback, useMemo, useState } from 'react'
import { StyleSheet, Text } from 'react-native'

import { LabPractice } from '../../../../../components/lab/practice/LabPractice'
import { useLabSession } from '../../../../../components/lab/practice/useLabSession'
import { ErrorState, Screen, Spinner } from '../../../../../components/ui'
import { useI18n } from '../../../../../i18n/useI18n'
import { CHEMISTRY_LAB_PATH, PRACTICE_PATH } from '../../../../../navigation/paths'
import { experimentPath, whatIfRemoved, whatIfSession, type WhatIfView } from '../../../../../shared'
import { fontFamily } from '../../../../../theme/fonts'
import { MIN_TOUCH_TARGET, tokens } from '../../../../../theme/tokens'

// The virtual lab (docs/specs/experiment-practice.md), or "Coming soon" for an experiment without one. `?again=1` (from a
// finished experiment) opens on "Start again?". A What if (docs/specs/lab-learning-loop.md, 4.3) runs here too.

export default function LabPracticeScreen() {
  const { t, lang } = useI18n()
  const router = useRouter()
  const { slug, again } = useLocalSearchParams<{ slug: string; again?: string }>()
  const { load, reload } = useLabSession(slug, lang)
  const [whatIf, setWhatIf] = useState<{ view: WhatIfView; guess: string } | null>(null)

  const exit = useCallback(() => router.navigate(PRACTICE_PATH as Href), [router])
  const toExperiment = useCallback(() => router.navigate(experimentPath(slug) as Href), [router, slug])
  const clearAgain = useCallback(() => router.setParams({ again: undefined }), [router])
  const exitWhatIf = useCallback(() => {
    // Back to the finished lab, fresh from the server (the What if's ✓ included).
    setWhatIf(null)
    reload()
  }, [reload])

  const session = load.kind === 'ready' ? load.data : null
  // Built once per What if: the scene mounts again whenever its session changes.
  const changed = useMemo(() => (session && whatIf ? whatIfSession(session, whatIf.view) : null), [session, whatIf])

  return (
    <Screen scroll={!(session && session.goal.length > 0)}>
      {load.kind === 'loading' ? <Spinner label={t('labPractice.loading')} /> : null}
      {load.kind === 'notFound' ? (
        <>
          <Text style={styles.message}>{t('experiment.notFound')}</Text>
          <BackLink href={CHEMISTRY_LAB_PATH} label={`← ${t('lab.backToList')}`} />
        </>
      ) : null}
      {load.kind === 'error' ? <ErrorState message={t(load.offline ? 'mobile.offline' : 'labPractice.errorTitle')} onRetry={reload} /> : null}
      {session && session.goal.length === 0 ? (
        <>
          <Text role="heading" style={styles.title}>
            {t('caseStudy.comingSoon')}
          </Text>
          <BackLink href={experimentPath(slug)} label={t('signin.backToExperiment')} />
        </>
      ) : null}
      {session && session.goal.length > 0 ? (
        whatIf && changed ? (
          <LabPractice
            key={`${slug}:what-if:${whatIf.view.id}`}
            session={changed}
            again={false}
            onAgainHandled={clearAgain}
            whatIf={{ ...whatIf, removed: whatIfRemoved(session, whatIf.view), onExit: exitWhatIf }}
            onExit={exit}
            onToExperiment={toExperiment}
            onWhatIf={() => {}}
          />
        ) : (
          <LabPractice
            key={`${slug}:${session.progress.attempt}`}
            session={session}
            again={again !== undefined}
            onAgainHandled={clearAgain}
            whatIf={null}
            onExit={exit}
            onToExperiment={toExperiment}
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
      {label}
    </Link>
  )
}

const styles = StyleSheet.create({
  title: { fontFamily: fontFamily.extraBold, fontSize: tokens.font.xl, color: tokens.color.ink },
  message: { fontFamily: fontFamily.medium, fontSize: tokens.font.md, color: tokens.color['ink-2'] },
  back: { minHeight: MIN_TOUCH_TARGET, paddingVertical: tokens.space[3], fontFamily: fontFamily.bold, fontSize: tokens.font.md, color: tokens.color.ink },
})
