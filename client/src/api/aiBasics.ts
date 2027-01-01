// AI Basics (docs/specs/ai-basics.md, "API contracts"): the lesson list and pages, the guess and recall, and the
// activity session.
import { AiConflictError, type AiStateSave, type AiStateSaved } from './aiSave'
import { NotFoundError } from './caseStudies'
import { SignInRequiredError } from './practice'
import {
  type AgeGroup,
  type AiLessonDetail,
  type AiLessonList,
  type AiPracticeResult,
  type AiPracticeSet,
  type AiPredictionResult,
  type AiProgress,
  type AiSession,
  type ContentLang,
  type ProgressInfo,
  type RecallAnswer,
  type RecallResult,
  type RecallRound,
  type WhatIfResult,
} from './types'

export { AiConflictError, type AiStateSave, type AiStateSaved } from './aiSave'

export class AiNotStartedError extends Error {}

async function readJson<T>(res: Response): Promise<T> {
  if (res.status === 401) throw new SignInRequiredError('Sign in required')
  if (res.status === 404) throw new NotFoundError('Lesson not found')
  if (res.status === 409) {
    const body = (await res.json().catch(() => ({}))) as { progress?: AiProgress }
    if (body.progress) throw new AiConflictError(body.progress)
    throw new AiNotStartedError('Lesson not started')
  }
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return (await res.json()) as T
}

const post = (url: string, body: unknown, init: RequestInit = {}) =>
  fetch(url, { ...init, method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })

const langQuery = (lang: ContentLang) => `?${new URLSearchParams({ lang })}`
const lesson = (slug: string) => `/api/ai-lessons/${encodeURIComponent(slug)}`
const practice = (slug: string) => `/api/ai-practice/${encodeURIComponent(slug)}`

export async function fetchAiLessons(lang: ContentLang, signal?: AbortSignal): Promise<AiLessonList> {
  return readJson(await fetch(`/api/ai-lessons${langQuery(lang)}`, { signal }))
}

export async function fetchAiLesson(slug: string, lang: ContentLang, signal?: AbortSignal): Promise<AiLessonDetail> {
  return readJson(await fetch(`${lesson(slug)}${langQuery(lang)}`, { signal }))
}

export async function postAiPrediction(slug: string, optionId: string, lang: ContentLang): Promise<AiPredictionResult> {
  return readJson(await post(`${lesson(slug)}/prediction${langQuery(lang)}`, { optionId }))
}

export async function postAiRecall(
  slug: string,
  round: RecallRound,
  answers: RecallAnswer[],
  lang: ContentLang,
): Promise<RecallResult> {
  return readJson(await post(`${lesson(slug)}/recall${langQuery(lang)}`, { round, answers }))
}

export async function startAiLesson(slug: string, signal?: AbortSignal): Promise<ProgressInfo> {
  return readJson(await post(`${practice(slug)}/start`, {}, { signal }))
}

export async function fetchAiSession(slug: string, lang: ContentLang, signal?: AbortSignal): Promise<AiSession> {
  return readJson(await fetch(`${practice(slug)}/session${langQuery(lang)}`, { signal }))
}

export async function sendAiTick(slug: string, seconds: number): Promise<{ activeSeconds: number; stateVersion: number }> {
  return readJson(await post(`${practice(slug)}/session/tick`, { seconds }, { keepalive: true }))
}

/** `stars` comes only with the save that finished the attempt; `lang` is the language of its titles. */
export async function saveAiState(slug: string, body: AiStateSave, lang: ContentLang): Promise<AiStateSaved> {
  return readJson(await post(`${practice(slug)}/session/state${langQuery(lang)}`, body, { keepalive: true }))
}

export async function restartAiLesson(slug: string): Promise<{ progress: AiProgress }> {
  return readJson(await post(`${practice(slug)}/session/restart`, {}))
}

export async function postAiWhatIf(slug: string, id: string, guessOptionId: string, lang: ContentLang): Promise<WhatIfResult> {
  return readJson(await post(`${practice(slug)}/what-ifs/${encodeURIComponent(id)}${langQuery(lang)}`, { guessOptionId }))
}

/** The lesson's practice questions; `AiNotStartedError` until the lesson is finished. */
export async function fetchAiPractice(slug: string, lang: ContentLang, signal?: AbortSignal): Promise<AiPracticeSet> {
  return readJson(await fetch(`${practice(slug)}/items${langQuery(lang)}`, { signal }))
}

/** Questions from the level's finished lessons; none until 2 are finished. */
export async function fetchAiMix(level: AgeGroup, lang: ContentLang, signal?: AbortSignal): Promise<AiPracticeSet> {
  return readJson(await fetch(`/api/ai-practice/mix?${new URLSearchParams({ level, lang })}`, { signal }))
}

export async function postAiPracticeAnswer(slug: string, itemId: string, optionId: string, lang: ContentLang): Promise<AiPracticeResult> {
  return readJson(await post(`${practice(slug)}/answers${langQuery(lang)}`, { itemId, optionId }))
}
