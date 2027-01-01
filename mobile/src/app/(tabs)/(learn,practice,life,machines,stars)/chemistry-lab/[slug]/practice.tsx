import { useLocalSearchParams, useRouter, type Href } from 'expo-router'
import { useCallback, useMemo, useState } from 'react'
import { Text } from 'react-native'

import { LabPractice } from '../../../../../components/lab/practice/LabPractice'
import { useLabSession } from '../../../../../components/lab/practice/useLabSession'
import { EmptyState, ErrorState, Screen, ScreenHeader, Spinner } from '../../../../../components/ui'
import { useI18n } from '../../../../../i18n/useI18n'
import { CHEMISTRY_LAB_PATH } from '../../../../../navigation/paths'
import { useHiddenTabBar } from '../../../../../navigation/useHiddenTabBar'
import { useGoBack } from '../../../../../navigation/useGoBack'
import { experimentPath, whatIfRemoved, whatIfSession, type WhatIfView } from '../../../../../shared'
import { text } from '../../../../../theme/text'

// The virtual lab (docs/specs/experiment-practice.md), or "Coming soon" for an experiment without one. `?again=1` (from a
// finished experiment) opens on "Start again?". A What if (docs/specs/lab-learning-loop.md, 4.3) runs here too.

export default function LabPracticeScreen() {
  const { t, lang } = useI18n()
  const router = useRouter()
  const { slug, again } = useLocalSearchParams<{ slug: string; again?: string }>()
  const { load, reload } = useLabSession(slug, lang)
  const [whatIf, setWhatIf] = useState<{ view: WhatIfView; guess: string } | null>(null)

  const goBack = useGoBack(experimentPath(slug))
  // The end's link to the experiment returns to that page if it is behind the lab, or opens it.
  const toExperiment = useCallback(() => router.dismissTo(experimentPath(slug) as Href), [router, slug])
  const clearAgain = useCallback(() => router.setParams({ again: undefined }), [router])
  const exitWhatIf = useCallback(() => {
    // Back to the finished lab, fresh from the server (the What if's ✓ included).
    setWhatIf(null)
    reload()
  }, [reload])

  const session = load.kind === 'ready' ? load.data : null
  // Built once per What if: the scene mounts again whenever its session changes.
  const changed = useMemo(() => (session && whatIf ? whatIfSession(session, whatIf.view) : null), [session, whatIf])

  const playable = session !== null && session.goal.length > 0
  useHiddenTabBar(playable)

  if (session && playable) {
    const shared = { onAgainHandled: clearAgain, onBack: goBack, onToExperiment: toExperiment }
    return whatIf && changed ? (
      <LabPractice
        key={`${slug}:what-if:${whatIf.view.id}`}
        {...shared}
        session={changed}
        again={false}
        whatIf={{ ...whatIf, removed: whatIfRemoved(session, whatIf.view), onExit: exitWhatIf }}
        onWhatIf={() => {}}
      />
    ) : (
      <LabPractice
        key={`${slug}:${session.progress.attempt}`}
        {...shared}
        session={session}
        again={again !== undefined}
        whatIf={null}
        onWhatIf={(view, guess) => setWhatIf({ view, guess })}
      />
    )
  }
  return (
    <Screen header={<ScreenHeader title={t('nav.lab')} backFallback={CHEMISTRY_LAB_PATH} />}>
      {load.kind === 'loading' ? <Spinner label={t('labPractice.loading')} /> : null}
      {load.kind === 'notFound' ? <Text style={text.body}>{t('experiment.notFound')}</Text> : null}
      {load.kind === 'error' ? <ErrorState message={t(load.offline ? 'mobile.offline' : 'labPractice.errorTitle')} onRetry={reload} /> : null}
      {session ? <EmptyState title={t('caseStudy.comingSoon')} /> : null}
    </Screen>
  )
}
