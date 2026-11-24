import { type MaterialKind } from './experiment.js'
import { type ProgressStatus } from './practice.js'

export const LAB_ROLES = ['substance', 'container', 'measure', 'surface', 'stirrer'] as const
export type LabRole = (typeof LAB_ROLES)[number]

export const LAB_FORMS = ['powder', 'liquid', 'gel', 'solid'] as const
export type LabForm = (typeof LAB_FORMS)[number]

export const LAB_UNITS = ['tbsp', 'tsp', 'drop', 'squirt', 'splash', 'piece'] as const
export type LabUnit = (typeof LAB_UNITS)[number]

export const LAB_EFFECTS = ['bubbles', 'foam', 'colour', 'fizz', 'crystals', 'layers', 'swirl'] as const
export type LabEffect = (typeof LAB_EFFECTS)[number]

/**
 * The lab models built in code (`client/src/three/lab/items.ts`): the tools and containers, which need an inside or a
 * surface. Any other `material.lab.model` is the slug of a Device Hub device, whose model the bench loads.
 */
export const LAB_BUILT_IN_MODELS = ['bottle', 'tray', 'tablespoon', 'plate', 'cotton-swab'] as const
export type LabBuiltInModel = (typeof LAB_BUILT_IN_MODELS)[number]

/** The places on the table where an item can be put down. */
export const LAB_SPOTS = ['table-left', 'table-centre', 'table-right', 'table-back-left', 'table-back-right'] as const
export type LabSpot = (typeof LAB_SPOTS)[number]

export const LAB_FACT_ACTIONS = ['place', 'add', 'stir'] as const
export type LabFactAction = (typeof LAB_FACT_ACTIONS)[number]

/** One item on the bench: its slug and which one of them (two cups are instances 1 and 2). */
export type LabRef = { item: string; instance: number }

export type LabPlaceTarget = { spot: LabSpot } | LabRef

/**
 * The bench is a list of facts (see docs/specs/experiment-practice.md, "The bench state"). `seq` orders the adds and
 * stirs in a container: the order of the first add, moved to the latest add while the amount is under the goal
 * minimum, so adding the rest of an earlier step after a later one still reads as "out of order".
 */
export type LabFact =
  | { action: 'place'; subject: LabRef; target: LabPlaceTarget }
  | { action: 'add'; subject: { item: string }; target: LabRef; units: number; seq: number }
  | { action: 'stir'; target: LabRef; seq: number }

export type LabGoal = {
  step: number
  action: LabFactAction
  /** The item placed or added. Null for `stir`. */
  subject: string | null
  /** The container or surface. Null for a `place` on the table. */
  target: string | null
  /** For an add or a stir: which one of the target containers (cup 2), or null for any one of them. */
  instance: number | null
  minUnits: number | null
  maxUnits: number | null
}

export type LabReactionInput = { item: string; minUnits: number }

export type LabReaction = {
  effect: LabEffect
  isGoal: boolean
  inputs: LabReactionInput[]
  /** The colour the mix turns while this reaction plays (a `--color-3d-*` token), or null to keep its colour. */
  colourToken: string | null
}

export type LabItem = {
  slug: string
  name: string
  kind: MaterialKind
  roles: LabRole[]
  form: LabForm | null
  unit: LabUnit | null
  measure: string | null
  capacity: number | null
  colourToken: string | null
  model: string
  description: string
  quantity: number
  startsOn: 'shelf' | 'table'
}

export type LabProgress = {
  status: ProgressStatus
  attempt: number
  bench: LabFact[] | null
  benchVersion: number
  activeSeconds: number
  mistakes: number
  bestSeconds: number | null
  attemptFinishedAt: string | null
}

export type LabSession = {
  experiment: {
    slug: string
    name: string
    shortDescription: string
    phenomenon: string
    estimatedMinutes: number
    needsAdult: boolean
    coverImage: { url: string; alt: string }
  }
  steps: { position: number; text: string }[]
  safety: { position: number; text: string }[]
  items: LabItem[]
  start: LabFact[]
  goal: LabGoal[]
  reactions: LabReaction[]
  progress: LabProgress
  /** The student's coach setting (Pin), shared with the case missions. */
  coachEnabled: boolean
}

/** What the bench rules need to know about the items (a subset of `LabItem`). */
export type LabRuleItem = Pick<LabItem, 'slug' | 'roles' | 'capacity' | 'colourToken' | 'quantity'>

export type LabRules = { items: LabRuleItem[]; start: LabFact[]; goal: LabGoal[]; reactions: LabReaction[] }
