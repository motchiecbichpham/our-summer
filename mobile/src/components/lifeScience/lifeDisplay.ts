import { type ExerciseTopic, type LifeScienceTopic, type MessageKey } from '../../shared'
import { type Tone } from '../ui'

export const lifeTopics: Record<LifeScienceTopic, { labelKey: MessageKey; tone: Tone }> = {
  plants: { labelKey: 'lifeTopic.plants', tone: 'green' },
  animals: { labelKey: 'lifeTopic.animals', tone: 'sun' },
  human_body: { labelKey: 'lifeTopic.human_body', tone: 'coral' },
  ecosystems_life_cycles: { labelKey: 'lifeTopic.ecosystems_life_cycles', tone: 'purple' },
}

export const exerciseTopics: Record<ExerciseTopic, { labelKey: MessageKey; tone: Tone }> = {
  ...lifeTopics,
  living_things: { labelKey: 'lifeTopic.living_things', tone: 'sky' },
}
