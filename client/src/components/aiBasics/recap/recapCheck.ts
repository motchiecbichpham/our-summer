// Marks a recap replay on the device (docs/specs/ai-lesson-recap.md, FR-6), with the server's rule:
// server/src/learning/recallMark.ts. recapCheck.contract.test.ts checks they agree.
import { type RecallAnswer, type RecallResult } from '../../../api/types'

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
