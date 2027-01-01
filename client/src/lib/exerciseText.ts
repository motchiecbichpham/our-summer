// What the web and the mobile app say about a Life Science exercise (docs/specs/life-science-exercises.md).
import { type ContentLang, type ExerciseAgeRange, type ExerciseCredit, type ExerciseKind } from '../api/types'
import { type MessageKey } from '../i18n/messages'

type Translate = (key: MessageKey, params?: Record<string, string | number>) => string

export const EXERCISE_AGE_RANGES: readonly ExerciseAgeRange[] = ['3-5', '6-8', '9-10', '11-12']

const MINUTES_PER_DAY = 24 * 60

export const exerciseKindKey = (kind: ExerciseKind): MessageKey => `exerciseKind.${kind}`

/** "3-5" → "Ages 3–5". */
export const ageRangeLabel = (range: ExerciseAgeRange, t: Translate) => t('exercise.ageRange', { range: range.replace('-', '–') })

/** 10 → "10 minutes", 10080 → "7 days". */
export function durationLabel(minutes: number, lang: ContentLang, t: Translate): string {
  const inDays = minutes >= MINUTES_PER_DAY
  const n = inDays ? Math.round(minutes / MINUTES_PER_DAY) : minutes
  const plural = new Intl.PluralRules(lang).select(n) === 'one' ? 'one' : 'other'
  return t(`exercise.${inDays ? 'days' : 'minutes'}_${plural}`, { n })
}

/** An investigation is done with an adult; the other exercises have no note. */
export const helpNoteKey = (kind: ExerciseKind): MessageKey | null => (kind === 'investigate' ? 'exercise.noteAdult' : null)

/** The credit line. An adapted exercise also says what changed, as its licence asks. */
export function creditText({ title, people, adapted }: ExerciseCredit, t: Translate): string {
  if (!adapted) return t('exercise.creditInspired', { title, people })
  return `${t('exercise.creditAdapted', { title, people })} ${t('exercise.creditChanges')}`
}
