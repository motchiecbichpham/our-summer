// The one door from the mobile app into client/src: mobile code imports shared code from here, never from
// `@shared/*` directly. Every module below is pure TypeScript (no React, DOM or three.js); portability.test.ts
// checks the allow-list and walks each module's imports. The rule modules are namespaced because their helpers
// share names (`isDone`, `occupantOf`, `Outcome`).
export * from '@shared/api/types'
export * from '@shared/api/errors'
export * from '@shared/i18n/messages'
export * from '@shared/i18n/languages'
export * as boardRules from '@shared/components/simulation/simulation'
export * as kitSlugs from '@shared/three/kitSlugs'
export * as labRules from '@shared/components/lab/practice/labBench'
export * as aiRules from '@shared/components/aiBasics/aiRules'
export * from '@shared/auth/signInForm'
export * from '@shared/lib/pagination'
export * from '@shared/lib/paths'
export * from '@shared/lib/ageGroups'
export * from '@shared/lib/homeSuggestion'
export * from '@shared/lib/labText'
export * from '@shared/lib/recallRules'
export * from '@shared/components/stars/starRules'
export * from '@shared/lib/safeNext'
export * from '@shared/auth/authErrorView'
