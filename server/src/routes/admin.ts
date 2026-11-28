// /api/admin: CRUD for case studies and experiments, drafts included, and the Device Hub design drafts (hub-drafts). app.ts runs requireAdmin before this router
// (and before the body is read); it's run again here so the router is safe wherever it's mounted.
import { Router, type NextFunction, type Request, type Response } from 'express'
import { saveCaseStudy, saveExperiment, type SaveResult } from '../admin/content.js'
import { requireAdmin } from '../auth/sessionMiddleware.js'
import {
  type AdminTable,
  deleteContent,
  getAdminCaseStudy,
  getAdminCover,
  getAdminExperiment,
  listAdminContent,
} from '../db/admin.js'
import { type AdminContentSummary, type AdminErrorBody } from '../types/admin.js'
import { type AdminInputResult, parseCaseStudyInput, parseExperimentInput } from './adminInput.js'
import { hubDraftsRouter } from './hubDrafts.js'
import { SLUG } from './shared/params.js'
import { sendImage } from './shared/sendImage.js'

/** A 2 MB cover in base64 plus the rest of the record. */
export const ADMIN_BODY_LIMIT = '4mb'

export const adminRouter = Router()

adminRouter.use(requireAdmin)
adminRouter.use((req: Request, res: Response, next: NextFunction) => {
  res.set('Cache-Control', 'no-store')
  if ((req.method === 'POST' || req.method === 'PUT') && !req.is('application/json')) {
    res.status(415).json({ error: 'Expected application/json' } satisfies AdminErrorBody)
    return
  }
  next()
})

const notFound = (res: Response) => res.status(404).json({ error: 'Not found' } satisfies AdminErrorBody)

function sendSaved<T>(res: Response, result: SaveResult<T>, status: 200 | 201) {
  if (result.ok) {
    res.status(status).json(result.value)
    return
  }
  const body: AdminErrorBody = { error: result.error }
  if (result.field) body.field = result.field
  if (result.problems) body.problems = result.problems
  res.status(result.status).json(body)
}

function badInput(res: Response, input: Extract<AdminInputResult<unknown>, { ok: false }>) {
  res.status(400).json({ error: input.error, field: input.field } satisfies AdminErrorBody)
}

/** The five routes of one content table, at `/<path>`. */
function contentRoutes<Input, Record>(config: {
  path: string
  table: AdminTable
  get: (slug: string) => Promise<Record | null>
  parse: (body: unknown) => AdminInputResult<Input>
  save: (input: Input, currentSlug: string | null) => Promise<SaveResult<Record>>
}) {
  const { path, table } = config
  const slugOf = (req: Request): string | null => {
    const slug = String(req.params.slug)
    return SLUG.test(slug) ? slug : null
  }

  adminRouter.get(`/${path}`, async (_req: Request, res: Response) => {
    res.json({ items: await listAdminContent(table) } satisfies { items: AdminContentSummary[] })
  })

  adminRouter.get(`/${path}/:slug`, async (req: Request, res: Response) => {
    const slug = slugOf(req)
    const record = slug ? await config.get(slug) : null
    if (!record) return notFound(res)
    res.json(record)
  })

  adminRouter.get(`/${path}/:slug/cover`, async (req: Request, res: Response) => {
    const slug = slugOf(req)
    const image = slug ? await getAdminCover(table, slug) : null
    if (!image) return notFound(res)
    sendImage(req, res, image, { private: true })
  })

  adminRouter.post(`/${path}`, async (req: Request, res: Response) => {
    const input = config.parse(req.body)
    if (!input.ok) return badInput(res, input)
    sendSaved(res, await config.save(input.value, null), 201)
  })

  adminRouter.put(`/${path}/:slug`, async (req: Request, res: Response) => {
    const slug = slugOf(req)
    if (!slug) return notFound(res)
    const input = config.parse(req.body)
    if (!input.ok) return badInput(res, input)
    sendSaved(res, await config.save(input.value, slug), 200)
  })

  adminRouter.delete(`/${path}/:slug`, async (req: Request, res: Response) => {
    const slug = slugOf(req)
    if (!slug || !(await deleteContent(table, slug))) return notFound(res)
    res.status(204).end()
  })
}

contentRoutes({
  path: 'case-studies',
  table: 'case_study',
  get: getAdminCaseStudy,
  parse: parseCaseStudyInput,
  save: saveCaseStudy,
})

contentRoutes({
  path: 'experiments',
  table: 'experiment',
  get: getAdminExperiment,
  parse: parseExperimentInput,
  save: saveExperiment,
})

adminRouter.use('/hub-drafts', hubDraftsRouter)
