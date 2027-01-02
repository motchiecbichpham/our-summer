import { type AgeGroup } from './caseStudy.js'
import { type ContentLang } from './lang.js'
import { type PredictionView, type RecallView } from './learning.js'

export type MaterialKind = 'ingredient' | 'equipment'
export type ExperimentTopic = 'acid_base' | 'gases' | 'colour_change' | 'mixtures' | 'crystals' | 'redox'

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

/** The units an experiment's material list counts in (`experiment.materials[].unit`). */
export const MATERIAL_UNITS = ['piece', 'cup', 'tbsp', 'tsp', 'drop', 'squirt', 'splash', 'pinch', 'ml', 'g'] as const
export type MaterialUnit = (typeof MATERIAL_UNITS)[number]

/** How much of a material: `quantity` of `unit` (both or neither), and `amount`, a free note ("from ¼ cabbage"). */
export type ExperimentDetailMaterial = ExperimentMaterial & {
  quantity: number | null
  unit: MaterialUnit | null
  amount: string | null
  images: MaterialImage[]
}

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
  /** It has a virtual lab. Without one (it needs heat or wiring), the page offers no way into the lab. */
  hasLab: boolean
  materials: ExperimentDetailMaterial[]
  steps: ExperimentStep[]
  safety: ExperimentSafetyNote[]
  learnerCount: number
  myStatus: ExperimentProgressStatus | null
  /** The guess before the answer (docs/specs/lab-learning-loop.md); null when the experiment has none. */
  prediction: PredictionView | null
  /** A due "Remember it?" round, for the signed-in student; null otherwise. */
  recall: RecallView | null
}
