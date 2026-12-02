// What each button on an AI lesson's work area does to the state (docs/specs/ai-basics.md, 4). Pure: the page saves
// the new state, and `aiRules` decides errors, progress and "done".
import {
  type AiActivity,
  type AiNextWordState,
  type AiPixelsState,
  type AiSequenceState,
  type AiSortState,
  type AiState,
  type AiTrainState,
} from '../../api/types'
import { MAX_AI_TRIES } from './aiRules'

/** Keeps the latest tries only, so a long attempt stays within what the server takes. */
const lastTries = <T>(tries: T[]): T[] => tries.slice(-MAX_AI_TRIES)

// --- Sort ---

export function placeCard(state: AiSortState, card: string, bin: string): AiSortState {
  return { ...state, placed: [...state.placed.filter((p) => p.card !== card), { card, bin }] }
}

export function takeOut(state: AiSortState, card: string): AiSortState {
  return { ...state, placed: state.placed.filter((p) => p.card !== card) }
}

// --- Train ---

export function toggleExample(state: AiTrainState, id: string): AiTrainState {
  const training = state.training.includes(id) ? state.training.filter((e) => e !== id) : [...state.training, id]
  return { ...state, training }
}

/** "Test it": the training set as it is now. Nothing to test with an empty set. */
export function testNow(state: AiTrainState): AiTrainState {
  return state.training.length === 0 ? state : { ...state, tests: lastTries([...state.tests, [...state.training]]) }
}

// --- Sequence ---

export function addStep(state: AiSequenceState, id: string): AiSequenceState {
  return state.program.includes(id) ? state : { ...state, program: [...state.program, id] }
}

export function removeStep(state: AiSequenceState, index: number): AiSequenceState {
  return { ...state, program: state.program.filter((_, i) => i !== index) }
}

/** Moves the step at `index` one place up (-1) or down (+1); nothing past either end. */
export function moveStep(state: AiSequenceState, index: number, by: -1 | 1): AiSequenceState {
  const to = index + by
  if (index < 0 || to < 0 || index >= state.program.length || to >= state.program.length) return state
  const program = [...state.program]
  const [step] = program.splice(index, 1)
  program.splice(to, 0, step as string)
  return { ...state, program }
}

export function runNow(state: AiSequenceState): AiSequenceState {
  return state.program.length === 0 ? state : { ...state, runs: lastTries([...state.runs, [...state.program]]) }
}

// --- Pixels ---

export function flipCell(state: AiPixelsState, index: number): AiPixelsState {
  if (index < 0 || index >= state.grid.length) return state
  const cell = state.grid[index] === '1' ? '0' : '1'
  return { ...state, grid: `${state.grid.slice(0, index)}${cell}${state.grid.slice(index + 1)}` }
}

export function checkNow(state: AiPixelsState): AiPixelsState {
  return { ...state, checks: lastTries([...state.checks, state.grid]) }
}

// --- Next word ---

export function chooseWord(state: AiNextWordState, sentence: string, word: string): AiNextWordState {
  const sentences = state.sentences.some((s) => s.sentence === sentence)
    ? state.sentences.map((s) => (s.sentence === sentence ? { ...s, words: [...s.words, word] } : s))
    : [...state.sentences, { sentence, words: [word] }]
  return { ...state, sentences }
}

export function clearSentence(state: AiNextWordState, sentence: string): AiNextWordState {
  return { ...state, sentences: state.sentences.map((s) => (s.sentence === sentence ? { ...s, words: [] } : s)) }
}

// --- The guess ---

const wordCount = (state: AiNextWordState) => state.sentences.reduce((sum, s) => sum + s.words.length, 0)

/**
 * Whether going from `before` to `after` is the lesson's key moment, which the guess comes before (4): the last
 * card, the first Test it, the first Run, the first Check, the last word.
 */
export function isKeyMoment(before: AiState, after: AiState, activity: AiActivity): boolean {
  if (before.mode !== after.mode) return false
  switch (activity.mode) {
    case 'sort': {
      const cards = activity.cards.length
      return (before as AiSortState).placed.length < cards && (after as AiSortState).placed.length === cards
    }
    case 'train':
      return (before as AiTrainState).tests.length === 0 && (after as AiTrainState).tests.length > 0
    case 'sequence':
      return (before as AiSequenceState).runs.length === 0 && (after as AiSequenceState).runs.length > 0
    case 'pixels':
      return (before as AiPixelsState).checks.length === 0 && (after as AiPixelsState).checks.length > 0
    case 'next-word': {
      const total = activity.sentences.reduce((sum, s) => sum + s.length, 0)
      return wordCount(before as AiNextWordState) < total && wordCount(after as AiNextWordState) === total
    }
  }
}
