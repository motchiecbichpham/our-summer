// The AI voice for Pin's recap (docs/ai-recaps/README.md): ElevenLabs text to speech with character timings. Used
// only in the authoring step, never while a student watches.
import { type ContentLang } from '../types/lang.js'
import { type Alignment } from './timing.js'

const API = 'https://api.elevenlabs.io/v1/text-to-speech'
/** 64 kbit/s keeps 90 s of speech near 720 KB, under the 1.5 MB limit (NFR-1). */
const OUTPUT_FORMAT = 'mp3_44100_64'
/** Multilingual v2 speaks EN and FR well; Vietnamese needs a model that has it (Flash v2.5). */
const DEFAULT_MODELS: Record<ContentLang, string> = { en: 'eleven_multilingual_v2', fr: 'eleven_multilingual_v2', vi: 'eleven_flash_v2_5' }
/** Models that accept `language_code`. */
const LANGUAGE_CODE_MODELS = new Set(['eleven_flash_v2_5', 'eleven_turbo_v2_5'])

export type VoiceConfig = { apiKey: string; voiceId: string; modelId: string }

const upper = (lang: ContentLang) => lang.toUpperCase()

/** Reads the voice settings for `lang` from the environment; throws naming what is missing. */
export function voiceConfig(lang: ContentLang, env: NodeJS.ProcessEnv = process.env): VoiceConfig {
  const apiKey = env.ELEVENLABS_API_KEY?.trim()
  const voiceId = (env[`ELEVENLABS_VOICE_ID_${upper(lang)}`] || env.ELEVENLABS_VOICE_ID)?.trim()
  const modelId = (env[`ELEVENLABS_MODEL_ID_${upper(lang)}`] || DEFAULT_MODELS[lang]).trim()
  if (!apiKey) throw new Error('ELEVENLABS_API_KEY is not set in server/.env')
  if (!voiceId) throw new Error(`Set ELEVENLABS_VOICE_ID (or ELEVENLABS_VOICE_ID_${upper(lang)}) in server/.env`)
  return { apiKey, voiceId, modelId }
}

export type Voiced = { audio: Buffer; alignment: Alignment }

const isAlignment = (v: unknown): v is Alignment => {
  const a = v as Partial<Alignment> | null
  return (
    !!a &&
    Array.isArray(a.characters) &&
    Array.isArray(a.character_start_times_seconds) &&
    Array.isArray(a.character_end_times_seconds)
  )
}

/** Voices `text` and returns the MP3 and when each character is spoken. */
export async function voice(text: string, lang: ContentLang, config: VoiceConfig, fetchFn: typeof fetch = fetch): Promise<Voiced> {
  const body: Record<string, unknown> = { text, model_id: config.modelId }
  if (LANGUAGE_CODE_MODELS.has(config.modelId)) body.language_code = lang
  const res = await fetchFn(`${API}/${encodeURIComponent(config.voiceId)}/with-timestamps?output_format=${OUTPUT_FORMAT}`, {
    method: 'POST',
    headers: { 'xi-api-key': config.apiKey, 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(body),
  })
  if (!res.ok) {
    const detail = await res.text().catch(() => '')
    throw new Error(`ElevenLabs answered ${res.status}: ${detail.slice(0, 300)}`)
  }
  const json = (await res.json()) as { audio_base64?: unknown; alignment?: unknown }
  if (typeof json.audio_base64 !== 'string' || !isAlignment(json.alignment)) {
    throw new Error('ElevenLabs answered without audio or character timings')
  }
  return { audio: Buffer.from(json.audio_base64, 'base64'), alignment: json.alignment }
}
