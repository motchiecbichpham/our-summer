// Port of client/src/api/aiBasics.ts on the mobile apiFetch (docs/specs/ai-basics.md, "API contracts"). Errors stay
// `ApiRequestError` (404 for an unknown lesson or one without an activity), except a stale save's 409, which
// becomes the shared `AiConflictError` with the saved progress, as on the web.
import {
  AiConflictError,
  type AgeGroup,
  type AiLessonDetail,
  type AiLessonList,
  type AiPracticeResult,
  type AiPracticeSet,
  type AiPredictionResult,
  type AiProgress,
  type AiSession,
  type AiStateSave,
  type AiStateSaved,
  type ContentLang,
  type ProgressInfo,
  type RecallAnswer,
  type RecallResult,
  type RecallRound,
  type WhatIfResult,
} from '../shared'
import { ApiRequestError, apiFetch } from './client'

const CONFLICT = 409

const langQuery = (lang: ContentLang) => `?${new URLSearchParams({ lang })}`
const lesson = (slug: string) => `/api/ai-lessons/${encodeURIComponent(slug)}`
const practice = (slug: string) => `/api/ai-practice/${encodeURIComponent(slug)}`

export function fetchAiLessons(lang: ContentLang, signal?: AbortSignal): Promise<AiLessonList> {
  return apiFetch(`/api/ai-lessons${langQuery(lang)}`, { signal })
}

export function fetchAiLesson(slug: string, lang: ContentLang, signal?: AbortSignal): Promise<AiLessonDetail> {
  return apiFetch(`${lesson(slug)}${langQuery(lang)}`, { signal })
}

export function postAiPrediction(slug: string, optionId: string, lang: ContentLang): Promise<AiPredictionResult> {
  return apiFetch(`${lesson(slug)}/prediction${langQuery(lang)}`, { method: 'POST', body: { optionId } })
}

export function postAiRecall(slug: string, round: RecallRound, answers: RecallAnswer[], lang: ContentLang): Promise<RecallResult> {
  return apiFetch(`${lesson(slug)}/recall${langQuery(lang)}`, { method: 'POST', body: { round, answers } })
}

export function startAiLesson(slug: string, signal?: AbortSignal): Promise<ProgressInfo> {
  return apiFetch(`${practice(slug)}/start`, { method: 'POST', body: {}, signal })
}

export function fetchAiSession(slug: string, lang: ContentLang, signal?: AbortSignal): Promise<AiSession> {
  return apiFetch(`${practice(slug)}/session${langQuery(lang)}`, { signal })
}

export function sendAiTick(slug: string, seconds: number): Promise<{ activeSeconds: number; stateVersion: number }> {
  return apiFetch(`${practice(slug)}/session/tick`, { method: 'POST', body: { seconds } })
}

const savedProgressOf = (err: unknown): AiProgress | null => {
  if (!(err instanceof ApiRequestError) || err.status !== CONFLICT) return null
  const body = err.body as { progress?: AiProgress } | null
  return body?.progress ?? null
}

/** `stars` comes only with the save that finished the attempt; a stale save throws `AiConflictError`. */
export async function saveAiState(slug: string, body: AiStateSave, lang: ContentLang): Promise<AiStateSaved> {
  try {
    return await apiFetch<AiStateSaved>(`${practice(slug)}/session/state${langQuery(lang)}`, { method: 'POST', body })
  } catch (err) {
    const progress = savedProgressOf(err)
    throw progress ? new AiConflictError(progress) : err
  }
}

export function restartAiLesson(slug: string): Promise<{ progress: AiProgress }> {
  return apiFetch(`${practice(slug)}/session/restart`, { method: 'POST', body: {} })
}

export function postAiWhatIf(slug: string, id: string, guessOptionId: string, lang: ContentLang): Promise<WhatIfResult> {
  return apiFetch(`${practice(slug)}/what-ifs/${encodeURIComponent(id)}${langQuery(lang)}`, { method: 'POST', body: { guessOptionId } })
}

/** The lesson's practice questions; none until the lesson is finished (the server's 409). */
export async function fetchAiPractice(slug: string, lang: ContentLang, signal?: AbortSignal): Promise<AiPracticeSet> {
  try {
    return await apiFetch<AiPracticeSet>(`${practice(slug)}/items${langQuery(lang)}`, { signal })
  } catch (err) {
    if (err instanceof ApiRequestError && err.status === CONFLICT) return { bigIdea: null, items: [] }
    throw err
  }
}

/** Questions from the level's finished lessons; none until 2 are finished. */
export function fetchAiMix(level: AgeGroup, lang: ContentLang, signal?: AbortSignal): Promise<AiPracticeSet> {
  return apiFetch(`/api/ai-practice/mix?${new URLSearchParams({ level, lang })}`, { signal })
}

export function postAiPracticeAnswer(slug: string, itemId: string, optionId: string, lang: ContentLang): Promise<AiPracticeResult> {
  return apiFetch(`${practice(slug)}/answers${langQuery(lang)}`, { method: 'POST', body: { itemId, optionId } })
}
