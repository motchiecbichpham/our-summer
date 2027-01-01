import { Text } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { useGoBack } from '../../navigation/useGoBack'
import { type AiPracticeSet, type ContentLang } from '../../shared'
import { text } from '../../theme/text'
import { useLoad } from '../data/useLoad'
import { EmptyState, ErrorState, Screen, ScreenHeader, Spinner } from '../ui'
import { AiPracticeRunner } from './AiPracticeRunner'

type AiPracticeViewProps = {
  /** What is practised, unique to it: the questions load again when it changes. */
  loadKey: string
  load: (lang: ContentLang, signal: AbortSignal) => Promise<AiPracticeSet>
  title: string
  lead: string
  /** Shown when there is nothing to practise yet. */
  locked: string
  mixed?: boolean
  backTo: string
  exitLabel: string
}

/** A practice screen (docs/specs/ai-basics.md, "Practice"): a lesson's questions, or a level's mix. */
export function AiPracticeView({ loadKey, load: fetchSet, title, lead, locked, mixed = false, backTo, exitLabel }: AiPracticeViewProps) {
  const { t, lang } = useI18n()
  const { load, reload } = useLoad(`${loadKey}:${lang}`, (signal) => fetchSet(lang, signal))
  const goBack = useGoBack(backTo)
  const items = load.kind === 'ready' ? load.data.items : []
  return (
    <Screen header={<ScreenHeader title={title} backFallback={backTo} />}>
      <Text style={text.body}>{lead}</Text>
      {load.kind === 'loading' ? <Spinner label={t('ai.practice.loading')} /> : null}
      {load.kind === 'notFound' ? <Text style={text.body}>{t('ai.lesson.notFound')}</Text> : null}
      {load.kind === 'error' ? <ErrorState message={t(load.offline ? 'mobile.offline' : 'ai.practice.error')} onRetry={reload} /> : null}
      {load.kind === 'ready' && items.length === 0 ? <EmptyState title={locked} /> : null}
      {items.length > 0 ? <AiPracticeRunner items={items} bigIdea={load.kind === 'ready' ? load.data.bigIdea : null} mixed={mixed} onAgain={reload} exitLabel={exitLabel} onExit={goBack} /> : null}
    </Screen>
  )
}
