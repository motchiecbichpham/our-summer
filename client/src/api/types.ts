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

export type CaseStudyCharacter = {
  name: string
  role: string
  description: string | null
  avatarUrl: string | null
}

export type CaseStudyDetailDevice = CaseStudyDevice & {
  shortDescription: string
  /** Its role in this case */
  purpose: string | null
  icon: string | null
  modelUrl: string | null
}

/** Everything the case study detail page shows, in one language (English where not translated). */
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
  /** Different students who started the practice */
  learnerCount: number
  /** The signed-in student's progress on this case; null when not started or signed out */
  myStatus: ProgressStatus | null
}

/** A signed-in student. Mirrors server/src/types/user.ts. */
export type PublicUser = {
  id: number
  nickname: string
  email: string
  preferredLang: ContentLang
}

export type AuthErrorField = 'nickname' | 'email' | 'password'

/** Body of every auth error response. */
export type AuthErrorBody = { error: string; field?: AuthErrorField }

/** Mirrors server/src/types/practice.ts. */
export type ProgressStatus = 'in_progress' | 'finished'

/** A student's progress on one case. Dates are ISO strings. */
export type ProgressInfo = {
  status: ProgressStatus
  startedAt: string
  lastOpenedAt: string
  finishedAt: string | null
}

export type PracticeItem = ProgressInfo & { caseStudy: CaseStudySummary }

/** `GET /api/practice`: the student's cases, newest `lastOpenedAt` first. */
export type PracticeList = {
  items: PracticeItem[]
  counts: { all: number; inProgress: number; finished: number }
}

// ---------- The simulation. Mirrors server/src/types/simulation.ts. ----------

/** The 15 hands-on actions on the board. */
export const PRACTICE_ACTIONS = [
  'connect', 'connect_cable', 'connect_wire', 'plug_in', 'unplug',
  'insert', 'remove', 'attach', 'detach', 'mount',
  'secure', 'tighten', 'loosen', 'push', 'pull',
] as const
export type PracticeAction = (typeof PRACTICE_ACTIONS)[number]

/** The actions that leave a fact on the board. */
export const FACT_ACTIONS = [
  'connect', 'connect_cable', 'connect_wire', 'plug_in', 'insert', 'attach', 'mount', 'secure', 'tighten', 'push',
] as const
export type FactAction = (typeof FACT_ACTIONS)[number]

/** One end of a fact: a device of the case (or a kit scenery part, for targets), which one, and where. */
export type FactEnd = { device: string; instance: number; anchor: string | null }

/** What an action leaves behind. `target` is absent for secure, tighten and push. */
export type Fact = { action: FactAction; subject: FactEnd; target?: FactEnd }

export type SessionProgress = {
  status: ProgressStatus
  attempt: number
  /** The current facts; null means the start board */
  board: Fact[] | null
  boardVersion: number
  activeSeconds: number
  mistakes: number
  bestSeconds: number | null
  attemptFinishedAt: string | null
}

export type SessionDevice = {
  slug: string
  name: string
  kind: DeviceKind
  quantity: number
  shortDescription: string
  purpose: string | null
}

/** `GET /api/practice/:slug/session`. */
export type PracticeSession = {
  caseStudy: {
    slug: string
    name: string
    mission: string
    estimatedMinutes: number
    kit: CaseStudyKit | null
    outputImage: { url: string; alt: string } | null
  }
  devices: SessionDevice[]
  start: Fact[]
  goal: Fact[]
  progress: SessionProgress
  /** The student's coach setting (docs/specs/practice-coach.md) */
  coachEnabled: boolean
}

// ---------- The mission coach. Mirrors server/src/types/coach.ts. ----------

export const COACH_RULES = [
  'asked',
  'hover_wrong',
  'repeat_mistake',
  'stuck_errors',
  'wrong_order',
  'going_in_circles',
  'idle',
  'first_mistake',
  'milestone',
  'fixed_streak',
] as const
export type CoachRule = (typeof COACH_RULES)[number]

export type CoachKind = 'guide' | 'warn' | 'cheer'

export const RULE_KIND: Record<CoachRule, CoachKind> = {
  asked: 'guide',
  hover_wrong: 'warn',
  repeat_mistake: 'warn',
  stuck_errors: 'guide',
  wrong_order: 'warn',
  going_in_circles: 'guide',
  idle: 'guide',
  first_mistake: 'guide',
  milestone: 'cheer',
  fixed_streak: 'cheer',
}

export type HintLevel = 1 | 2 | 3

export const COACH_POSES = ['point', 'nod', 'shake', 'hop', 'think'] as const
export type CoachPose = (typeof COACH_POSES)[number]

/** `POST /api/practice/:slug/coach`. Enums and slugs only: never text. */
export type CoachRequest = {
  lang: ContentLang
  attempt: number
  rule: CoachRule
  level: HintLevel
  goalIndex: number | null
  device: string | null
  tried: Fact | null
  progress: { done: number; total: number; errors: number }
  recent: string[]
}

/** LLM text may hold {device}, {target}, {tried}, {action}, {from} and {to}, filled in by the client. */
export type CoachReply = { id: string; source: 'llm'; text: string; pose: CoachPose } | { source: 'template' }
