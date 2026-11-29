import { createServer, request, type Server } from 'node:http'
import { type AddressInfo } from 'node:net'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createShutdown, installProcessHandlers } from './lifecycle.js'

const servers: Server[] = []
afterEach(() => {
  for (const s of servers.splice(0)) s.closeAllConnections()
  vi.restoreAllMocks()
})

async function listen(handler: Parameters<typeof createServer>[1] = (_req, res) => res.end('ok')): Promise<Server> {
  const server = createServer(handler)
  servers.push(server)
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
  return server
}

const port = (server: Server) => (server.address() as AddressInfo).port

function quiet() {
  vi.spyOn(console, 'log').mockImplementation(() => {})
  vi.spyOn(console, 'error').mockImplementation(() => {})
}

describe('createShutdown', () => {
  it('stops the server, runs the cleanup steps in order, then exits with 0', async () => {
    quiet()
    const server = await listen()
    const steps: string[] = []
    const exit = vi.fn()
    const shutdown = createShutdown({
      server,
      beforeClose: async () => void steps.push('drafts'),
      afterClose: async () => void steps.push('pool'),
      exit,
    })

    await shutdown('SIGTERM')

    expect(server.listening).toBe(false)
    expect(steps).toEqual(['drafts', 'pool'])
    expect(exit).toHaveBeenCalledWith(0)
  })

  it('cuts a long-lived connection (an event stream) after the grace period', async () => {
    quiet()
    const server = await listen((_req, res) => {
      res.writeHead(200, { 'Content-Type': 'text/event-stream' })
      res.write(': open\n\n')
    })
    await new Promise<void>((resolve) => {
      request({ port: port(server), host: '127.0.0.1' }, (res) => {
        res.on('error', () => {})
        res.once('data', () => resolve())
      })
        .on('error', () => {})
        .end()
    })
    const exit = vi.fn()

    await createShutdown({ server, exit, graceMs: 20 })('SIGTERM')

    expect(server.listening).toBe(false)
    expect(exit).toHaveBeenCalledWith(0)
  })

  it('still closes and exits with 1 when a cleanup step fails', async () => {
    quiet()
    const server = await listen()
    const afterClose = vi.fn(async () => {})
    const exit = vi.fn()

    await createShutdown({
      server,
      beforeClose: () => Promise.reject(new Error('db down')),
      afterClose,
      exit,
    })('SIGTERM')

    expect(server.listening).toBe(false)
    expect(afterClose).toHaveBeenCalled()
    expect(exit).toHaveBeenCalledWith(1)
    expect(console.error).toHaveBeenCalledWith('Shutdown step failed', expect.any(Error))
  })

  it('exits with the code it was asked for (1 after a crash)', async () => {
    quiet()
    const server = await listen()
    const exit = vi.fn()

    await createShutdown({ server, exit })('uncaughtException', 1)

    expect(exit).toHaveBeenCalledWith(1)
  })

  it('runs only once when two signals arrive', async () => {
    quiet()
    const server = await listen()
    const beforeClose = vi.fn(async () => {})
    const exit = vi.fn()
    const shutdown = createShutdown({ server, beforeClose, exit })

    await Promise.all([shutdown('SIGTERM'), shutdown('SIGINT')])

    expect(beforeClose).toHaveBeenCalledTimes(1)
    expect(exit).toHaveBeenCalledTimes(1)
  })

  it('forces an exit with 1 when a step hangs past the deadline', async () => {
    quiet()
    const server = await listen()
    const exit = vi.fn()

    void createShutdown({ server, beforeClose: () => new Promise(() => {}), exit, timeoutMs: 20 })('SIGTERM')
    await vi.waitFor(() => expect(exit).toHaveBeenCalledWith(1))

    expect(console.error).toHaveBeenCalledWith('Shutdown took too long; exiting')
  })
})

describe('installProcessHandlers', () => {
  it('shuts down cleanly on SIGTERM and SIGINT, and with code 1 on a crash', () => {
    quiet()
    const handlers = new Map<string, (...args: unknown[]) => void>()
    const target = { on: (event: string, fn: (...args: unknown[]) => void) => void handlers.set(event, fn) }
    const shutdown = vi.fn(async () => {})

    installProcessHandlers(shutdown, target)
    handlers.get('SIGTERM')?.()
    handlers.get('SIGINT')?.()
    handlers.get('unhandledRejection')?.(new Error('lost promise'))
    handlers.get('uncaughtException')?.(new Error('boom'))

    expect(shutdown.mock.calls).toEqual([
      ['SIGTERM'],
      ['SIGINT'],
      ['unhandledRejection', 1],
      ['uncaughtException', 1],
    ])
    expect(console.error).toHaveBeenCalledWith('Unhandled promise rejection', expect.any(Error))
    expect(console.error).toHaveBeenCalledWith('Uncaught exception', expect.any(Error))
  })
})
