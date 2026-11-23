import { type ProgressStatus } from './practice.js'

export type DeviceKind = 'sensor' | 'actuator' | 'controller' | 'connectivity' | 'component'
export type CaseDomain = 'smart_home' | 'smart_city' | 'smart_farm' | 'health' | 'environment'
export type AgeGroup = 'primary' | 'secondary' | 'high_school'

export type CaseStudyDevice = {
  slug: string
  name: string
  kind: DeviceKind
  quantity: number
}

export type CaseStudyKit = {
  slug: string
  name: string
  maker: string
  url: string | null
}

export type CaseStudySummary = {
  id: number
  slug: string
  name: string
  shortDescription: string
  coverImage: { url: string; alt: string }
  locationName: string
  countryCode: string
  domain: CaseDomain
  ageGroup: AgeGroup
  difficulty: number
  estimatedMinutes: number
  devices: CaseStudyDevice[]
  kit: CaseStudyKit | null
}

export type Paginated<T> = {
  items: T[]
  page: number
  pageSize: number
  total: number
  totalPages: number
}

export type ContentLang = 'en' | 'fr' | 'vi'

export const TRANSLATION_LANGS = ['fr', 'vi'] as const satisfies readonly Exclude<ContentLang, 'en'>[]

export type CaseStudyFilters = {
  q: string | null
  ages: AgeGroup[]
  difficulties: number[]
  devices: string[]
  lang: ContentLang
}

export type DeviceOption = {
  slug: string
  name: string
  kind: DeviceKind
}

export type CaseStudyCharacter = {
  name: string
  role: string
  description: string | null
  avatarUrl: string | null
}

export type CaseStudyDetailDevice = CaseStudyDevice & {
  shortDescription: string
  purpose: string | null
  icon: string | null
  modelUrl: string | null
}

export type CaseStudyDetail = Omit<CaseStudySummary, 'devices'> & {
  story: {
    setting: string
    problem: string
    stakes: string
    realWorldNote: string | null
  }
  mission: string
  characters: CaseStudyCharacter[]
  devices: CaseStudyDetailDevice[]
  learnerCount: number
  myStatus: ProgressStatus | null
}
