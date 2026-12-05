// T-7 (docs/specs/ai-lesson-recap.md, AC-4): a replay, marked on the device, gets the same results as the server's
// recall check, on every seeded lesson's recall questions and every way of answering them.
import { describe, expect, it } from 'vitest'
import seed from '../../../../../server/db/seeds/042_ai-basics.sql?raw'
import { markRecall as serverMark } from '../../../../../server/src/learning/recallMark'
import { markRecall, type MarkableQuestion } from './recapCheck'

type SeedOption = { id: string; correct: boolean }
type SeedQuestion = { id: string; why: string; options: SeedOption[] }
type SeedLesson = { slug: string; learning: { recall: SeedQuestion[] } }

const lessons = JSON.parse(/\$json\$([\s\S]*)\$json\$/.exec(seed)?.[1] ?? '[]') as SeedLesson[]

const markable = (q: SeedQuestion): MarkableQuestion => ({
  id: q.id,
  correctOptionId: q.options.find((o) => o.correct)?.id ?? '',
  why: q.why,
})

describe('the replay check and the server’s recall check', () => {
  it('there are 9 seeded lessons with 2 recall questions each', () => {
    expect(lessons).toHaveLength(9)
    expect(lessons.every((l) => l.learning.recall.length === 2)).toBe(true)
  })

  it.each(lessons.map((l) => [l.slug, l] as const))('agree on every answer to %s', (_slug, lesson) => {
    const [q1, q2] = lesson.learning.recall
    if (!q1 || !q2) throw new Error('Two questions expected')
    const questions = [markable(q1), markable(q2)]
    for (const a of q1.options) {
      for (const b of q2.options) {
        const answers = [
          { questionId: q1.id, optionId: a.id },
          { questionId: q2.id, optionId: b.id },
        ]
        const mine = markRecall(questions, answers)
        expect(mine).toEqual(serverMark(questions, answers))
        expect(mine.map((r) => r.correct)).toEqual([a.correct, b.correct])
      }
    }
  })
})
