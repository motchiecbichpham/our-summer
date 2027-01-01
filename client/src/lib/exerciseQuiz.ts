// Checks a child's answers to a Life Science exercise, on the web and in the mobile app (docs/specs/life-science-exercises.md).
import { type ContentLang, type ExerciseQuestion } from '../api/types'

/** The picked options by position, or the typed text. */
export type QuizAnswer = readonly number[] | string

/** One mark per question; `null` while it is not checked, or changed since. */
export type QuizMark = boolean | null

export const emptyAnswers = (questions: readonly ExerciseQuestion[]): QuizAnswer[] =>
  questions.map((question) => (question.type === 'choice' ? [] : ''))

/** Whether several options are right, so the child may pick more than one. */
export const picksSeveral = (question: ExerciseQuestion) => question.type === 'choice' && question.correct.length > 1

export const isAnswered = (answer: QuizAnswer) => (typeof answer === 'string' ? answer.trim() !== '' : answer.length > 0)

/** The picks after a tap on `option`: one choice replaces the last, several are ticked on and off. */
export function pickOption(question: ExerciseQuestion, answer: QuizAnswer, option: number): number[] {
  const picked = typeof answer === 'string' ? [] : answer
  if (!picksSeveral(question)) return [option]
  return picked.includes(option) ? picked.filter((i) => i !== option) : [...picked, option]
}

const ARTICLES = /^(?:the|an?|les?|la|l|une?|des|du|de la|de l|de) (?=.)/

/** "L’araignée-crabe" → "araignee crabe". Vietnamese keeps its first word: "la" there is "lá", a leaf. */
function simplify(text: string, lang: ContentLang): string {
  const plain = text
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/đ/g, 'd')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
  return lang === 'vi' ? plain : plain.replace(ARTICLES, '')
}

export function isRight(question: ExerciseQuestion, answer: QuizAnswer, lang: ContentLang): boolean {
  if (question.type === 'text') {
    if (typeof answer !== 'string') return false
    const typed = simplify(answer, lang)
    return typed !== '' && question.accept.some((accepted) => simplify(accepted, lang) === typed)
  }
  return typeof answer !== 'string' && answer.length === question.correct.length && question.correct.every((i) => answer.includes(i))
}
