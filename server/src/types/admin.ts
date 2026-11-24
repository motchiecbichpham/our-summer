// The admin API (/api/admin): create, edit and delete case studies and experiments, drafts included.
// The English fields are columns; FR and VI live in `translations`, and the lists in `jsonb` keep their stored shape
// (see docs/data-model/ and server/src/content/shapes.ts), so the admin edits them as JSON.
import { type AgeGroup, type CaseDomain } from './caseStudy.js'
import { type ExperimentTopic } from './experiment.js'

export type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue }
export type JsonObject = { [key: string]: JsonValue }

export type ContentStatus = 'draft' | 'published'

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
  sortOrder: number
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
  translations: JsonObject
  characters: JsonValue[]
  devices: JsonValue[]
  practice: JsonObject
}

export type AdminExperimentFields = {
  slug: string
  status: ContentStatus
  sortOrder: number
  name: string
  shortDescription: string
  phenomenon: string
  coverImageAlt: string
  topic: ExperimentTopic
  ageGroup: AgeGroup
  difficulty: number
  estimatedMinutes: number
  needsAdult: boolean
  translations: JsonObject
  materials: JsonValue[]
  steps: JsonValue[]
  safety: JsonValue[]
  practice: JsonObject
}

/** A stored record; `coverImageUrl` is the admin's own cover route, so a draft's cover shows too. */
export type AdminCaseStudy = AdminCaseStudyFields & { coverImageUrl: string | null; updatedAt: string }
export type AdminExperiment = AdminExperimentFields & { coverImageUrl: string | null; updatedAt: string }

/** A create or an update. `cover`: a new image, null to remove it, left out to keep it. */
export type AdminCaseStudyInput = AdminCaseStudyFields & { cover?: AdminCoverUpload | null }
export type AdminExperimentInput = AdminExperimentFields & { cover?: AdminCoverUpload | null }

/** One content rule a save breaks (server/src/content/validate.ts). */
export type AdminProblem = { object: string; path: string; message: string }

export type AdminErrorBody = { error: string; field?: string; problems?: AdminProblem[] }
