import { useI18n } from '../../i18n'

/** What the student learns, and what there is to do: read before the activity, on the lesson page and its intro. */
export function LessonGuide({ goal, task }: { goal: string; task: string }) {
  const { t } = useI18n()
  return (
    <dl className="ai-guide">
      <div>
        <dt>{t('ai.guide.learn')}</dt>
        <dd>{goal}</dd>
      </div>
      <div>
        <dt>{t('ai.guide.task')}</dt>
        <dd>{task}</dd>
      </div>
    </dl>
  )
}
