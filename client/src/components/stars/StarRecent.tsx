import { Link } from 'react-router'
import { type StarAward, type StarSummary } from '../../api/types'
import { useI18n } from '../../i18n'
import { aiLessonPath, experimentPath } from '../../lib/paths'
import { relativeTime } from '../practice/practiceDisplay'
import { Card } from '../ui'
import { AWARD_KEYS } from './StarsCelebration'

const contentPath = (a: StarAward) =>
  a.contentKind === 'experiment'
    ? experimentPath(a.contentSlug)
    : a.contentKind === 'ai_lesson'
      ? aiLessonPath(a.contentSlug)
      : `/case-studies/${a.contentSlug}`

/** The last 10 awards, newest first. A removed lab or case keeps its stars, with no link. */
export function StarRecent({ summary }: { summary: StarSummary }) {
  const { t, lang } = useI18n()
  const next = summary.levels.find((l) => l.level === 2)
  return (
    <Card title={t('achievements.recentTitle')} className="star-recent">
      {summary.recent.length === 0 ? (
        <div className="star-recent__empty">
          <p>{t('achievements.emptyRecent', { name: next?.name ?? '' })}</p>
          <Link className="star-recent__cta" to="/chemistry-lab">{t('achievements.openLab')}</Link>
        </div>
      ) : (
        <ul className="star-recent__list">
          {summary.recent.map((a) => (
            <li key={`${a.contentKind}:${a.contentSlug}:${a.kind}:${a.awardedAt}`} className="star-recent__row">
              <span className="star-recent__stars">{t('stars.plus', { n: a.stars })}</span>
              <span className="star-recent__what">
                {t(AWARD_KEYS[a.kind])}
                {' · '}
                {a.contentTitle ? (
                  <Link to={contentPath(a)}>{a.contentTitle}</Link>
                ) : (
                  <span className="star-recent__removed">
                    {t(a.contentKind === 'experiment' ? 'achievements.removedLab' : a.contentKind === 'ai_lesson' ? 'achievements.removedAi' : 'achievements.removedCase')}
                  </span>
                )}
              </span>
              <time className="star-recent__when" dateTime={a.awardedAt}>{relativeTime(a.awardedAt, lang)}</time>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
