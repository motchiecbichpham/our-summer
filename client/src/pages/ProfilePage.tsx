import { startTransition, useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { getProfile } from '../api/profile'
import { type Profile } from '../api/types'
import { RequireSession } from '../auth/RequireSession'
import { useAuth } from '../auth/useSession'
import { PageShell } from '../components/layout'
import { shortDate } from '../components/practice/practiceDisplay'
import { DeleteAccountDialog } from '../components/profile/DeleteAccountDialog'
import { ACCOUNT_DELETED_NOTICE, initialOf, profileErrorView } from '../components/profile/profileDisplay'
import { ProfileInfoCard } from '../components/profile/ProfileInfoCard'
import { ProfileProgressCard } from '../components/profile/ProfileProgressCard'
import { Button, Callout, Card } from '../components/ui'
import { useI18n } from '../i18n'

type LoadResult = { attempt: number; profile: Profile } | { attempt: number; error: true }

function ProfileFrame({ children }: { children?: ReactNode }) {
  return (
    <PageShell activeNavId="">
      <main className="home-body">
        <div className="page-container profile-page">{children}</div>
      </main>
    </PageShell>
  )
}

export function ProfilePage() {
  return (
    <RequireSession loading={<ProfileFrame />}>
      <ProfileContent />
    </RequireSession>
  )
}

function ProfileContent() {
  const { t, lang } = useI18n()
  const { refresh, setUser, markSignedOut } = useAuth()
  const navigate = useNavigate()
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<LoadResult | null>(null)
  const [deleting, setDeleting] = useState(false)
  const deleteButtonRef = useRef<HTMLButtonElement>(null)

  const current = result?.attempt === attempt ? result : null
  const profile = current && 'profile' in current ? current.profile : null

  // A 401 from any call: refresh the session; RequireSession then sends the student to sign-in.
  const onSignedOut = useCallback(() => {
    void refresh()
  }, [refresh])

  useEffect(() => {
    const controller = new AbortController()
    getProfile(controller.signal)
      .then((loaded) => setResult({ attempt, profile: loaded }))
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        if (profileErrorView(err).kind === 'signed-out') {
          onSignedOut()
          return
        }
        console.error(err)
        setResult({ attempt, error: true })
      })
    return () => controller.abort()
  }, [attempt, onSignedOut])

  useEffect(() => {
    const previous = document.title
    document.title = `${t('profile.docTitle')} · Our Summer`
    return () => {
      document.title = previous
    }
  }, [t])

  const onChange = (next: Profile) => {
    setResult({ attempt, profile: next })
    const { createdAt: _createdAt, ...user } = next
    setUser(user)
  }

  const closeDelete = () => {
    setDeleting(false)
    requestAnimationFrame(() => deleteButtonRef.current?.focus())
  }

  const onDeleted = () => {
    // One transition, so the page leaves before RequireSession sees the signed-out session.
    startTransition(() => {
      navigate('/case-studies', { replace: true, state: { notice: ACCOUNT_DELETED_NOTICE } })
      markSignedOut()
    })
  }

  if (current && 'error' in current) {
    return (
      <ProfileFrame>
        <div className="page-state">
          <Callout tone="warn" title={t('profile.errorTitle')}>
            <Button className="page-state__retry" onClick={() => setAttempt((n) => n + 1)}>
              {t('profile.retry')}
            </Button>
          </Callout>
        </div>
      </ProfileFrame>
    )
  }

  return (
    <ProfileFrame>
      <header className="profile-page__head">
        {profile ? (
          <>
            <span className="profile-page__avatar" aria-hidden="true">
              {initialOf(profile.nickname)}
            </span>
            <div>
              <h1 className="title profile-page__name">{profile.nickname}</h1>
              <p className="profile-page__since">
                <time dateTime={profile.createdAt}>
                  {t('profile.memberSince', { date: shortDate(profile.createdAt, lang) })}
                </time>
              </p>
            </div>
          </>
        ) : (
          <>
            <p className="visually-hidden" role="status">
              {t('profile.loading')}
            </p>
            <span className="profile-page__avatar skeleton" aria-hidden="true" />
            <div className="profile-page__head-skeleton" aria-hidden="true">
              <span className="skeleton skeleton--title" />
              <span className="skeleton skeleton--line" />
            </div>
          </>
        )}
      </header>

      <div className="profile-page__grid">
        {profile ? (
          <ProfileInfoCard profile={profile} onChange={onChange} onSignedOut={onSignedOut} />
        ) : (
          <Card title={t('profile.infoTitle')} className="profile-info">
            <div className="profile-info__rows" aria-hidden="true">
              {Array.from({ length: 4 }, (_, i) => (
                <div key={i} className="profile-info__row">
                  <span className="skeleton skeleton--line" />
                </div>
              ))}
            </div>
          </Card>
        )}

        <ProfileProgressCard onSignedOut={onSignedOut} />

        {profile && (
          <div className="profile-danger">
            <Button ref={deleteButtonRef} className="btn--small profile-danger__btn" onClick={() => setDeleting(true)}>
              {t('profile.deleteButton')}
            </Button>
          </div>
        )}
      </div>

      {deleting && <DeleteAccountDialog onClose={closeDelete} onDeleted={onDeleted} onSignedOut={onSignedOut} />}
    </ProfileFrame>
  )
}
