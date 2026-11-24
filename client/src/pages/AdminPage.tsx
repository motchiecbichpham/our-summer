import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { AdminError, listAdminContent, type AdminKind } from '../api/admin'
import { type AdminContentSummary } from '../api/types'
import { RequireSession } from '../auth/RequireSession'
import { useAuth, useSession } from '../auth/useSession'
import { AdminEditor } from '../components/admin/AdminEditor'
import { AdminList } from '../components/admin/AdminList'
import { PageShell } from '../components/layout'
import { Button, Callout } from '../components/ui'
import { useI18n } from '../i18n'

const KINDS: readonly { kind: AdminKind; label: 'admin.tab.cases' | 'admin.tab.experiments' }[] = [
  { kind: 'case-studies', label: 'admin.tab.cases' },
  { kind: 'experiments', label: 'admin.tab.experiments' },
]

function AdminFrame({ children }: { children?: ReactNode }) {
  return (
    <PageShell activeNavId="">
      <main className="home-body">
        <div className="page-container admin-page">{children}</div>
      </main>
    </PageShell>
  )
}

export function AdminPage() {
  return (
    <RequireSession loading={<AdminFrame />}>
      <AdminGate />
    </RequireSession>
  )
}

function AdminGate() {
  const { t } = useI18n()
  const session = useSession()

  useEffect(() => {
    const previous = document.title
    document.title = `${t('admin.docTitle')} · Our Summer`
    return () => {
      document.title = previous
    }
  }, [t])

  if (session.status !== 'signed-in' || !session.user.isAdmin) {
    return (
      <AdminFrame>
        <div className="page-state">
          <Callout tone="warn" title={t('admin.forbiddenTitle')}>
            {t('admin.forbiddenBody')}
          </Callout>
        </div>
      </AdminFrame>
    )
  }
  return (
    <AdminFrame>
      <AdminContent />
    </AdminFrame>
  )
}

/** What the right-hand side shows: nothing picked, a new record, or the record at a slug. */
type Editing = { slug: string | null } | null

type ListState = { kind: AdminKind; attempt: number; items: AdminContentSummary[] | null; error: boolean }

function AdminContent() {
  const { t } = useI18n()
  const { refresh } = useAuth()
  const [kind, setKind] = useState<AdminKind>('case-studies')
  const [attempt, setAttempt] = useState(0)
  const [list, setList] = useState<ListState | null>(null)
  const [editing, setEditing] = useState<Editing>(null)

  const reload = useCallback(() => setAttempt((n) => n + 1), [])

  // A 401 or 403 from any call: the session changed under us; refresh it so the gate shows the right page.
  const onAuthLost = useCallback(
    (err: unknown) => {
      if (err instanceof AdminError && (err.status === 401 || err.status === 403)) {
        void refresh()
        return true
      }
      return false
    },
    [refresh],
  )

  useEffect(() => {
    const controller = new AbortController()
    listAdminContent(kind, controller.signal)
      .then((items) => setList({ kind, attempt, items, error: false }))
      .catch((err: unknown) => {
        if (controller.signal.aborted || onAuthLost(err)) return
        console.error(err)
        setList({ kind, attempt, items: null, error: true })
      })
    return () => controller.abort()
  }, [kind, attempt, onAuthLost])

  const current = list?.kind === kind && list.attempt === attempt ? list : null

  const pickKind = (next: AdminKind) => {
    setKind(next)
    setEditing(null)
  }

  const onSaved = (slug: string) => {
    setEditing({ slug })
    reload()
  }

  const onDeleted = () => {
    setEditing(null)
    reload()
  }

  return (
    <>
      <header className="admin-page__head">
        <h1 className="title">{t('admin.heading')}</h1>
        <p className="admin-page__intro">{t('admin.intro')}</p>
      </header>

      <div className="admin-tabs" role="tablist" aria-label={t('admin.tabs')}>
        {KINDS.map((k) => (
          <button
            key={k.kind}
            type="button"
            role="tab"
            aria-selected={kind === k.kind}
            className={`admin-tabs__tab ${kind === k.kind ? 'is-active' : ''}`.trim()}
            onClick={() => pickKind(k.kind)}
          >
            {t(k.label)}
          </button>
        ))}
      </div>

      <div className="admin-page__grid">
        {current?.error ? (
          <Callout tone="warn" title={t('admin.listError')}>
            <Button className="page-state__retry" onClick={reload}>
              {t('admin.retry')}
            </Button>
          </Callout>
        ) : (
          <AdminList
            items={current?.items ?? null}
            selected={editing}
            onNew={() => setEditing({ slug: null })}
            onEdit={(slug) => setEditing({ slug })}
          />
        )}

        {editing && (
          <AdminEditor
            key={`${kind}:${editing.slug ?? '#new'}`}
            kind={kind}
            slug={editing.slug}
            onSaved={onSaved}
            onDeleted={onDeleted}
            onClose={() => setEditing(null)}
            onAuthLost={onAuthLost}
          />
        )}
      </div>
    </>
  )
}
