import { type ExperimentTopic, type MaterialKind } from '../../api/types'
import { type MessageKey } from '../../i18n/messages'
import { type PillTone } from '../ui'

export const materialKinds: Record<MaterialKind, { labelKey: MessageKey; tone: PillTone; symbol: string }> = {
  ingredient: { labelKey: 'materialKind.ingredient', tone: 'mint', symbol: '●' },
  equipment: { labelKey: 'materialKind.equipment', tone: 'blue', symbol: '■' },
}

export const topics: Record<ExperimentTopic, { labelKey: MessageKey; tone: PillTone }> = {
  acid_base: { labelKey: 'topic.acid_base', tone: 'amber' },
  gases: { labelKey: 'topic.gases', tone: 'blue' },
  colour_change: { labelKey: 'topic.colour_change', tone: 'violet' },
  mixtures: { labelKey: 'topic.mixtures', tone: 'sand' },
  crystals: { labelKey: 'topic.crystals', tone: 'mint' },
  redox: { labelKey: 'topic.redox', tone: 'red' },
}

// The pure helpers live in lib/labText.ts so the mobile app shares them; re-exported for the web callers.
export { amountText, labCtaLabelKey, splitMaterials } from '../../lib/labText'
