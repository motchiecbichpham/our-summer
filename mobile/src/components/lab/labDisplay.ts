// What the Chemistry Lab screens show for an experiment's data. Mirrors client/src/components/lab/labDisplay.ts, which
// imports the web i18n index and so can't come through `shared`.
import {
  type ExperimentProgressStatus,
  type ExperimentTopic,
  type LangCode,
  type MaterialKind,
  type MaterialUnit,
  type MessageKey,
  type Translate,
} from '../../shared'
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

/** A card shows this many material pills; the rest collapse into "+n more" (the web card's rule). */
export const MAX_VISIBLE_MATERIALS = 4

export function splitMaterials<T extends { kind: MaterialKind }>(materials: T[]): { ingredients: T[]; equipment: T[] } {
  return {
    ingredients: materials.filter((m) => m.kind === 'ingredient'),
    equipment: materials.filter((m) => m.kind === 'equipment'),
  }
}

export function splitVisible<T>(items: T[], max = MAX_VISIBLE_MATERIALS): { visible: T[]; hidden: T[] } {
  if (items.length <= max) return { visible: items, hidden: [] }
  return { visible: items.slice(0, max - 1), hidden: items.slice(max - 1) }
}

export function labCtaLabelKey(status: ExperimentProgressStatus | null): MessageKey {
  if (status === 'in_progress') return 'labCta.continue'
  if (status === 'finished') return 'labCta.again'
  return 'labCta.start'
}

function quantityText(quantity: number, unit: MaterialUnit, t: Translate, lang: LangCode): string {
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
  return parts.filter((p): p is string => !!p).join(' · ') || null
}

/** The "students have tried it" line (the web's `learnerLine` with the experiment wording). */
export function learnerLine(count: number): { key: MessageKey; n?: number } {
  if (count < 10) return { key: 'labCta.proofFirst' }
  if (count < 100) return { key: 'labCta.proofCount', n: count }
  const step = count < 1000 ? 100 : 1000
  return { key: 'labCta.proofMany', n: Math.floor(count / step) * step }
}
