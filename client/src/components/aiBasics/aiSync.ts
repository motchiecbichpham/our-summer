import { AiConflictError, type AiStateSave, type AiStateSaved } from '../../api/aiBasics'
import { type AiProgress, type AiState } from '../../api/types'
import { MAX_SECONDS_PER_SAVE } from '../lab/practice/benchSync'

export type AiSyncHandlers = {
  /** Sends one save. Throws `AiConflictError` on a 409 with the server's progress. */
  save: (body: AiStateSave) => Promise<AiStateSaved>
  /** The state to send, read when the save starts (so queued saves send the latest one). */
  getState: () => AiState
  onSaved: (result: AiStateSaved) => void
  /** Another tab changed the lesson: the server's progress wins. */
  onConflict: (progress: AiProgress) => void
  /** Any other failure. The time and the state stay pending for the next save. */
  onFailed: (err: unknown) => void
}

/**
 * An AI lesson's save queue, as the lab's `BenchSync`: saves run one at a time, in order, and a failed save keeps
 * everything for the next one. The server counts the mistakes from the states it receives.
 */
export class AiSync {
  private handlers: AiSyncHandlers
  private stateVersion: number
  private pendingSeconds = 0
  private changed = false
  private inFlight = 0
  private chain: Promise<void> = Promise.resolve()

  constructor(handlers: AiSyncHandlers, stateVersion: number) {
    this.handlers = handlers
    this.stateVersion = stateVersion
  }

  setHandlers(handlers: AiSyncHandlers): void {
    this.handlers = handlers
  }

  get version(): number {
    return this.stateVersion
  }

  get dirty(): boolean {
    return this.changed
  }

  /** The server is at `serverVersion` and nothing local is pending, so the state here is out of date. */
  isBehind(serverVersion: number): boolean {
    return serverVersion !== this.stateVersion && this.inFlight === 0 && !this.changed
  }

  record(seconds: number): void {
    this.pendingSeconds += seconds
    this.changed = true
  }

  save(): Promise<void> {
    this.chain = this.chain.then(() => this.run())
    return this.chain
  }

  reset(stateVersion: number): void {
    this.stateVersion = stateVersion
    this.pendingSeconds = 0
    this.changed = false
  }

  private async run(): Promise<void> {
    if (!this.changed) return
    this.changed = false
    const seconds = Math.min(this.pendingSeconds, MAX_SECONDS_PER_SAVE)
    this.pendingSeconds -= seconds
    this.inFlight++
    try {
      const result = await this.handlers.save({ stateVersion: this.stateVersion, state: this.handlers.getState(), seconds })
      this.stateVersion = result.progress.stateVersion
      this.handlers.onSaved(result)
    } catch (err) {
      if (err instanceof AiConflictError) {
        this.reset(err.progress.stateVersion)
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
