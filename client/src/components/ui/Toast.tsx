import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { useI18n } from '../../i18n'
import { Icon } from './Icon'
import { ToastContext, type ToastInput, type ToastItem } from './useToast'

/** How long a notification stays, in ms: errors stay longer so there's time to read why. */
const DURATION: Record<ToastItem['tone'], number> = { success: 4000, error: 8000 }
/** The most shown at once; older ones go first. */
const MAX_TOASTS = 4

/** Holds the notifications and shows them in the bottom-right corner, over every page. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const nextId = useRef(1)
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>())

  const dismiss = useCallback((id: number) => {
    clearTimeout(timers.current.get(id))
    timers.current.delete(id)
    setToasts((list) => list.filter((toast) => toast.id !== id))
  }, [])

  const notify = useCallback(
    (toast: ToastInput) => {
      const id = nextId.current++
      setToasts((list) => [...list, { ...toast, id }].slice(-MAX_TOASTS))
      timers.current.set(
        id,
        setTimeout(() => dismiss(id), DURATION[toast.tone]),
      )
    },
    [dismiss],
  )

  useEffect(() => {
    const pending = timers.current
    return () => pending.forEach((timer) => clearTimeout(timer))
  }, [])

  return (
    <ToastContext.Provider value={notify}>
      {children}
      <ToastList toasts={toasts} onDismiss={dismiss} />
    </ToastContext.Provider>
  )
}

type ToastListProps = { toasts: ToastItem[]; onDismiss: (id: number) => void }

/**
 * The notification stack. Always rendered, so screen readers pick up what is added to it. Its classes are
 * `notification*`, not `toast`: the simulation's centred `.toast` (styles/simulation.css) would otherwise apply.
 */
export function ToastList({ toasts, onDismiss }: ToastListProps) {
  const { t } = useI18n()
  return (
    <div className="notifications" aria-live="polite">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`notification notification--${toast.tone}`}
          role={toast.tone === 'error' ? 'alert' : 'status'}
        >
          <span className="notification__icon" aria-hidden="true">
            {toast.tone === 'error' ? '!' : '✓'}
          </span>
          <div className="notification__body">
            <p className="notification__title">{toast.title}</p>
            {toast.detail && <p className="notification__detail">{toast.detail}</p>}
          </div>
          <button
            type="button"
            className="notification__close"
            onClick={() => onDismiss(toast.id)}
            aria-label={t('toast.dismiss')}
          >
            <Icon name="close" size={14} />
          </button>
        </div>
      ))}
    </div>
  )
}
