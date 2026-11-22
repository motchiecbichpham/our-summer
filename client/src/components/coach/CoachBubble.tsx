import { useI18n } from '../../i18n'
import { type CoachMessage } from './useCoach'

type CoachBubbleProps = {
  message: CoachMessage | null
  thinking: boolean
  onClose: () => void
  /** The pointer or focus is on the bubble: it stays open */
  onPin: (pinned: boolean) => void
}

const MARK = { guide: '💡', warn: '⚠', cheer: '✓' } as const
const NOTICE_MARK = { error: '✕', warn: '⚠', ok: '✓' } as const

/** Pin's speech bubble. The live region is always there, so screen readers hear each new message once. */
export function CoachBubble({ message, thinking, onClose, onPin }: CoachBubbleProps) {
  const { t } = useI18n()
  const visible = thinking || message
  return (
    <div className="coach__live" role="status" aria-live="polite">
      {visible && (
        <div
          className={`coach__bubble coach__bubble--${message?.notice?.tone === 'error' ? 'error' : (message?.tone ?? 'guide')} ${thinking ? 'is-thinking' : ''}`.trim()}
          onPointerEnter={() => onPin(true)}
          onPointerLeave={() => onPin(false)}
          onFocus={() => onPin(true)}
          onBlur={() => onPin(false)}
        >
          <span className="coach__who" aria-hidden="true">{t('coach.name')}</span>
          {message?.notice && (
            <p className={`callout callout--${message.notice.tone === 'error' ? 'danger' : message.notice.tone} coach__notice`}>
              <span className="callout__icon" aria-hidden="true">{NOTICE_MARK[message.notice.tone]}</span>
              <span>{message.notice.text}</span>
            </p>
          )}
          {thinking ? (
            <span className="coach__dots">
              <span aria-hidden="true">• • •</span>
              <span className="visually-hidden">{t('coach.thinking')}</span>
            </span>
          ) : (
            message?.text && (
              <p className="coach__text">
                <span className="coach__mark" aria-hidden="true">{MARK[message.tone]} </span>
                {message.text}
              </p>
            )
          )}
          {message && !thinking && (
            <button type="button" className="coach__close" onClick={onClose} aria-label={t('coach.close')}>
              ✕
            </button>
          )}
        </div>
      )}
    </div>
  )
}
