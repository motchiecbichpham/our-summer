import { useEffect, useId, useRef, type ReactNode } from 'react'
import { Pin } from '../brand'

/** The end of a mission, a lab or an AI game: Pin over a white card on the sunburst. It can't be dismissed, only left. */
export function DoneDialog({ title, children }: { title: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
    // The first button gets the focus, but the screen opens on the title and the stars above it.
    dialog?.querySelector<HTMLElement>('.done__actions .btn')?.focus({ preventScroll: true })
    dialog?.scrollTo(0, 0)
  }, [])
  return (
    <dialog ref={ref} className="done" aria-labelledby={titleId} onCancel={(e) => e.preventDefault()}>
      <Pin />
      <div className="done__card">
        <h2 id={titleId} className="done__title">
          {title}
        </h2>
        {children}
      </div>
    </dialog>
  )
}
