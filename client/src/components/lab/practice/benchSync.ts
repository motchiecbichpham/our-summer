import { BenchConflictError, type BenchSave } from '../../../api/labPractice'
import { type LabFact, type LabProgress, type StarResult } from '../../../api/types'

/** The server takes at most 3600 s in one save; anything above waits for the next. */
export const MAX_SECONDS_PER_SAVE = 3600

export type BenchSaveResult = { progress: LabProgress; done: boolean; stars?: StarResult }

export type BenchSyncHandlers = {
  /** Sends one save. Throws `BenchConflictError` on a 409 with the server's progress. */
  save: (body: BenchSave) => Promise<BenchSaveResult>
  /** The bench to send, read when the save starts (so queued saves send the latest one). */
  getBench: () => LabFact[]
  onSaved: (result: BenchSaveResult) => void
  /** Another tab changed the bench: the server's progress wins. */
  onConflict: (progress: LabProgress) => void
  /** Any other failure. The time and the bench stay pending for the next save. */
  onFailed: (err: unknown) => void
}

/**
 * The lab's save queue, like the case `BoardSync` but without mistakes: the server counts those itself from the
 * benches it receives. Saves run one at a time, in order; a failed save keeps everything for the next one.
 */
export class BenchSync {
  private handlers: BenchSyncHandlers
  private benchVersion: number
  private pendingSeconds = 0
  private changed = false
  private inFlight = 0
  private chain: Promise<void> = Promise.resolve()

  constructor(handlers: BenchSyncHandlers, benchVersion: number) {
    this.handlers = handlers
    this.benchVersion = benchVersion
  }

  setHandlers(handlers: BenchSyncHandlers) {
    this.handlers = handlers
  }

  get version() {
    return this.benchVersion
  }

  get dirty() {
    return this.changed
  }

  /** The server is at `serverVersion` and nothing local is pending, so the bench here is out of date. */
  isBehind(serverVersion: number) {
    return serverVersion !== this.benchVersion && this.inFlight === 0 && !this.changed
  }

  record(seconds: number) {
    this.pendingSeconds += seconds
    this.changed = true
  }

  save(): Promise<void> {
    this.chain = this.chain.then(() => this.run())
    return this.chain
  }

  settled(): Promise<void> {
    return this.chain
  }

  reset(benchVersion: number) {
    this.benchVersion = benchVersion
    this.pendingSeconds = 0
    this.changed = false
  }

  private async run() {
    if (!this.changed) return
    this.changed = false
    const seconds = Math.min(this.pendingSeconds, MAX_SECONDS_PER_SAVE)
    this.pendingSeconds -= seconds
    this.inFlight++
    try {
      const result = await this.handlers.save({ benchVersion: this.benchVersion, bench: this.handlers.getBench(), seconds })
      this.benchVersion = result.progress.benchVersion
      this.handlers.onSaved(result)
    } catch (err) {
      if (err instanceof BenchConflictError) {
        this.reset(err.progress.benchVersion)
        this.handlers.onConflict(err.progress)
        return
      }
      this.pendingSeconds += seconds
      this.changed = true
      this.handlers.onFailed(err)
    } finally {
      this.inFlight--
    }
  }
}
