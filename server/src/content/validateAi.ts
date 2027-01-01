// The rules for an AI Basics lesson the database can't check (docs/specs/ai-basics.md, BR-4): every id it names
// exists, every text has its FR and VI, each What if's run is a valid state, and the activity can be finished.
import { initialState, isDone, leastLikely, nextWords, scoreOf, stateProblem } from '../ai/check.js'
import { AI_MODES, type AiActivity } from '../types/aiBasics.js'
import {
  AI_BIN_FIELDS,
  AI_CARD_FIELDS,
  AI_CHOICE_FIELDS,
  AI_HINT_FIELDS,
  AI_LABEL_FIELDS,
  AI_LESSON_FIELDS,
  AI_OPTION_FIELDS,
  AI_PRACTICE_FIELDS,
  AI_PREDICTION_FIELDS,
  AI_QUESTION_FIELDS,
  AI_SCENE_FIELDS,
  AI_SEQUENCE_FIELDS,
  AI_STEP_FIELDS,
  AI_WHAT_IF_FIELDS,
  AI_WORD_FIELDS,
  type AiActivityObject,
  type AiLessonObject,
  type AiPracticeObject,
  localizeActivity,
} from './aiShapes.js'
import { type LimitKey } from './limits.js'
import { LEARNING_RECALL_FIELDS, type Translations, TRANSLATION_LANGS } from './shapes.js'
import { checkText, checkTranslations, type Problem, type Report, reporter } from './validate.js'
import { checkIds, checkOptions, checkTexts as checkLearningTexts, RECALL_QUESTIONS } from './validateLearning.js'

const ID = /^[a-z0-9]+(-[a-z0-9]+)*$/
export const AI_WHAT_IFS = 2
const NEXT_WORDS = 3
const UNITS = 8
/** Primary lessons may ask with 2 choices; the others always give 3 or more. */
const PRIMARY_OPTIONS_MIN = 2
const SCENE_CHOICES_MIN = 2
/** The first questions of a practice set come with a hint, the others without. */
export const AI_GUIDED_ITEMS = 3
export const AI_ALONE_ITEMS = 5

const LIMIT_OF: Record<string, LimitKey> = {
  title: 'ai.title',
  summary: 'ai.summary',
  goal: 'ai.goal',
  task: 'ai.task',
  means: 'ai.means',
  hook: 'ai.hook',
  big_idea: 'ai.big_idea',
  label: 'ai.label',
  why: 'ai.why',
  fail: 'ai.fail',
  unfinished: 'ai.fail',
  success: 'ai.fail',
  text: 'ai.word',
  question: 'learning.question',
  worked_example: 'ai.worked_example',
  mission: 'ai.mission',
}

/** The fields' English text, their lengths, and their FR and VI (all required). */
function checkTexts(report: Report, path: string, item: object, fields: readonly string[], limitOf = LIMIT_OF) {
  const values = item as Record<string, unknown>
  const limits = Object.fromEntries(fields.map((f) => [f, limitOf[f] as LimitKey]))
  for (const field of fields) checkText(report, `${path}.${field}`, values[field], limitOf[field] as LimitKey, false)
  const translations = values.translations as Translations<string> | undefined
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
  items.forEach((item, i) => checkTexts(report, `${path}[${i}]`, item, fields))
}

const CHOICE_LIMITS: Record<string, LimitKey> = { text: 'ai.choice', result: 'ai.result' }
const ITEM_LIMITS: Record<string, LimitKey> = { text: 'ai.item', why: 'ai.why', hint: 'ai.hint' }

const known = (report: Report, path: string, ids: readonly string[], set: ReadonlySet<string>, kind: string) =>
  ids.forEach((id, i) => {
    if (!set.has(id)) report(`${path}[${i}]`, `names no ${kind}: ${id}`)
  })

