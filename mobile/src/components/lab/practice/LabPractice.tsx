import { useState } from 'react'
import { ScrollView, StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../../i18n/useI18n'
import { guessOutcome, labRules, mirrorEntriesOf, shelfTilesOf, type CameraView, type LabSession, type WhatIfView } from '../../../shared'
import { fontFamily } from '../../../theme/fonts'
import { tokens } from '../../../theme/tokens'
import { FeedbackLine } from '../../aiBasics/play/FeedbackLine'
import { GuessCard, RestartCard } from '../../aiBasics/play/PlayCards'
import { CoachChat } from '../../coach/CoachChat'
import { Button } from '../../ui'
import { WhatIfResultCard } from '../learning/WhatIfResultCard'
import { BenchMirror } from './BenchMirror'
import { DragGhost } from './DragGhost'
import { ItemSheet } from './ItemSheet'
import { LabBar } from './LabBar'
import { LabIntroCard, WhatHappenedCard } from './LabCards'
import { LabCompletion } from './LabCompletion'
import { LabInfoModal, type LabInfo } from './LabInfoModal'
import { SceneView } from './SceneView'
import { Shelf } from './Shelf'
import { useBenchInView } from './useBenchInView'
import { useLabPractice } from './useLabPractice'
import { type WhatIfRun } from './useLabPlay'

const CAMERA_LABELS = { front: 'labPractice.viewFront', top: 'labPractice.viewTop', reset: 'labPractice.viewReset' } as const
const NUDGE_MISTAKES = 3
/** The scene's place among the scroll view's children: it sticks to the top once reached. */
const SCENE_INDEX = 1

export type LabPracticeProps = {
  session: LabSession
  again: boolean
  onAgainHandled: () => void
  /** Set for a What if: a sandbox bench, no saves, no timer, no coach. */
  whatIf: WhatIfRun | null
  /** The bar's Exit and "Back to Practice". */
  onExit: () => void
  onToExperiment: () => void
  onWhatIf: (whatIf: WhatIfView, guessOptionId: string) => void
}

/** The virtual lab (docs/specs/experiment-practice.md): the 3D bench in a WebView, or the 2D list when it can't run. */
export function LabPractice(props: LabPracticeProps) {
  const { session, whatIf } = props
  const { t } = useI18n()
  const { scene, play, sheet, flow, drag, dragStart, dragEnabled, screenReader } = useLabPractice(props)
  const [info, setInfo] = useState<LabInfo>(null)
  const { model, bench, phase, coach, saves } = play
  const ticked = labRules.tickedSteps(model, bench, session.steps.length)
  const problems = labRules.problemCount(model, bench)
  const covered = phase !== 'playing' && phase !== 'finishing'
  const done = phase === 'done' || phase === 'explain'

  const sceneShown = scene.status !== 'failed' && scene.origin !== null
  const mirrorOpen = (key: string) => (labRules.isSpot(key) ? sheet.tapSpot(key) : sheet.tapItem(labRules.parseRef(key)))
  const { scrollRef, onSceneLayout } = useBenchInView({ covered, sheet: sheet.sheet })
  const hidden = { importantForAccessibility: covered ? 'no-hide-descendants' : 'auto', accessibilityElementsHidden: covered } as const
  const shown = coach.mode === 'off' ? play.feedback : null
  const ghostDevice = drag.ghost ? labRules.itemOf(model, drag.ghost.slug)?.hubDevice : undefined

  return (
    <View ref={dragStart.screenBox} collapsable={false} style={styles.root}>
      <ScrollView
        ref={scrollRef}
        testID="lab-scroll"
        contentContainerStyle={styles.screen}
        stickyHeaderIndices={sceneShown ? [SCENE_INDEX] : undefined}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.main}>
          <LabBar
            name={session.experiment.name}
            ticked={ticked.size}
            total={session.steps.length}
            seconds={done ? saves.progress.activeSeconds : saves.seconds}
            estimatedMinutes={session.experiment.estimatedMinutes}
            nudgeSteps={coach.mode !== 'on' && play.mistakes >= NUDGE_MISTAKES && problems > 0}
            onExit={props.onExit}
            onSteps={() => setInfo('steps')}
            onSafety={() => setInfo('safety')}
            coachEnabled={coach.enabled}
            onToggleCoach={() => void coach.setEnabled(!coach.enabled)}
            onReset={phase === 'playing' || phase === 'done' ? flow.openRestart : null}
            whatIf={whatIf ? { label: whatIf.view.label, removed: whatIf.removed, onStop: whatIf.onExit } : null}
          />
          {play.toast ? (
            <Text role="status" accessibilityLiveRegion="polite" style={styles.note}>
              {play.toast}
            </Text>
          ) : null}
          <Cover {...props} lab={{ play, flow }} />
        </View>
        <View {...hidden} onLayout={onSceneLayout} style={sceneShown ? styles.scene : null}>
          {sceneShown ? (
            <>
              <SceneView scene={{ ...scene, origin: scene.origin as string }} drag={{ enabled: dragEnabled, ...dragStart.bench }} boxRef={dragStart.sceneBox} />
              {scene.status === 'ready' ? (
                <View role="toolbar" accessibilityLabel={t('labPractice.viewsLabel')} style={styles.views}>
                  {(['front', 'top', 'reset'] as CameraView[]).map((v) => (
                    <Button key={v} label={t(CAMERA_LABELS[v])} variant="ghost" onPress={() => scene.setCamera(v)} style={styles.view} />
                  ))}
                </View>
              ) : null}
            </>
          ) : null}
        </View>
        <View {...hidden} style={styles.main}>
          {!sceneShown || screenReader ? <BenchMirror entries={mirrorEntriesOf(model, bench, play.tx, t)} onOpen={mirrorOpen} fallback={!sceneShown} /> : null}
          {sheet.sheet ? <ItemSheet sheet={sheet.sheet} model={model} bench={bench} tx={play.tx} canLook={scene.status === 'ready'} api={sheet} /> : null}
          <FeedbackLine
            feedback={saves.offline ? { tone: 'warn', text: t('labPractice.offline') } : shown}
            hint={scene.status === 'failed' && play.reactionText ? play.reactionText : t('mobile.lab.hint')}
          />
          <Shelf onOpen={sheet.openShelf} tiles={shelfTilesOf(model, bench)} drag={{ enabled: dragEnabled, ...dragStart.shelf }} rowRef={dragStart.shelfRow} />
          {phase === 'playing' ? <CoachChat coach={coach} onHelp={() => coach.ask(sheet.sheet?.ref.item ?? play.lastItem.current)} /> : null}
        </View>
        <LabInfoModal info={info} session={session} ticked={ticked} problems={problems} onClose={() => setInfo(null)} />
      </ScrollView>
      {drag.ghost && ghostDevice ? <DragGhost ghost={drag.ghost} hubDevice={ghostDevice} origin={dragStart.origin} /> : null}
    </View>
  )
}

