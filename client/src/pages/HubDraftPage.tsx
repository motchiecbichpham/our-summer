import { useCallback, useEffect, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
import { AdminError } from '../api/admin'
import {
  confirmHubDraft,
  discardHubDraft,
  followHubDraft,
  getHubDraft,
  retryHubDraft,
  sendHubDraftComment,
} from '../api/hubDrafts'
import { type HubDraft } from '../api/types'
import { useIsAdmin, useOnAuthLost } from '../components/admin/AdminContentControls'
import { HubDraftView, type DraftAction } from '../components/hub/HubDraftView'
import { PageShell } from '../components/layout'
import { Button, Callout, useToast } from '../components/ui'
import { useSession } from '../auth/useSession'
import { useI18n } from '../i18n'
import { applyDraftEvent, draftView, type DraftView } from '../components/hub/hubDraft'

const HUB_PATH = '/device-hub'

type Load = { status: 'loading' } | { status: 'not-found' } | { status: 'error' } | { status: 'loaded'; view: DraftView }

/** /device-hub/drafts/:id, admins only: follow the agent's design, comment on it, then confirm or discard it. */
export function HubDraftPage() {
  const session = useSession()
  const isAdmin = useIsAdmin()
  if (session.status === 'loading') {
    return <PageShell activeNavId="hub">{null}</PageShell>
  }
  if (!isAdmin) return <Navigate to={HUB_PATH} replace />
  return <AdminHubDraftPage />
}

function AdminHubDraftPage() {
  const { id = '' } = useParams()
  const { t } = useI18n()
  const navigate = useNavigate()
  const notify = useToast()
  const onAuthLost = useOnAuthLost()
  const [attempt, setAttempt] = useState(0)
  const requestKey = `${id}:${attempt}`
  const [stored, setStored] = useState<{ key: string; load: Load } | null>(null)
  const load: Load = stored?.key === requestKey ? stored.load : { status: 'loading' }
  const [connectionLost, setConnectionLost] = useState(false)
  const [busy, setBusy] = useState<DraftAction | null>(null)
  const [problems, setProblems] = useState<string[]>([])

  useEffect(() => {
    const controller = new AbortController()
    const key = `${id}:${attempt}`
    const settle = (next: Load) => setStored({ key, load: next })
    getHubDraft(id, controller.signal)
      .then((draft) => settle({ status: 'loaded', view: draftView(draft) }))
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        if (onAuthLost(err)) return
        if (err instanceof AdminError && err.status === 404) return settle({ status: 'not-found' })
        console.error(err)
        settle({ status: 'error' })
      })
    return () => controller.abort()
  }, [id, attempt, onAuthLost])

  const designing = load.status === 'loaded' && load.view.draft.status === 'designing'

  // While designing, follow the run; the stream ends itself on ready or failed, and closes on unmount.
  useEffect(() => {
    if (!designing) return
    return followHubDraft(
      id,
      (event) => {
        setConnectionLost(false)
        setStored((prev) =>
          prev?.load.status === 'loaded'
            ? { key: prev.key, load: { status: 'loaded', view: applyDraftEvent(prev.load.view, event) } }
            : prev,
        )
      },
      () => setConnectionLost(true),
    )
  }, [id, designing])

  const name = load.status === 'loaded' ? (load.view.draft.result?.name ?? load.view.draft.name) : ''

  const show = useCallback(
    (draft: HubDraft) => setStored({ key: requestKey, load: { status: 'loaded', view: draftView(draft) } }),
    [requestKey],
  )

  const act = async <T,>(action: DraftAction, work: () => Promise<T>): Promise<T | null> => {
    if (busy) return null
    setBusy(action)
    try {
      return await work()
    } catch (err) {
      if (!onAuthLost(err)) {
        if (err instanceof AdminError && err.problems.length) setProblems(err.problems.map((p) => p.message))
        notify({
          tone: 'error',
          title: t('hubDraft.toast.failed'),
          detail: err instanceof AdminError && err.status !== 0 ? err.message : t('hubDraft.errGeneric'),
        })
        if (err instanceof AdminError && err.status === 409) setAttempt((n) => n + 1)
      }
      return null
    } finally {
      setBusy(null)
    }
  }

  const onComment = async (comment: string) => {
    const draft = await act('comment', () => sendHubDraftComment(id, comment))
    if (!draft) return false
    setProblems([])
    show(draft)
    return true
  }

  const onRetry = async () => {
    const draft = await act('retry', () => retryHubDraft(id))
    if (draft) show(draft)
  }

  const onConfirm = async () => {
    const confirmed = await act('confirm', () => confirmHubDraft(id))
    if (!confirmed) return
    notify({ tone: 'success', title: t('hubDraft.toast.confirmed', { name }) })
    if (confirmed.seedError) setAttempt((n) => n + 1)
    else navigate(`/device-hub/${confirmed.slug}`)
  }

  const onDiscard = async () => {
    const done = await act('discard', async () => {
      await discardHubDraft(id)
      return true
    })
    if (!done) return
    notify({ tone: 'success', title: t('hubDraft.toast.discarded', { name }) })
    navigate(HUB_PATH)
  }

  return (
    <PageShell activeNavId="hub">
      <main className="home-body">
        <div className="page-container">
          <Link className="case-detail__back" to={HUB_PATH}>
            <span aria-hidden="true">← </span>
            {t('hubDraft.back')}
          </Link>

          {load.status === 'loading' && (
            <p className="hub-status" role="status">
              {t('hubDraft.loading')}
            </p>
          )}
          {load.status === 'not-found' && <p className="page-state page-state--message">{t('hubDraft.notFound')}</p>}
          {load.status === 'error' && (
            <div className="page-state">
              <Callout tone="warn" title={t('cases.errorTitle')}>
                <p>{t('hubDraft.loadError')}</p>
                <Button variant="ghost" className="page-state__retry" onClick={() => setAttempt((n) => n + 1)}>
                  {t('hub.retry')}
                </Button>
              </Callout>
            </div>
          )}
          {load.status === 'loaded' && (
            <HubDraftView
              view={load.view}
              connectionLost={connectionLost}
              busy={busy}
              problems={problems}
              onComment={onComment}
              onConfirm={() => void onConfirm()}
              onDiscard={() => void onDiscard()}
              onRetry={() => void onRetry()}
            />
          )}
        </div>
      </main>
    </PageShell>
  )
}
