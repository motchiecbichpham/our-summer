// Marking a "Remember it?" round. The server marks a due round; the client marks a recap replay with the same rule
// (docs/specs/ai-lesson-recap.md, FR-6): client/src/components/aiBasics/recap/recapCheck.ts mirrors this, and
// recapCheck.contract.test.ts checks they agree.
import { type RecallAnswer, type RecallResult } from '../types/learning.js'

/** A question as marking needs it: its right option and its why, in the student's language. */
export type MarkableQuestion = { id: string; correctOptionId: string; why: string }

export function markRecall(questions: MarkableQuestion[], answers: RecallAnswer[]): RecallResult['results'] {
  const given = new Map(answers.map((a) => [a.questionId, a.optionId]))
  return questions.map((q) => ({
    questionId: q.id,
    correct: given.get(q.id) === q.correctOptionId,
    correctOptionId: q.correctOptionId,
    why: q.why,
  }))
}
