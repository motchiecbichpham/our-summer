import { type MessageKey } from '../i18n'

export function paragraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
}

export function learnerLine(count: number): { key: MessageKey; n?: number } {
  if (count < 10) return { key: 'cta.proofFirst' }
  if (count < 100) return { key: 'cta.proofCount', n: count }
  const step = count < 1000 ? 100 : 1000
  return { key: 'cta.proofMany', n: Math.floor(count / step) * step }
}