type CoverProps = LabPracticeProps & { lab: Pick<ReturnType<typeof useLabPractice>, 'play' | 'flow'> }

/** The card over the bench for the current step, if any. */
function Cover({ session, whatIf, onExit, onToExperiment, onWhatIf, lab }: CoverProps) {
  const { t } = useI18n()
  const { play, flow } = lab
  switch (play.phase) {
    case 'intro':
      return <LabIntroCard session={session} onStart={() => play.setPhase('playing')} />
    case 'restart':
      return <RestartCard body={t('labRestart.body')} pending={flow.restartPending} onRestart={() => void flow.restart()} onCancel={flow.cancelRestart} />
    case 'guess':
      return play.prediction ? <GuessCard prediction={play.prediction} busy={flow.guessBusy} onGuess={(id) => void flow.guess(id)} /> : null
    case 'explain':
      return whatIf ? (
        <WhatIfResultCard whatIf={whatIf.view} guessOptionId={whatIf.guess} result={play.whatIfResult.result} failed={play.whatIfResult.failed} onBack={whatIf.onExit} />
      ) : (
        <WhatHappenedCard phenomenon={session.experiment.phenomenon} guess={guessOutcome(play.prediction, play.saves.progress.attempt)} onNext={() => play.setPhase('done')} />
      )
    case 'done':
      return (
        <LabCompletion
          session={session}
          progress={play.saves.progress}
          stars={play.saves.stars}
          onBack={onExit}
          onAgain={flow.openRestart}
          onToExperiment={onToExperiment}
          onWhatIf={onWhatIf}
        />
      )
    default:
      return null
  }
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  main: { gap: tokens.space[3] },
  screen: { paddingHorizontal: tokens.space[4], paddingBottom: tokens.space[4] },
  // Opaque, so what scrolls under the stuck bench doesn't show around it.
  scene: { paddingVertical: tokens.space[2], backgroundColor: tokens.color.bg },
  views: { position: 'absolute', right: tokens.space[2], bottom: tokens.space[4], flexDirection: 'row', gap: tokens.space[1] },
  view: { paddingHorizontal: tokens.space[2], backgroundColor: tokens.color.raised },
  note: { fontFamily: fontFamily.bold, fontSize: tokens.font.base, color: tokens.color['ink-2'] },
})
