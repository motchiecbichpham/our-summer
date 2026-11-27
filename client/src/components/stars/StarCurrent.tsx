import { type StarSummary } from '../../api/types'
import { useI18n } from '../../i18n'
import { StarBar } from './StarBar'
import { levelProgress } from './starDisplay'
import { ToyImage } from './ToyImage'

/** The current level: its toy, name, line, the total and the bar within the level. */
export function StarCurrent({ summary }: { summary: StarSummary }) {
  const { t } = useI18n()
  const current = summary.levels.find((l) => l.level === summary.level)
  const progress = levelProgress(summary.total, summary.levels)
  return (
    <section className="card star-current" aria-labelledby="star-current-name">
      {current && <ToyImage className="star-current__toy" src={current.imageUrl} />}
      <div className="star-current__body">
        <h2 id="star-current-name" className="star-current__name">
          {t('stars.levelName', { n: summary.level, name: current?.name ?? '' })}
        </h2>
        {current && <p className="star-current__tagline">{current.tagline}</p>}
        <p className="star-current__total">
          <span className="star-current__star" aria-hidden="true">★</span> {t('stars.total', { n: summary.total })}
        </p>
        {progress ? (
          <>
            <StarBar bar={progress.bar} min={progress.next.minStars - progress.bar.max} name={progress.next.name} />
            <p className="star-current__bar-text">
              {t('stars.barLabel', { done: progress.bar.value, range: progress.bar.max, name: progress.next.name })}
            </p>
            <p className="star-current__to-go">{t('stars.toGo', { n: progress.toGo })}</p>
          </>
        ) : (
          <p className="star-current__awake">{t('stars.awake')}</p>
        )}
      </div>
    </section>
  )
}
