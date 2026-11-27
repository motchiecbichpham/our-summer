import { TRANSLATION_LANGS } from '../types/lang.js'
import { type MaterialKind, type MaterialUnit } from '../types/experiment.js'
import { type LabEffect, type LabFact, type LabFactAction, type LabForm, type LabRole, type LabUnit } from '../types/labPractice.js'
import { type Fact } from '../types/simulation.js'

export { TRANSLATION_LANGS }
export type TranslationLang = (typeof TRANSLATION_LANGS)[number]
export type Translations<F extends string> = Partial<Record<TranslationLang, Partial<Record<F, string>>>>

export const CASE_TRANSLATED_FIELDS = [
  'name', 'short_description', 'story_setting', 'story_problem', 'story_stakes', 'real_world_note',
  'mission', 'location_name', 'cover_image_alt', 'output_image_alt',
] as const
export type CaseTranslatedField = (typeof CASE_TRANSLATED_FIELDS)[number]

export const EXPERIMENT_TRANSLATED_FIELDS = ['name', 'short_description', 'phenomenon', 'cover_image_alt'] as const
export type ExperimentTranslatedField = (typeof EXPERIMENT_TRANSLATED_FIELDS)[number]

export const CHARACTER_FIELDS = ['name', 'role', 'description'] as const
export const DEVICE_LINK_FIELDS = ['purpose'] as const
export const MATERIAL_LINK_FIELDS = ['amount'] as const
export const TEXT_ITEM_FIELDS = ['text'] as const
export const MATERIAL_FIELDS = ['name'] as const
export const MATERIAL_LAB_FIELDS = ['description'] as const

export type CaseCharacter = {
  name: string
  role: string
  description: string | null
  avatar_url: string | null
  translations?: Translations<(typeof CHARACTER_FIELDS)[number]>
}
export type CaseDeviceLink = {
  device: string
  quantity: number
  purpose: string | null
  translations?: Translations<(typeof DEVICE_LINK_FIELDS)[number]>
}
export type CasePractice = { start: Fact[]; goal: Fact[] }
export type ExperimentMaterialLink = {
  material: string
  /** How many `unit`s; both set or both missing (older rows have only `amount`). */
  quantity?: number | null
  unit?: MaterialUnit | null
  /** A free note on the amount ("from ¼ cabbage soaked in hot water"). */
  amount: string | null
  translations?: Translations<(typeof MATERIAL_LINK_FIELDS)[number]>
}
export type TextItem = { text: string; translations?: Translations<(typeof TEXT_ITEM_FIELDS)[number]> }

export type CaseStudyObject = {
  slug: string
  translations: Translations<CaseTranslatedField>
  characters: CaseCharacter[]
  devices: CaseDeviceLink[]
  practice: CasePractice
}
export type ExperimentObject = {
  slug: string
  translations: Translations<ExperimentTranslatedField>
  materials: ExperimentMaterialLink[]
  steps: TextItem[]
  safety: TextItem[]
  practice: ExperimentPractice
}
export type MaterialObject = {
  slug: string
  kind: MaterialKind
  translations: Translations<(typeof MATERIAL_FIELDS)[number]>
  lab: MaterialLab | null
}

/** `material.lab`: what the item is and does on the lab bench. Null when it can't appear in the lab. */
export type MaterialLab = {
  roles: LabRole[]
  form?: LabForm | null
  unit?: LabUnit | null
  /** The slug of the measure it needs (a tablespoon), if any. */
  measure?: string | null
  capacity?: number | null
  colour_token?: string | null
  /** The slug of the Device Hub object the bench draws it with (lab shelf). */
  hub_device: string
  description: string
  translations?: Translations<(typeof MATERIAL_LAB_FIELDS)[number]>
}

/** `experiment.practice`: the lab's shelf, start bench, goal rows and reactions, in shelf order. */
export type ExperimentPractice = {
  items: { material: string; needed: boolean; quantity: number }[]
  start: LabFact[]
  goal: {
    step: number
    action: LabFactAction
    subject: string | null
    target: string | null
    /** Which one of the target containers, for an add or a stir. Missing or null: any one. */
    instance?: number | null
    min_units?: number | null
    max_units?: number | null
  }[]
  reactions: {
    effect: LabEffect
    is_goal: boolean
    inputs: { material: string; min_units: number }[]
    /** The colour the mix turns while the reaction plays. */
    colour_token?: string | null
  }[]
}
