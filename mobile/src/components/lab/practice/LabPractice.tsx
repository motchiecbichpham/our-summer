import { useEffect, useRef, useState, type ComponentRef } from 'react'
import { AccessibilityInfo, ScrollView, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { useI18n } from '../../../i18n/useI18n'
import { labRules, shelfTilesOf, type LabSession, type WhatIfView } from '../../../shared'
import { text } from '../../../theme/text'
import { tokens } from '../../../theme/tokens'
import { SceneImage } from '../../brand/SceneImage'
import { type ChatLine } from '../../coach/useLabCoach'
import { NumberedList } from '../../layout'
import { FeedbackLine, type Feedback } from '../../play/FeedbackLine'
import { PlayTop } from '../../play/PlayTop'
import { Button, Chip } from '../../ui'
import { SafetyCallout } from '../SafetyCallout'
import { BenchArea } from './BenchArea'
import { DragGhost } from './DragGhost'
import { ItemSheet } from './ItemSheet'
import { LabCover } from './LabCover'
import { LabPanel } from './LabPanel'
import { LabPopup } from './LabPopup'
import { focusScreenReader } from './screenReaderFocus'
import { Shelf } from './Shelf'
import { type WhatIfRun } from './useLabPlay'
import { useLabPractice } from './useLabPractice'

/** The bench scene's width over its height. */
const SCENE_RATIO = 390 / 560
const NUDGE_MISTAKES = 3
/** The closing popup is gone by then, so the screen reader can go back to what opened it. */
const FOCUS_AFTER_CLOSE_MS = 300

type Popup = 'steps' | 'safety'

export type LabPracticeProps = {
  session: LabSession
  again: boolean
  onAgainHandled: () => void
  /** Set for a What if: a sandbox bench, no saves, no timer, no coach. */
  whatIf: WhatIfRun | null
  /** The previous screen: the ✕, and "Not now" on a restart opened with ?again=1. */
  onBack: () => void
  /** "Now try it for real", at the end. */
  onToExperiment: () => void
  onWhatIf: (whatIf: WhatIfView, guessOptionId: string) => void
}

/**
 * The virtual lab (docs/specs/experiment-practice.md) on one upright screen (docs/specs/mobile-lab-portrait.md): the top,
 * the bench and its tools over the purple scene, then the sheet with Pin and the shelf. The page itself never scrolls.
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
  const help = phase === 'playing' && coach.enabled && !whatIf ? () => coach.ask(play.lastItem.current) : null
  const said = coach.mode === 'on' && coach.last ? noticeOf(coach.last) : play.feedback
  useAnnounce(said, screenReader)
  const insets = useSafeAreaInsets()
  const { cardRef, bodyRef } = useCoverFocus({ screenReader, covered, phase })

  return (
    <View ref={dragStart.screenBox} collapsable={false} testID="lab-screen" onTouchStart={rinse.clear} style={styles.root}>
      <View
        ref={bodyRef}
        collapsable={false}
        importantForAccessibility={covered ? 'no-hide-descendants' : 'auto'}
        accessibilityElementsHidden={covered}
        style={styles.fill}
      >
        <View style={[styles.room, { paddingTop: insets.top }]}>
          <View style={styles.scene}>
            <SceneImage scene="labBench" />
          </View>
          <PlayTop
            steps
            title={session.experiment.name}
            onBack={props.onBack}
            backLabel={t('sim.exitShort')}
            timer={whatIf ? null : { seconds: done ? saves.progress.activeSeconds : saves.seconds, label: t('labPractice.timerLabel') }}
            progress={{ done: ticked.size, total: session.steps.length, label: t('labPractice.progressLabel'), text: t('labPractice.progress', { n: ticked.size, total: session.steps.length }) }}
            action={whatIf ? <Chip label={t('learn.stop')} onPress={whatIf.onExit} /> : null}
          >
            {whatIf ? <WhatIfBanner label={whatIf.view.label} removed={whatIf.removed} /> : null}
          </PlayTop>
          <BenchArea lab={lab} notes={notes} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} testID="lab-tools" style={styles.tools} contentContainerStyle={styles.toolRow}>
            <Chip ref={openers.steps} icon="steps" label={t('labPractice.steps')} onPress={() => setPopup('steps')} />
            <Chip ref={openers.safety} icon="safety" label={t('labPractice.safety')} onPress={() => setPopup('safety')} />
            {!whatIf && phase === 'playing' ? <Chip icon="reset" label={t('labPractice.reset')} onPress={flow.openRestart} /> : null}
            {whatIf ? null : (
              <Chip
                icon={coach.enabled ? 'switchOn' : 'switchOff'}
                label={t('coach.name')}
                accessibilityLabel={t(coach.enabled ? 'coach.settingOn' : 'coach.settingOff')}
                onPress={() => void coach.setEnabled(!coach.enabled)}
              />
            )}
          </ScrollView>
        </View>
        <LabPanel
          sheet={sheet.sheet}
          sheetContent={sheet.sheet ? <ItemSheet sheet={sheet.sheet} model={model} bench={bench} tx={play.tx} canLook={lab.scene.status === 'ready'} api={sheet} /> : null}
          bottomInset={insets.bottom}
          boxRef={dragStart.shelfPanel}
          pin={
            <View testID="lab-pin" style={styles.side}>
              <FeedbackLine feedback={said} hint={t(tapActions ? 'mobile.lab.hintTap' : 'mobile.lab.hint')} />
            </View>
          }
        >
          <Shelf onOpen={lab.tapShelf} tiles={shelfTilesOf(model, bench)} drag={{ enabled: dragEnabled, ...dragStart.shelf }} />
          {help ? (
            <View style={styles.side}>
              <Button compact icon="help" variant="secondary" label={t('mobile.lab.helpPin')} onPress={help} />
            </View>
          ) : null}
        </LabPanel>
      </View>
      {covered ? <LabCover key={phase} {...props} lab={lab} boxRef={cardRef} /> : null}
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
      {drag.ghost && ghostDevice ? <DragGhost ghost={drag.ghost} hubDevice={ghostDevice} origin={dragStart.origin} /> : null}
    </View>
  )
}

/** The popup open over the lab, and what opened it: a screen reader goes back there when it closes. */
function usePopup(screenReader: boolean) {
  const [popup, setPopup] = useState<Popup | null>(null)
  const steps = useRef<ComponentRef<typeof View>>(null)
  const safety = useRef<ComponentRef<typeof View>>(null)
  const openers = { steps, safety }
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

const MARKS = { guide: 'plain', warn: 'warn', cheer: 'ok' } as const

/** Pin's line as one notice: the move's own, or Pin's words with their tone. */
const noticeOf = ({ notice, text: words, tone }: ChatLine): Feedback => ({
  tone: notice?.tone ?? MARKS[tone],
  text: [notice?.text, words].filter(Boolean).join(' '),
})

/** A live region says nothing on iOS: what Pin says is read out as it comes. */
function useAnnounce(said: Feedback | null, screenReader: boolean) {
  const words = said?.text
  useEffect(() => {
    if (screenReader && words) AccessibilityInfo.announceForAccessibility(words)
  }, [screenReader, words])
}

function WhatIfBanner({ label, removed }: { label: string; removed: string[] }) {
  const { t } = useI18n()
  return (
    <View accessibilityLiveRegion="polite">
      <Text style={styles.banner}>{t('learn.whatIfBanner', { label })}</Text>
      {removed.length > 0 ? <Text style={styles.banner}>{t('learn.notInWhatIf', { name: removed.join(', ') })}</Text> : null}
    </View>
  )
}

/** The Steps popup: the steps with their ticks, and the problem count, as the web's dialog. */
function StepsInfo({ session, ticked, problems }: { session: LabSession; ticked: Set<number>; problems: number }) {
  const { t, lang } = useI18n()
  const problemKey = new Intl.PluralRules(lang).select(problems) === 'one' ? 'labSteps.problems_one' : 'labSteps.problems_other'
  return (
    <>
      <NumberedList items={session.steps.map((step) => ({ key: step.position, text: step.text, tag: ticked.has(step.position) ? `✓ ${t('labSteps.ticked')}` : undefined }))} />
      <Text style={text.strong}>{problems === 0 ? t('labSteps.noProblems') : t(problemKey, { count: problems })}</Text>
    </>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: tokens.color.bg },
  fill: { flex: 1 },
  // The sheet climbs over its lower edge.
  room: { flex: 1, gap: tokens.space[3], paddingBottom: tokens.radius.panel + tokens.space[3], overflow: 'hidden', backgroundColor: tokens.color.purple },
  // From the top whatever the room's height: the scene's shelf and window stay behind the bench, not behind the words.
  scene: { position: 'absolute', top: 0, left: 0, right: 0, aspectRatio: SCENE_RATIO, minHeight: '100%' },
  tools: { flexGrow: 0, flexShrink: 0 },
  toolRow: { gap: tokens.space[2], paddingHorizontal: tokens.space[5], paddingVertical: 2 },
  side: { paddingHorizontal: tokens.space[5] },
  banner: { ...text.smallStrong, color: tokens.color.surface },
})
