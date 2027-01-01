import { useI18n } from '../../i18n/useI18n'
import { AnswerText } from '../lab/AnswerText'
import { Callout } from '../lab/Callout'

/** "Watch one first": an example solved step by step, for the lessons that have one (Primary). */
export function WorkedExample({ text }: { text: string | null }) {
  const { t } = useI18n()
  if (!text) return null
  return (
    <Callout tone="sky" icon="show" title={t('ai.worked.title')}>
      <AnswerText text={text} />
    </Callout>
  )
}