function checkSort(report: Report, a: Extract<AiActivityObject, { mode: 'sort' }>) {
  checkItems(report, 'activity.bins', a.bins, AI_BIN_FIELDS, 2)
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
  checkTexts(report, 'activity', a, AI_SEQUENCE_FIELDS)
  const steps = new Set(a.steps.map((s) => s.id))
  a.steps.forEach((s, i) => known(report, `activity.steps[${i}].needs`, s.needs, steps, 'step'))
  known(report, 'activity.goal', a.goal, steps, 'step')
  if (a.goal.length === 0) report('activity.goal', 'must name at least 1 step')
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

function checkStory(report: Report, a: Extract<AiActivityObject, { mode: 'story' }>) {
  if (a.scenes.length < 2) report('activity.scenes', 'must hold at least 2')
  checkIds(report, 'activity.scenes', a.scenes)
  a.scenes.forEach((scene, i) => {
    const at = `activity.scenes[${i}]`
    checkTexts(report, at, scene, AI_SCENE_FIELDS, { text: 'ai.scene' })
    checkIds(report, `${at}.choices`, scene.choices)
    if (scene.choices.length < SCENE_CHOICES_MIN) report(`${at}.choices`, `must hold at least ${SCENE_CHOICES_MIN}`)
    scene.choices.forEach((c, j) => checkTexts(report, `${at}.choices[${j}]`, c, AI_CHOICE_FIELDS, CHOICE_LIMITS))
    if (!scene.choices.some((c) => c.good)) report(`${at}.choices`, 'must have a good choice')
    if (scene.choices.every((c) => c.good)) report(`${at}.choices`, 'must have a choice that goes badly')
  })
}

function checkPractice(report: Report, practice: AiPracticeObject) {
  checkTexts(report, 'practice', practice, AI_QUESTION_FIELDS, { question: 'ai.question' })
  checkItems(report, 'practice.options', practice.options, AI_OPTION_FIELDS, 2)
  checkIds(report, 'practice.items', practice.items)
  const options = new Set(practice.options.map((o) => o.id))
  if (practice.items.length !== AI_GUIDED_ITEMS + AI_ALONE_ITEMS) {
    report('practice.items', `must hold ${AI_GUIDED_ITEMS + AI_ALONE_ITEMS}`)
  }
  practice.items.forEach((item, i) => {
    const at = `practice.items[${i}]`
    const guided = i < AI_GUIDED_ITEMS
    if (!options.has(item.answer)) report(`${at}.answer`, `names no option: ${item.answer}`)
    if (guided !== (item.hint !== null)) report(`${at}.hint`, guided ? 'is required' : 'must be null: the student works alone')
    checkTexts(report, at, item, item.hint === null ? AI_PRACTICE_FIELDS : [...AI_PRACTICE_FIELDS, ...AI_HINT_FIELDS], ITEM_LIMITS)
  })
  for (const o of practice.options) {
    if (!practice.items.some((i) => i.answer === o.id)) report('practice.options', `is never the answer: ${o.id}`)
  }
}

function checkActivity(report: Report, mode: string, a: AiActivityObject) {
  if (a.mode !== mode) return report('activity.mode', `must be the lesson's mode: ${mode}`)
  if (a.mode === 'sort') checkSort(report, a)
  else if (a.mode === 'train') checkTrain(report, a)
  else if (a.mode === 'sequence') checkSequence(report, a)
  else if (a.mode === 'story') checkStory(report, a)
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
  if (a.mode === 'story') {
    const picks = a.scenes.flatMap((s) => s.choices.filter((c) => c.good).slice(0, 1).map((c) => ({ scene: s.id, choice: c.id })))
    if (!isDone({ mode: 'story', picks }, a)) report('activity', 'can’t be finished')
  }
}

export function validateAiLesson(lesson: AiLessonObject): Problem[] {
  const { problems, report } = reporter(`ai_lesson:${lesson.slug}`)
  checkTexts(report, 'lesson', lesson, lesson.worked_example === null ? AI_LESSON_FIELDS : [...AI_LESSON_FIELDS, 'worked_example'])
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
  const isPrimary = lesson.level === 'primary'
  const optionsMin = isPrimary ? PRIMARY_OPTIONS_MIN : undefined
  if (!Number.isInteger(lesson.unit) || lesson.unit < 1 || lesson.unit > UNITS) report('unit', `must be 1 to ${UNITS}`)
  // Young children see an example solved first; older students guess first (docs/specs/ai-basics.md, "Method").
  if (isPrimary !== (lesson.worked_example !== null)) report('worked_example', isPrimary ? 'is required' : 'is for Primary only')
  if (isPrimary !== (prediction === null)) report('learning.prediction', isPrimary ? 'must be null in Primary' : 'is required')
  if (prediction) {
    if (!ID.test(prediction.id)) report('learning.prediction.id', 'must be a slug')
    checkTexts(report, 'learning.prediction', prediction, AI_PREDICTION_FIELDS)
    checkOptions(report, 'learning.prediction.options', prediction.options)
  }
  checkPractice(report, lesson.practice)

  if (whatIfs.length !== AI_WHAT_IFS) report('learning.what_ifs', `must hold ${AI_WHAT_IFS} What ifs`)
  checkIds(report, 'learning.what_ifs', whatIfs)
  whatIfs.forEach((w, i) => {
    const at = `learning.what_ifs[${i}]`
    checkTexts(report, at, w, AI_WHAT_IF_FIELDS)
    checkOptions(report, `${at}.options`, w.options, optionsMin)
    if (w.state === null) return
    if (!activity) return report(`${at}.state`, 'needs an activity to run on')
    const problem = stateProblem(w.state, activity)
    if (problem) report(`${at}.state`, problem)
  })

  if (recall.length !== RECALL_QUESTIONS) report('learning.recall', `must hold ${RECALL_QUESTIONS} questions`)
  checkIds(report, 'learning.recall', recall)
  recall.forEach((q, i) => {
    checkLearningTexts(report, `learning.recall[${i}]`, q as unknown as Record<string, unknown>, LEARNING_RECALL_FIELDS)
    checkOptions(report, `learning.recall[${i}].options`, q.options, optionsMin)
  })
  return problems
}
