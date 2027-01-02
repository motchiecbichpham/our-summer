// The tone tables of the Chemistry Lab screens (Tone differs from the web's); the pure helpers (splitMaterials,
// amountText, labCtaLabelKey, learnerLine, splitVisible) come from `shared`.
import { type ExperimentTopic, type MaterialKind, type MessageKey } from '../../shared'
import { type Tone } from '../ui'

export const materialKinds: Record<MaterialKind, { tone: Tone; symbol: string }> = {
  ingredient: { tone: 'green', symbol: '●' },
  equipment: { tone: 'neutral', symbol: '■' },
}

export const topics: Record<ExperimentTopic, { labelKey: MessageKey; tone: Tone }> = {
  acid_base: { labelKey: 'topic.acid_base', tone: 'sun' },
  gases: { labelKey: 'topic.gases', tone: 'neutral' },
  colour_change: { labelKey: 'topic.colour_change', tone: 'purple' },
  mixtures: { labelKey: 'topic.mixtures', tone: 'neutral' },
  crystals: { labelKey: 'topic.crystals', tone: 'green' },
  redox: { labelKey: 'topic.redox', tone: 'coral' },
}
