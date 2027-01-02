// Every in-app path built or read in more than one place.
import { type AdminKind, type AgeGroup } from '../api/types'

/** The list page each kind is created and edited from, and its editor's paths under it. */
export const ADMIN_BASE: Record<AdminKind, string> = { 'case-studies': '/case-studies', experiments: '/chemistry-lab' }
export const adminNewPath = (kind: AdminKind) => `${ADMIN_BASE[kind]}/new`
export const adminEditPath = (kind: AdminKind, slug: string) => `${ADMIN_BASE[kind]}/${slug}/edit`

export const CASES_PATH = '/case-studies'

export const practicePath = (slug: string) => `/case-studies/${slug}/practice`

export const practiceAgainPath = (slug: string) => `${practicePath(slug)}?again=1`

export const guidePath = (slug: string) => `/case-studies/${slug}/guide`

export const LAB_PATH = '/chemistry-lab'

export const experimentPath = (slug: string) => `${LAB_PATH}/${slug}`

export const labPracticePath = (slug: string) => `${experimentPath(slug)}/practice`

export const AI_BASICS_PATH = '/ai-basics'

export const aiLessonPath = (slug: string) => `${AI_BASICS_PATH}/${slug}`

export const aiPlayPath = (slug: string) => `${aiLessonPath(slug)}/play`

export const aiPracticePath = (slug: string) => `${aiLessonPath(slug)}/practice`

/** The lesson list, open at a level. */
export const aiLevelPath = (level: AgeGroup) => `${AI_BASICS_PATH}?${new URLSearchParams({ level })}`

export const aiMixPath = (level: AgeGroup) => `${AI_BASICS_PATH}/mix/${level}`

export const signInPath = (next: string) => `/sign-in?${new URLSearchParams({ next })}`

export function caseSlugFromPracticePath(path: string): string | null {
  const match = /^\/case-studies\/([a-z0-9]+(?:-[a-z0-9]+)*)\/practice$/.exec(path)
  return match ? match[1] : null
}

export function experimentSlugFromPracticePath(path: string): string | null {
  const match = /^\/chemistry-lab\/([a-z0-9]+(?:-[a-z0-9]+)*)\/practice$/.exec(path)
  return match ? match[1] : null
}
