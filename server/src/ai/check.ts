// The AI Basics activity rules (docs/specs/ai-basics.md, FR-3, FR-4, BR-1, BR-2). Pure: the db layer stores what
// the student did, these decide errors, mistakes and "done". client/src/components/aiBasics/aiRules.ts mirrors them;
// aiRules.contract.test.ts runs both on the shared fixtures (ai/fixtures.ts) and checks they agree.
import {
  type AiActivity,
  type AiNextWordActivity,
  type AiNextWordState,
  type AiPixelsActivity,
  type AiPixelsState,
  type AiReplayQuestion,
  type AiSequenceActivity,
  type AiSequenceState,
  type AiSortActivity,
  type AiSortState,
  type AiState,
  type AiTrainActivity,
  type AiTrainState,
  type RecallMark,
} from '../types/aiBasics.js'
import { type RecallAnswer } from '../types/learning.js'

/** The most presses of Test it, Run or Check one attempt keeps. */
export const MAX_AI_TRIES = 50

// --- Train: the nearest-example rule (FR-4) ---

const distance = (a: readonly number[], b: readonly number[]): number =>
  a.reduce((sum, value, i) => sum + (value - (b[i] ?? 0)) ** 2, 0)

export type AiLabel = { label: string; confidence: number }

/**
 * The class of the training example nearest to `features` (the first one on a tie), and how sure the machine is: the
 * share of the distance to the nearest other class (100 when it knows no other class).
 */
export function classify(training: readonly string[], features: readonly number[], activity: AiTrainActivity): AiLabel | null {
  const examples = training.flatMap((id) => activity.examples.filter((e) => e.id === id))
  let nearest: { label: string; d: number } | null = null
  for (const e of examples) {
    const d = distance(features, e.features)
    if (!nearest || d < nearest.d) nearest = { label: e.answer, d }
  }
  if (!nearest) return null
  const others = examples.filter((e) => e.answer !== nearest.label).map((e) => distance(features, e.features))
  if (others.length === 0) return { label: nearest.label, confidence: 100 }
  const same = Math.sqrt(nearest.d)
  const other = Math.sqrt(Math.min(...others))
  const confidence = same + other === 0 ? 50 : Math.round((100 * other) / (same + other))
  return { label: nearest.label, confidence }
}

export type AiTestResult = { id: string; label: string | null; confidence: number; correct: boolean }

export function testResults(training: readonly string[], activity: AiTrainActivity): AiTestResult[] {
  return activity.tests.map((t) => {
    const guess = classify(training, t.features, activity)
    return { id: t.id, label: guess?.label ?? null, confidence: guess?.confidence ?? 0, correct: guess?.label === t.answer }
  })
}

export const scoreOf = (training: readonly string[], activity: AiTrainActivity): number =>
  testResults(training, activity).filter((r) => r.correct).length

// --- Sequence: the robot plays the program literally ---

export type AiRun = {
  /** How many steps played before the robot stopped (all of them on success). */
  played: number
  /** The step it stopped at (null: it played every step). */
  stoppedAt: string | null
  /** The robot's line: a step's `fail`, `unfinished` or `success`. */
  message: string
  ok: boolean
}

export function runProgram(program: readonly string[], activity: AiSequenceActivity): AiRun {
  const done = new Set<string>()
  for (const [i, id] of program.entries()) {
    const step = activity.steps.find((s) => s.id === id)
    if (!step) return { played: i, stoppedAt: id, message: '', ok: false }
    if (step.needs.some((n) => !done.has(n))) return { played: i, stoppedAt: id, message: step.fail, ok: false }
    done.add(id)
  }
  const ok = activity.goal.every((g) => done.has(g))
  return { played: program.length, stoppedAt: null, message: ok ? activity.success : activity.unfinished, ok }
}

// --- Next word ---

/** The machine's options after `word`, most likely first (none for a word without a row). */
export const nextWords = (activity: AiNextWordActivity, word: string) =>
  activity.table.find((row) => row.word === word)?.next ?? []

/** The least likely option: the last one with the lowest percent. */
export function leastLikely(activity: AiNextWordActivity, word: string): string | null {
  const options = nextWords(activity, word)
  let least: (typeof options)[number] | null = null
  for (const o of options) if (!least || o.percent <= least.percent) least = o
  return least?.word ?? null
}

const lastWord = (start: string, words: readonly string[]) => (words.length > 0 ? words[words.length - 1] : start)

