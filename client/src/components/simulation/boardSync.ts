import { BoardConflictError, type BoardSave } from '../../api/simulation'
import { type Fact, type SessionProgress, type StarResult } from '../../api/types'
import { MAX_SECONDS_PER_SAVE } from '../../lib/syncLimits'

export { MAX_SECONDS_PER_SAVE }

/** The server caps one save at 3600 s and 100 mistakes; anything above waits for the next save. */
export const MAX_MISTAKES_PER_SAVE = 100

export type SaveResult = { progress: SessionProgress; done: boolean; stars?: StarResult }

export type BoardSyncHandlers = {
  /** Sends one save. Throws `BoardConflictError` on a 409 with the server's progress. */
  save: (body: BoardSave) => Promise<SaveResult>
  /** The board to send, read when the save starts (so queued saves send the latest board). */
  getBoard: () => Fact[]
  /** A save went through. `unsentMistakes` were made while it was in flight. */
  onSaved: (result: SaveResult, unsentMistakes: number) => void
  /** Another tab changed the board: the server's progress wins and nothing local is kept. */
  onConflict: (progress: SessionProgress) => void
  /** Any other failure. The time, mistakes and board stay pending for the next save. */
  onFailed: (err: unknown) => void
}

/**
 * The mission's save queue. Saves run one at a time, in order; each sends the board as it is when it starts, the
 * board version it is based on, and the active seconds and mistakes collected since the last save that went through.
 * A failed save keeps everything for the next one; a conflict throws local changes away (see `reset`).
 */
export class BoardSync {
  private handlers: BoardSyncHandlers
  private boardVersion: number
  private pendingSeconds = 0
  private pendingMistakes = 0
  private changed = false
  private inFlight = 0
  private chain: Promise<void> = Promise.resolve()

  constructor(handlers: BoardSyncHandlers, boardVersion: number) {
    this.handlers = handlers
    this.boardVersion = boardVersion
  }

  setHandlers(handlers: BoardSyncHandlers) {
    this.handlers = handlers
  }

  /** The board version the next save is based on. */
  get version() {
    return this.boardVersion
  }

  /** There are changes no save has sent yet. */
  get dirty() {
    return this.changed
  }

  /** The server is at `serverVersion` and nothing local is pending, so the board here is out of date. */
  isBehind(serverVersion: number) {
    return serverVersion !== this.boardVersion && this.inFlight === 0 && !this.changed
  }

  /** Records a change (a board edit, or a refused move with `mistake`) and the active seconds since the last one. */
  record(seconds: number, { mistake = false } = {}) {
    this.pendingSeconds += seconds
    if (mistake) this.pendingMistakes++
    this.changed = true
  }

  /** Queues a save after the ones already queued; resolves when it is done (never rejects). */
  save(): Promise<void> {
    this.chain = this.chain.then(() => this.run())
    return this.chain
  }

  /** Resolves once every queued save is done. */
  settled(): Promise<void> {
    return this.chain
  }

  /** The server's progress replaces the local state (reload, conflict, restart): drop everything pending. */
  reset(boardVersion: number) {
    this.boardVersion = boardVersion
    this.pendingSeconds = 0
    this.pendingMistakes = 0
    this.changed = false
  }

  private async run() {
    if (!this.changed) return
    this.changed = false
    const seconds = Math.min(this.pendingSeconds, MAX_SECONDS_PER_SAVE)
    const mistakes = Math.min(this.pendingMistakes, MAX_MISTAKES_PER_SAVE)
    this.pendingSeconds -= seconds
    this.pendingMistakes -= mistakes
    this.inFlight++
    try {
      const result = await this.handlers.save({
        boardVersion: this.boardVersion,
        board: this.handlers.getBoard(),
        seconds,
        mistakes,
      })
      this.boardVersion = result.progress.boardVersion
      this.handlers.onSaved(result, this.pendingMistakes)
    } catch (err) {
      if (err instanceof BoardConflictError) {
        this.reset(err.progress.boardVersion)
        this.handlers.onConflict(err.progress)
        return
      }
      this.pendingSeconds += seconds
      this.pendingMistakes += mistakes
      this.changed = true
      this.handlers.onFailed(err)
    } finally {
      this.inFlight--
    }
  }
}
