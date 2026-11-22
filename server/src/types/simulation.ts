// API types for the case simulation. The client keeps a matching copy in client/src/api/types.ts.
// See docs/specs/practice-simulation.md.
import { type CaseStudyKit, type DeviceKind } from './caseStudy.js'
import { type ProgressStatus } from './practice.js'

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

/** Fact actions that need a target. */
export const TARGET_ACTIONS: readonly FactAction[] = [
  'connect', 'connect_cable', 'connect_wire', 'plug_in', 'insert', 'attach', 'mount',
]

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
