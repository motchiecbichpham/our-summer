import { type ExperimentProgressStatus, type ExperimentTopic, type MaterialKind, type MaterialUnit } from '../../api/types'
import { type MessageKey } from '../../i18n'
import { type LangCode, type Translate } from '../../i18n/languages'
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

/** "2 tablespoons", in the reader's language (`materialUnit.<unit>_one` / `_other`). */
export function quantityText(quantity: number, unit: MaterialUnit, t: Translate, lang: LangCode): string {
  const plural = new Intl.PluralRules(lang).select(quantity) === 'one' ? 'one' : 'other'
  const n = new Intl.NumberFormat(lang, { maximumFractionDigits: 2 }).format(quantity)
  return t(`materialUnit.${unit}_${plural}` as MessageKey, { n })
}

/** A material's amount line: its quantity and unit, then the free note, or null when it has neither. */
export function amountText(
  m: { quantity: number | null; unit: MaterialUnit | null; amount: string | null },
  t: Translate,
  lang: LangCode,
): string | null {
  const parts = [m.quantity !== null && m.unit !== null ? quantityText(m.quantity, m.unit, t, lang) : null, m.amount]
  const text = parts.filter((p): p is string => !!p).join(' · ')
  return text || null
}
