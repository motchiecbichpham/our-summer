import { type Server } from 'node:http'

/** In-flight requests get this long to finish before open connections (event streams, keep-alives) are cut. */
const GRACE_MS = 5_000
/** Render stops a service 30 s after SIGTERM; exit well before that, whatever is still pending. */
const DEADLINE_MS = 15_000

export type ShutdownOptions = {
  server: Server
  /** Runs once the server stops taking connections, while the database is still open (e.g. failing running designs). */
  beforeClose?: () => Promise<void>
  /** Runs after the last connection closed (e.g. ending the database pool). */
  afterClose?: () => Promise<void>
  exit?: (code: number) => void
  graceMs?: number
  timeoutMs?: number
}

export type Shutdown = (reason: string, code?: number) => Promise<void>

/** Stops the server, runs the cleanup steps and exits. Calls after the first are ignored. */
export function createShutdown({
  server,
  beforeClose = async () => {},
  afterClose = async () => {},
  exit = (code) => process.exit(code),
  graceMs = GRACE_MS,
  timeoutMs = DEADLINE_MS,
}: ShutdownOptions): Shutdown {
  let started = false
  return async (reason, code = 0) => {
    if (started) return
    started = true
    console.log(`${reason}: shutting down`)
    const deadline = setTimeout(() => {
      console.error('Shutdown took too long; exiting')
      exit(1)
    }, timeoutMs)
    deadline.unref()

    let exitCode = code
    const step = async (run: () => Promise<void>) => {
      try {
        await run()
      } catch (err) {
        console.error('Shutdown step failed', err)
        exitCode = 1
      }
    }

    const closed = new Promise<void>((resolve) => server.close(() => resolve()))
    server.closeIdleConnections()
    await step(beforeClose)
    const grace = setTimeout(() => server.closeAllConnections(), graceMs)
    await closed
    clearTimeout(grace)
    await step(afterClose)
    clearTimeout(deadline)
    exit(exitCode)
  }
}

type ProcessEvents = { on(event: string, listener: (...args: unknown[]) => void): unknown }

/** SIGTERM / SIGINT shut down cleanly; an error nothing caught is logged, then shuts down with code 1. */
export function installProcessHandlers(shutdown: Shutdown, target: ProcessEvents = process): void {
  for (const signal of ['SIGTERM', 'SIGINT']) target.on(signal, () => void shutdown(signal))
  target.on('unhandledRejection', (reason) => {
    console.error('Unhandled promise rejection', reason)
    void shutdown('unhandledRejection', 1)
  })
  target.on('uncaughtException', (err) => {
    console.error('Uncaught exception', err)
    void shutdown('uncaughtException', 1)
  })
}
