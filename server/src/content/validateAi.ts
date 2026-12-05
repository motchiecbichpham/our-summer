// The rules for an AI Basics lesson the database can't check (docs/specs/ai-basics.md, BR-4): every id it names
// exists, every text has its FR and VI, each What if's run is a valid state, and the activity can be finished.
import { initialState, isDone, leastLikely, nextWords, scoreOf, stateProblem } from '../ai/check.js'
import { AI_MODES, type AiActivity } from '../types/aiBasics.js'
import {
  AI_CARD_FIELDS,
  AI_LABEL_FIELDS,
  AI_LESSON_FIELDS,
  AI_PREDICTION_FIELDS,
  AI_SEQUENCE_FIELDS,
  AI_STEP_FIELDS,
  AI_WHAT_IF_FIELDS,
  AI_WORD_FIELDS,
  type AiActivityObject,
  type AiLessonObject,
  localizeActivity,
} from './aiShapes.js'
import { type LimitKey } from './limits.js'
import { LEARNING_RECALL_FIELDS, type Translations, TRANSLATION_LANGS } from './shapes.js'
import { checkText, checkTranslations, type Problem, type Report, reporter } from './validate.js'
import { checkIds, checkOptions, checkTexts as checkLearningTexts, RECALL_QUESTIONS } from './validateLearning.js'

const ID = /^[a-z0-9]+(-[a-z0-9]+)*$/
export const AI_WHAT_IFS = 2
const GRID_MIN = 2
const GRID_MAX = 12
const NEXT_WORDS = 3

const LIMIT_OF: Record<string, LimitKey> = {
  title: 'ai.title',
  summary: 'ai.summary',
  hook: 'ai.hook',
  big_idea: 'ai.big_idea',
  label: 'ai.label',
  why: 'ai.why',
  fail: 'ai.fail',
  unfinished: 'ai.fail',
  success: 'ai.fail',
  text: 'ai.word',
  question: 'learning.question',
}

/** The fields' English text, their lengths, and their FR and VI (all required). */
function checkTexts(report: Report, path: string, item: Record<string, unknown>, fields: readonly string[]) {
  const limits = Object.fromEntries(fields.map((f) => [f, LIMIT_OF[f] as LimitKey]))
  for (const field of fields) checkText(report, `${path}.${field}`, item[field], LIMIT_OF[field] as LimitKey, false)
  const translations = item.translations as Translations<string> | undefined
  checkTranslations(report, `${path}.translations`, translations, limits)
  for (const lang of TRANSLATION_LANGS) {
    for (const field of fields) {
      if (typeof translations?.[lang]?.[field] !== 'string') report(`${path}.translations.${lang}.${field}`, 'is required')
    }
  }
}

function checkItems<T extends { id: string }>(report: Report, path: string, items: T[], fields: readonly string[], min = 1) {
  if (items.length < min) report(path, `must hold at least ${min}`)
  checkIds(report, path, items)
  items.forEach((item, i) => checkTexts(report, `${path}[${i}]`, item as unknown as Record<string, unknown>, fields))
}

const known = (report: Report, path: string, ids: readonly string[], set: ReadonlySet<string>, kind: string) =>
  ids.forEach((id, i) => {
    if (!set.has(id)) report(`${path}[${i}]`, `names no ${kind}: ${id}`)
  })

function checkSort(report: Report, a: Extract<AiActivityObject, { mode: 'sort' }>) {
  checkItems(report, 'activity.bins', a.bins, AI_LABEL_FIELDS, 2)
  checkItems(report, 'activity.cards', a.cards, AI_CARD_FIELDS, 2)
  const bins = new Set(a.bins.map((b) => b.id))
  a.cards.forEach((c, i) => {
    if (!bins.has(c.bin)) report(`activity.cards[${i}].bin`, `names no bin: ${c.bin}`)
  })
  a.bins.forEach((b, i) => {
    if (!a.cards.some((c) => c.bin === b.id)) report(`activity.bins[${i}]`, 'holds no card')
  })
}

