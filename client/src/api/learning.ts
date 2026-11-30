// The lab learning loop (docs/specs/lab-learning-loop.md, "API contracts"): the guess, "Remember it?" and What if?.
import { SignInRequiredError } from './practice'
import {
  type ContentLang,
  type LabFact,
  type PredictionResult,
  type RecallAnswer,
  type RecallResult,
  type RecallRound,
  type WhatIfResult,
} from './types'

async function post<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  if (res.status === 401) throw new SignInRequiredError('Sign in required')
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return (await res.json()) as T
}

const experiment = (slug: string, path: string, lang: ContentLang) =>
  `/api/experiments/${encodeURIComponent(slug)}/${path}?${new URLSearchParams({ lang })}`

/** Saves the student's guess; `attempt` when it was asked in the lab. */
export function postPrediction(slug: string, optionId: string, lang: ContentLang, attempt?: number): Promise<PredictionResult> {
  return post(experiment(slug, 'prediction', lang), attempt === undefined ? { optionId } : { optionId, attempt })
}

export function postRecall(slug: string, round: RecallRound, answers: RecallAnswer[], lang: ContentLang): Promise<RecallResult> {
  return post(experiment(slug, 'recall', lang), { round, answers })
}

export function postWhatIf(
  slug: string,
  id: string,
  guessOptionId: string,
  bench: LabFact[],
  lang: ContentLang,
): Promise<WhatIfResult> {
  const url = `/api/lab-practice/${encodeURIComponent(slug)}/what-ifs/${encodeURIComponent(id)}?${new URLSearchParams({ lang })}`
  return post(url, { guessOptionId, bench })
}
