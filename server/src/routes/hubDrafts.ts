// /api/admin/hub-drafts: design a Device Hub object with the 3d-object agent, comment on it, and confirm it onto the
// Hub. Mounted on the admin router (requireAdmin, no-store, JSON bodies). The flow is in server/src/hubAgent/.
import { Router, type Request, type Response } from 'express'
import { getUser } from '../auth/sessionMiddleware.js'
import { draftModelMd5, getDraft, listOpenDrafts } from '../db/hubDrafts.js'
import { hubImageVersion } from '../db/images.js'
import { renderHubView } from '../hub/render.js'
import { onDraftEvent } from '../hubAgent/events.js'
import {
  confirmHubDraft,
  createDraft,
  discardHubDraft,
  type Outcome,
  retryDraft,
  sendFeedback,
  toPublicDraft,
} from '../hubAgent/drafts.js'
import { type AdminErrorBody } from '../types/admin.js'
import { MATERIAL_VIEWS, type MaterialView } from '../types/experiment.js'
import { type HubDraftEvent, type HubDraftSummary } from '../types/hubDraft.js'
import { parseDraftId, parseHubDraftComment, parseHubDraftCreate, type HubDraftInputResult } from './hubDraftInput.js'
import { sendImage } from './shared/sendImage.js'

const HEARTBEAT_MS = 15_000

export const hubDraftsRouter = Router()

const userId = (res: Response) => {
  const user = getUser(res)
  if (!user) throw new Error('hub drafts need requireAdmin before them')
  return user.id
}

const notFound = (res: Response) => res.status(404).json({ error: 'Not found' } satisfies AdminErrorBody)

function badInput(res: Response, input: Extract<HubDraftInputResult<unknown>, { ok: false }>) {
  res.status(400).json({ error: input.error, field: input.field } satisfies AdminErrorBody)
}

function send<T>(res: Response, outcome: Outcome<T>, status: 200 | 201 = 200) {
  if (outcome.ok) {
    if (outcome.value === null) res.status(204).end()
    else res.status(status).json(outcome.value)
    return
  }
  const body: AdminErrorBody = { error: outcome.error }
  if (outcome.problems) body.problems = outcome.problems
  res.status(outcome.status).json(body)
}

hubDraftsRouter.post('/', async (req: Request, res: Response) => {
  const input = parseHubDraftCreate(req.body)
  if (!input.ok) return badInput(res, input)
  send(res, await createDraft(input.value, userId(res)), 201)
})

hubDraftsRouter.get('/', async (_req: Request, res: Response) => {
  res.json({ items: await listOpenDrafts(userId(res)) } satisfies { items: HubDraftSummary[] })
})

hubDraftsRouter.get('/:id', async (req: Request, res: Response) => {
  const id = parseDraftId(req.params.id)
  const draft = id ? await getDraft(id, userId(res)) : null
  if (!draft) return notFound(res)
  res.json(toPublicDraft(draft))
})

/** Server-Sent Events: `snapshot` first, then `progress` steps, then `ready` or `failed`, and the stream closes. */
hubDraftsRouter.get('/:id/events', async (req: Request, res: Response) => {
  const id = parseDraftId(req.params.id)
  if (!id) return notFound(res)

  // Listen before reading the draft, so an end that lands in between isn't missed.
  const early: HubDraftEvent[] = []
  let write: ((event: HubDraftEvent) => void) | null = null
  const unsubscribe = onDraftEvent(id, (event) => (write ? write(event) : early.push(event)))
  let heartbeat: NodeJS.Timeout | undefined
  const close = () => {
    unsubscribe()
    clearInterval(heartbeat)
    if (!res.writableEnded) res.end()
  }

  let draft
  try {
    draft = await getDraft(id, userId(res))
  } catch (err) {
    unsubscribe()
    throw err
  }
  if (!draft) {
    unsubscribe()
    return notFound(res)
  }

  res.writeHead(200, {
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-store',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no',
  })
  res.flushHeaders()
  req.on('close', close)

  write = (event) => {
    if (res.writableEnded) return
    res.write(`event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`)
    if (event.type === 'ready' || event.type === 'failed') close()
  }
  write({ type: 'snapshot', draft: toPublicDraft(draft) })
  if (draft.status !== 'designing') return close()
  for (const event of early) write(event)
  if (res.writableEnded) return
  heartbeat = setInterval(() => res.write(': heartbeat\n\n'), HEARTBEAT_MS)
})

hubDraftsRouter.post('/:id/feedback', async (req: Request, res: Response) => {
  const id = parseDraftId(req.params.id)
  if (!id) return notFound(res)
  const comment = parseHubDraftComment(req.body)
  if (!comment.ok) return badInput(res, comment)
  send(res, await sendFeedback(id, userId(res), comment.value))
})

hubDraftsRouter.post('/:id/retry', async (req: Request, res: Response) => {
  const id = parseDraftId(req.params.id)
  if (!id) return notFound(res)
  send(res, await retryDraft(id, userId(res)))
})

hubDraftsRouter.post('/:id/confirm', async (req: Request, res: Response) => {
  const id = parseDraftId(req.params.id)
  if (!id) return notFound(res)
  send(res, await confirmHubDraft(id, userId(res)))
})

hubDraftsRouter.delete('/:id', async (req: Request, res: Response) => {
  const id = parseDraftId(req.params.id)
  if (!id) return notFound(res)
  send(res, await discardHubDraft(id, userId(res)))
})

const isView = (value: string): value is MaterialView => (MATERIAL_VIEWS as readonly string[]).includes(value)

/** One of the 6 SVG views of the draft's model, drawn by hub/render.ts as for Hub objects. */
hubDraftsRouter.get('/:id/images/:view', async (req: Request, res: Response) => {
  const id = parseDraftId(req.params.id)
  const view = String(req.params.view)
  if (!id || !isView(view)) return notFound(res)
  const draft = await getDraft(id, userId(res))
  const stored = draft ? await draftModelMd5(id) : null
  if (!stored) return notFound(res)
  const sha256 = hubImageVersion(stored.md5)
  sendImage(req, res, { contentType: 'image/svg+xml', data: Buffer.from(renderHubView(stored.model, view)), sha256 }, { private: true })
})
