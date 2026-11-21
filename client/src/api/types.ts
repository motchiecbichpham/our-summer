// Copy of server/src/types/caseStudy.ts. Keep the two in sync.

export type DeviceKind = 'sensor' | 'actuator' | 'controller' | 'connectivity'
export type CaseDomain = 'smart_home' | 'smart_city' | 'smart_farm' | 'health' | 'environment'
export type AgeGroup = 'primary' | 'secondary' | 'high_school'

export type CaseStudyDevice = {
  slug: string
  name: string
  kind: DeviceKind
  quantity: number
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
}

export type Paginated<T> = {
  items: T[]
  page: number
  pageSize: number
  total: number
  totalPages: number
}
