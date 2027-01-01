import { type ExerciseTopic, type LifeScienceTopic } from '../../api/types'
import { type MessageKey } from '../../i18n'
import { type PillTone } from '../ui'

export const LIFE_PATH = '/life-science'
export const EXERCISES_PATH = `${LIFE_PATH}/exercises`

/** Back to the list page the child came from (`?page=2`), or to the first page. */
export const courseListPath = (listSearch: string) => `${LIFE_PATH}${listSearch}`

export const lifeTopics: Record<LifeScienceTopic, { labelKey: MessageKey; tone: PillTone }> = {
  plants: { labelKey: 'lifeTopic.plants', tone: 'green' },
  animals: { labelKey: 'lifeTopic.animals', tone: 'amber' },
  human_body: { labelKey: 'lifeTopic.human_body', tone: 'red' },
  ecosystems_life_cycles: { labelKey: 'lifeTopic.ecosystems_life_cycles', tone: 'violet' },
}

export const exerciseTopics: Record<ExerciseTopic, { labelKey: MessageKey; tone: PillTone }> = {
  ...lifeTopics,
  living_things: { labelKey: 'lifeTopic.living_things', tone: 'blue' },
}

const MAX_DIFFICULTY = 3

/** Difficulty as stars: 2 → "★★☆". */
export const difficultyStars = (difficulty: number) =>
  '★'.repeat(difficulty) + '☆'.repeat(Math.max(0, MAX_DIFFICULTY - difficulty))
