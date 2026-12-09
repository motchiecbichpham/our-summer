export function paragraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
}

export { experimentProofKeys, learnerLine, missionProofKeys, type ProofKeys } from '../../lib/labText'
