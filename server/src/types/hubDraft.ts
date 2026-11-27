// Device Hub drafts (/api/admin/hub-drafts): an object the 3d-object agent designs for an admin, round by round,
// until the admin confirms it onto the Hub. See docs/superpowers/specs/2026-11-27-hub-agent-design-design.md.
import { type HubModel, type HubShelf } from './deviceHub.js'
import { type MaterialImage } from './experiment.js'

/** The shelves an admin can ask the agent to design for (the toy box is designed in chat, see achievements.md). */
export const HUB_DRAFT_SHELVES = ['iot', 'lab'] as const satisfies readonly HubShelf[]
export type HubDraftShelf = (typeof HUB_DRAFT_SHELVES)[number]

export const HUB_DRAFT_STATUSES = ['designing', 'ready', 'failed', 'confirmed', 'discarded'] as const
export type HubDraftStatus = (typeof HUB_DRAFT_STATUSES)[number]

/** Why a draft failed: the agent declined the request (the admin can answer it), or the run itself broke. */
export type HubDraftFailure = 'agent' | 'run'

export const HUB_DRAFT_STEPS = ['researching', 'modelling', 'rendering', 'checking'] as const
export type HubDraftStep = (typeof HUB_DRAFT_STEPS)[number]

/** A design or pinout assumption the agent made; `unverified` facts could not be confirmed from a source. */
export type HubDraftAssumption = { text: string; unverified: boolean }

/** One admin comment, which started a new design round. `at` is an ISO date. */
export type HubDraftRound = { comment: string; at: string }

/** The simulation summary of an IoT object, from its sim file. */
export type HubDraftSim = { archetype: string; pins: string[]; behaviour: string[]; source: string | null }

type HubDraftTexts = { name: string; role: string; modelled_on: string }

/** The model of a draft: what hub_device.model stores, with the sim file when there is one. */
export type HubDraftModel = HubModel & { sim?: { [key: string]: unknown } }

/** The latest design: exactly the row Confirm inserts, plus what the admin reviews. */
export type HubDraftResult = {
  slug: string
  shelf: HubDraftShelf
  category: string
  name: string
  role: string
  modelledOn: string
  model: HubDraftModel
  translations: { fr: HubDraftTexts; vi: HubDraftTexts }
  assumptions: HubDraftAssumption[]
  sim: HubDraftSim | null
}

export type HubDraft = {
  id: string
  shelf: HubDraftShelf
  name: string
  description: string
  status: HubDraftStatus
  failure: HubDraftFailure | null
  slug: string | null
  result: HubDraftResult | null
  /** Shown when failed; on a confirmed draft, the seed file that could not be written. */
  error: string | null
  rounds: HubDraftRound[]
  /** The 6 SVG views of `result.model`; empty until the first ready round. */
  images: MaterialImage[]
  createdAt: string
  updatedAt: string
}

export type HubDraftSummary = Pick<HubDraft, 'id' | 'shelf' | 'name' | 'status' | 'updatedAt'>

/** What GET /:id/events sends: the draft first, then the run's steps, then how it ended. */
export type HubDraftEvent =
  | { type: 'snapshot'; draft: HubDraft }
  | { type: 'progress'; step: HubDraftStep; detail: string }
  | { type: 'ready'; draft: HubDraft }
  | { type: 'failed'; draft: HubDraft }

export type HubDraftCreateInput = { shelf: HubDraftShelf; name: string; description: string }

/** Confirm's answer. `seedError`: the row is in, but the seed file must be written by hand with this command. */
export type HubDraftConfirmed = { slug: string; seedError: string | null }
