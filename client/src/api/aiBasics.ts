// AI Basics (docs/specs/ai-basics.md, "API contracts"): the lesson list and pages, the guess and recall, and the
// activity session.
import { NotFoundError } from './caseStudies'
import { SignInRequiredError } from './practice'
import {
  type AiLessonDetail,
  type AiLessonList,
  type AiPredictionResult,
  type AiProgress,
  type AiSession,
  type AiState,
  type ContentLang,
  type ProgressInfo,
  type RecallAnswer,
  type RecallResult,
  type RecallRound,
  type StarResult,
  type WhatIfResult,
} from './types'

/** A save was refused because the lesson changed in another tab: `progress` is the saved one. */
export class AiConflictError extends Error {
  readonly progress: AiProgress
  constructor(progress: AiProgress) {
    super('The lesson changed in another tab')
    this.progress = progress
  }
}

export class AiNotStartedError extends Error {}

/** A recall round was sent when it wasn't due: done already, in another tab or form (E-3, E-4). */
export class RecallNotDueError extends Error {}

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
  const res = await post(`${lesson(slug)}/recall${langQuery(lang)}`, { round, answers })
  if (res.status === 409) throw new RecallNotDueError('This round is not due')
  return readJson(res)
}

async function readMedia(url: string, signal?: AbortSignal): Promise<Response> {
  const res = await fetch(url, { signal })
  if (res.status === 404) throw new NotFoundError('Recap not found')
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return res
}

/** Pin's recap narration (`AiRecap.audioUrl`), whole, so seeking works without range requests. */
export async function fetchRecapAudio(url: string, signal?: AbortSignal): Promise<Blob> {
  return (await readMedia(url, signal)).blob()
}

/** Pin's recap captions (`AiRecap.captionsUrl`), as WebVTT text. */
export async function fetchRecapCaptions(url: string, signal?: AbortSignal): Promise<string> {
  return (await readMedia(url, signal)).text()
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

export type AiStateSave = { stateVersion: number; state: AiState; seconds: number }
export type AiStateSaved = { progress: AiProgress; done: boolean; stars?: StarResult }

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
