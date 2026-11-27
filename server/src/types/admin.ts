// The admin API (/api/admin): create, edit and delete case studies and experiments, drafts included.
// The English fields are columns; FR and VI live in `translations`, and the lists in `jsonb` keep their stored shape
// (see docs/data-model/ and server/src/content/shapes.ts). Only the practice set-up is still edited as JSON.
import { type AgeGroup, type CaseDomain } from './caseStudy.js'
import { type ExperimentTopic, type MaterialUnit } from './experiment.js'

export type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue }
export type JsonObject = { [key: string]: JsonValue }

export type ContentStatus = 'draft' | 'published'

/** FR and VI text of an object's fields, by stored (snake_case) field name. English is in the object itself. */
export type AdminTranslations = { fr?: Record<string, string>; vi?: Record<string, string> }

export type AdminCharacter = {
  name: string
  role: string
  description: string | null
  avatar_url: string | null
  translations?: AdminTranslations
}

/** A case device: a Device Hub object on the IoT shelf, how many, and what it does in the build. */
export type AdminDeviceLink = { device: string; quantity: number; purpose: string | null; translations?: AdminTranslations }

/**
 * An experiment material: a Device Hub object on the lab shelf (its `material` row is made from the hub object on
 * save), `quantity` of `unit` (both or neither) and a free note on the amount.
 */
export type AdminMaterialLink = {
  material: string
  quantity: number | null
  unit: MaterialUnit | null
  amount: string | null
  translations?: AdminTranslations
}

/** A step or a safety rule. */
export type AdminTextItem = { text: string; translations?: AdminTranslations }

export type AdminContentSummary = {
  slug: string
  name: string
  status: ContentStatus
  updatedAt: string
}

export type AdminCoverImageType = 'image/jpeg' | 'image/png' | 'image/webp' | 'image/svg+xml'

/** A new cover: the file's bytes in base64. */
export type AdminCoverUpload = { type: AdminCoverImageType; data: string }

export type AdminCaseStudyFields = {
  slug: string
  status: ContentStatus
  name: string
  shortDescription: string
  storySetting: string
  storyProblem: string
  storyStakes: string
  realWorldNote: string | null
  mission: string
  coverImageAlt: string
  locationName: string
  countryCode: string
  domain: CaseDomain
  ageGroup: AgeGroup
  difficulty: number
  estimatedMinutes: number
  kitSlug: string | null
  outputImageUrl: string | null
  outputImageAlt: string | null
  translations: AdminTranslations
  characters: AdminCharacter[]
  devices: AdminDeviceLink[]
  practice: JsonObject
}

export type AdminExperimentFields = {
  slug: string
  status: ContentStatus
  name: string
  shortDescription: string
  phenomenon: string
  coverImageAlt: string
  topic: ExperimentTopic
  ageGroup: AgeGroup
  difficulty: number
  estimatedMinutes: number
  needsAdult: boolean
  translations: AdminTranslations
  materials: AdminMaterialLink[]
  steps: AdminTextItem[]
  safety: AdminTextItem[]
  practice: JsonObject
}

/** A stored record; `coverImageUrl` is the admin's own cover route, so a draft's cover shows too. */
export type AdminCaseStudy = AdminCaseStudyFields & { coverImageUrl: string | null; updatedAt: string }
export type AdminExperiment = AdminExperimentFields & { coverImageUrl: string | null; updatedAt: string }

/**
 * A create or an update. The slug isn't part of it: a create makes one from the name (unique, see
 * server/src/admin/slug.ts) and an update keeps it. `cover`: a new image, null to remove it, left out to keep it.
 */
export type AdminCaseStudyInput = Omit<AdminCaseStudyFields, 'slug'> & { cover?: AdminCoverUpload | null }
export type AdminExperimentInput = Omit<AdminExperimentFields, 'slug'> & { cover?: AdminCoverUpload | null }

/** One content rule a save breaks (server/src/content/validate.ts). */
export type AdminProblem = { object: string; path: string; message: string }

export type AdminErrorBody = { error: string; field?: string; problems?: AdminProblem[] }
