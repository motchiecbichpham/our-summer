import { type MessageKey } from '../i18n'

/** Splits story text into paragraphs (separated by a blank line in the database). */
export function paragraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
}

/**
 * The social proof line for a learner count. Real counts only:
 * 0–9 invites them to be first, 10–99 shows the number, 100+ rounds down (100+, 200+ … 1,000+).
 */
export function learnerLine(count: number): { key: MessageKey; n?: number } {
  if (count < 10) return { key: 'cta.proofFirst' }
  if (count < 100) return { key: 'cta.proofCount', n: count }
  const step = count < 1000 ? 100 : 1000
  return { key: 'cta.proofMany', n: Math.floor(count / step) * step }
}
