// The Device Hub draft screens without React: the popup's checks and how the draft page follows a design run.
import {
  HUB_DRAFT_STEPS,
  type HubDeviceDetail,
  type HubDraft,
  type HubDraftEvent,
  type HubDraftResult,
  type HubDraftStatus,
  type HubDraftStep,
  type HubDraftShelf,
} from '../../api/types'
import { type MessageKey } from '../../i18n'

/** The server's limits (server/src/routes/hubDraftInput.ts). */
export const DRAFT_NAME_MAX = 60
export const DRAFT_DESCRIPTION_MAX = 500
export const DRAFT_COMMENT_MAX = 1000

export type DraftRequestForm = { shelf: HubDraftShelf; name: string; description: string }
export type DraftRequestErrors = Partial<Record<'name' | 'description', MessageKey>>

const length = (text: string) => [...text.trim()].length

export function checkDraftRequest(form: DraftRequestForm): DraftRequestErrors {
  const errors: DraftRequestErrors = {}
  const name = length(form.name)
  if (name === 0 || name > DRAFT_NAME_MAX) errors.name = 'hubDraft.errName'
  const description = length(form.description)
  if (description === 0 || description > DRAFT_DESCRIPTION_MAX) errors.description = 'hubDraft.errDescription'
  return errors
}

export function checkComment(comment: string): MessageKey | null {
  const n = length(comment)
  return n === 0 || n > DRAFT_COMMENT_MAX ? 'hubDraft.errComment' : null
}

/** A ready draft takes comments; so does a failed one when the agent declined and is waiting for an answer. */
export const canComment = (draft: HubDraft) =>
  draft.status === 'ready' || (draft.status === 'failed' && draft.failure === 'agent')

export type DraftView = {
  draft: HubDraft
  /** The run's current step and its detail line; null until the first step of this round. */
  step: { step: HubDraftStep; detail: string } | null
  /** Steps seen in this round, in order of first appearance. */
  seen: HubDraftStep[]
}

export const draftView = (draft: HubDraft): DraftView => ({ draft, step: null, seen: [] })

export function applyDraftEvent(view: DraftView, event: HubDraftEvent): DraftView {
  switch (event.type) {
    case 'snapshot':
      return { ...view, draft: event.draft }
    case 'progress': {
      const seen = view.seen.includes(event.step) ? view.seen : [...view.seen, event.step]
      return { ...view, step: { step: event.step, detail: event.detail }, seen }
    }
    case 'ready':
    case 'failed':
      return { draft: event.draft, step: null, seen: [] }
  }
}

export type StepState = 'done' | 'current' | 'todo'

/** Every design step with where the run is: a step is done once a later one has started. */
export function stepStates(view: DraftView): { step: HubDraftStep; state: StepState }[] {
  const current = view.step?.step
  const furthest = Math.max(-1, ...view.seen.map((s) => HUB_DRAFT_STEPS.indexOf(s)))
  return HUB_DRAFT_STEPS.map((step, i) => ({
    step,
    state: step === current ? 'current' : view.seen.includes(step) || i < furthest ? 'done' : 'todo',
  }))
}

export const draftPath = (id: string) => `/device-hub/drafts/${id}`

export const DRAFT_STATUS_TEXT: Record<HubDraftStatus, MessageKey> = {
  designing: 'hubDraft.status.designing',
  ready: 'hubDraft.status.ready',
  failed: 'hubDraft.status.failed',
  confirmed: 'hubDraft.status.confirmed',
  discarded: 'hubDraft.status.discarded',
}

/** What HubStage shows: the draft's model, keyed by its version so each new round is drawn afresh. */
export const stageDevice = (draft: HubDraft, result: HubDraftResult): HubDeviceDetail => ({
  slug: `draft-${draft.id}-${draft.updatedAt}`,
  name: result.name,
  role: result.role,
  modelledOn: result.modelledOn,
  imageUrl: draft.images[0]?.url ?? '',
  category: { slug: result.category, name: result.category, shelf: result.shelf },
  model: result.model,
})
