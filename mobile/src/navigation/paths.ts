// In-app paths of the mobile app. The Learn tab's screens sit under /learn and keep the web's path shapes below it
// (client/src/lib/paths.ts): /learn/chemistry-lab/:slug is the web's /chemistry-lab/:slug.
import { AI_BASICS_PATH, suggestionPath, type HomeSuggestion } from '../shared'

export const LEARN_PATH = '/learn'

/** A web path (`/chemistry-lab/...`) on the Learn tab's stack. */
export const learnPath = (webPath: string): string => `${LEARN_PATH}${webPath}`

export const LIFE_SCIENCE_PATH = learnPath('/life-science')
export const CHEMISTRY_LAB_PATH = learnPath('/chemistry-lab')
export const AI_BASICS_LEARN_PATH = learnPath(AI_BASICS_PATH)

/** Where Home's suggestion leads: its practice page, which creates the progress row (the activation). */
export const homeSuggestionPath = (suggestion: HomeSuggestion): string => learnPath(suggestionPath(suggestion))
