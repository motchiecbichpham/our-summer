// Checks on the model's output before it reaches a student. A failure means the template is used.
// See docs/specs/practice-coach.md, "Checks on the output".
import { type ContentLang } from '../types/caseStudy.js'
import { COACH_POSES, type CoachPose } from '../types/coach.js'
import { type Placeholder } from './context.js'
import { MAX_TEXT } from './prompt.js'

export type CoachDraft = { text: string; pose: CoachPose }
export type CheckResult = { ok: true; draft: CoachDraft } | { ok: false; reason: string }

// Vietnamese letters that French and English never use.
const VIETNAMESE = /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i

export function checkDraft(raw: unknown, lang: ContentLang, allowed: readonly Placeholder[]): CheckResult {
  if (typeof raw !== 'object' || raw === null) return { ok: false, reason: 'not-object' }
  const { text, pose } = raw as Record<string, unknown>
  if (typeof text !== 'string') return { ok: false, reason: 'no-text' }
  if (typeof pose !== 'string' || !(COACH_POSES as readonly string[]).includes(pose)) return { ok: false, reason: 'bad-pose' }
  const clean = text.trim()
  if (clean.length === 0 || clean.length > MAX_TEXT) return { ok: false, reason: 'length' }
  if (/[\r\n]/.test(clean)) return { ok: false, reason: 'line-break' }
  if (/https?:|www\.|[*#`_]{1}/i.test(clean)) return { ok: false, reason: 'markup-or-link' }
  // Only the placeholders this level allows: the answer can't leak through one.
  for (const m of clean.matchAll(/\{([^}]*)\}/g)) {
    if (!allowed.includes(m[1] as Placeholder)) return { ok: false, reason: 'placeholder' }
  }
  if (/[{}]/.test(clean.replace(/\{[a-z]+\}/g, ''))) return { ok: false, reason: 'brace' }
  const words = clean.replace(/\{[a-z]+\}/g, '')
  if (lang === 'vi' && words.length > 30 && !VIETNAMESE.test(words)) return { ok: false, reason: 'language' }
  if (lang !== 'vi' && VIETNAMESE.test(words)) return { ok: false, reason: 'language' }
  return { ok: true, draft: { text: clean, pose: pose as CoachPose } }
}
