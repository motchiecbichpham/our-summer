import { startTransition, useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router'
import { getProfile } from '../api/profile'
import { type Profile } from '../api/types'
import { RequireSession } from '../auth/RequireSession'
import { useAuth } from '../auth/useSession'
import { Scene } from '../components/brand'
import { PageShell } from '../components/layout'
import { shortDate } from '../components/practice/practiceDisplay'
import { DeleteAccountDialog } from '../components/profile/DeleteAccountDialog'
import { ACCOUNT_DELETED_NOTICE, initialOf, profileErrorView } from '../components/profile/profileDisplay'
import { ProfileInfoCard } from '../components/profile/ProfileInfoCard'
import { ProfileProgressCard } from '../components/profile/ProfileProgressCard'
import { useStars } from '../components/stars/starsContext'
import { Button, Callout, Card, Icon, Pill } from '../components/ui'
import { useI18n } from '../i18n'

type LoadResult = { attempt: number; profile: Profile } | { attempt: number; error: true }

function ProfileFrame({ children }: { children?: ReactNode }) {
  const { t } = useI18n()
  return (
    <PageShell activeNavId="" title={<p className="title">{t('profile.myProfile')}</p>}>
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
  const { refresh, setUser, markSignedOut, signOut } = useAuth()
  const { summary: stars } = useStars()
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
      navigate('/', { replace: true, state: { notice: ACCOUNT_DELETED_NOTICE } })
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
      <div className="profile-page__grid">
        <div className="profile-page__side">
          <section className="card profile-me">
            <Scene name="me" className="profile-me__scene" />
            {profile ? (
              <>
                <span className="profile-me__avatar" aria-hidden="true">
                  {initialOf(profile.nickname)}
                </span>
                <h1 className="profile-me__name">{profile.nickname}</h1>
                <p className="profile-me__since">
                  <time dateTime={profile.createdAt}>
                    {t('profile.memberSince', { date: shortDate(profile.createdAt, lang) })}
                  </time>
                </p>
                {stars && (
                  <p className="case-card__pills">
                    <Pill tone="blue">{t('achievements.level', { n: stars.level })}</Pill>
                    <Pill tone="amber">{t('stars.total', { n: stars.total })}</Pill>
                  </p>
                )}
                <Link className="btn btn--pop profile-me__action" to="/?tour=1">
                  {t('tour.take')}
                </Link>
                <Button
                  className="profile-me__action"
                  onClick={() => {
                    signOut().catch((err: unknown) => console.error(err))
                  }}
                >
                  <Icon name="signOut" size={22} stroke={2.5} />
                  {t('profile.signOut')}
                </Button>
              </>
            ) : (
              <>
                <p className="visually-hidden" role="status">
                  {t('profile.loading')}
                </p>
                <span className="profile-me__avatar skeleton" aria-hidden="true" />
                <span className="skeleton skeleton--title profile-me__skeleton" aria-hidden="true" />
              </>
            )}
          </section>
        </div>

        <div className="profile-page__main">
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
            <button ref={deleteButtonRef} type="button" className="profile-danger__btn" onClick={() => setDeleting(true)}>
              {t('profile.deleteButton')}
            </button>
          )}
        </div>
      </div>

      {deleting && <DeleteAccountDialog onClose={closeDelete} onDeleted={onDeleted} onSignedOut={onSignedOut} />}
    </ProfileFrame>
  )
}