function checkTrain(report: Report, a: Extract<AiActivityObject, { mode: 'train' }>) {
  checkItems(report, 'activity.classes', a.classes, AI_LABEL_FIELDS, 2)
  checkItems(report, 'activity.examples', a.examples, AI_LABEL_FIELDS, 2)
  checkItems(report, 'activity.tests', a.tests, AI_LABEL_FIELDS, 2)
  const classes = new Set(a.classes.map((c) => c.id))
  const width = a.examples[0]?.features.length ?? 0
  for (const [list, items] of [['examples', a.examples], ['tests', a.tests]] as const) {
    items.forEach((s, i) => {
      if (!classes.has(s.answer)) report(`activity.${list}[${i}].answer`, `names no class: ${s.answer}`)
      if (s.features.length !== width || width === 0 || !s.features.every((f) => Number.isInteger(f) && f >= 0 && f <= 100)) {
        report(`activity.${list}[${i}].features`, `must be ${width || 'some'} whole numbers from 0 to 100`)
      }
    })
  }
  known(report, 'activity.start', a.start, new Set(a.examples.map((e) => e.id)), 'example')
  if (!Number.isInteger(a.target) || a.target < 1 || a.target > a.tests.length) {
    report('activity.target', `must be 1 to ${a.tests.length}`)
  }
}

function checkSequence(report: Report, a: Extract<AiActivityObject, { mode: 'sequence' }>) {
  checkItems(report, 'activity.steps', a.steps, AI_STEP_FIELDS, 2)
  checkTexts(report, 'activity', a as unknown as Record<string, unknown>, AI_SEQUENCE_FIELDS)
  const steps = new Set(a.steps.map((s) => s.id))
  a.steps.forEach((s, i) => known(report, `activity.steps[${i}].needs`, s.needs, steps, 'step'))
  known(report, 'activity.goal', a.goal, steps, 'step')
  if (a.goal.length === 0) report('activity.goal', 'must name at least 1 step')
}

function checkPixels(report: Report, a: Extract<AiActivityObject, { mode: 'pixels' }>) {
  for (const side of ['width', 'height'] as const) {
    if (!Number.isInteger(a[side]) || a[side] < GRID_MIN || a[side] > GRID_MAX) {
      report(`activity.${side}`, `must be ${GRID_MIN} to ${GRID_MAX}`)
    }
  }
  if (a.target.length !== a.width * a.height || !/^[01]+$/.test(a.target) || !a.target.includes('1')) {
    report('activity.target', `must be ${a.width * a.height} cells of 0 or 1, with at least one 1`)
  }
}

function checkNextWord(report: Report, a: Extract<AiActivityObject, { mode: 'next-word' }>) {
  checkItems(report, 'activity.words', a.words, AI_WORD_FIELDS, 2)
  const words = new Set(a.words.map((w) => w.id))
  const rows = new Set<string>()
  a.table.forEach((row, i) => {
    const at = `activity.table[${i}]`
    if (!words.has(row.word)) report(`${at}.word`, `names no word: ${row.word}`)
    if (rows.has(row.word)) report(`${at}.word`, `repeats ${row.word}`)
    rows.add(row.word)
    if (row.next.length !== NEXT_WORDS) report(`${at}.next`, `must hold ${NEXT_WORDS} words`)
    known(report, `${at}.next`, row.next.map((n) => n.word), words, 'word')
    row.next.forEach((n, j) => {
      if (!Number.isInteger(n.percent) || n.percent < 1 || n.percent > 100) report(`${at}.next[${j}].percent`, 'must be 1 to 100')
      const before = row.next[j - 1]
      if (before && before.percent <= n.percent) report(`${at}.next[${j}].percent`, 'must be lower than the word before')
    })
  })
  checkIds(report, 'activity.sentences', a.sentences)
  if (a.sentences.length === 0) report('activity.sentences', 'must hold at least 1 sentence')
  const activity = localizeActivity(a, 'en') as Extract<AiActivity, { mode: 'next-word' }>
  a.sentences.forEach((s, i) => {
    const at = `activity.sentences[${i}]`
    if (!words.has(s.start)) report(`${at}.start`, `names no word: ${s.start}`)
    if (!Number.isInteger(s.length) || s.length < 1 || s.length > 6) report(`${at}.length`, 'must be 1 to 6')
    // Every word the student may reach before the end must have a row, so the sentence can always be finished.
    let reach = [s.start]
    for (let depth = 0; depth < s.length; depth++) {
      for (const w of reach) if (!rows.has(w)) report(at, `can reach ${w}, which has no next words`)
      reach =
        s.kind === 'unlikely'
          ? reach.flatMap((w) => leastLikely(activity, w) ?? [])
          : reach.flatMap((w) => nextWords(activity, w).map((n) => n.word))
    }
  })
}

