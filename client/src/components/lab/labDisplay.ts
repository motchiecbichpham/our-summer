import { type ExperimentProgressStatus, type ExperimentTopic, type MaterialKind } from '../../api/types'
import { type MessageKey } from '../../i18n'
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
}

export function splitMaterials<T extends { kind: MaterialKind }>(materials: T[]): { ingredients: T[]; equipment: T[] } {
  return {
    ingredients: materials.filter((m) => m.kind === 'ingredient'),
    equipment: materials.filter((m) => m.kind === 'equipment'),
  }
}

export function labCtaLabelKey(status: ExperimentProgressStatus | null): MessageKey {
  if (status === 'in_progress') return 'labCta.continue'
  if (status === 'finished') return 'labCta.again'
  return 'labCta.start'
}
