import { TRANSLATION_LANGS } from '../types/caseStudy.js'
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
export const DEVICE_FIELDS = ['name', 'short_description'] as const
export const MATERIAL_FIELDS = ['name'] as const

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
  imageKeys: string[]
}
export type DeviceObject = { slug: string; translations: Translations<(typeof DEVICE_FIELDS)[number]> }
export type MaterialObject = { slug: string; translations: Translations<(typeof MATERIAL_FIELDS)[number]> }
