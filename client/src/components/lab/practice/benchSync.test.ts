import { describe, expect, it, vi } from 'vitest'
import { BenchConflictError, type BenchSave } from '../../../api/labPractice'
import { type LabFact, type LabProgress } from '../../../api/types'
import { BenchSync, type BenchSaveResult } from './benchSync'

const progress = (over: Partial<LabProgress> = {}): LabProgress => ({
  status: 'in_progress', attempt: 1, bench: [], benchVersion: 1, activeSeconds: 0,
  mistakes: 0, bestSeconds: null, attemptFinishedAt: null, ...over,
})

const tray: LabFact = { action: 'place', subject: { item: 'tray', instance: 1 }, target: { spot: 'table-centre' } }

function setup() {
  const sent: BenchSave[] = []
  const answers: { resolve: (r: BenchSaveResult) => void; reject: (e: unknown) => void }[] = []
  let bench: LabFact[] = []
  const handlers = {
    save: vi.fn((body: BenchSave) => new Promise<BenchSaveResult>((resolve, reject) => {
      sent.push(body)
      answers.push({ resolve, reject })
    })),
    getBench: () => bench,
    onSaved: vi.fn(),
    onConflict: vi.fn(),
    onFailed: vi.fn(),
  }
  const sync = new BenchSync(handlers, 1)
  const flush = async () => {
    for (let i = 0; i < 5; i++) await Promise.resolve()
  }
  return { sync, handlers, sent, answers, flush, setBench: (b: LabFact[]) => (bench = b) }
}

describe('BenchSync', () => {
  it('sends nothing until something changed', async () => {
    const { sync, handlers } = setup()
    await sync.save()
    expect(handlers.save).not.toHaveBeenCalled()
  })

  it('sends the latest bench, its version and the seconds, one save at a time', async () => {
    const { sync, sent, answers, flush, setBench } = setup()
    setBench([tray])
    sync.record(4)
    void sync.save()
    await flush()
    sync.record(2)
    void sync.save()
    await flush()
    expect(sent).toEqual([{ benchVersion: 1, bench: [tray], seconds: 4 }])
    answers.shift()?.resolve({ progress: progress({ benchVersion: 2 }), done: false })
    await flush()
    expect(sent[1]).toEqual({ benchVersion: 2, bench: [tray], seconds: 2 })
  })

  it('keeps the time for the next save when one fails, and drops it on a conflict', async () => {
    const { sync, handlers, sent, answers, flush } = setup()
    sync.record(5)
    void sync.save()
    await flush()
    answers.shift()?.reject(new Error('offline'))
    await flush()
    expect(handlers.onFailed).toHaveBeenCalled()
    expect(sync.dirty).toBe(true)
    void sync.save()
    await flush()
    expect(sent[1]?.seconds).toBe(5)
    answers.shift()?.reject(new BenchConflictError(progress({ benchVersion: 7 })))
    await flush()
    expect(handlers.onConflict).toHaveBeenCalled()
    expect(sync.version).toBe(7)
    expect(sync.dirty).toBe(false)
  })
})