// --- One mode at a time ---

export function initialState(activity: AiActivity): AiState {
  switch (activity.mode) {
    case 'sort':
      return { mode: 'sort', placed: [] }
    case 'train':
      return { mode: 'train', training: [...activity.start], tests: [] }
    case 'sequence':
      return { mode: 'sequence', program: [], runs: [] }
    case 'pixels':
      return { mode: 'pixels', grid: '0'.repeat(activity.width * activity.height), checks: [] }
    case 'next-word':
      return { mode: 'next-word', sentences: activity.sentences.map((s) => ({ sentence: s.id, words: [] })) }
  }
}

const repeats = (ids: readonly string[]) => new Set(ids).size !== ids.length

function sortProblem(state: AiSortState, activity: AiSortActivity): string | null {
  const cards = new Set(activity.cards.map((c) => c.id))
  const bins = new Set(activity.bins.map((b) => b.id))
  if (repeats(state.placed.map((p) => p.card))) return 'A card is placed twice'
  for (const p of state.placed) {
    if (!cards.has(p.card)) return `Unknown card: ${p.card}`
    if (!bins.has(p.bin)) return `Unknown bin: ${p.bin}`
  }
  return null
}

function trainProblem(state: AiTrainState, activity: AiTrainActivity): string | null {
  const examples = new Set(activity.examples.map((e) => e.id))
  for (const set of [state.training, ...state.tests]) {
    if (repeats(set)) return 'An example is in the training set twice'
    const unknown = set.find((id) => !examples.has(id))
    if (unknown) return `Unknown example: ${unknown}`
  }
  if (state.tests.some((set) => set.length === 0)) return 'A test needs at least 1 example'
  return state.tests.length > MAX_AI_TRIES ? `At most ${MAX_AI_TRIES} tests` : null
}

function sequenceProblem(state: AiSequenceState, activity: AiSequenceActivity): string | null {
  const steps = new Set(activity.steps.map((s) => s.id))
  for (const program of [state.program, ...state.runs]) {
    if (repeats(program)) return 'A step is in the program twice'
    const unknown = program.find((id) => !steps.has(id))
    if (unknown) return `Unknown step: ${unknown}`
  }
  if (state.runs.some((run) => run.length === 0)) return 'A run needs at least 1 step'
  return state.runs.length > MAX_AI_TRIES ? `At most ${MAX_AI_TRIES} runs` : null
}

function pixelsProblem(state: AiPixelsState, activity: AiPixelsActivity): string | null {
  const cells = activity.width * activity.height
  const valid = (grid: string) => grid.length === cells && /^[01]*$/.test(grid)
  if (!valid(state.grid) || !state.checks.every(valid)) return `A grid must be ${cells} cells of 0 or 1`
  return state.checks.length > MAX_AI_TRIES ? `At most ${MAX_AI_TRIES} checks` : null
}

function nextWordProblem(state: AiNextWordState, activity: AiNextWordActivity): string | null {
  if (repeats(state.sentences.map((s) => s.sentence))) return 'A sentence is listed twice'
  for (const s of state.sentences) {
    const sentence = activity.sentences.find((x) => x.id === s.sentence)
    if (!sentence) return `Unknown sentence: ${s.sentence}`
    if (s.words.length > sentence.length) return `Sentence ${sentence.id} has too many words`
    for (const [i, word] of s.words.entries()) {
      const before = lastWord(sentence.start, s.words.slice(0, i))
      if (!nextWords(activity, before).some((o) => o.word === word)) return `Not one of the machine's words: ${word}`
      if (sentence.kind === 'unlikely' && leastLikely(activity, before) !== word) {
        return `Sentence ${sentence.id} must use the least likely word`
      }
    }
  }
  return null
}

/** Why `state` can't be saved for `activity` (an unknown card, bin, step or cell…), or null when it can. */
export function stateProblem(state: AiState, activity: AiActivity): string | null {
  if (state.mode !== activity.mode) return `This lesson's mode is ${activity.mode}`
  switch (state.mode) {
    case 'sort':
      return sortProblem(state, activity as AiSortActivity)
    case 'train':
      return trainProblem(state, activity as AiTrainActivity)
    case 'sequence':
      return sequenceProblem(state, activity as AiSequenceActivity)
    case 'pixels':
      return pixelsProblem(state, activity as AiPixelsActivity)
    case 'next-word':
      return nextWordProblem(state, activity as AiNextWordActivity)
  }
}

