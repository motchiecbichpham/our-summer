import { type MessageKey } from '../../i18n'

// The Home product tour's steps (docs/specs/product-tour.md, "The steps"). Each targets an element marked
// `data-tour="<id>"`; a step whose target isn't on the page is skipped.

export type TourStepId = 'suggestion' | 'stars' | 'achievements' | 'explore'

export type TourStep = {
  id: TourStepId
  title: MessageKey
  body: MessageKey
  /** Text used when the target carries `data-tour-variant="menu"` (the profile menu button). */
  menuBody?: MessageKey
}

export const TOUR_STEPS: readonly TourStep[] = [
  { id: 'suggestion', title: 'tour.suggestion.title', body: 'tour.suggestion.body' },
  { id: 'stars', title: 'tour.stars.title', body: 'tour.stars.body' },
  {
    id: 'achievements',
    title: 'tour.achievements.title',
    body: 'tour.achievements.body',
    menuBody: 'tour.achievements.bodyMenu',
  },
  { id: 'explore', title: 'tour.explore.title', body: 'tour.explore.body' },
]

export type TargetCandidate = { visible: boolean; variant: string | null }

/**
 * Which of the elements marked for a step to use: a visible one, preferring one without a variant (the side bar's
 * Achievements item over the profile menu button, which is also visible on wide screens). -1 when none is visible.
 */
export function pickTarget(candidates: readonly TargetCandidate[]): number {
  const visible = candidates.map((c, i) => ({ ...c, i })).filter((c) => c.visible)
  return (visible.find((c) => c.variant === null) ?? visible[0])?.i ?? -1
}

export type ResolvedStep = TourStep & { target: HTMLElement; text: MessageKey }

const isVisible = (el: HTMLElement) => {
  const rect = el.getBoundingClientRect()
  return rect.width > 0 && rect.height > 0
}

/** The steps that can run on this page, with their targets, in order. */
export function resolveSteps(root: ParentNode = document): ResolvedStep[] {
  return TOUR_STEPS.flatMap((step) => {
    const elements = [...root.querySelectorAll<HTMLElement>(`[data-tour="${step.id}"]`)]
    const index = pickTarget(
      elements.map((el) => ({ visible: isVisible(el), variant: el.getAttribute('data-tour-variant') })),
    )
    if (index < 0) return []
    const target = elements[index]
    const menu = target.getAttribute('data-tour-variant') === 'menu'
    return [{ ...step, target, text: menu && step.menuBody ? step.menuBody : step.body }]
  })
}
