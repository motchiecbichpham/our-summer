// Saving case studies and experiments from the admin: the content rules first (server/src/content/validate.ts),
// then the database, whose checks are the last word.
import { type CaseStudyObject, type ExperimentObject } from '../content/shapes.js'
import { type Problem, validateCaseStudy, validateExperiment } from '../content/validate.js'
import {
  addMaterialsFromHub,
  type CoverChange,
  findKitId,
  getAdminCaseStudy,
  getAdminExperiment,
  insertCaseStudy,
  insertExperiment,
  loadCatalog,
  updateCaseStudy,
  updateExperiment,
} from '../db/admin.js'
import { isUniqueViolation } from '../db/users.js'
import { uniqueSlug } from './slug.js'
import {
  type AdminCaseStudy,
  type AdminCaseStudyInput,
  type AdminCoverUpload,
  type AdminExperiment,
  type AdminExperimentInput,
  type AdminProblem,
} from '../types/admin.js'

export type SaveFailure = {
  ok: false
  status: 404 | 409 | 422
  error: string
  field?: string
  problems?: AdminProblem[]
}
export type SaveResult<T> = { ok: true; value: T } | SaveFailure

const PG_CHECK_VIOLATION = '23514'
const PG_NOT_NULL_VIOLATION = '23502'

const pgError = (err: unknown) =>
  typeof err === 'object' && err !== null ? (err as { code?: unknown; constraint?: unknown; column?: unknown }) : {}

/** The validator walks the stored shapes; a list item of the wrong shape can make it throw rather than report. */
function checkContent(object: string, run: () => Problem[]): AdminProblem[] {
  try {
    return run()
  } catch {
    return [{ object, path: '', message: 'has a list item of the wrong shape (see docs/data-model/)' }]
  }
}

const toCover = (cover: AdminCoverUpload | null | undefined): CoverChange =>
  cover ? { data: Buffer.from(cover.data, 'base64'), type: cover.type } : cover

/** Runs a write, turning the database's refusals into answers the admin can act on. */
async function write(run: () => Promise<boolean>): Promise<SaveFailure | null> {
  try {
    return (await run()) ? null : { ok: false, status: 404, error: 'Not found' }
  } catch (err) {
    if (isUniqueViolation(err)) return { ok: false, status: 409, error: 'Another record was just saved with the same name. Save again.' }
    const { code, constraint, column } = pgError(err)
    if (code === PG_CHECK_VIOLATION) {
      return { ok: false, status: 422, error: `Breaks the database rule ${String(constraint)}` }
    }
    if (code === PG_NOT_NULL_VIOLATION) {
      return { ok: false, status: 422, error: `${String(column)} is required`, field: String(column) }
    }
    throw err
  }
}

const invalid = (problems: AdminProblem[]): SaveFailure => ({
  ok: false,
  status: 422,
  error: 'The content breaks some rules',
  problems,
})

/** Creates a case study (`currentSlug` null) or replaces the one at `currentSlug`. */
export async function saveCaseStudy(
  input: AdminCaseStudyInput,
  currentSlug: string | null,
): Promise<SaveResult<AdminCaseStudy>> {
  const { cover, ...rest } = input
  const fields = { ...rest, slug: currentSlug ?? (await uniqueSlug('case_study', rest.name)) }
  const catalog = await loadCatalog()
  const object = `case_study:${fields.slug}`
  const problems = checkContent(object, () =>
    validateCaseStudy(
      {
        slug: fields.slug,
        translations: fields.translations,
        characters: fields.characters,
        devices: fields.devices,
        practice: fields.practice,
      } as unknown as CaseStudyObject,
      catalog,
    ),
  )
  if (problems.length > 0) return invalid(problems)

  let kitId: number | null = null
  if (fields.kitSlug) {
    kitId = await findKitId(fields.kitSlug)
    if (kitId === null) return { ok: false, status: 422, error: `No kit has the slug ${fields.kitSlug}`, field: 'kitSlug' }
  }

  const failure = await write(async () => {
    if (currentSlug === null) {
      await insertCaseStudy(fields, kitId, toCover(cover))
      return true
    }
    return updateCaseStudy(currentSlug, fields, kitId, toCover(cover))
  })
  if (failure) return failure
  const saved = await getAdminCaseStudy(fields.slug)
  return saved ? { ok: true, value: saved } : { ok: false, status: 404, error: 'Not found' }
}

/** Creates an experiment (`currentSlug` null) or replaces the one at `currentSlug`. */
export async function saveExperiment(
  input: AdminExperimentInput,
  currentSlug: string | null,
): Promise<SaveResult<AdminExperiment>> {
  const { cover, ...rest } = input
  const fields = { ...rest, slug: currentSlug ?? (await uniqueSlug('experiment', rest.name)) }
  const known = await loadCatalog()
  // A lab-shelf hub object that no experiment listed yet gets its material row when this one is saved.
  const fromHub = [...new Set(fields.materials.map((m) => m.material))].filter(
    (slug) => !known.materialSlugs.has(slug) && known.labModels.has(slug),
  )
  const catalog = { ...known, materialSlugs: new Set([...known.materialSlugs, ...fromHub]) }
  const object = `experiment:${fields.slug}`
  const problems = checkContent(object, () =>
    validateExperiment(
      {
        slug: fields.slug,
        translations: fields.translations,
        materials: fields.materials,
        steps: fields.steps,
        safety: fields.safety,
        practice: fields.practice,
      } as unknown as ExperimentObject,
      catalog,
    ),
  )
  if (problems.length > 0) return invalid(problems)

  const failure = await write(async () => {
    await addMaterialsFromHub(fromHub)
    if (currentSlug === null) {
      await insertExperiment(fields, toCover(cover))
      return true
    }
    return updateExperiment(currentSlug, fields, toCover(cover))
  })
  if (failure) return failure
  const saved = await getAdminExperiment(fields.slug)
  return saved ? { ok: true, value: saved } : { ok: false, status: 404, error: 'Not found' }
}
