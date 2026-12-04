// The AI Basics rules exist on both sides: the client shows results live, the server decides what it records. This
// runs the shared cases (server/src/ai/fixtures.ts) through both; they must agree.
import { describe, expect, it } from 'vitest'
import * as server from '../../../../server/src/ai/check'
import { AI_ACTIVITIES, AI_CASES } from '../../../../server/src/ai/fixtures'
import { AI_REPLAY } from '../../../../server/src/ai/recallFixtures'
import { type AiActivity, type AiTrainActivity } from '../../api/types'
import {
  initialState,
  isDone,
  leastLikely,
  newMistakes,
  progressOf,
  recallMarks,
  runProgram,
  stateErrors,
  stateProblem,
  testResults,
} from './aiRules'

const activityOf = (slug: string): AiActivity => {
  const activity = AI_ACTIVITIES[slug]
  if (!activity) throw new Error(`No activity for ${slug}`)
  return activity
}

describe('client and server AI rules', () => {
  it.each(AI_CASES)('agree on $slug: "$name"', ({ slug, state, problem, errors, done, progress }) => {
    const activity = activityOf(slug)
    expect(stateProblem(state, activity)).toEqual(server.stateProblem(state, activity))
    if (problem === null) expect(stateProblem(state, activity)).toBeNull()
    else expect(stateProblem(state, activity)).toContain(problem)
    expect(stateErrors(state, activity)).toEqual(server.stateErrors(state, activity))
    expect(stateErrors(state, activity)).toEqual(errors)
    expect(isDone(state, activity)).toBe(server.isDone(state, activity))
    expect(isDone(state, activity)).toBe(done)
    expect(progressOf(state, activity)).toEqual(server.progressOf(state, activity))
    expect(progressOf(state, activity)).toEqual(progress)
    const start = initialState(activity)
    expect(start).toEqual(server.initialState(activity))
    expect(newMistakes(start, state, activity)).toBe(server.newMistakes(start, state, activity))
  })

  it.each(Object.entries(AI_ACTIVITIES))('agree on the machine in %s', (_slug, activity) => {
    if (activity.mode === 'train') {
      const all = (activity as AiTrainActivity).examples.map((e) => e.id)
      for (const training of [activity.start, all, all.slice(0, 2)]) {
        expect(testResults(training, activity)).toEqual(server.testResults(training, activity))
      }
    }
    if (activity.mode === 'sequence') {
      const ids = activity.steps.map((s) => s.id)
      for (const program of [activity.goal, [...ids].reverse(), ids.slice(1)]) {
        expect(runProgram(program, activity)).toEqual(server.runProgram(program, activity))
      }
    }
    if (activity.mode === 'next-word') {
      for (const row of activity.table) expect(leastLikely(activity, row.word)).toBe(server.leastLikely(activity, row.word))
    }
  })

  // docs/specs/ai-lesson-recap.md, T-7 (AC-4): a replay marks on the device as the server marks a due round.
  it.each(Object.entries(AI_REPLAY))('mark recall answers alike in %s', (_slug, questions) => {
    const right = questions.map((q) => ({ questionId: q.id, optionId: q.correctOptionId }))
    const wrong = questions.map((q) => ({
      questionId: q.id,
      optionId: q.options.find((o) => o.id !== q.correctOptionId)?.id ?? '',
    }))
    const mixed = [right[0], wrong[1]].filter((a) => a !== undefined)
    for (const answers of [right, wrong, mixed]) {
      expect(recallMarks(questions, answers)).toEqual(server.recallMarks(questions, answers))
    }
    expect(recallMarks(questions, right).every((m) => m.correct)).toBe(true)
    expect(recallMarks(questions, wrong).some((m) => m.correct)).toBe(false)
    expect(recallMarks(questions, mixed).map((m) => m.correct)).toEqual([true, false])
  })
})
