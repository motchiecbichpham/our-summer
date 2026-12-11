// The parts of client/src/api/learning.ts the detail page and the lab use (docs/specs/lab-learning-loop.md, "API contracts").
import {
  type ContentLang,
  type LabFact,
  type PredictionResult,
  type RecallAnswer,
  type RecallResult,
  type RecallRound,
  type WhatIfResult,
} from '../shared'
import { apiFetch } from './client'

const experiment = (slug: string, path: string, lang: ContentLang) =>
  `/api/experiments/${encodeURIComponent(slug)}/${path}?${new URLSearchParams({ lang })}`

/** Saves the student's guess, with `attempt` when it was asked in the lab; the reply has the right option and the phenomenon. */
export function postPrediction(slug: string, optionId: string, lang: ContentLang, attempt?: number): Promise<PredictionResult> {
  return apiFetch(experiment(slug, 'prediction', lang), { method: 'POST', body: attempt === undefined ? { optionId } : { optionId, attempt } })
}

/** Checks a "Remember it?" round. */
export function postRecall(slug: string, round: RecallRound, answers: RecallAnswer[], lang: ContentLang): Promise<RecallResult> {
  return apiFetch(experiment(slug, 'recall', lang), { method: 'POST', body: { round, answers } })
}

/** Checks a What if's bench and records it (never the attempt). */
export function postWhatIf(slug: string, id: string, guessOptionId: string, bench: LabFact[], lang: ContentLang): Promise<WhatIfResult> {
  const url = `/api/lab-practice/${encodeURIComponent(slug)}/what-ifs/${encodeURIComponent(id)}?${new URLSearchParams({ lang })}`
  return apiFetch(url, { method: 'POST', body: { guessOptionId, bench } })
}
