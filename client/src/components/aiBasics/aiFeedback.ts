// The one-line feedback after a move on an AI lesson's work area (docs/specs/ai-basics.md, 4: "✕ / ! / ✓ one line").
// Pure: it returns a message key and its values, and the page translates it.
import {
  type AiActivity,
  type AiNextWordState,
  type AiSequenceState,
  type AiSortState,
  type AiState,
  type AiStoryState,
  type AiTrainState,
} from '../../api/types'
import { type MessageKey } from '../../i18n/messages'
import { choiceOf, runProgram, scoreOf } from './aiRules'

export type AiFeedback = { tone: 'error' | 'warn' | 'ok'; key: MessageKey; values: Record<string, string | number> }

const last = <T>(list: readonly T[]): T | undefined => list[list.length - 1]

/** What `after` adds over `before` that deserves a line: a card placed, a test, a run, a sentence done, a choice made. */
export function aiFeedback(before: AiState, after: AiState, activity: AiActivity): AiFeedback | null {
  if (before.mode !== after.mode || after.mode !== activity.mode) return null
  switch (activity.mode) {
    case 'sort': {
      const had = new Set((before as AiSortState).placed.map((p) => `${p.card}:${p.bin}`))
      const placed = (after as AiSortState).placed.find((p) => !had.has(`${p.card}:${p.bin}`))
      const card = activity.cards.find((c) => c.id === placed?.card)
      if (!placed || !card) return null
      return card.bin === placed.bin
        ? { tone: 'ok', key: 'ai.fb.sortRight', values: { card: card.label } }
        : { tone: 'error', key: 'ai.fb.sortWrong', values: { why: card.why } }
    }
    case 'train': {
      const tests = (after as AiTrainState).tests
      if (tests.length === (before as AiTrainState).tests.length) return null
      const set = last(tests)
      if (!set) return null
      const n = scoreOf(set, activity)
      const values = { n, total: activity.tests.length, target: activity.target }
      return n >= activity.target ? { tone: 'ok', key: 'ai.fb.trainDone', values } : { tone: 'warn', key: 'ai.fb.trainScore', values }
    }
    case 'sequence': {
      const runs = (after as AiSequenceState).runs
      if (runs.length === (before as AiSequenceState).runs.length) return null
      const program = last(runs)
      if (!program) return null
      const run = runProgram(program, activity)
      if (run.ok) return { tone: 'ok', key: 'ai.fb.runOk', values: { message: run.message } }
      return run.stoppedAt
        ? { tone: 'error', key: 'ai.fb.runStopped', values: { message: run.message } }
        : { tone: 'warn', key: 'ai.fb.runShort', values: { message: run.message } }
    }
    case 'next-word': {
      const length = (s: AiNextWordState, id: string) => s.sentences.find((x) => x.sentence === id)?.words.length ?? 0
      const finished = activity.sentences.find(
        (s) => length(before as AiNextWordState, s.id) < s.length && length(after as AiNextWordState, s.id) === s.length,
      )
      return finished ? { tone: 'ok', key: 'ai.fb.sentenceDone', values: {} } : null
    }
    case 'story': {
      const picks = (after as AiStoryState).picks
      const pick = last(picks)
      if (!pick || picks.length === (before as AiStoryState).picks.length) return null
      const choice = choiceOf(activity, pick)
      if (!choice) return null
      // Where the choice leads is under it on the board.
      return choice.good ? { tone: 'ok', key: 'ai.fb.storyGood', values: {} } : { tone: 'warn', key: 'ai.fb.storyTry', values: {} }
    }
  }
}
