// One sitting of AI Basics practice (docs/specs/ai-basics.md, "Practice"): the questions in order, and a missed one
// once more at the end. Pure, so the web and the mobile app share it.
import { type AiPracticeItem } from '../api/types'

export type AiPracticeRun = {
  /** Questions of the set, without the ones that came back. */
  total: number
  queue: AiPracticeItem[]
  at: number
  /** Questions answered right the first time. */
  firstTry: number
}

export const startPracticeRun = (items: readonly AiPracticeItem[]): AiPracticeRun => ({ total: items.length, queue: [...items], at: 0, firstTry: 0 })

export const currentItem = (run: AiPracticeRun): AiPracticeItem | null => run.queue[run.at] ?? null

/** Whether the question on screen has come back after a miss. */
export const isReturning = (run: AiPracticeRun): boolean => run.at >= run.total

/** Moves on after an answer: a question missed the first time joins the end of the queue. */
export function nextPracticeItem(run: AiPracticeRun, correct: boolean): AiPracticeRun {
  const item = currentItem(run)
  if (!item) return run
  const first = !isReturning(run)
  return {
    ...run,
    at: run.at + 1,
    firstTry: run.firstTry + (first && correct ? 1 : 0),
    queue: first && !correct ? [...run.queue, item] : run.queue,
  }
}
