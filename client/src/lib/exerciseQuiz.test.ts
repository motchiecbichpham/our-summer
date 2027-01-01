import { describe, expect, it } from 'vitest'
import { type ExerciseQuestion } from '../api/types'
import { emptyAnswers, isAnswered, isRight, pickOption } from './exerciseQuiz'

// Questions of seeded exercises (docs/life-science/exercises/questions.py).
const needs: ExerciseQuestion = { type: 'choice', prompt: 'What does the plant need?', options: ['Sunlight', 'A sock', 'Water', 'A spoon'], correct: [0, 2] }
const ant: ExerciseQuestion = { type: 'choice', prompt: 'How many legs does an ant have?', options: ['4', '6', '8'], correct: [1] }
const typed = (...accept: string[]): ExerciseQuestion => ({ type: 'text', prompt: 'Who am I?', accept })

describe('exerciseQuiz', () => {
  it('replaces a single pick, and ticks several on and off', () => {
    expect(pickOption(ant, [0], 1)).toEqual([1])
    expect(pickOption(needs, [0], 2)).toEqual([0, 2])
    expect(pickOption(needs, [0, 2], 0)).toEqual([2])
  })

  it('needs every right option and no wrong one, in any order', () => {
    expect(isRight(needs, [2, 0], 'en')).toBe(true)
    expect(isRight(needs, [0], 'en')).toBe(false)
    expect(isRight(needs, [0, 1, 2], 'en')).toBe(false)
  })

  it.each([
    ['en', 'crab spider', ' The Crab-Spider! '],
    ['fr', 'araignée-crabe', 'L’araignee crabe'],
    ['fr', "l'eau", 'de l’eau'],
    ['vi', 'nhện cua', 'NHEN CUA'],
    ['vi', 'đường', 'duong'],
    ['en', 'CO2', 'co₂'],
  ] as const)('%s: accepts "%s" typed as "%s"', (lang, accepted, answer) => {
    expect(isRight(typed(accepted), answer, lang)).toBe(true)
  })

  it('rejects another word, and punctuation alone', () => {
    expect(isRight(typed('crab spider'), 'spider', 'en')).toBe(false)
    expect(isRight(typed('crab spider'), ' ? ', 'en')).toBe(false)
  })

  it('starts with nothing answered', () => {
    expect(emptyAnswers([ant, typed('root')]).map(isAnswered)).toEqual([false, false])
  })
})
