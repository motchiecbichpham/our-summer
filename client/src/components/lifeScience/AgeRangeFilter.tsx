import { type ExerciseAgeRange } from '../../api/types'
import { useI18n } from '../../i18n'
import { ageRangeLabel, EXERCISE_AGE_RANGES } from '../../lib/exerciseText'

type AgeRangeFilterProps = {
  /** The chosen ranges; empty for all ages. */
  selected: string[]
  onSelect: (range: ExerciseAgeRange | null) => void
}

/** One age range of the exercises, or all of them. */
export function AgeRangeFilter({ selected, onSelect }: AgeRangeFilterProps) {
  const { t } = useI18n()
  const options = [
    { range: null, label: t('exercise.allAges'), on: selected.length === 0 },
    ...EXERCISE_AGE_RANGES.map((range) => ({ range, label: ageRangeLabel(range, t), on: selected.includes(range) })),
  ]
  return (
    <div className="age-filter" role="group" aria-label={t('exercise.age')}>
      {options.map(({ range, label, on }) => (
        <button
          key={label}
          type="button"
          className={`control filter-menu__btn${on ? ' is-active' : ''}`}
          aria-pressed={on}
          onClick={() => onSelect(range)}
        >
          {label}
        </button>
      ))}
    </div>
  )
}
