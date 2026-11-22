// One coach message: checks the case and the limits, builds the prompt, calls the model and checks the words.
// See docs/specs/practice-coach.md.
import { hit, retryAfter } from '../auth/rateLimit.js'
import { getCoachCase } from '../db/coach.js'
import { RULE_KIND, type CoachReply, type CoachRequest } from '../types/coach.js'
import { checkDraft } from './check.js'
import { buildSituation } from './context.js'
import { coachModel, lastCall, writeCoachText } from './llm.js'
import { caseBlock, situationMessage, SYSTEM_PROMPT } from './prompt.js'
import { recall, remember } from './recent.js'

export type CoachResult =
  | { kind: 'ok'; reply: CoachReply }
  | { kind: 'invalid'; error: string }
  | { kind: 'stale' }
  | { kind: 'not-found' }
  | { kind: 'not-started' }

const TEMPLATE: CoachReply = { source: 'template' }

/** Logs one call without any text: rule, level, latency, tokens, and why a template was used. */
function logCall(fields: Record<string, string | number | boolean | null>) {
  console.info('coach', JSON.stringify(fields))
}

export async function coachMessage(userId: number, slug: string, req: CoachRequest): Promise<CoachResult> {
  const found = await getCoachCase(userId, slug, req.lang)
  if (found.kind !== 'ok') return found
  if (found.attempt !== req.attempt) return { kind: 'stale' }

  const built = buildSituation(req, found.caseStudy)
  if (!built.ok) return { kind: 'invalid', error: built.error }

  // Off, cheers, and no model configured: the client's own templates.
  if (!found.coachEnabled || RULE_KIND[req.rule] === 'cheer' || !coachModel()) return { kind: 'ok', reply: TEMPLATE }

  const attemptKey = `${userId}:${slug}:${req.attempt}`
  const limited =
    retryAfter('coachUser', String(userId)) > 0 ||
    retryAfter('coachAttempt', attemptKey) > 0 ||
    retryAfter('coachGlobal', 'all') > 0
  const base = { user: userId, slug, rule: req.rule, level: req.level, lang: req.lang }
  if (limited) {
    logCall({ ...base, template: 'limit' })
    return { kind: 'ok', reply: TEMPLATE }
  }
  hit('coachUser', String(userId))
  hit('coachAttempt', attemptKey)
  hit('coachGlobal', 'all')

  const started = Date.now()
  const raw = await writeCoachText({
    system: SYSTEM_PROMPT,
    caseBlock: caseBlock(found.caseStudy, req.lang),
    situation: situationMessage(built.situation, recall(userId, req.recent)),
  })
  const usage = lastCall.usage
  const stats = {
    ...base,
    ms: Date.now() - started,
    input: usage?.input ?? null,
    output: usage?.output ?? null,
    cacheRead: usage?.cacheRead ?? null,
  }
  if (raw === null) {
    logCall({ ...stats, template: 'no-answer' })
    return { kind: 'ok', reply: TEMPLATE }
  }
  const checked = checkDraft(raw, req.lang, built.situation.allowed)
  if (!checked.ok) {
    logCall({ ...stats, template: `check:${checked.reason}` })
    return { kind: 'ok', reply: TEMPLATE }
  }
  logCall({ ...stats, template: false })
  const id = remember(userId, checked.draft.text)
  return { kind: 'ok', reply: { id, source: 'llm', text: checked.draft.text, pose: checked.draft.pose } }
}
