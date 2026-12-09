// An AI lesson's save, as the API takes and returns it, and the conflict a stale save gets (409 with the saved
// progress). Pure, so the mobile app's save queue shares it (see mobile/src/shared/index.ts).
import { type AiProgress, type AiState, type StarResult } from './types'

export type AiStateSave = { stateVersion: number; state: AiState; seconds: number }
export type AiStateSaved = { progress: AiProgress; done: boolean; stars?: StarResult }

/** A save was refused because the lesson changed in another tab: `progress` is the saved one. */
export class AiConflictError extends Error {
  readonly progress: AiProgress
  constructor(progress: AiProgress) {
    super('The lesson changed in another tab')
    this.progress = progress
  }
}
