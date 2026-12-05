// A recap script (docs/ai-recaps/README.md): what Pin says, in each language, with the 2 stops and Pin's poses, and
// who reviewed it. Drafted with an AI tool from the lesson's seeded text, then reviewed by people (BR-2).
import { RECAP_POSES, type RecapPose } from '../types/aiBasics.js'
import { type ContentLang } from '../types/lang.js'

export const RECAP_LANGS: readonly ContentLang[] = ['en', 'fr', 'vi']
export const RECAP_STOPS = 2

/** A spoken line with Pin's pose while it plays, or a stop: recall question `stop` is asked there. */
export type ScriptLine = { pose: RecapPose; text: string } | { stop: number }

/** Who approved it, e.g. "Lan Nguyen, 2026-12-10": null until a person has. FR and VI need a native speaker. */
export type ScriptReview = { script: string | null; voice: string | null }

export type RecapScriptLang = { lines: ScriptLine[]; review: ScriptReview }

export type RecapScript = { lesson: string; langs: Record<ContentLang, RecapScriptLang> }

/** Spoken speed used to estimate a draft's length before it is voiced (words, or Vietnamese syllables, a second). */
const WORDS_PER_SECOND: Record<ContentLang, number> = { en: 2.5, fr: 2.7, vi: 3.4 }
export const RECAP_MIN_SECONDS = 45
export const RECAP_MAX_SECONDS = 90

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)

const PLACEHOLDER = /\b(todo|tbd|lorem|ipsum|placeholder|xxx)\b/i

export const isSpoken = (line: ScriptLine): line is { pose: RecapPose; text: string } => 'text' in line

/** The narration: the spoken lines joined by a space. */
export const narrationOf = (lines: ScriptLine[]): string =>
  lines
    .filter(isSpoken)
    .map((l) => l.text.trim())
    .join(' ')

export const estimatedSeconds = (lines: ScriptLine[], lang: ContentLang): number =>
  narrationOf(lines).split(/\s+/).filter(Boolean).length / WORDS_PER_SECOND[lang]

function lineProblems(value: unknown, path: string): string[] {
  if (!isObject(value)) return [`${path}: must be an object`]
  if ('stop' in value) return Number.isInteger(value.stop) ? [] : [`${path}.stop: must be a whole number`]
  const problems: string[] = []
  if (typeof value.text !== 'string' || value.text.trim() === '') problems.push(`${path}.text: must not be empty`)
  else if (PLACEHOLDER.test(value.text)) problems.push(`${path}.text: looks like placeholder text`)
  if (!(RECAP_POSES as readonly unknown[]).includes(value.pose)) problems.push(`${path}.pose: must be one of ${RECAP_POSES.join(', ')}`)
  return problems
}

function langProblems(value: unknown, lang: ContentLang): string[] {
  const path = `langs.${lang}`
  if (!isObject(value) || !Array.isArray(value.lines)) return [`${path}.lines: must be a list`]
  const problems = value.lines.flatMap((l, i) => lineProblems(l, `${path}.lines[${i}]`))
  if (problems.length > 0) return problems
  const lines = value.lines as ScriptLine[]
  const stops = lines.filter((l): l is { stop: number } => 'stop' in l).map((l) => l.stop)
  if (stops.join(',') !== '1,2') problems.push(`${path}: must have stop 1 then stop 2, once each`)
  if (lines.length === 0 || !isSpoken(lines[0] as ScriptLine) || !isSpoken(lines[lines.length - 1] as ScriptLine)) {
    problems.push(`${path}: must start and end with a spoken line`)
  }
  const seconds = estimatedSeconds(lines, lang)
  if (seconds < RECAP_MIN_SECONDS || seconds > RECAP_MAX_SECONDS) {
    problems.push(`${path}: about ${Math.round(seconds)} s of narration; keep it between ${RECAP_MIN_SECONDS} and ${RECAP_MAX_SECONDS} s`)
  }
  const review = value.review
  if (!isObject(review) || !['script', 'voice'].every((k) => review[k] === null || typeof review[k] === 'string')) {
    problems.push(`${path}.review: must be { script, voice }, each a reviewer or null`)
  }
  return problems
}

export type ParsedScript = { ok: true; value: RecapScript } | { ok: false; problems: string[] }

/** Checks a script file's shape, its stops and its estimated length. */
export function parseScript(value: unknown, lesson: string): ParsedScript {
  if (!isObject(value) || !isObject(value.langs)) return { ok: false, problems: ['must be { lesson, langs }'] }
  const langs = value.langs
  const problems = [
    ...(value.lesson === lesson ? [] : [`lesson: must be "${lesson}"`]),
    ...RECAP_LANGS.flatMap((lang) => langProblems(langs[lang], lang)),
  ]
  return problems.length > 0 ? { ok: false, problems } : { ok: true, value: value as RecapScript }
}

/** Why a language can't be seeded yet: empty when the script and the voice are both reviewed. */
export function reviewProblems(script: RecapScriptLang): string[] {
  return [
    ...(script.review.script ? [] : ['the script is not reviewed yet']),
    ...(script.review.voice ? [] : ['the voice is not reviewed yet']),
  ]
}
