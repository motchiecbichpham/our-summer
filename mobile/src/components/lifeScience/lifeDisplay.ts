import { type LifeScienceTopic, type MessageKey } from '../../shared'
import { type Tone } from '../ui'

export const lifeTopics: Record<LifeScienceTopic, { labelKey: MessageKey; tone: Tone }> = {
  plants: { labelKey: 'lifeTopic.plants', tone: 'green' },
  animals: { labelKey: 'lifeTopic.animals', tone: 'sun' },
  human_body: { labelKey: 'lifeTopic.human_body', tone: 'coral' },
  ecosystems_life_cycles: { labelKey: 'lifeTopic.ecosystems_life_cycles', tone: 'purple' },
}
