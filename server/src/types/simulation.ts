import { type CaseStudyKit, type DeviceKind } from './caseStudy.js'
import { type ProgressStatus } from './practice.js'

export const PRACTICE_ACTIONS = [
  'connect', 'connect_cable', 'connect_wire', 'plug_in', 'unplug',
  'insert', 'remove', 'attach', 'detach', 'mount',
  'secure', 'tighten', 'loosen', 'push', 'pull',
] as const
export type PracticeAction = (typeof PRACTICE_ACTIONS)[number]

export const FACT_ACTIONS = [
  'connect', 'connect_cable', 'connect_wire', 'plug_in', 'insert', 'attach', 'mount', 'secure', 'tighten', 'push',
] as const
export type FactAction = (typeof FACT_ACTIONS)[number]

export const TARGET_ACTIONS: readonly FactAction[] = [
  'connect', 'connect_cable', 'connect_wire', 'plug_in', 'insert', 'attach', 'mount',
]

export type FactEnd = { device: string; instance: number; anchor: string | null }

export type Fact = { action: FactAction; subject: FactEnd; target?: FactEnd }

export type SessionProgress = {
  status: ProgressStatus
  attempt: number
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
  coachEnabled: boolean
}
