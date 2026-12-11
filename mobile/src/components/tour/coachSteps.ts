// The Home coach marks: the web product tour (docs/specs/product-tour.md) as a short native sequence. A step
// whose target isn't on screen is left out, so the count follows the steps that run.
import { type HomeSuggestion, type MessageKey } from '../../shared'

export type CoachTarget = 'suggestion' | 'stars' | 'achievements' | 'explore'

export type CoachStep = {
  target: CoachTarget
  titleKey: MessageKey
  bodyKey: MessageKey
  /** Where the bubble sits so it doesn't cover its target: the card is high on Home, the links and tab bar low. */
  bubble: 'top' | 'bottom'
}

const STEPS: readonly CoachStep[] = [
  { target: 'suggestion', titleKey: 'tour.suggestion.title', bodyKey: 'tour.suggestion.body', bubble: 'bottom' },
  { target: 'stars', titleKey: 'tour.stars.title', bodyKey: 'tour.stars.body', bubble: 'bottom' },
  // The Achievements tab, in the tab bar: the text names it instead of pointing at it.
  { target: 'achievements', titleKey: 'tour.achievements.title', bodyKey: 'mobile.tour.achievementsBody', bubble: 'top' },
  { target: 'explore', titleKey: 'tour.explore.title', bodyKey: 'mobile.tour.exploreBody', bubble: 'top' },
]

/** The steps for what Home shows: no card steps without a suggestion, no stars step once it's finished. */
export function homeCoachSteps(suggestion: HomeSuggestion | null): CoachStep[] {
  const onScreen: Record<CoachTarget, boolean> = {
    suggestion: suggestion !== null,
    stars: suggestion !== null && suggestion.status !== 'finished',
    achievements: true,
    explore: true,
  }
  return STEPS.filter((step) => onScreen[step.target])
}
