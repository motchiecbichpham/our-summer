import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { useI18n } from '../../i18n'
import { ACCOUNT_DELETED_NOTICE } from './profileDisplay'

const NOTICE_MS = 6000

/** "Your account has been deleted." after the profile's delete dialog sends the student here. */
export function AccountDeletedNotice() {
  const { t } = useI18n()
  const location = useLocation()
  const navigate = useNavigate()
  const fromState = (location.state as { notice?: unknown } | null)?.notice === ACCOUNT_DELETED_NOTICE
  const [shown, setShown] = useState(fromState)

  useEffect(() => {
    if (!fromState) return
    setShown(true)
    // Drop the state so a reload or Back doesn't show the message again.
    navigate({ pathname: location.pathname, search: location.search }, { replace: true, state: null })
  }, [fromState, navigate, location.pathname, location.search])

  useEffect(() => {
    if (!shown) return
    const timer = setTimeout(() => setShown(false), NOTICE_MS)
    return () => clearTimeout(timer)
  }, [shown])

  return (
    <p className="profile-notice" role="status">
      {shown && <span className="toast">{t('profile.deleted')}</span>}
    </p>
  )
}
