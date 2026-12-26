import { useFocusEffect, useLocalSearchParams, useRouter, type Href } from 'expo-router'
import { useCallback, useMemo, useState } from 'react'
import { StyleSheet, Text } from 'react-native'

import { LabPractice } from '../../../../../components/lab/practice/LabPractice'
import { useLandscape } from '../../../../../components/lab/practice/useLandscape'
import { useLabSession } from '../../../../../components/lab/practice/useLabSession'
import { EmptyState, ErrorState, Screen, ScreenHeader, Spinner } from '../../../../../components/ui'
import { useI18n } from '../../../../../i18n/useI18n'
import { CHEMISTRY_LAB_PATH, PRACTICE_PATH } from '../../../../../navigation/paths'
import { useGoBack } from '../../../../../navigation/useGoBack'
import { experimentPath, whatIfRemoved, whatIfSession, type WhatIfView } from '../../../../../shared'
import { fontFamily } from '../../../../../theme/fonts'
import { tokens } from '../../../../../theme/tokens'

// The virtual lab (docs/specs/experiment-practice.md), or "Coming soon" for an experiment without one. `?again=1` (from a
// finished experiment) opens on "Start again?". A What if (docs/specs/lab-learning-loop.md, 4.3) runs here too.

export default function LabPracticeScreen() {
  const { t, lang } = useI18n()
  const router = useRouter()
  const { slug, again } = useLocalSearchParams<{ slug: string; again?: string }>()
  const { load, reload } = useLabSession(slug, lang)
  const [whatIf, setWhatIf] = useState<{ view: WhatIfView; guess: string } | null>(null)

  const goBack = useGoBack(experimentPath(slug))
  // The end card's own buttons name where they go: they return to that page if it is behind the lab, or open it.
  const toPractice = useCallback(() => router.dismissTo(PRACTICE_PATH as Href), [router])
  const toExperiment = useCallback(() => router.dismissTo(experimentPath(slug) as Href), [router, slug])
  const clearAgain = useCallback(() => router.setParams({ again: undefined }), [router])
  const exitWhatIf = useCallback(() => {
    // Back to the finished lab, fresh from the server (the What if's ✓ included).
    setWhatIf(null)
    reload()
  }, [reload])

  // The items panel starts open at each visit; leaving (the lab may stay mounted under another tab) opens it again.
  const [panelOpen, setPanelOpen] = useState(true)
  useFocusEffect(useCallback(() => () => setPanelOpen(true), []))

  const session = load.kind === 'ready' ? load.data : null
  // Built once per What if: the scene mounts again whenever its session changes.
  const changed = useMemo(() => (session && whatIf ? whatIfSession(session, whatIf.view) : null), [session, whatIf])

  const playable = session !== null && session.goal.length > 0
  // Landscape once a lab has loaded, and still while it loads again after a What if, so the screen turns only once.
  const [landscape, setLandscape] = useState(false)
  if (load.kind !== 'loading' && landscape !== playable) setLandscape(playable)
  useLandscape(landscape)

  // A lab that runs has its own header, with its progress and tools (docs/specs/mobile-lab-landscape.md, 4).
  const header = playable ? undefined : <ScreenHeader title={t('nav.lab')} backFallback={CHEMISTRY_LAB_PATH} />

  return (
    <Screen scroll={!playable} fullScreen={landscape} header={header}>
      {load.kind === 'loading' ? <Spinner label={t('labPractice.loading')} /> : null}
      {load.kind === 'notFound' ? (
        <Text style={styles.message}>{t('experiment.notFound')}</Text>
      ) : null}
      {load.kind === 'error' ? <ErrorState message={t(load.offline ? 'mobile.offline' : 'labPractice.errorTitle')} onRetry={reload} /> : null}
      {session && session.goal.length === 0 ? (
        <EmptyState title={t('caseStudy.comingSoon')} />
      ) : null}
      {session && playable ? (
        whatIf && changed ? (
          <LabPractice
            key={`${slug}:what-if:${whatIf.view.id}`}
            session={changed}
            again={false}
            onAgainHandled={clearAgain}
            whatIf={{ ...whatIf, removed: whatIfRemoved(session, whatIf.view), onExit: exitWhatIf }}
            panelOpen={panelOpen}
            onPanel={setPanelOpen}
            onBack={goBack}
            onToPractice={toPractice}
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
            panelOpen={panelOpen}
            onPanel={setPanelOpen}
            onBack={goBack}
            onToPractice={toPractice}
            onToExperiment={toExperiment}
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
