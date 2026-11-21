// API response types. The client keeps a matching copy in client/src/api/types.ts.

export type DeviceKind = 'sensor' | 'actuator' | 'controller' | 'connectivity'
export type CaseDomain = 'smart_home' | 'smart_city' | 'smart_farm' | 'health' | 'environment'
export type AgeGroup = 'primary' | 'secondary' | 'high_school'

export type CaseStudyDevice = {
  slug: string
  name: string
  kind: DeviceKind
  quantity: number
}

/** A real hardware kit, e.g. CircuitMess Butter Bot. */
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
  /** The hardware kit the case is built with, or null */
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

/** Search and filters for the case study list. Empty lists mean "no filter". */
export type CaseStudyFilters = {
  /** Trimmed search text, or null for no search */
  q: string | null
  ages: AgeGroup[]
  difficulties: number[]
  devices: string[]
  /** Language to search in. Only English content exists for now */
  lang: ContentLang
}

/** One device in the catalogue, for the Device filter. */
export type DeviceOption = {
  slug: string
  name: string
  kind: DeviceKind
}
