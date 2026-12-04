// `npm run recap:seed -- <lesson-slug>`: turns the reviewed recap in docs/recaps/<slug>/ (a `<lang>.json` script and
// its `<lang>.mp3|ogg|m4a|webm` narration per language) into server/db/seeds/043_ai-recap-<slug>.sql. Refuses when a
// content rule is broken or a review is not marked done (docs/specs/ai-lesson-recap.md, BR-2).
import { readdir, readFile, writeFile } from 'node:fs/promises'
import { extname, join, resolve } from 'node:path'
import { AUDIO_TYPE_BY_EXTENSION, recapProblems, recapSeedSql, type RecapInput, type RecapScript } from '../ai/recapSeed.js'
import { type ContentLang } from '../types/lang.js'

const ROOT = resolve(import.meta.dirname, '../../..')
const LANGS: ContentLang[] = ['en', 'fr', 'vi']

async function readRecaps(dir: string): Promise<RecapInput[]> {
  const files = await readdir(dir)
  const inputs: RecapInput[] = []
  for (const lang of LANGS) {
    const audioFile = files.find((f) => f.startsWith(`${lang}.`) && AUDIO_TYPE_BY_EXTENSION[extname(f)])
    if (!files.includes(`${lang}.json`) || !audioFile) continue
    const script = JSON.parse(await readFile(join(dir, `${lang}.json`), 'utf8')) as RecapScript
    const audio = await readFile(join(dir, audioFile))
    inputs.push({ lang, script, audio, audioType: AUDIO_TYPE_BY_EXTENSION[extname(audioFile)] as string })
  }
  return inputs
}

async function main() {
  const slug = process.argv[2]
  if (!slug) throw new Error('Usage: npm run recap:seed -- <lesson-slug>')
  const inputs = await readRecaps(join(ROOT, 'docs/recaps', slug))
  if (inputs.length === 0) throw new Error(`No <lang>.json with its narration audio in docs/recaps/${slug}/`)
  const problems = inputs.flatMap((input) => recapProblems(slug, input))
  if (problems.length > 0) {
    for (const p of problems) console.error(`${p.object} ${p.path}: ${p.message}`)
    process.exitCode = 1
    return
  }
  const out = join(ROOT, 'server/db/seeds', `043_ai-recap-${slug}.sql`)
  await writeFile(out, recapSeedSql(slug, inputs))
  console.info(`Wrote ${out} (${inputs.map((i) => i.lang).join(', ')})`)
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err)
  process.exitCode = 1
})
