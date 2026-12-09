// The parts of client/src/api/learning.ts the detail page uses (docs/specs/lab-learning-loop.md, "API contracts").
import { type ContentLang, type PredictionResult, type RecallAnswer, type RecallResult, type RecallRound } from '../shared'
import { apiFetch } from './client'

const experiment = (slug: string, path: string, lang: ContentLang) =>
  `/api/experiments/${encodeURIComponent(slug)}/${path}?${new URLSearchParams({ lang })}`

/** Saves the student's guess; the reply has the right option and the phenomenon. */
export function postPrediction(slug: string, optionId: string, lang: ContentLang): Promise<PredictionResult> {
  return apiFetch(experiment(slug, 'prediction', lang), { method: 'POST', body: { optionId } })
}

/** Checks a "Remember it?" round. */
export function postRecall(slug: string, round: RecallRound, answers: RecallAnswer[], lang: ContentLang): Promise<RecallResult> {
  return apiFetch(experiment(slug, 'recall', lang), { method: 'POST', body: { round, answers } })
}
