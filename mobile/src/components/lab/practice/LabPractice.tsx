import { useEffect, useRef, useState, type ComponentRef } from 'react'
import { StyleSheet, View } from 'react-native'

import { useI18n } from '../../../i18n/useI18n'
import { labRules, shelfTilesOf, type LabSession, type WhatIfView } from '../../../shared'
import { tokens } from '../../../theme/tokens'
import { SafetyCallout } from '../SafetyCallout'
import { BenchArea } from './BenchArea'
import { DragGhost } from './DragGhost'
import { ItemSheet } from './ItemSheet'
import { LabCover } from './LabCover'
import { LabHeader } from './LabHeader'
import { StepsInfo } from './LabInfo'
import { LabPanel } from './LabPanel'
import { LabCardPopup, LabPopup } from './LabPopup'
import { SuggestionButton, SuggestionPopup, useSuggestion } from './LabSuggestion'
import { focusScreenReader } from './screenReaderFocus'
import { Shelf } from './Shelf'
import { type WhatIfRun } from './useLabPlay'
import { useLabPractice } from './useLabPractice'

const NUDGE_MISTAKES = 3
/** The closing popup is gone by then, so the screen reader can go back to what opened it. */
const FOCUS_AFTER_CLOSE_MS = 300

type Popup = 'steps' | 'safety' | 'suggestion'

export type LabPracticeProps = {
  session: LabSession
  again: boolean
  onAgainHandled: () => void
  /** Set for a What if: a sandbox bench, no saves, no timer, no coach. */
  whatIf: WhatIfRun | null
  /** Whether the side panel is open: kept by the screen, so a What if starts as the learner left it. */
  panelOpen: boolean
  onPanel: (open: boolean) => void
  /** The previous screen: the header's back button, and "Not now" on a restart opened with ?again=1. */
  onBack: () => void
  /** "Back to Practice", at the end. */
  onToPractice: () => void
  onToExperiment: () => void
  onWhatIf: (whatIf: WhatIfView, guessOptionId: string) => void
}

/**
 * The virtual lab (docs/specs/experiment-practice.md) on one landscape screen (docs/specs/mobile-lab-landscape.md): a
 * fixed header, the items beside the bench, and popups over it. The page itself never scrolls.
 */
