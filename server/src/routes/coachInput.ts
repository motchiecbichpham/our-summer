// Validates the body of the coach route. Devices and the goal index are checked against the case in coach/context.ts.
import { type ContentLang } from '../types/caseStudy.js'
import { COACH_RULES, type CoachRequest, type CoachRule, type HintLevel } from '../types/coach.js'
import { parseFact } from './simulationInput.js'

type Parsed<T> = { ok: true; value: T } | { ok: false; error: string }

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/
const MESSAGE_ID = /^c_[a-z0-9]{4,16}$/
const LANGS: readonly ContentLang[] = ['en', 'fr', 'vi']

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const intIn = (v: unknown, min: number, max: number): v is number =>
  typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max

export function parseCoach(body: unknown): Parsed<CoachRequest> {
  if (!isRecord(body)) return { ok: false, error: 'Expected an object' }
  const { lang, attempt, rule, level, goalIndex, device, tried, progress, recent } = body
  if (typeof lang !== 'string' || !LANGS.includes(lang as ContentLang)) return { ok: false, error: 'lang must be en, fr or vi' }
  if (!intIn(attempt, 1, 32767)) return { ok: false, error: 'attempt must be an integer ≥ 1' }
  if (typeof rule !== 'string' || !(COACH_RULES as readonly string[]).includes(rule)) return { ok: false, error: 'Unknown rule' }
  if (!intIn(level, 1, 3)) return { ok: false, error: 'level must be 1, 2 or 3' }
  if (level === 3 && rule !== 'asked') return { ok: false, error: 'Level 3 is only for asked hints' }
  if (goalIndex !== null && !intIn(goalIndex, 0, 199)) return { ok: false, error: 'goalIndex must be null or an index' }
  if (device !== null && (typeof device !== 'string' || !SLUG.test(device) || device.length > 60)) {
    return { ok: false, error: 'device must be null or a slug' }
  }
  const triedFact = tried === null || tried === undefined ? null : parseFact(tried)
  if (tried !== null && tried !== undefined && !triedFact) return { ok: false, error: 'Invalid tried fact' }
  if (
    !isRecord(progress) ||
    !intIn(progress.total, 0, 200) ||
    !intIn(progress.done, 0, progress.total) ||
    !intIn(progress.errors, 0, 200)
  ) {
    return { ok: false, error: 'progress must be { done, total, errors }' }
  }
  if (!Array.isArray(recent) || recent.length > 3 || !recent.every((id) => typeof id === 'string' && MESSAGE_ID.test(id))) {
    return { ok: false, error: 'recent must be up to 3 message ids' }
  }
  return {
    ok: true,
    value: {
      lang: lang as ContentLang,
      attempt,
      rule: rule as CoachRule,
      level: level as HintLevel,
      goalIndex,
      device,
      tried: triedFact,
      progress: { done: progress.done, total: progress.total, errors: progress.errors },
      recent: recent as string[],
    },
  }
}

/** `{ "coachEnabled": boolean }` */
export function parseCoachSetting(body: unknown): Parsed<boolean> {
  if (!isRecord(body) || typeof body.coachEnabled !== 'boolean') return { ok: false, error: 'coachEnabled must be true or false' }
  return { ok: true, value: body.coachEnabled }
}
