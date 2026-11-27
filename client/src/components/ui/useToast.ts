import { createContext, useContext } from 'react'

export type ToastTone = 'success' | 'error'

/** A notification in the bottom-right corner: a short title and an optional detail line. */
export type ToastInput = { tone: ToastTone; title: string; detail?: string }

export type ToastItem = ToastInput & { id: number }

export const ToastContext = createContext<((toast: ToastInput) => void) | null>(null)

/** Shows a notification in the bottom-right corner. Needs a `ToastProvider` above (see main.tsx). */
export function useToast(): (toast: ToastInput) => void {
  const notify = useContext(ToastContext)
  if (!notify) throw new Error('useToast must be used inside a ToastProvider')
  return notify
}