export function LabPractice(props: LabPracticeProps) {
  const { session, whatIf } = props
  const { t } = useI18n()
  const lab = useLabPractice(props)
  const { play, sheet, flow, drag, dragStart, dragEnabled, tapActions, rinse, screenReader } = lab
  const { model, bench, phase, coach, saves } = play
  const ticked = labRules.tickedSteps(model, bench, session.steps.length)
  const problems = labRules.problemCount(model, bench)
  const covered = phase !== 'playing' && phase !== 'finishing'
  const done = phase === 'done' || phase === 'explain'
  const stuck = coach.mode !== 'on' && play.mistakes >= NUDGE_MISTAKES && problems > 0
  const notes = [play.toast, saves.offline ? t('labPractice.offline') : null, stuck ? t('labPractice.stuck') : null].filter((note) => note !== null)
  const ghostDevice = drag.ghost ? labRules.itemOf(model, drag.ghost.slug)?.hubDevice : undefined
  const { popup, setPopup, closePopup, openers } = usePopup(screenReader)
  const suggestion = useSuggestion({ coach, feedback: play.feedback, screenReader })
  const help = phase === 'playing' ? () => coach.ask(sheet.sheet?.ref.item ?? play.lastItem.current) : null
  /** Shows what is new; with nothing new, Pin gives a hint right away. */
  const openSuggestion = () => {
    if (!suggestion.isNew) help?.()
    setPopup('suggestion')
  }
  const closeSuggestion = () => {
    suggestion.markSeen()
    closePopup()
  }
  const { cardRef, bodyRef } = useCoverFocus({ screenReader, covered, phase })

  return (
    <View ref={dragStart.screenBox} collapsable={false} testID="lab-screen" onTouchStart={rinse.clear} style={styles.root}>
      <LabHeader
        name={session.experiment.name}
        ticked={ticked.size}
        total={session.steps.length}
        seconds={done ? saves.progress.activeSeconds : saves.seconds}
        estimatedMinutes={session.experiment.estimatedMinutes}
        onBack={props.onBack}
        onSteps={() => setPopup('steps')}
        onSafety={() => setPopup('safety')}
        stepsRef={openers.steps}
        safetyRef={openers.safety}
        coachEnabled={coach.enabled}
        onToggleCoach={() => void coach.setEnabled(!coach.enabled)}
        onReset={phase === 'playing' || phase === 'done' ? flow.openRestart : null}
        whatIf={whatIf ? { label: whatIf.view.label, removed: whatIf.removed, onStop: whatIf.onExit } : null}
      />
      <View style={styles.body}>
        <View
          ref={bodyRef}
          collapsable={false}
          importantForAccessibility={covered ? 'no-hide-descendants' : 'auto'}
          accessibilityElementsHidden={covered}
          style={styles.columns}
        >
          <LabPanel
            open={props.panelOpen}
            onToggle={props.onPanel}
            sheet={sheet.sheet}
            sheetContent={sheet.sheet ? <ItemSheet sheet={sheet.sheet} model={model} bench={bench} tx={play.tx} canLook={lab.scene.status === 'ready'} api={sheet} /> : null}
            boxRef={dragStart.shelfPanel}
          >
            <Shelf onOpen={lab.tapShelf} tiles={shelfTilesOf(model, bench)} drag={{ enabled: dragEnabled, ...dragStart.shelf }} />
          </LabPanel>
          <BenchArea
            lab={lab}
            notes={notes}
            suggestion={<SuggestionButton ref={openers.suggestion} isNew={suggestion.isNew && popup !== 'suggestion'} onPress={openSuggestion} />}
          />
        </View>
        {covered ? (
          <LabCardPopup key={phase} boxRef={cardRef}>
            <LabCover {...props} lab={lab} />
          </LabCardPopup>
        ) : null}
      </View>
      {popup === 'steps' ? (
        <LabPopup title={t('labPractice.steps')} onClose={closePopup}>
          <StepsInfo session={session} ticked={ticked} problems={problems} />
        </LabPopup>
      ) : null}
      {popup === 'safety' ? (
        <LabPopup title={t('experiment.safety')} onClose={closePopup}>
          <SafetyCallout notes={session.safety} needsAdult={session.experiment.needsAdult} />
        </LabPopup>
      ) : null}
      {popup === 'suggestion' ? (
        <SuggestionPopup
          coach={coach}
          feedback={play.feedback}
          hint={t(tapActions ? 'mobile.lab.hintTap' : 'mobile.lab.hint')}
          onHelp={help}
          onClose={closeSuggestion}
        />
      ) : null}
      {drag.ghost && ghostDevice ? <DragGhost ghost={drag.ghost} hubDevice={ghostDevice} origin={dragStart.origin} /> : null}
    </View>
  )
}

/** The popup open over the lab, and what opened it: a screen reader goes back there when it closes. */
function usePopup(screenReader: boolean) {
  const [popup, setPopup] = useState<Popup | null>(null)
  const steps = useRef<ComponentRef<typeof View>>(null)
  const safety = useRef<ComponentRef<typeof View>>(null)
  const suggestion = useRef<ComponentRef<typeof View>>(null)
  const openers = { steps, safety, suggestion }
  const closePopup = () => {
    if (popup && screenReader) setTimeout(() => focusScreenReader(openers[popup]), FOCUS_AFTER_CLOSE_MS)
    setPopup(null)
  }
  return { popup, setPopup, closePopup, openers }
}

/** A screen reader moves to each new card, and back to the lab once none covers it. */
function useCoverFocus({ screenReader, covered, phase }: { screenReader: boolean; covered: boolean; phase: string }) {
  const cardRef = useRef<ComponentRef<typeof View>>(null)
  const bodyRef = useRef<ComponentRef<typeof View>>(null)
  const wasCovered = useRef(false)
  useEffect(() => {
    if (screenReader && covered) focusScreenReader(cardRef)
    if (screenReader && !covered && wasCovered.current) focusScreenReader(bodyRef)
    wasCovered.current = covered
  }, [screenReader, covered, phase])
  return { cardRef, bodyRef }
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: tokens.color.bg },
  body: { flex: 1 },
  columns: { flex: 1, flexDirection: 'row' },
})
