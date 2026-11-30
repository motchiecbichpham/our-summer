// The request bodies of the lab learning loop (docs/specs/lab-learning-loop.md, "API contracts"). Whether an id
// belongs to the experiment is checked against its content when saving.
import { type LabFact } from '../types/labPractice.js'
import { type RecallAnswer, type RecallRound } from '../types/learning.js'
import { MAX_BENCH_BYTES, MAX_LAB_FACTS, parseLabFact } from './labPracticeInput.js'
import { SLUG } from './shared/params.js'

type Parsed<T> = { ok: true; value: T } | { ok: false; field: string; error: string }

const MAX_ATTEMPT = 32_767
const MAX_ANSWERS = 10

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const isId = (v: unknown): v is string => typeof v === 'string' && v.length <= 60 && SLUG.test(v)
const fail = (field: string, error: string): { ok: false; field: string; error: string } => ({ ok: false, field, error })

export function parsePrediction(body: unknown): Parsed<{ optionId: string; attempt: number | null }> {
  if (!isRecord(body)) return fail('body', 'Expected an object')
  if (!isId(body.optionId)) return fail('optionId', 'optionId must be an option id')
  const attempt = body.attempt ?? null
  if (attempt !== null && !(typeof attempt === 'number' && Number.isInteger(attempt) && attempt >= 1 && attempt <= MAX_ATTEMPT)) {
    return fail('attempt', 'attempt must be a lab attempt number')
  }
  return { ok: true, value: { optionId: body.optionId, attempt } }
}

export function parseRecall(body: unknown): Parsed<{ round: RecallRound; answers: RecallAnswer[] }> {
  if (!isRecord(body)) return fail('body', 'Expected an object')
  if (body.round !== 1 && body.round !== 2 && body.round !== 3) return fail('round', 'round must be 1, 2 or 3')
  if (!Array.isArray(body.answers) || body.answers.length === 0 || body.answers.length > MAX_ANSWERS) {
    return fail('answers', 'answers must be a list of answers')
  }
  const answers: RecallAnswer[] = []
  for (const a of body.answers) {
    if (!isRecord(a) || !isId(a.questionId) || !isId(a.optionId)) return fail('answers', 'Each answer needs a questionId and an optionId')
    answers.push({ questionId: a.questionId, optionId: a.optionId })
  }
  return { ok: true, value: { round: body.round, answers } }
}

export function parseWhatIf(body: unknown): Parsed<{ guessOptionId: string; bench: LabFact[] }> {
  if (!isRecord(body)) return fail('body', 'Expected an object')
  if (!isId(body.guessOptionId)) return fail('guessOptionId', 'guessOptionId must be an option id')
  if (!Array.isArray(body.bench) || body.bench.length > MAX_LAB_FACTS) return fail('bench', `bench must be at most ${MAX_LAB_FACTS} facts`)
  if (Buffer.byteLength(JSON.stringify(body.bench)) > MAX_BENCH_BYTES) return fail('bench', 'The bench is too large')
  const bench: LabFact[] = []
  for (const item of body.bench) {
    const fact = parseLabFact(item)
    if (!fact) return fail('bench', 'Invalid fact')
    bench.push(fact)
  }
  return { ok: true, value: { guessOptionId: body.guessOptionId, bench } }
}
