// Writes the coach's words with an LLM. The provider is a setting, so the cheapest model can be
// picked by testing (docs/specs/practice-coach.md, "The call"). Every failure returns null,
// and the route falls back to the client's templates.
import Anthropic from '@anthropic-ai/sdk'
import { COACH_POSES } from '../types/coach.js'

export type CoachPrompt = {
  /** Same for every case: cached first */
  system: string
  /** Same for a case and language: cached next */
  caseBlock: string
  /** The changing part */
  situation: string
}

/** The raw JSON the model returned (checked by check.ts), or null. */
export type CoachWriter = (prompt: CoachPrompt) => Promise<unknown>

export const TIMEOUT_MS = 4000
export const MAX_TOKENS = 300

/** The JSON the model must return. Shared by every provider. */
export const OUTPUT_SCHEMA = {
  type: 'object',
  properties: {
    text: { type: 'string', description: 'The message, with placeholders like {device}' },
    pose: { type: 'string', enum: [...COACH_POSES] },
  },
  required: ['text', 'pose'],
  additionalProperties: false,
} as const

type Provider = 'anthropic' | 'openai' | 'none'

const provider = (): Provider => {
  const value = (process.env.COACH_LLM_PROVIDER ?? 'anthropic').trim()
  return value === 'openai' || value === 'none' ? value : 'anthropic'
}

const DEFAULT_MODEL: Record<Exclude<Provider, 'none'>, string> = {
  anthropic: 'claude-haiku-5-5',
  // No default: OpenAI prices change, so the model to compare is named in .env.
  openai: '',
}

export function coachModel(): string | null {
  const p = provider()
  if (p === 'none') return null
  return process.env.COACH_LLM_MODEL?.trim() || DEFAULT_MODEL[p] || null
}

export type Usage = { input: number; output: number; cacheRead: number }
export const lastCall = { usage: null as Usage | null }

let anthropic: Anthropic | null = null

const writeWithClaude: CoachWriter = async (prompt) => {
  if (!process.env.ANTHROPIC_API_KEY) return null
  anthropic ??= new Anthropic()
  const model = coachModel()
  if (!model) return null
  const response = await anthropic.messages.create(
    {
      model,
      max_tokens: MAX_TOKENS,
      system: [
        { type: 'text', text: prompt.system },
        { type: 'text', text: prompt.caseBlock, cache_control: { type: 'ephemeral' } },
      ],
      messages: [{ role: 'user', content: prompt.situation }],
      output_config: { effort: 'low', format: { type: 'json_schema', schema: OUTPUT_SCHEMA } },
    },
    { timeout: TIMEOUT_MS, maxRetries: 0 },
  )
  lastCall.usage = {
    input: response.usage.input_tokens,
    output: response.usage.output_tokens,
    cacheRead: response.usage.cache_read_input_tokens ?? 0,
  }
  if (response.stop_reason === 'refusal' || response.stop_reason === 'max_tokens') return null
  const block = response.content.find((b) => b.type === 'text')
  return block && block.type === 'text' ? JSON.parse(block.text) : null
}

let writer: CoachWriter | null = null

/** Tests replace the writer, so no real API is called. Pass null to go back to the env setting. */
export function setCoachWriter(fake: CoachWriter | null): void {
  writer = fake
}

/** The model's JSON, or null when there is no provider, no key, or any failure. */
export async function writeCoachText(prompt: CoachPrompt): Promise<unknown> {
  lastCall.usage = null
  try {
    if (writer) return await writer(prompt)
    const p = provider()
    if (p === 'none') return null
    if (p === 'openai') {
      const { writeWithOpenai } = await import('./llmOpenai.js')
      return await writeWithOpenai(prompt)
    }
    return await writeWithClaude(prompt)
  } catch (err) {
    // Timeouts, API errors, invalid JSON: the template is used.
    console.warn('coach LLM call failed:', err instanceof Error ? err.name : 'error')
    return null
  }
}
