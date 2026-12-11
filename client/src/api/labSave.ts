// A lab bench save, as the API takes and returns it, and the conflict a stale save gets (409 with the saved
// progress). Pure, so the mobile app's save queue shares it (see mobile/src/shared/index.ts).
import { type LabFact, type LabProgress, type StarResult } from './types'

export type BenchSave = { benchVersion: number; bench: LabFact[]; seconds: number }

/** `stars` comes only with the save that finished the attempt. */
export type BenchSaveResult = { progress: LabProgress; done: boolean; stars?: StarResult }

/** A save was refused because the bench changed in another tab: `progress` is the saved one. */
export class BenchConflictError extends Error {
  readonly progress: LabProgress
  constructor(progress: LabProgress) {
    super('The bench changed in another tab')
    this.progress = progress
  }
}