/**
 * The state's errors, as keys (BR-1): a card in a wrong bin, a failed run, a check with wrong cells. Train and Next
 * word have none. A key that wasn't in the previous save is one new mistake.
 */
export function stateErrors(state: AiState, activity: AiActivity): string[] {
  switch (state.mode) {
    case 'sort': {
      const cards = (activity as AiSortActivity).cards
      return state.placed
        .filter((p) => cards.find((c) => c.id === p.card)?.bin !== p.bin)
        .map((p) => `sort:${p.card}:${p.bin}`)
    }
    case 'sequence':
      return state.runs.flatMap((run, i) => (runProgram(run, activity as AiSequenceActivity).ok ? [] : [`run:${i + 1}`]))
    case 'pixels': {
      const target = (activity as AiPixelsActivity).target
      return state.checks.flatMap((grid, i) => (grid === target ? [] : [`check:${i + 1}`]))
    }
    default:
      return []
  }
}

/** Error keys in `state` that `before` didn't have: each is one mistake. */
export function newMistakes(before: AiState, state: AiState, activity: AiActivity): number {
  const had = new Set(stateErrors(before, activity))
  return stateErrors(state, activity).filter((key) => !had.has(key)).length
}

export type AiProgressStep = { done: number; total: number }

/** How far the student is, for the mission bar. */
export function progressOf(state: AiState, activity: AiActivity): AiProgressStep {
  switch (state.mode) {
    case 'sort': {
      const a = activity as AiSortActivity
      const right = state.placed.filter((p) => a.cards.find((c) => c.id === p.card)?.bin === p.bin).length
      return { done: right, total: a.cards.length }
    }
    case 'train': {
      const a = activity as AiTrainActivity
      const last = state.tests[state.tests.length - 1]
      return { done: last ? Math.min(scoreOf(last, a), a.target) : 0, total: a.target }
    }
    case 'sequence': {
      const a = activity as AiSequenceActivity
      const last = state.runs[state.runs.length - 1]
      const played = last ? last.slice(0, runProgram(last, a).played) : []
      return { done: a.goal.filter((g) => played.includes(g)).length, total: a.goal.length }
    }
    case 'pixels': {
      const a = activity as AiPixelsActivity
      let rows = 0
      for (let r = 0; r < a.height; r++) {
        const at = r * a.width
        if (state.grid.slice(at, at + a.width) === a.target.slice(at, at + a.width)) rows++
      }
      return { done: rows, total: a.height }
    }
    case 'next-word': {
      const a = activity as AiNextWordActivity
      const words = state.sentences.reduce((sum, s) => sum + s.words.length, 0)
      return { done: words, total: a.sentences.reduce((sum, s) => sum + s.length, 0) }
    }
  }
}

/** Whether `state` finishes the lesson (BR-2). */
export function isDone(state: AiState, activity: AiActivity): boolean {
  if (stateProblem(state, activity)) return false
  switch (state.mode) {
    case 'sort': {
      const a = activity as AiSortActivity
      return state.placed.length === a.cards.length && stateErrors(state, a).length === 0
    }
    case 'train': {
      const a = activity as AiTrainActivity
      const last = state.tests[state.tests.length - 1]
      return !!last && scoreOf(last, a) >= a.target
    }
    case 'sequence': {
      const last = state.runs[state.runs.length - 1]
      return !!last && runProgram(last, activity as AiSequenceActivity).ok
    }
    case 'pixels':
      return state.checks[state.checks.length - 1] === (activity as AiPixelsActivity).target
    case 'next-word': {
      const a = activity as AiNextWordActivity
      return a.sentences.every((s) => state.sentences.find((x) => x.sentence === s.id)?.words.length === s.length)
    }
  }
}

// --- "Remember it?" answers (docs/specs/ai-lesson-recap.md, FR-4, FR-6) ---

/**
 * The mark of each recall answer: right when it names the question's answer. The server marks a due round with it; a
 * recap replay marks on the device with it, so both give the same results.
 */
export function recallMarks(questions: readonly AiReplayQuestion[], answers: readonly RecallAnswer[]): RecallMark[] {
  const given = new Map(answers.map((a) => [a.questionId, a.optionId]))
  return questions.map((q) => ({
    questionId: q.id,
    correct: given.get(q.id) === q.correctOptionId,
    correctOptionId: q.correctOptionId,
    why: q.why,
  }))
}
