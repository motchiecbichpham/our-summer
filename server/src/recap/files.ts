// Where the recap authoring files live (docs/ai-recaps/README.md).
import { readFile, readdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { sqlRoot } from '../db/runSqlFiles.js'
import { type ContentLang } from '../types/lang.js'
import { parseScript, type ParsedScript } from './script.js'

export const recapsRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../docs/ai-recaps')
/** Voiced audio and timings waiting for review; not committed (the seed file carries them once reviewed). */
export const voicedRoot = path.join(recapsRoot, 'voiced')

export const scriptPath = (slug: string) => path.join(recapsRoot, `${slug}.json`)
export const voicedAudioPath = (slug: string, lang: ContentLang) => path.join(voicedRoot, `${slug}.${lang}.mp3`)
export const voicedTimingPath = (slug: string, lang: ContentLang) => path.join(voicedRoot, `${slug}.${lang}.timing.json`)
export const seedPath = (slug: string, lang: ContentLang) => path.join(sqlRoot, 'seeds', `043_recap-${slug}-${lang}.sql`)

export async function loadScript(slug: string): Promise<ParsedScript> {
  const text = await readFile(scriptPath(slug), 'utf8')
  return parseScript(JSON.parse(text) as unknown, slug)
}

/** The slugs that have a script. */
export async function scriptSlugs(): Promise<string[]> {
  const names = await readdir(recapsRoot)
  return names.filter((n) => n.endsWith('.json')).map((n) => n.slice(0, -'.json'.length)).sort()
}
