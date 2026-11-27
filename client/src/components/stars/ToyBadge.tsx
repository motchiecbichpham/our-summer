import { forwardRef } from 'react'
import { type StarLevel } from '../../api/types'
import { useI18n } from '../../i18n'
import { type Bar, type BadgeState } from './starDisplay'
import { StarBar } from './StarBar'
import { ToyImage } from './ToyImage'

type ToyBadgeProps = {
  level: StarLevel
  state: BadgeState
  /** Null once earned. */
  bar: Bar | null
  /** The stars at the bar's start: the current level's threshold for the next badge, 0 for further ones. */
  barMin: number
  toGo: number
  expanded?: boolean
  /** Admins see every toy in colour; the state, bar and "to go" stay the student's own. */
  revealed?: boolean
  onOpen?: () => void
}

/** One toy on the shelf: earned in colour with a ✓, the next one glowing with its bar, further ones as silhouettes. */
export const ToyBadge = forwardRef<HTMLButtonElement, ToyBadgeProps>(function ToyBadge(
  { level, state, bar, barMin, toGo, expanded = false, revealed = false, onOpen },
  ref,
) {
  const { t } = useI18n()
  return (
    <div className={`toy-shelf__badge is-${state}`}>
      <button
        ref={ref}
        type="button"
        className="toy-shelf__button"
        aria-haspopup="dialog"
        aria-expanded={expanded}
        onClick={onOpen}
      >
        <ToyImage className="toy-shelf__image" src={level.imageUrl} locked={state !== 'earned' && !revealed} />
        <span className="toy-shelf__name">{level.name}</span>
        <span className="toy-shelf__level">
          {t('achievements.level', { n: level.level })}
          {state === 'earned' && (
            <span className="toy-shelf__check" aria-label={t('achievements.earned')}>
              ✓
            </span>
          )}
        </span>
      </button>
      {bar && (
        <div className="toy-shelf__progress">
          <StarBar bar={bar} min={barMin} name={level.name} />
          {state === 'next' && <span className="toy-shelf__to-go">{t('stars.toGo', { n: toGo })}</span>}
        </div>
      )}
    </div>
  )
})
