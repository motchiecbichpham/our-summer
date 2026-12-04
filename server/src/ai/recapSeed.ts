// The last authoring step of Pin's recap (docs/specs/ai-lesson-recap.md, scope 7, BR-2): a reviewed script and its
// reviewed narration become a seed file. Pure: `scripts/recapSeed.ts` reads the files and writes what this returns.
import { type RecapCaption } from './recap.js'
import { validateRecap, type RecapObject } from '../content/validateRecap.js'
import { type Problem } from '../content/validate.js'
import { type AiRecapCue } from '../types/aiBasics.js'
import { type ContentLang } from '../types/lang.js'

/** `docs/recaps/<slug>/<lang>.json`: the timed script, and who signed off each review. */
export type RecapScript = {
  durationSeconds: number
  stops: number[]
  cues: AiRecapCue[]
  captions: RecapCaption[]
  /** Every review the spec asks for is done: the script, the voice, and (FR, VI) a native speaker's read. */
  reviewed: { script: boolean; voice: boolean; nativeSpeaker?: boolean }
}

export type RecapInput = { lang: ContentLang; script: RecapScript; audio: Buffer; audioType: string }

export const AUDIO_TYPE_BY_EXTENSION: Record<string, string> = {
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.m4a': 'audio/mp4',
  '.webm': 'audio/webm',
}

/** What stops a recap from being seeded: a content rule it breaks, or a review not done. */
export function recapProblems(slug: string, input: RecapInput): Problem[] {
  const { lang, script } = input
  const object: RecapObject = {
    slug,
    lang,
    duration_seconds: script.durationSeconds,
    stops: script.stops,
    cues: script.cues,
    captions: script.captions,
    audio_bytes: input.audio.length,
    audio_type: input.audioType,
  }
  const problems = validateRecap(object)
  const missing = [
    !script.reviewed?.script && 'reviewed.script',
    !script.reviewed?.voice && 'reviewed.voice',
    lang !== 'en' && !script.reviewed?.nativeSpeaker && 'reviewed.nativeSpeaker',
  ].filter((p): p is string => !!p)
  return [
    ...problems,
    ...missing.map((path) => ({ object: `ai_lesson_recap:${slug}:${lang}`, path, message: 'must be done before seeding' })),
  ]
}

/** A dollar-quote tag that doesn't occur in `text`. */
function quoteTag(base: string, text: string): string {
  let tag = base
  for (let i = 1; text.includes(`$${tag}$`); i += 1) tag = `${base}${i}`
  return tag
}

const dollarQuoted = (base: string, text: string) => {
  const tag = quoteTag(base, text)
  return `$${tag}$${text}$${tag}$`
}

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/

/** The seed SQL for one lesson's recaps: upserted by lesson and language, so it is safe to run twice. */
export function recapSeedSql(slug: string, inputs: readonly RecapInput[]): string {
  if (!SLUG.test(slug)) throw new Error(`Not a lesson slug: ${slug}`)
  const rows = inputs.map(({ lang, script, audio, audioType }) => {
    const json = JSON.stringify({ stops: script.stops, cues: script.cues, captions: script.captions })
    const base64 = audio.toString('base64').replace(/.{1,120}/g, '$&\n')
    return `  ('${lang}', ${Number(script.durationSeconds)}, ${dollarQuoted('json', json)}::jsonb, '${audioType}',
   decode(replace(${dollarQuoted('b64', `\n${base64}`)}, E'\\n', ''), 'base64'))`
  })
  return `-- Pin's recap for the AI lesson "${slug}" (docs/specs/ai-lesson-recap.md), written by \`npm run recap:seed\` from
-- docs/recaps/${slug}/ after every review was done. Don't edit by hand. Safe to run twice: upserted by lesson and language.

insert into ai_lesson_recap (lesson_id, lang, duration_seconds, stops, cues, captions, audio, audio_type)
select al.id, v.lang, v.duration, v.recap->'stops', v.recap->'cues', v.recap->'captions', v.audio, v.audio_type
  from ai_lesson al
 cross join (values
${rows.join(',\n')}
 ) as v(lang, duration, recap, audio_type, audio)
 where al.slug = '${slug}'
on conflict (lesson_id, lang) do update
   set duration_seconds = excluded.duration_seconds, stops = excluded.stops, cues = excluded.cues,
       captions = excluded.captions, audio = excluded.audio, audio_type = excluded.audio_type;
`
}
