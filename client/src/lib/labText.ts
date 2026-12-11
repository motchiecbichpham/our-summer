// Pure helpers for the Chemistry Lab and the detail pages' call-to-action, with no React or UI imports so the mobile app
// can share them (see mobile/src/shared/index.ts). Tone tables and icons stay with each app's own UI.
import {
  type ExperimentProgressStatus,
  type MaterialKind,
  type MaterialUnit,
} from '../api/types'
import { type LangCode, type Translate } from '../i18n/languages'
import { type MessageKey } from '../i18n/messages'

/** A card shows this many pills; a longer list shows one fewer and a "+N more" pill. */
export const MAX_VISIBLE_ITEMS = 4

export function splitVisible<T>(items: T[], max = MAX_VISIBLE_ITEMS): { visible: T[]; hidden: T[] } {
  if (items.length <= max) return { visible: items, hidden: [] }
  return { visible: items.slice(0, max - 1), hidden: items.slice(max - 1) }
}

/** Splits a story text on blank lines into its paragraphs. */
export function paragraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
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

export type ProofKeys = { first: MessageKey; count: MessageKey; many: MessageKey }

export const missionProofKeys: ProofKeys = { first: 'cta.proofFirst', count: 'cta.proofCount', many: 'cta.proofMany' }

export const experimentProofKeys: ProofKeys = {
  first: 'labCta.proofFirst',
  count: 'labCta.proofCount',
  many: 'labCta.proofMany',
}

export function learnerLine(count: number, keys: ProofKeys = missionProofKeys): { key: MessageKey; n?: number } {
  if (count < 10) return { key: keys.first }
  if (count < 100) return { key: keys.count, n: count }
  const step = count < 1000 ? 100 : 1000
  return { key: keys.many, n: Math.floor(count / step) * step }
}
