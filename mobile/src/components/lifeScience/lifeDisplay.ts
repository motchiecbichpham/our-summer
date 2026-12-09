import { type LifeScienceTopic, type MessageKey } from '../../shared'
import { type PillTone } from '../ui'

export const lifeTopics: Record<LifeScienceTopic, { labelKey: MessageKey; tone: PillTone }> = {
  plants: { labelKey: 'lifeTopic.plants', tone: 'green' },
  animals: { labelKey: 'lifeTopic.animals', tone: 'amber' },
  human_body: { labelKey: 'lifeTopic.human_body', tone: 'red' },
  ecosystems_life_cycles: { labelKey: 'lifeTopic.ecosystems_life_cycles', tone: 'violet' },
}

const MAX_DIFFICULTY = 3

/** Difficulty as stars: 2 gives "★★☆". */
export const difficultyStars = (difficulty: number) =>
  '★'.repeat(difficulty) + '☆'.repeat(Math.max(0, MAX_DIFFICULTY - difficulty))
