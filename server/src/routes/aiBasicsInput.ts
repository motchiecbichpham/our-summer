// The request bodies of AI Basics (docs/specs/ai-basics.md, "API contracts"). This checks shapes only: whether the
// ids belong to the lesson is checked against its activity when saving (`stateProblem`).
import { MAX_AI_TRIES } from '../ai/check.js'
import { type AiStateInput } from '../db/aiPractice.js'
import { type AiState } from '../types/aiBasics.js'
import { MAX_SECONDS } from './labPracticeInput.js'
import { SLUG } from './shared/params.js'

type Parsed<T> = { ok: true; value: T } | { ok: false; field: string; error: string }

export const MAX_STATE_BYTES = 16 * 1024
const MAX_IDS = 60

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const isId = (v: unknown): v is string => typeof v === 'string' && v.length <= 60 && SLUG.test(v)
const intIn = (v: unknown, min: number, max: number): v is number =>
  typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max
const fail = (field: string, error: string): { ok: false; field: string; error: string } => ({ ok: false, field, error })

const ids = (v: unknown): string[] | null =>
  Array.isArray(v) && v.length <= MAX_IDS && v.every(isId) ? (v as string[]) : null

const idLists = (v: unknown): string[][] | null => {
  if (!Array.isArray(v) || v.length > MAX_AI_TRIES) return null
  const lists = v.map(ids)
  return lists.every((l) => l !== null) ? (lists as string[][]) : null
}

/** One state's shape, by its mode; null when it is not a state. */
export function parseAiState(v: unknown): AiState | null {
  if (!isRecord(v)) return null
  switch (v.mode) {
    case 'sort': {
      if (!Array.isArray(v.placed) || v.placed.length > MAX_IDS) return null
      const placed = v.placed.map((p) => (isRecord(p) && isId(p.card) && isId(p.bin) ? { card: p.card, bin: p.bin } : null))
      return placed.every((p) => p !== null) ? { mode: 'sort', placed: placed as { card: string; bin: string }[] } : null
    }
    case 'train': {
      const training = ids(v.training)
      const tests = idLists(v.tests)
      return training && tests ? { mode: 'train', training, tests } : null
    }
    case 'sequence': {
      const program = ids(v.program)
      const runs = idLists(v.runs)
      return program && runs ? { mode: 'sequence', program, runs } : null
    }
    case 'next-word': {
      if (!Array.isArray(v.sentences) || v.sentences.length > MAX_IDS) return null
      const sentences = v.sentences.map((s) => {
        const words = isRecord(s) ? ids(s.words) : null
        return isRecord(s) && isId(s.sentence) && words ? { sentence: s.sentence, words } : null
      })
      return sentences.every((s) => s !== null)
        ? { mode: 'next-word', sentences: sentences as { sentence: string; words: string[] }[] }
        : null
    }
    case 'story': {
      if (!Array.isArray(v.picks) || v.picks.length > MAX_IDS) return null
      const picks = v.picks.map((p) => (isRecord(p) && isId(p.scene) && isId(p.choice) ? { scene: p.scene, choice: p.choice } : null))
      return picks.every((p) => p !== null) ? { mode: 'story', picks: picks as { scene: string; choice: string }[] } : null
    }
    default:
      return null
  }
}

export function parseStateSave(body: unknown): Parsed<AiStateInput> {
  if (!isRecord(body)) return fail('body', 'Expected an object')
  if (!intIn(body.stateVersion, 0, 2 ** 31 - 1)) return fail('stateVersion', 'stateVersion must be an integer ≥ 0')
  if (!intIn(body.seconds, 0, MAX_SECONDS)) return fail('seconds', `seconds must be an integer from 0 to ${MAX_SECONDS}`)
  if (Buffer.byteLength(JSON.stringify(body.state ?? null)) > MAX_STATE_BYTES) return fail('state', 'The state is too large')
  const state = parseAiState(body.state)
  if (!state) return fail('state', 'Invalid state')
  return { ok: true, value: { stateVersion: body.stateVersion, state, seconds: body.seconds } }
}

export function parseAiWhatIf(body: unknown): Parsed<{ guessOptionId: string }> {
  if (!isRecord(body)) return fail('body', 'Expected an object')
  if (!isId(body.guessOptionId)) return fail('guessOptionId', 'guessOptionId must be an option id')
  return { ok: true, value: { guessOptionId: body.guessOptionId } }
}

export function parsePracticeAnswer(body: unknown): Parsed<{ itemId: string; optionId: string }> {
  if (!isRecord(body)) return fail('body', 'Expected an object')
  if (!isId(body.itemId)) return fail('itemId', 'itemId must be a question id')
  if (!isId(body.optionId)) return fail('optionId', 'optionId must be an option id')
  return { ok: true, value: { itemId: body.itemId, optionId: body.optionId } }
}
