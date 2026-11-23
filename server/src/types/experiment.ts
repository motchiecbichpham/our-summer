import { type AgeGroup } from './caseStudy.js'
import { type ContentLang } from './lang.js'

export type MaterialKind = 'ingredient' | 'equipment'
export type ExperimentTopic = 'acid_base' | 'gases' | 'colour_change' | 'mixtures' | 'crystals'

export type ExperimentMaterial = {
  slug: string
  name: string
  kind: MaterialKind
}

export type ExperimentSummary = {
  id: number
  slug: string
  name: string
  shortDescription: string
  coverImage: { url: string; alt: string }
  topic: ExperimentTopic
  ageGroup: AgeGroup
  difficulty: number
  estimatedMinutes: number
  stepCount: number
  materials: ExperimentMaterial[]
}

export type ExperimentFilters = {
  q: string | null
  ages: AgeGroup[]
  difficulties: number[]
  materials: string[]
  lang: ContentLang
}

export type MaterialOption = ExperimentMaterial

export const MATERIAL_VIEWS = ['front-right', 'back-right', 'back-left', 'front-left', 'top', 'bottom'] as const

export type MaterialView = (typeof MATERIAL_VIEWS)[number]

export type MaterialImage = { view: MaterialView; url: string }

export type ExperimentDetailMaterial = ExperimentMaterial & { amount: string | null; images: MaterialImage[] }

export type ExperimentStep = { position: number; text: string }

export type ExperimentSafetyNote = { position: number; text: string }

export type ExperimentProgressStatus = 'in_progress' | 'finished'

export type ExperimentDetail = {
  id: number
  slug: string
  name: string
  shortDescription: string
  coverImage: { url: string; alt: string }
  topic: ExperimentTopic
  ageGroup: AgeGroup
  difficulty: number
  estimatedMinutes: number
  phenomenon: string
  needsAdult: boolean
  materials: ExperimentDetailMaterial[]
  steps: ExperimentStep[]
  safety: ExperimentSafetyNote[]
  learnerCount: number
  myStatus: ExperimentProgressStatus | null
}
