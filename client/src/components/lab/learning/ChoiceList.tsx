import { type ReactNode } from 'react'
import { type LearningOption } from '../../../api/types'
import { useI18n } from '../../../i18n'

type ChoiceListProps = {
  /** The radio group's name, unique on the page. */
  name: string
  legend: ReactNode
  /** `means`: a small line on when this answer is right (AI Basics practice). */
  options: (LearningOption & { means?: string })[]
  value: string | null
  onChange?: (id: string) => void
  /** Read-only once answered. */
  disabled?: boolean
  /** The student's own pick, marked "Your guess" when `showGuessTag`. */
  guessId?: string | null
  showGuessTag?: boolean
  /** The right option, marked once it may be shown. */
  correctId?: string | null
  /** A small line under one option (the lab's "Your guess from before"). */
  note?: { id: string; text: string } | null
}

/** A tap-to-choose question: a radio group, with the guess and the right answer marked once answered. */
export function ChoiceList(props: ChoiceListProps) {
  const { t } = useI18n()
  const { options, value, correctId = null, guessId = null } = props
  return (
    <fieldset className="choices">
      <legend className="choices__legend">{props.legend}</legend>
      {options.map((o) => {
        const right = correctId === o.id
        const wrongPick = correctId !== null && guessId === o.id && !right
        const classes = ['choices__option', value === o.id && 'is-picked', right && 'is-right', wrongPick && 'is-wrong']
        return (
          <label key={o.id} className={classes.filter(Boolean).join(' ')}>
            <input
              type="radio"
              name={props.name}
              value={o.id}
              checked={value === o.id}
              disabled={props.disabled}
              onChange={() => props.onChange?.(o.id)}
            />
            <span className="choices__text">
              {o.text}
              {o.means && <span className="choices__means">{o.means}</span>}
            </span>
            {props.showGuessTag && guessId === o.id && <span className="choices__tag">{t('learn.yourGuess')}</span>}
            {right && <span className="choices__tag choices__tag--right">✓ {t('learn.rightAnswer')}</span>}
            {props.note?.id === o.id && <span className="choices__note">{props.note.text}</span>}
          </label>
        )
      })}
    </fieldset>
  )
}
