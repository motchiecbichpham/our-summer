// In-app paths of the mobile app. The Learn tab's stack is a route group, so its screens keep the web's paths
// (client/src/lib/paths.ts): deep links and the web share one shape. Only Home has a mobile path, /learn.
export const LEARN_PATH = '/learn'

// The web has no helper for the list pages; these are its routes.
export const LIFE_SCIENCE_PATH = '/life-science'
export const LIFE_EXERCISES_PATH = '/life-science/exercises'
export const CHEMISTRY_LAB_PATH = '/chemistry-lab'

// The Practice tab (docs/specs/practice.md).
export const PRACTICE_PATH = '/practice'

// Case studies and the Device Hub (read-only; the web's /case-studies and /device-hub).
export const CASE_STUDIES_PATH = '/case-studies'
export const DEVICE_HUB_PATH = '/device-hub'

// The Toy box tab, and the week's progress behind its link (docs/specs/mobile-achievements.md).
export const ACHIEVEMENTS_PATH = '/achievements'
export const WEEK_PATH = '/week'

// The Me tab, where the student edits their info and language.
export const PROFILE_PATH = '/profile'
