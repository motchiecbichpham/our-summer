// The rules for `experiment.learning` the database can't check (docs/specs/lab-learning-loop.md, BR-6). The What
// ifs' answers are checked against the bench rules in `lab/check.test.ts`, on each one's reference bench.
import { LAB_EFFECTS } from '../types/labPractice.js'
import { type LimitKey } from './limits.js'
import {
  type ExperimentLearning,
  type ExperimentPractice,
  LEARNING_OPTION_FIELDS,
  LEARNING_QUESTION_FIELDS,
  LEARNING_RECALL_FIELDS,
  LEARNING_WHAT_IF_FIELDS,
  type LearningOptionObject,
  type Translations,
  TRANSLATION_LANGS,
} from './shapes.js'
import { checkText, checkTranslations, type Problem, type Report, reporter } from './validate.js'

const ID = /^[a-z0-9]+(-[a-z0-9]+)*$/
const OPTIONS_MIN = 3
const OPTIONS_MAX = 4
export const RECALL_QUESTIONS = 2
export const WHAT_IFS_MIN = 2
export const WHAT_IFS_MAX = 3

const LIMIT_OF: Record<string, LimitKey> = {
  question: 'learning.question',
  text: 'learning.text',
  label: 'learning.label',
  why: 'learning.why',
}
const limits = (fields: readonly string[]) => Object.fromEntries(fields.map((f) => [f, LIMIT_OF[f] as LimitKey]))

/** Every translated field has its FR and VI text (the shape and lengths are `checkTranslations`'). */
function checkAllTranslated(report: Report, path: string, translations: Translations<string> | undefined, fields: readonly string[]) {
  for (const lang of TRANSLATION_LANGS) {
    for (const field of fields) {
      if (typeof translations?.[lang]?.[field] !== 'string') report(`${path}.${lang}.${field}`, 'is required')
    }
  }
}

export function checkTexts(report: Report, path: string, item: Record<string, unknown>, fields: readonly string[]) {
  for (const field of fields) checkText(report, `${path}.${field}`, item[field], LIMIT_OF[field] as LimitKey, false)
  const translations = item.translations as Translations<string> | undefined
  checkTranslations(report, `${path}.translations`, translations, limits(fields))
  checkAllTranslated(report, `${path}.translations`, translations, fields)
}

export function checkOptions(report: Report, path: string, options: LearningOptionObject[], min = OPTIONS_MIN) {
  if (!Array.isArray(options) || options.length < min || options.length > OPTIONS_MAX) {
    return report(path, `must hold ${min} to ${OPTIONS_MAX} options`)
  }
  const ids = new Set<string>()
  options.forEach((o, i) => {
    const at = `${path}[${i}]`
    if (typeof o.id !== 'string' || !ID.test(o.id)) report(`${at}.id`, 'must be a slug')
    else if (ids.has(o.id)) report(`${at}.id`, `repeats ${o.id}`)
    ids.add(o.id)
    if (typeof o.correct !== 'boolean') report(`${at}.correct`, 'must be true or false')
    checkTexts(report, at, o, LEARNING_OPTION_FIELDS)
  })
  const right = options.filter((o) => o.correct === true).length
  if (right !== 1) report(path, `must have exactly 1 right option, not ${right}`)
}

export function checkIds(report: Report, path: string, items: { id: string }[]) {
  const seen = new Set<string>()
  items.forEach((item, i) => {
    if (typeof item.id !== 'string' || !ID.test(item.id)) report(`${path}[${i}].id`, 'must be a slug')
    else if (seen.has(item.id)) report(`${path}[${i}].id`, `repeats ${item.id}`)
    seen.add(item.id)
  })
}

/** `practice` is the experiment's lab: the What ifs may only change items on its shelf. */
export function validateLearning(slug: string, learning: ExperimentLearning, practice: ExperimentPractice): Problem[] {
  const { problems, report } = reporter(`experiment:${slug}`)
  const shelf = new Set(practice.items.map((i) => i.material))
  const substances = new Set(practice.goal.filter((g) => g.action === 'add').map((g) => g.subject))

  const p = learning.prediction
  checkIds(report, 'learning.prediction', [p])
  checkTexts(report, 'learning.prediction', p, LEARNING_QUESTION_FIELDS)
  checkOptions(report, 'learning.prediction.options', p.options)

  const whatIfs = learning.what_ifs
  if (whatIfs.length < WHAT_IFS_MIN || whatIfs.length > WHAT_IFS_MAX) {
    report('learning.what_ifs', `must hold ${WHAT_IFS_MIN} to ${WHAT_IFS_MAX} What ifs`)
  }
  checkIds(report, 'learning.what_ifs', whatIfs)
  whatIfs.forEach((w, i) => {
    const at = `learning.what_ifs[${i}]`
    checkTexts(report, at, w, LEARNING_WHAT_IF_FIELDS)
    checkOptions(report, `${at}.options`, w.options)
    if (w.remove.length + w.swap.length === 0) report(at, 'must remove or swap an item')
    w.remove.forEach((item, n) => {
      if (!shelf.has(item)) report(`${at}.remove[${n}]`, `is not on the shelf: ${item}`)
    })
    w.swap.forEach((s, n) => {
      if (!substances.has(s.from)) report(`${at}.swap[${n}].from`, `is not added in the goal: ${s.from}`)
      if (!shelf.has(s.to)) report(`${at}.swap[${n}].to`, `is not on the shelf: ${s.to}`)
    })
    if (!shelf.has(w.watch.item)) report(`${at}.watch.item`, `is not on the shelf: ${w.watch.item}`)
    if (w.answer.effect !== 'none' && !(LAB_EFFECTS as readonly string[]).includes(w.answer.effect)) {
      report(`${at}.answer.effect`, `must be none or one of ${LAB_EFFECTS.join(', ')}`)
    }
  })

  if (learning.recall.length !== RECALL_QUESTIONS) report('learning.recall', `must hold ${RECALL_QUESTIONS} questions`)
  checkIds(report, 'learning.recall', learning.recall)
  learning.recall.forEach((q, i) => {
    const at = `learning.recall[${i}]`
    checkTexts(report, at, q, LEARNING_RECALL_FIELDS)
    checkOptions(report, `${at}.options`, q.options)
  })
  return problems
}
