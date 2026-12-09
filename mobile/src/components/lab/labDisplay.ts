// The tone tables of the Chemistry Lab screens (PillTone differs from the web's); the pure helpers (splitMaterials,
// amountText, labCtaLabelKey, learnerLine, splitVisible) come from `shared`.
import { type ExperimentTopic, type MaterialKind, type MessageKey } from '../../shared'
import { type PillTone } from '../ui'

export const materialKinds: Record<MaterialKind, { tone: PillTone; symbol: string }> = {
  ingredient: { tone: 'green', symbol: '●' },
  equipment: { tone: 'neutral', symbol: '■' },
}

export const topics: Record<ExperimentTopic, { labelKey: MessageKey; tone: PillTone }> = {
  acid_base: { labelKey: 'topic.acid_base', tone: 'amber' },
  gases: { labelKey: 'topic.gases', tone: 'neutral' },
  colour_change: { labelKey: 'topic.colour_change', tone: 'violet' },
  mixtures: { labelKey: 'topic.mixtures', tone: 'neutral' },
  crystals: { labelKey: 'topic.crystals', tone: 'green' },
}
