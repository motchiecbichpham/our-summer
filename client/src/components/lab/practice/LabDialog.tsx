import { useEffect, useRef, type ReactNode } from 'react'
import { useI18n } from '../../../i18n'

/** A modal dialog with a title and a Close button (Safety, and Steps on small screens). Esc closes it. */
export function LabDialog({ title, open, onClose, children }: { title: string; open: boolean; onClose: () => void; children: ReactNode }) {
  const { t } = useI18n()
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])
  return (
    <dialog ref={ref} className="sim-dialog lab-dialog" aria-label={title} onClose={onClose}>
      <div className="lab-dialog__head">
        <h2 className="title">{title}</h2>
        <button type="button" className="btn btn--ghost" onClick={onClose}>
          {t('labPractice.close')}
        </button>
      </div>
      {open && children}
    </dialog>
  )
}