function checkActivity(report: Report, mode: string, a: AiActivityObject) {
  if (a.mode !== mode) return report('activity.mode', `must be the lesson's mode: ${mode}`)
  if (a.mode === 'sort') checkSort(report, a)
  else if (a.mode === 'train') checkTrain(report, a)
  else if (a.mode === 'sequence') checkSequence(report, a)
  else if (a.mode === 'pixels') checkPixels(report, a)
  else checkNextWord(report, a)
}

/** The lesson can be finished, and isn't finished at the start. */
function checkFinishable(report: Report, a: AiActivity) {
  if (isDone(initialState(a), a)) report('activity', 'is already done at the start')
  if (a.mode === 'train' && scoreOf(a.examples.map((e) => e.id), a) < a.target) {
    report('activity.target', 'is not reached even with every example')
  }
  if (a.mode === 'sort' && !isDone({ mode: 'sort', placed: a.cards.map((c) => ({ card: c.id, bin: c.bin })) }, a)) {
    report('activity', 'can’t be finished')
  }
  if (a.mode === 'sequence' && !isDone({ mode: 'sequence', program: a.goal, runs: [a.goal] }, a)) {
    report('activity.goal', 'fails when run in this order: list the goal steps in an order that works')
  }
}

export function validateAiLesson(lesson: AiLessonObject): Problem[] {
  const { problems, report } = reporter(`ai_lesson:${lesson.slug}`)
  checkTexts(report, 'lesson', lesson as unknown as Record<string, unknown>, AI_LESSON_FIELDS)
  if (!(AI_MODES as readonly string[]).includes(lesson.mode)) report('mode', `is not one of ${AI_MODES.join(', ')}`)

  let activity: AiActivity | null = null
  if (lesson.activity) {
    const before = problems.length
    checkActivity(report, lesson.mode, lesson.activity)
    if (problems.length === before) {
      activity = localizeActivity(lesson.activity, 'en')
      checkFinishable(report, activity)
    }
  }

  const { prediction, what_ifs: whatIfs, recall } = lesson.learning
  if (!ID.test(prediction.id)) report('learning.prediction.id', 'must be a slug')
  checkTexts(report, 'learning.prediction', prediction as unknown as Record<string, unknown>, AI_PREDICTION_FIELDS)
  checkOptions(report, 'learning.prediction.options', prediction.options)

  if (whatIfs.length !== AI_WHAT_IFS) report('learning.what_ifs', `must hold ${AI_WHAT_IFS} What ifs`)
  checkIds(report, 'learning.what_ifs', whatIfs)
  whatIfs.forEach((w, i) => {
    const at = `learning.what_ifs[${i}]`
    checkTexts(report, at, w as unknown as Record<string, unknown>, AI_WHAT_IF_FIELDS)
    checkOptions(report, `${at}.options`, w.options)
    if (w.state === null) return
    if (!activity) return report(`${at}.state`, 'needs an activity to run on')
    const problem = stateProblem(w.state, activity)
    if (problem) report(`${at}.state`, problem)
  })

  if (recall.length !== RECALL_QUESTIONS) report('learning.recall', `must hold ${RECALL_QUESTIONS} questions`)
  checkIds(report, 'learning.recall', recall)
  recall.forEach((q, i) => {
    checkLearningTexts(report, `learning.recall[${i}]`, q as unknown as Record<string, unknown>, LEARNING_RECALL_FIELDS)
    checkOptions(report, `learning.recall[${i}].options`, q.options)
  })
  return problems
}
