import { useEffect, type ReactNode } from 'react'
import { useNavigate, useParams } from 'react-router'
import { type AdminKind } from '../api/admin'
import { RequireSession } from '../auth/RequireSession'
import { useSession } from '../auth/useSession'
import { useOnAuthLost } from '../components/admin/AdminContentControls'
import { AdminEditor } from '../components/admin/AdminEditor'
import { PageShell } from '../components/layout'
import { Callout } from '../components/ui'
import { useI18n } from '../i18n'
import { ADMIN_BASE, adminEditPath } from '../lib/adminPaths'


function Frame({ kind, children }: { kind: AdminKind; children?: ReactNode }) {
  return (
    <PageShell activeNavId={kind === 'case-studies' ? 'cases' : 'lab'}>
      <main className="home-body">
        <div className="page-container">{children}</div>
      </main>
    </PageShell>
  )
}

/** Create (`/…/new`) or edit (`/…/:slug/edit`) a case study or an experiment: admins only. */
export function AdminEditPage({ kind }: { kind: AdminKind }) {
  return (
    <RequireSession loading={<Frame kind={kind} />}>
      <AdminEditGate kind={kind} />
    </RequireSession>
  )
}

function AdminEditGate({ kind }: { kind: AdminKind }) {
  const { t } = useI18n()
  const session = useSession()
  const { slug = null } = useParams()
  const navigate = useNavigate()
  const onAuthLost = useOnAuthLost()
  const backHref = ADMIN_BASE[kind]

  useEffect(() => {
    const previous = document.title
    const key = slug === null ? (kind === 'case-studies' ? 'admin.newCase' : 'admin.newExperiment') : 'admin.editing'
    document.title = `${t(key, { name: slug ?? '' })} · Our Summer`
    return () => {
      document.title = previous
    }
  }, [t, kind, slug])

  if (session.status !== 'signed-in' || !session.user.isAdmin) {
    return (
      <Frame kind={kind}>
        <div className="page-state">
          <Callout tone="warn" title={t('admin.forbiddenTitle')}>
            {t('admin.forbiddenBody')}
          </Callout>
        </div>
      </Frame>
    )
  }

  return (
    <Frame kind={kind}>
      <AdminEditor
        kind={kind}
        slug={slug}
        backHref={backHref}
        onSaved={(saved) => {
          if (saved !== slug) navigate(adminEditPath(kind, saved), { replace: true })
        }}
        onDeleted={() => navigate(backHref)}
        onAuthLost={onAuthLost}
      />
    </Frame>
  )
}
