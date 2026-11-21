import { useI18n } from '../../i18n'

export type FeedbackView = { tone: 'error' | 'warn' | 'ok'; text: string } | null

const ICONS = { error: '✕', warn: '⚠', ok: '✓' }

/** The latest warning, error or "Fixed!", or a hint when there is none. Announced politely. */
export function FeedbackBox({ feedback, hint }: { feedback: FeedbackView; hint?: string | null }) {
  const { t } = useI18n()
  return (
    <div className="feedback" role="status">
      {feedback ? (
        <p className={`callout callout--${feedback.tone === 'error' ? 'danger' : feedback.tone} feedback__message`}>
          <span className="callout__icon" aria-hidden="true">{ICONS[feedback.tone]}</span>
          <span>{feedback.text}</span>
        </p>
      ) : (
        <p className="feedback__hint">{hint ?? t('sim.hint')}</p>
      )}
    </div>
  )
}
