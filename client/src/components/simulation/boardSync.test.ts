import { describe, expect, it, vi } from 'vitest'
import { BoardConflictError, type BoardSave } from '../../api/simulation'
import { type Fact, type SessionProgress } from '../../api/types'
import { BoardSync, type SaveResult } from './boardSync'

const progress = (over: Partial<SessionProgress> = {}): SessionProgress => ({
  status: 'in_progress',
  attempt: 1,
  board: [],
  boardVersion: 1,
  activeSeconds: 0,
  mistakes: 0,
  bestSeconds: null,
  attemptFinishedAt: null,
  ...over,
})

const fact = (device: string): Fact => ({ action: 'push', subject: { device, instance: 1, anchor: null } })

/** A server that answers each save only when the test says so, to control the order of events. */
function setup(initialVersion = 1) {
  const sent: BoardSave[] = []
  const answers: { resolve: (r: SaveResult) => void; reject: (e: unknown) => void }[] = []
  let board: Fact[] = []
  const handlers = {
    save: vi.fn(
      (body: BoardSave) =>
        new Promise<SaveResult>((resolve, reject) => {
          sent.push(body)
          answers.push({ resolve, reject })
        }),
    ),
    getBoard: () => board,
    onSaved: vi.fn(),
    onConflict: vi.fn(),
    onFailed: vi.fn(),
  }
  const sync = new BoardSync(handlers, initialVersion)
  const flush = async () => {
    for (let i = 0; i < 5; i++) await Promise.resolve()
  }
  const ok = async (version: number, over: Partial<SessionProgress> = {}, done = false) => {
    answers.shift()?.resolve({ progress: progress({ boardVersion: version, ...over }), done })
    await flush()
  }
  const fail = async (err: unknown) => {
    answers.shift()?.reject(err)
    await flush()
  }
  return { sync, handlers, sent, ok, fail, flush, setBoard: (b: Fact[]) => (board = b) }
}

describe('BoardSync', () => {
  it('sends nothing until something changed', async () => {
    const { sync, handlers } = setup()
    await sync.save()
    expect(handlers.save).not.toHaveBeenCalled()
  })

  it('sends the board, its version, and the seconds and mistakes since the last save', async () => {
    const { sync, sent, ok, flush, setBoard } = setup(3)
    setBoard([fact('led')])
    sync.record(4)
    sync.record(2, { mistake: true })
    const done = sync.save()
    await flush()
    expect(sent).toEqual([{ boardVersion: 3, board: [fact('led')], seconds: 6, mistakes: 1 }])
    await ok(4)
    await done
    expect(sync.version).toBe(4)
    expect(sync.dirty).toBe(false)
  })

  it('runs saves one at a time, each based on the version the previous one returned, with the latest board', async () => {
    const { sync, sent, ok, flush, setBoard } = setup(1)
    setBoard([fact('a')])
    sync.record(1)
    void sync.save()
    await flush()
    setBoard([fact('a'), fact('b')])
    sync.record(2)
    void sync.save()
    await flush()
    expect(sent).toHaveLength(1)
    expect(sent[0]).toMatchObject({ board: [fact('a')], seconds: 1 })
    await ok(2)
    expect(sent).toHaveLength(2)
    expect(sent[1]).toEqual({ boardVersion: 2, board: [fact('a'), fact('b')], seconds: 2, mistakes: 0 })
    await ok(3)
    expect(sync.version).toBe(3)
  })

  it('merges changes made before a queued save starts into one save', async () => {
    const { sync, sent, flush } = setup()
    sync.record(1)
    void sync.save()
    sync.record(2)
    void sync.save()
    await flush()
    expect(sent).toEqual([expect.objectContaining({ seconds: 3 })])
  })

  it('reports mistakes made while a save was in flight', async () => {
    const { sync, handlers, ok, flush } = setup()
    sync.record(1, { mistake: true })
    void sync.save()
    await flush()
    sync.record(1, { mistake: true })
    await ok(2, { mistakes: 1 })
    expect(handlers.onSaved).toHaveBeenCalledWith(expect.objectContaining({ done: false }), 1)
  })

  it('keeps seconds, mistakes and the board of a failed save for the next one', async () => {
    const { sync, handlers, sent, ok, fail, flush } = setup(5)
    sync.record(10, { mistake: true })
    void sync.save()
    await flush()
    const offline = new Error('offline')
    await fail(offline)
    expect(handlers.onFailed).toHaveBeenCalledWith(offline)
    expect(sync.dirty).toBe(true)
    expect(sync.version).toBe(5)

    sync.record(3)
    void sync.save()
    await flush()
    expect(sent[1]).toMatchObject({ boardVersion: 5, seconds: 13, mistakes: 1 })
    await ok(6)
    expect(sync.dirty).toBe(false)
  })

  it('caps one save at 3600 s and 100 mistakes and sends the rest next time', async () => {
    const { sync, sent, ok, flush } = setup()
    sync.record(5000)
    for (let i = 0; i < 120; i++) sync.record(0, { mistake: true })
    void sync.save()
    await flush()
    expect(sent[0]).toMatchObject({ seconds: 3600, mistakes: 100 })
    await ok(2)
    sync.record(0)
    void sync.save()
    await flush()
    expect(sent[1]).toMatchObject({ seconds: 1400, mistakes: 20 })
  })

  it('on a conflict, takes the server version and drops everything pending', async () => {
    const { sync, handlers, sent, fail, flush } = setup(1)
    sync.record(7, { mistake: true })
    void sync.save()
    await flush()
    sync.record(3)
    const server = progress({ boardVersion: 9, board: [fact('other-tab')] })
    await fail(new BoardConflictError(server))
    expect(handlers.onConflict).toHaveBeenCalledWith(server)
    expect(handlers.onFailed).not.toHaveBeenCalled()
    expect(sync.version).toBe(9)
    expect(sync.dirty).toBe(false)
    await sync.save()
    expect(sent).toHaveLength(1)
  })

  it('is behind the server only when nothing is pending or in flight', async () => {
    const { sync, ok, flush } = setup(1)
    expect(sync.isBehind(1)).toBe(false)
    expect(sync.isBehind(2)).toBe(true)
    sync.record(1)
    expect(sync.isBehind(2)).toBe(false)
    void sync.save()
    await flush()
    expect(sync.dirty).toBe(false)
    expect(sync.isBehind(5)).toBe(false)
    await ok(2)
    expect(sync.isBehind(5)).toBe(true)
  })

  it('settles once every queued save is done', async () => {
    const { sync, ok, flush } = setup()
    sync.record(1)
    void sync.save()
    let settled = false
    void sync.settled().then(() => (settled = true))
    await flush()
    expect(settled).toBe(false)
    await ok(2)
    expect(settled).toBe(true)
  })
})
