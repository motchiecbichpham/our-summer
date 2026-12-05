// The Device Hub draft flow against a test database, with the agent replaced by a scripted fake (no test runs the
// real agent). The designs are real ones from docs/3d-objects/: dht11 is taken off the test Hub first so a draft can
// put it back, and cotton-swab stays on it to stand for a slug that is taken.
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { resetRateLimits } from '../auth/rateLimit.js'
import { pool } from '../db/pool.js'
import { listSqlFiles, runSqlFiles } from '../db/runSqlFiles.js'
import { RESTARTED, setHubAgentDeps, settleRuns, sweepInterruptedDrafts } from '../hubAgent/drafts.js'
import { type Progress } from '../hubAgent/progress.js'
import { type SeedRow } from '../hubAgent/result.js'
import { type RunInput, type RunOutcome } from '../hubAgent/runner.js'
import { buildSeedRow } from '../hubAgent/seed.js'
import { startTestServer } from '../test/http.js'
import { resetTestDatabase } from '../test/resetDb.js'
import { type ApiErrorBody } from '../types/errors.js'
import { type HubDraft, type HubDraftConfirmed, type HubDraftEvent, type HubDraftSummary } from '../types/hubDraft.js'

const testUrl = process.env.TEST_DATABASE_URL

type Script = { progress?: Progress[]; outcome: RunOutcome; gate?: Promise<void> }

const okReply = (slug: string) =>
  `Rendered and checked.\n\n\`\`\`json\n${JSON.stringify({
    ok: true,
    slug,
    assumptions: [{ text: 'Socket shown with 4 pins', unverified: false }],
  })}\n\`\`\``
const declineReply = (reason: string) => `\`\`\`json\n${JSON.stringify({ ok: false, reason })}\n\`\`\``

const gate = () => {
  let open = () => {}
  const opened = new Promise<void>((resolve) => {
    open = resolve
  })
  return { opened, open }
}

