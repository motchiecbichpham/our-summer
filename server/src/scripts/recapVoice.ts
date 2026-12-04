// `npm run recap:voice -- <lesson-slug> <lang>`: voices docs/recaps/<slug>/<lang>.script.json with ElevenLabs and writes
// <lang>.mp3 and <lang>.json next to it (captions, stops and cues timed from the voice), with every review still to do.
// Needs ELEVENLABS_API_KEY and ELEVENLABS_VOICE_ID (server/.env); ELEVENLABS_MODEL_ID is optional. See
// docs/recaps/README.md.
import 'dotenv/config'
import { readFile, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { recapProblems, type RecapScript } from '../ai/recapSeed.js'
import {
  DEFAULT_MODELS,
  sourceProblems,
  timingFromAlignment,
  type VoiceAlignment,
  type VoiceRecord,
  voiceRequest,
  type VoiceSource,
} from '../ai/recapVoice.js'
import { type ContentLang } from '../types/lang.js'

const ROOT = resolve(import.meta.dirname, '../../..')
const LANGS: readonly string[] = ['en', 'fr', 'vi']
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/

type VoiceResponse = { audio_base64: string; alignment: VoiceAlignment | null }

function requiredEnv(name: string): string {
  const value = process.env[name]?.trim()
  if (!value) throw new Error(`${name} is not set (server/.env); see docs/recaps/README.md`)
  return value
}

async function voice(source: VoiceSource, lang: ContentLang): Promise<{ audio: Buffer; alignment: VoiceAlignment; record: VoiceRecord }> {
  const apiKey = requiredEnv('ELEVENLABS_API_KEY')
  const voiceId = requiredEnv('ELEVENLABS_VOICE_ID')
  const modelId = process.env.ELEVENLABS_MODEL_ID?.trim() || DEFAULT_MODELS[lang]
  const request = voiceRequest(source, lang, { voiceId, modelId })
  const res = await fetch(request.url, {
    method: 'POST',
    headers: { 'xi-api-key': apiKey, 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(request.body),
  })
  if (!res.ok) {
    const detail = (await res.text().catch(() => '')).slice(0, 500)
    throw new Error(`ElevenLabs answered ${res.status}: ${detail}`)
  }
  const body = (await res.json()) as VoiceResponse
  if (!body.alignment) throw new Error('ElevenLabs sent no character timings')
  return {
    audio: Buffer.from(body.audio_base64, 'base64'),
    alignment: body.alignment,
    record: { provider: 'elevenlabs', voiceId, modelId },
  }
}

async function main() {
  const [slug, lang] = process.argv.slice(2)
  if (!slug || !SLUG.test(slug) || !lang || !LANGS.includes(lang)) {
    throw new Error('Usage: npm run recap:voice -- <lesson-slug> <en|fr|vi>')
  }
  const dir = join(ROOT, 'docs/recaps', slug)
  const source = JSON.parse(await readFile(join(dir, `${lang}.script.json`), 'utf8')) as VoiceSource
  const problems = sourceProblems(source)
  if (problems.length > 0) throw new Error(`${slug}/${lang}.script.json:\n${problems.join('\n')}`)

  const { audio, alignment, record } = await voice(source, lang as ContentLang)
  const script: RecapScript & { voice: VoiceRecord } = {
    ...timingFromAlignment(source, alignment),
    voice: record,
    reviewed: { script: false, voice: false, ...(lang === 'en' ? {} : { nativeSpeaker: false }) },
  }
  await writeFile(join(dir, `${lang}.mp3`), audio)
  await writeFile(join(dir, `${lang}.json`), `${JSON.stringify(script, null, 2)}\n`)
  console.info(`Wrote docs/recaps/${slug}/${lang}.mp3 (${(audio.length / 1024).toFixed(0)} KB, ${script.durationSeconds} s) and ${lang}.json`)

  // The content rules now; the reviews come next (recap:seed refuses until they are marked done).
  const content = recapProblems(slug, { lang: lang as ContentLang, script, audio, audioType: 'audio/mpeg' }).filter(
    (p) => !p.path.startsWith('reviewed.'),
  )
  for (const p of content) console.warn(`Fix before seeding: ${p.path}: ${p.message}`)
  if (content.length === 0) console.info('Content rules pass. Review the script and the voice, then mark them in the .json.')
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err)
  process.exitCode = 1
})
