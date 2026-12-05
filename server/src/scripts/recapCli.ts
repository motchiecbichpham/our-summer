// Pin's recap authoring (docs/ai-recaps/README.md):
//   npm run recap -- check               every script's shape, stops and estimated length
//   npm run recap -- voice <slug> [lang]  voice a script with ElevenLabs into docs/ai-recaps/voiced/ for review
//   npm run recap -- seed <slug>          write the seed files for the languages that are voiced and reviewed
import 'dotenv/config'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { recapProblems } from '../content/validateRecap.js'
import { voice, voiceConfig } from '../recap/elevenLabs.js'
import {
  loadScript,
  scriptSlugs,
  seedPath,
  voicedAudioPath,
  voicedRoot,
  voicedTimingPath,
} from '../recap/files.js'
import { narrationOf, RECAP_LANGS, reviewProblems, type RecapScript } from '../recap/script.js'
import { recapSeedSql } from '../recap/seedFile.js'
import { timeNarration, type RecapTiming } from '../recap/timing.js'
import { SLUG } from '../routes/shared/params.js'
import { type ContentLang } from '../types/lang.js'

const USAGE = 'Usage: npm run recap -- check | voice <slug> [en|fr|vi] | seed <slug>'

function langsFrom(arg: string | undefined): ContentLang[] {
  if (arg === undefined) return [...RECAP_LANGS]
  if (!(RECAP_LANGS as readonly string[]).includes(arg)) throw new Error(`Unknown language "${arg}"`)
  return [arg as ContentLang]
}

async function scriptFor(slug: string | undefined): Promise<{ slug: string; script: RecapScript }> {
  if (!slug || !SLUG.test(slug)) throw new Error(USAGE)
  const parsed = await loadScript(slug)
  if (!parsed.ok) throw new Error(`docs/ai-recaps/${slug}.json:\n  ${parsed.problems.join('\n  ')}`)
  return { slug, script: parsed.value }
}

async function check(): Promise<boolean> {
  let ok = true
  for (const slug of await scriptSlugs()) {
    const parsed = await loadScript(slug)
    console.log(parsed.ok ? `✓ ${slug}` : `✕ ${slug}\n  ${parsed.problems.join('\n  ')}`)
    ok &&= parsed.ok
  }
  return ok
}

async function voiceScript(slugArg: string | undefined, langArg: string | undefined): Promise<boolean> {
  const { slug, script } = await scriptFor(slugArg)
  await mkdir(voicedRoot, { recursive: true })
  let ok = true
  for (const lang of langsFrom(langArg)) {
    const { lines } = script.langs[lang]
    const voiced = await voice(narrationOf(lines), lang, voiceConfig(lang))
    const timing = timeNarration(lines, voiced.alignment)
    await writeFile(voicedAudioPath(slug, lang), voiced.audio)
    await writeFile(voicedTimingPath(slug, lang), `${JSON.stringify(timing, null, 2)}\n`)
    const problems = recapProblems({ ...timing, audioBytes: voiced.audio.length })
    console.log(`${problems.length ? '✕' : '✓'} ${slug} ${lang}: ${timing.durationSeconds} s, stops at ${timing.stops.join(' s and ')} s`)
    for (const p of problems) console.log(`  ${p}`)
    ok &&= problems.length === 0
  }
  console.log(`Listen in docs/ai-recaps/voiced/, then fill in "review" in docs/ai-recaps/${slug}.json.`)
  return ok
}

async function readVoiced(slug: string, lang: ContentLang): Promise<{ timing: RecapTiming; audio: Buffer } | null> {
  try {
    const timing = JSON.parse(await readFile(voicedTimingPath(slug, lang), 'utf8')) as RecapTiming
    return { timing, audio: await readFile(voicedAudioPath(slug, lang)) }
  } catch {
    return null
  }
}

async function seed(slugArg: string | undefined): Promise<boolean> {
  const { slug, script } = await scriptFor(slugArg)
  let seeded = 0
  for (const lang of RECAP_LANGS) {
    const lines = script.langs[lang]
    const voiced = await readVoiced(slug, lang)
    const problems = [
      ...reviewProblems(lines),
      ...(voiced ? [] : ['it is not voiced yet (npm run recap -- voice)']),
      ...(voiced && voiced.timing.transcript !== narrationOf(lines.lines) ? ['the script changed since it was voiced'] : []),
      ...(voiced ? recapProblems({ ...voiced.timing, audioBytes: voiced.audio.length }) : []),
    ]
    if (problems.length > 0 || !voiced) {
      console.log(`– ${slug} ${lang} skipped: ${problems.join('; ')}`)
      continue
    }
    await writeFile(seedPath(slug, lang), recapSeedSql(slug, lang, voiced.timing, voiced.audio, lines.review))
    console.log(`✓ ${slug} ${lang} → ${seedPath(slug, lang)}`)
    seeded += 1
  }
  if (seeded > 0) console.log('Run npm run db:seed to load it.')
  return seeded > 0
}

const [command, a, b] = process.argv.slice(2)
try {
  const ok =
    command === 'check' ? await check() : command === 'voice' ? await voiceScript(a, b) : command === 'seed' ? await seed(a) : null
  if (ok === null) {
    console.error(USAGE)
    process.exitCode = 1
  } else if (!ok) process.exitCode = 1
} catch (err) {
  console.error(err instanceof Error ? err.message : err)
  process.exitCode = 1
}
