import { type MessageKey } from '../../i18n'

export function paragraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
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
