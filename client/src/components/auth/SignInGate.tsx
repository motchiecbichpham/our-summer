import { useEffect, useRef, type MouseEvent } from 'react'
import { useNavigate } from 'react-router'
import { useI18n } from '../../i18n'
import { signInPath } from '../../lib/safeNext'
import { Button } from '../ui'

type SignInGateProps = {
  open: boolean
  onClose: () => void
  /** Where to go after signing in */
  next: string
}

/** "Sign in to start the mission" dialog. Closing returns focus to the button that opened it. */
export function SignInGate({ open, onClose, next }: SignInGateProps) {
  const { t } = useI18n()
  const navigate = useNavigate()
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  const onDialogClick = (e: MouseEvent<HTMLDialogElement>) => {
    if (e.target === e.currentTarget) e.currentTarget.close()
  }

  return (
    <dialog
      ref={dialogRef}
      className="dialog gate"
      aria-labelledby="gate-title"
      aria-describedby="gate-body"
      onClick={onDialogClick}
      onClose={onClose}
    >
      <h2 id="gate-title" className="gate__title">
        {t('gate.title')}
      </h2>
      <p id="gate-body" className="gate__body">
        {t('gate.body')}
      </p>
      <div className="gate__actions">
        <Button variant="ghost" onClick={() => dialogRef.current?.close()}>
          {t('gate.notNow')}
        </Button>
        <Button variant="pop" autoFocus onClick={() => navigate(signInPath(next))}>
          {t('gate.signIn')}
        </Button>
      </div>
    </dialog>
  )
}
