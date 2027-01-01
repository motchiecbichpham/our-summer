import { Link } from 'react-router'
import { useI18n } from '../../i18n'
import { Icon } from '../ui'
import { StarBar } from './StarBar'
import { levelProgress } from './starDisplay'
import { useStars } from './starsContext'
import { ToyImage } from './ToyImage'

/** The side bar's level card: the current toy, the level and what is left to the next one. Nothing without stars. */
export function LevelCard() {
  const { t } = useI18n()
  const { summary } = useStars()
  const current = summary?.levels.find((l) => l.level === summary.level)
  if (!summary || !current) return null
  const progress = levelProgress(summary.total, summary.levels)
  return (
    <Link className="level-card" to="/achievements">
      <ToyImage className="level-card__toy" src={current.imageUrl} />
      <span className="level-card__text">
        <span className="level-card__level">{t('achievements.level', { n: summary.level })}</span>
        <span className="level-card__to-go">
          {progress ? t('stars.toGo', { n: progress.toGo }) : t('stars.awake')}
        </span>
      </span>
      {progress && (
        <StarBar
          className="level-card__bar"
          bar={progress.bar}
          min={progress.next.minStars - progress.bar.max}
          name={progress.next.name}
        />
      )}
    </Link>
  )
}

/** The star total in the page header; it opens the toy box. */
export function StarChip() {
  const { t, lang } = useI18n()
  const { summary } = useStars()
  if (!summary) return null
  return (
    <Link className="control star-chip" to="/achievements" aria-label={t('stars.total', { n: summary.total })}>
      <Icon name="star" size={22} stroke={2.5} />
      <span aria-hidden="true">{new Intl.NumberFormat(lang).format(summary.total)}</span>
    </Link>
  )
}
