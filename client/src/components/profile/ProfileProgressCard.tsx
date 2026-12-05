import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { fetchPractice, SignInRequiredError } from '../../api/practice'
import { type PracticeList } from '../../api/types'
import { useI18n } from '../../i18n'
import { relativeTime } from '../practice/practiceDisplay'
import { Button, Callout, Card } from '../ui'
import { IN_PROGRESS_LIMIT, pickInProgress, type InProgressRow, type ProfilePracticeItem } from './profileDisplay'

type LoadResult = { key: string; data: PracticeList } | { key: string; error: true }

export function ProfileProgressCard({ onSignedOut }: { onSignedOut: () => void }) {
  const { t, lang } = useI18n()
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<LoadResult | null>(null)
  const requestKey = `${lang}:${attempt}`
  const current = result?.key === requestKey ? result : null

  useEffect(() => {
    const controller = new AbortController()
    const key = `${lang}:${attempt}`
    fetchPractice(lang, controller.signal)
      .then((data) => setResult({ key, data }))
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        if (err instanceof SignInRequiredError) {
          onSignedOut()
          return
        }
        console.error(err)
        setResult({ key, error: true })
      })
    return () => controller.abort()
  }, [lang, attempt, onSignedOut])

  const data = current && 'data' in current ? current.data : null
  const items: readonly ProfilePracticeItem[] = data?.items ?? []
  const rows = pickInProgress(items)

  return (
    <Card title={t('profile.progressTitle')} className="profile-progress">
      {!current && (
        <>
          <p className="visually-hidden" role="status">
            {t('profile.progressLoading')}
          </p>
          <ul className="profile-progress__list" aria-hidden="true">
            {Array.from({ length: IN_PROGRESS_LIMIT }, (_, i) => (
              <li key={i} className="profile-progress__item profile-progress__item--skeleton">
                <span className="skeleton skeleton--title" />
                <span className="skeleton skeleton--line" />
              </li>
            ))}
          </ul>
        </>
      )}

      {current && 'error' in current && (
        <Callout tone="warn" title={t('profile.progressError')}>
          <Button className="btn--small" onClick={() => setAttempt((n) => n + 1)}>
            {t('profile.retry')}
          </Button>
        </Callout>
      )}

      {data && data.counts.all === 0 && (
        <div className="profile-progress__empty">
          <p>{t('profile.noMissions')}</p>
          <div className="profile-progress__links">
            <Link className="btn btn--ghost btn--small" to="/case-studies">
              {t('profile.browseCases')}
            </Link>
            <Link className="btn btn--ghost btn--small" to="/chemistry-lab">
              {t('profile.openLab')}
            </Link>
          </div>
        </div>
      )}

      {data && data.counts.all > 0 && (
        <>
          {rows.length > 0 ? (
            <ul className="profile-progress__list">
              {rows.map((row) => (
                <ProgressRow key={row.key} row={row} />
              ))}
            </ul>
          ) : (
            <p className="profile-progress__empty">{t('profile.nothingInProgress')}</p>
          )}
          <div className="profile-progress__footer">
            {rows.length > 0 && (
              <p className="profile-progress__counts">
                {t('profile.counts', { inProgress: data.counts.inProgress, finished: data.counts.finished })}
              </p>
            )}
            <Link className="profile-progress__all" to="/practice">
              {t('profile.seeAll')}
            </Link>
          </div>
        </>
      )}
    </Card>
  )
}

function ProgressRow({ row }: { row: InProgressRow }) {
  const { t, lang } = useI18n()
  return (
    <li className="profile-progress__item">
      <span className="profile-progress__dot" aria-hidden="true" />
      <div className="profile-progress__text">
        <Link className="profile-progress__title" to={row.detailPath}>
          {row.title}
        </Link>
        <p className="profile-progress__meta">
          <span className="profile-progress__type">{t(row.kind === 'lab' ? 'profile.typeLab' : row.kind === 'ai' ? 'profile.typeAi' : 'profile.typeCase')}</span>
          {' · '}
          <time dateTime={row.lastOpenedAt}>{t('practiceList.opened', { time: relativeTime(row.lastOpenedAt, lang) })}</time>
        </p>
      </div>
      <Link
        className="btn btn--pop btn--small profile-progress__continue"
        to={row.practicePath}
        aria-label={t('profile.continueItem', { title: row.title })}
      >
        {t('practiceList.continue')}
      </Link>
    </li>
  )
}
