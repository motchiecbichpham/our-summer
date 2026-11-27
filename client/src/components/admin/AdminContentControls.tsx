import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router'
import { AdminError, deleteAdminRecord, type AdminKind } from '../../api/admin'
import { useAuth, useSession } from '../../auth/useSession'
import { useI18n } from '../../i18n'
import { adminEditPath, adminNewPath } from '../../lib/adminPaths'
import { Icon } from '../ui'

/** True when the signed-in user is an admin: the list pages then show the New, edit and delete controls. */
export function useIsAdmin(): boolean {
  const session = useSession()
  return session.status === 'signed-in' && session.user.isAdmin
}

/** Refreshes the session on a 401 or 403 (it changed under us), so the admin controls go away. */
export function useOnAuthLost() {
  const { refresh } = useAuth()
  return useCallback(
    (err: unknown) => {
      if (err instanceof AdminError && (err.status === 401 || err.status === 403)) {
        void refresh()
        return true
      }
      return false
    },
    [refresh],
  )
}

/** The New link over a list page, for admins: opens the editor page. */
export function AdminNewButton({ kind }: { kind: AdminKind }) {
  const { t } = useI18n()
  return (
    <Link className="btn btn--pop btn--small admin-new" to={adminNewPath(kind)}>
      <Icon name="plus" size={14} />
      {t(kind === 'case-studies' ? 'admin.newCase' : 'admin.newExperiment')}
    </Link>
  )
}

type AdminCardActionsProps = {
  kind: AdminKind
  slug: string
  name: string
  onDeleted: () => void
}

/** Edit and delete icons on a card, for admins. Delete asks for a second click. */
export function AdminCardActions({ kind, slug, name, onDeleted }: AdminCardActionsProps) {
  const { t } = useI18n()
  const onAuthLost = useOnAuthLost()
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!confirming) return
    const timer = setTimeout(() => setConfirming(false), 4000)
    return () => clearTimeout(timer)
  }, [confirming])

  const onDelete = async () => {
    if (busy) return
    if (!confirming) {
      setConfirming(true)
      setFailed(false)
      return
    }
    setBusy(true)
    try {
      await deleteAdminRecord(kind, slug)
      onDeleted()
    } catch (err) {
      if (!onAuthLost(err)) {
        console.error(err)
        setFailed(true)
      }
      setBusy(false)
      setConfirming(false)
    }
  }

  const deleteLabel = confirming ? t('admin.confirmDeleteOf', { name }) : t('admin.deleteOf', { name })

  return (
    <div className="admin-card-actions">
      <Link
        className="admin-card-actions__btn"
        to={adminEditPath(kind, slug)}
        aria-label={t('admin.editOf', { name })}
        title={t('admin.edit')}
      >
        <Icon name="pencil" size={15} />
      </Link>
      <button
        type="button"
        className={`admin-card-actions__btn admin-card-actions__btn--danger ${confirming ? 'is-confirming' : ''}`.trim()}
        onClick={() => void onDelete()}
        onBlur={() => setConfirming(false)}
        disabled={busy}
        aria-label={deleteLabel}
        title={confirming ? t('admin.confirmDelete') : t('admin.delete')}
      >
        <Icon name="trash" size={15} />
        {confirming && <span className="admin-card-actions__confirm">{t('admin.confirmDeleteShort')}</span>}
      </button>
      {failed && (
        <span role="alert" className="admin-card-actions__error">
          {t('admin.error.generic')}
        </span>
      )}
    </div>
  )
}

/**
 * Admin controls for a public list page (Case studies, Chemistry lab): null for everyone else.
 * `reload` refetches the list after a delete.
 */
export function useAdminListControls(kind: AdminKind, reload: () => void) {
  const isAdmin = useIsAdmin()
  if (!isAdmin) return null
  return {
    newButton: <AdminNewButton kind={kind} />,
    actionsFor: (item: { slug: string; name: string }) => (
      <AdminCardActions kind={kind} slug={item.slug} name={item.name} onDeleted={reload} />
    ),
  }
}