describe.skipIf(!testUrl)('hub drafts against a test database', () => {
  let server: Awaited<ReturnType<typeof startTestServer>>
  let admin: string
  let restore: () => void
  const scripts: Script[] = []
  const runs: RunInput[] = []
  const seedsWritten: string[] = []
  const filesRemoved: string[] = []
  let editRow: (row: SeedRow) => SeedRow = (row) => row

  const script = (s: Script) => scripts.push(s)
  const create = (body: unknown) => server.post('/api/admin/hub-drafts', body, { cookie: admin })
  const getDraft = async (id: string) => (await server.get(`/api/admin/hub-drafts/${id}`, { cookie: admin })).body as HubDraft
  const dht11 = { shelf: 'iot', name: 'DHT11', description: 'Blue DHT11 temperature and humidity sensor in a header socket' }

  /** Creates a draft and waits until its scripted round is over. */
  const designed = async (body: unknown, s: Script) => {
    script(s)
    const res = await create(body)
    expect(res.status).toBe(201)
    await settleRuns()
    return getDraft((res.body as { id: string }).id)
  }

  /** Reads the SSE stream until the server closes it. */
  const readEvents = async (id: string, onOpen?: () => void) => {
    const res = await fetch(server.url(`/api/admin/hub-drafts/${id}/events`), { headers: { cookie: admin } })
    expect(res.status).toBe(200)
    expect(res.headers.get('content-type')).toMatch(/^text\/event-stream/)
    const reader = res.body!.getReader()
    const decoder = new TextDecoder()
    let text = ''
    let opened = false
    for (;;) {
      const { value, done } = await reader.read()
      if (done) break
      text += decoder.decode(value, { stream: true })
      if (!opened && text.includes('event: snapshot')) {
        opened = true
        onOpen?.()
      }
    }
    return text
      .split('\n\n')
      .map((chunk) => chunk.split('\n').find((line) => line.startsWith('data: ')))
      .filter((line): line is string => line !== undefined)
      .map((line) => JSON.parse(line.slice(6)) as HubDraftEvent)
  }

  beforeAll(async () => {
    await resetTestDatabase(pool)
    await runSqlFiles(pool, await listSqlFiles('seed'))
    await pool.query(`delete from hub_device where slug = 'dht11'`)
    restore = setHubAgentDeps({
      runner: async (input, hooks) => {
        runs.push(input)
        const next = scripts.shift()
        if (!next) throw new Error('No scripted round')
        hooks.onSession('session-1')
        await next.gate
        for (const progress of next.progress ?? []) hooks.onProgress(progress)
        return next.outcome
      },
      buildRow: async (slug) => editRow(await buildSeedRow(slug)),
      writeSeed: async (slug) => {
        seedsWritten.push(slug)
        return `server/db/seeds/014_hub-${slug}.sql`
      },
      removeFiles: async (slug) => {
        filesRemoved.push(slug)
      },
    })
    server = await startTestServer()
  })

  beforeEach(async () => {
    resetRateLimits()
    editRow = (row) => row
    const res = await server.post('/api/auth/sign-in', { email: 'admin@gmail.com', password: 'password' })
    expect(res.status).toBe(200)
    admin = res.setCookies.find((c) => c.startsWith('os_session='))!.split(';')[0]!
  })

  afterAll(async () => {
    await settleRuns()
    restore?.()
    await server?.close()
    await pool.end()
  })

  it('needs an admin', async () => {
    expect((await server.get('/api/admin/hub-drafts')).status).toBe(401)
    expect((await server.post('/api/admin/hub-drafts', dht11)).status).toBe(401)
  })

  it('checks the popup input', async () => {
    const res = await create({ shelf: 'iot', name: '', description: 'x' })
    expect(res.status).toBe(422)
    expect((res.body as ApiErrorBody).error.details[0]?.field).toBe('name')
    expect(runs).toHaveLength(0)
  })

  it('designs a draft, streams its progress, refuses a second run meanwhile, and shows the result', async () => {
    const { opened, open } = gate()
    script({
      gate: opened,
      progress: [
        { step: 'researching', detail: 'https://www.mouser.com/datasheet/dht11.pdf' },
        { step: 'modelling', detail: 'dht11.mjs' },
      ],
      outcome: { ok: true, text: okReply('dht11') },
    })
    const res = await create(dht11)
    expect(res.status).toBe(201)
    const { id } = res.body as { id: string }

    expect((await create(dht11)).status).toBe(409)
    expect((await server.post(`/api/admin/hub-drafts/${id}/feedback`, { comment: 'x' }, { cookie: admin })).status).toBe(409)
    expect((await server.post(`/api/admin/hub-drafts/${id}/confirm`, {}, { cookie: admin })).status).toBe(409)
    expect((await server.delete(`/api/admin/hub-drafts/${id}`, { cookie: admin })).status).toBe(409)

    const events = await readEvents(id, open)
    await settleRuns()
    expect(events.map((e) => e.type)).toEqual(['snapshot', 'progress', 'progress', 'ready'])
    expect(events[0]).toMatchObject({ type: 'snapshot', draft: { id, status: 'designing', result: null } })
    expect(events[1]).toEqual({ type: 'progress', step: 'researching', detail: 'https://www.mouser.com/datasheet/dht11.pdf' })
    expect(events[3]).toMatchObject({ type: 'ready', draft: { status: 'ready', slug: 'dht11' } })

    expect(runs[0]?.resume).toBeNull()
    expect(runs[0]?.prompt).toContain('backend mode')
    expect(runs[0]?.prompt).toContain('"description": "Blue DHT11 temperature and humidity sensor in a header socket"')

    const draft = await getDraft(id)
    expect(draft).toMatchObject({ status: 'ready', name: 'DHT11', shelf: 'iot', failure: null, rounds: [] })
    expect(draft).not.toHaveProperty('sessionId')
    expect(draft.result).toMatchObject({
      slug: 'dht11',
      shelf: 'iot',
      category: 'senses',
      name: 'DHT11',
      translations: { vi: { name: 'DHT11' } },
      assumptions: [{ text: 'Socket shown with 4 pins', unverified: false }],
      sim: { archetype: expect.any(String) },
    })
    expect(draft.result?.model.parts.length).toBeGreaterThan(0)
    expect(draft.images).toHaveLength(6)
    const image = await server.getBytes(draft.images[0]!.url, { headers: { cookie: admin } })
    expect(image.status).toBe(200)
    expect(image.headers.get('content-type')).toBe('image/svg+xml')
    expect(image.bytes.toString('utf8')).toMatch(/^<svg/)

    // An open stream on a draft that isn't designing gets its snapshot and closes.
    expect((await readEvents(id)).map((e) => e.type)).toEqual(['snapshot'])

    const list = (await server.get('/api/admin/hub-drafts', { cookie: admin })).body as { items: HubDraftSummary[] }
    expect(list.items[0]).toMatchObject({ id, status: 'ready', name: 'DHT11' })

    // Nothing reached the Hub yet.
    expect((await pool.query(`select 1 from hub_device where slug = 'dht11'`)).rowCount).toBe(0)

    // Discard: the draft goes, and so do its design files (faked here).
    expect((await server.delete(`/api/admin/hub-drafts/${id}`, { cookie: admin })).status).toBe(204)
    expect(filesRemoved).toEqual(['dht11'])
    expect((await getDraft(id)).status).toBe('discarded')
    expect((await server.delete(`/api/admin/hub-drafts/${id}`, { cookie: admin })).status).toBe(409)
  })

  it('takes a comment as a new round of the same session', async () => {
    const draft = await designed(dht11, { outcome: { ok: true, text: okReply('dht11') } })
    expect(draft.status).toBe('ready')
    script({ outcome: { ok: true, text: okReply('dht11') } })
    const res = await server.post(
      `/api/admin/hub-drafts/${draft.id}/feedback`,
      { comment: 'Make the grille finer' },
      { cookie: admin },
    )
    expect(res.status).toBe(200)
    expect((res.body as HubDraft).status).toBe('designing')
    await settleRuns()
    expect(runs.at(-1)).toMatchObject({ prompt: 'rejected: Make the grille finer', resume: 'session-1' })
    const after = await getDraft(draft.id)
    expect(after.status).toBe('ready')
    expect(after.rounds).toEqual([{ comment: 'Make the grille finer', at: expect.any(String) }])
    expect((await server.delete(`/api/admin/hub-drafts/${draft.id}`, { cookie: admin })).status).toBe(204)
  })

  it('confirms a draft: inserts the row after the shelf’s last item and writes the seed file', async () => {
    const { rows: before } = await pool.query<{ max: number }>(
      `select max(d.sort_order)::int as max from hub_device d join hub_category c on c.id = d.category_id where c.shelf = 'iot'`,
    )
    const draft = await designed(dht11, { outcome: { ok: true, text: okReply('dht11') } })
    const res = await server.post(`/api/admin/hub-drafts/${draft.id}/confirm`, {}, { cookie: admin })
    expect(res.status).toBe(200)
    expect(res.body).toEqual({ slug: 'dht11', seedError: null } satisfies HubDraftConfirmed)
    expect(seedsWritten).toEqual(['dht11'])

    const { rows } = await pool.query<{ shelf: string; category: string; sort_order: number; markers: number }>(
      `select c.shelf, c.slug as category, d.sort_order, jsonb_array_length(d.model->'markers') as markers
         from hub_device d join hub_category c on c.id = d.category_id where d.slug = 'dht11'`,
    )
    expect(rows[0]).toMatchObject({ shelf: 'iot', category: 'senses', sort_order: (before[0]?.max ?? 0) + 1 })
    expect(rows[0]?.markers).toBeGreaterThan(0)
    const device = await server.get('/api/device-hub/dht11?lang=fr')
    expect(device.status).toBe(200)
    expect((await getDraft(draft.id)).status).toBe('confirmed')

    expect((await server.post(`/api/admin/hub-drafts/${draft.id}/confirm`, {}, { cookie: admin })).status).toBe(409)
    expect((await server.delete(`/api/admin/hub-drafts/${draft.id}`, { cookie: admin })).status).toBe(409)
    // A confirmed draft keeps its slug: a new draft can't take it.
    const again = await designed(dht11, { outcome: { ok: true, text: okReply('dht11') } })
    expect(again).toMatchObject({ status: 'failed', failure: 'agent' })
    expect(again.error).toMatch(/already uses the slug dht11/)
    await server.delete(`/api/admin/hub-drafts/${again.id}`, { cookie: admin })
  })

  it('refuses to confirm a slug the Hub already has, or a row that breaks the content rules', async () => {
    const swab = await designed(
      { shelf: 'lab', name: 'Cotton swab', description: 'Plain cotton bud' },
      { outcome: { ok: true, text: okReply('cotton-swab') } },
    )
    expect(swab.status).toBe('ready')
    const taken = await server.post(`/api/admin/hub-drafts/${swab.id}/confirm`, {}, { cookie: admin })
    expect(taken.status).toBe(409)
    expect((taken.body as ApiErrorBody).error).toMatchObject({ code: 'conflict', message: expect.stringMatching(/cotton-swab/) })
    expect((await getDraft(swab.id)).status).toBe('ready')
    // Discarding it keeps the design files of the object already on the Hub.
    const removed = filesRemoved.length
    expect((await server.delete(`/api/admin/hub-drafts/${swab.id}`, { cookie: admin })).status).toBe(204)
    expect(filesRemoved).toHaveLength(removed)

    await pool.query(`delete from hub_device where slug = 'tray'`)
    editRow = (row) => ({ ...row, category: 'senses' })
    const tray = await designed(
      { shelf: 'lab', name: 'Tray', description: 'A plastic tray' },
      { outcome: { ok: true, text: okReply('tray') } },
    )
    const bad = await server.post(`/api/admin/hub-drafts/${tray.id}/confirm`, {}, { cookie: admin })
    expect(bad.status).toBe(422)
    expect((bad.body as ApiErrorBody).error.details[0]).toMatchObject({ code: 'content_rule', message: expect.stringMatching(/category/) })
    expect((await pool.query(`select 1 from hub_device where slug = 'tray'`)).rowCount).toBe(0)
    await server.delete(`/api/admin/hub-drafts/${tray.id}`, { cookie: admin })
  })

  it('fails when the agent declines, and takes the admin’s answer as a comment', async () => {
    const draft = await designed(
      { shelf: 'iot', name: 'Soil sensor', description: 'A soil sensor' },
      { outcome: { ok: true, text: declineReply('too vague: which soil sensor, capacitive or resistive?') } },
    )
    expect(draft).toMatchObject({ status: 'failed', failure: 'agent', error: 'too vague: which soil sensor, capacitive or resistive?' })
    expect((await server.post(`/api/admin/hub-drafts/${draft.id}/confirm`, {}, { cookie: admin })).status).toBe(409)
    script({ outcome: { ok: true, text: declineReply('Still too vague') } })
    const res = await server.post(`/api/admin/hub-drafts/${draft.id}/feedback`, { comment: 'Capacitive v1.2' }, { cookie: admin })
    expect(res.status).toBe(200)
    await settleRuns()
    expect(runs.at(-1)?.prompt).toBe('rejected: Capacitive v1.2')
    await server.delete(`/api/admin/hub-drafts/${draft.id}`, { cookie: admin })
  })

  it('fails a broken run, and Retry resumes the session with "continue"', async () => {
    const draft = await designed(dht11, { outcome: { ok: false, error: 'Claude Code is not logged in' } })
    expect(draft).toMatchObject({ status: 'failed', failure: 'run', error: 'Claude Code is not logged in' })
    expect((await server.post(`/api/admin/hub-drafts/${draft.id}/feedback`, { comment: 'x' }, { cookie: admin })).status).toBe(409)
    script({ outcome: { ok: true, text: 'No block at all' } })
    const res = await server.post(`/api/admin/hub-drafts/${draft.id}/retry`, {}, { cookie: admin })
    expect(res.status).toBe(200)
    await settleRuns()
    expect(runs.at(-1)).toMatchObject({ prompt: 'continue', resume: 'session-1' })
    expect(await getDraft(draft.id)).toMatchObject({ status: 'failed', failure: 'run', error: expect.stringMatching(/result block/) })
    expect((await server.post(`/api/admin/hub-drafts/${draft.id}/retry`, {}, { cookie: 'os_session=nope' })).status).toBe(401)
    await server.delete(`/api/admin/hub-drafts/${draft.id}`, { cookie: admin })
  })

  it('fails a draft that was designing when the server restarted', async () => {
    const { opened, open } = gate()
    script({ gate: opened, outcome: { ok: true, text: okReply('dht11') } })
    const res = await create({ shelf: 'iot', name: 'DHT11', description: 'Again' })
    const { id } = res.body as { id: string }
    expect(await sweepInterruptedDrafts()).toBe(1)
    expect(await getDraft(id)).toMatchObject({ status: 'failed', failure: 'run', error: RESTARTED })
    // The lost run ends later: it no longer changes the draft.
    open()
    await settleRuns()
    expect((await getDraft(id)).status).toBe('failed')
    expect(await sweepInterruptedDrafts()).toBe(0)
    await server.delete(`/api/admin/hub-drafts/${id}`, { cookie: admin })
  })

  it('answers 404 for an unknown or malformed draft id', async () => {
    expect((await server.get('/api/admin/hub-drafts/nope', { cookie: admin })).status).toBe(404)
    expect((await server.get('/api/admin/hub-drafts/0b6f3c1e-8f0a-4b8e-9b51-3f3c7a1d2e4f', { cookie: admin })).status).toBe(404)
    expect(
      (await server.get('/api/admin/hub-drafts/0b6f3c1e-8f0a-4b8e-9b51-3f3c7a1d2e4f/events', { cookie: admin })).status,
    ).toBe(404)
  })
})
