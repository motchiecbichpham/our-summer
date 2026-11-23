import Anthropic from '@anthropic-ai/sdk'
import { COACH_POSES } from '../types/coach.js'

export type CoachPrompt = {
  system: string
  caseBlock: string
  situation: string
}

export type Usage = { input: number; output: number; cacheRead: number }

/** What one LLM call gave back: the raw draft (checked later) and its token counts, if known. */
export type CoachAnswer = { draft: unknown; usage: Usage | null }

export type CoachWriter = (prompt: CoachPrompt) => Promise<CoachAnswer>

const NO_ANSWER: CoachAnswer = { draft: null, usage: null }

export const TIMEOUT_MS = 4000
export const MAX_TOKENS = 300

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
  openai: '',
}

export function coachModel(): string | null {
  const p = provider()
  if (p === 'none') return null
  return process.env.COACH_LLM_MODEL?.trim() || DEFAULT_MODEL[p] || null
}

let anthropic: Anthropic | null = null

const writeWithClaude: CoachWriter = async (prompt) => {
  if (!process.env.ANTHROPIC_API_KEY) return NO_ANSWER
  anthropic ??= new Anthropic()
  const model = coachModel()
  if (!model) return NO_ANSWER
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
  const usage: Usage = {
    input: response.usage.input_tokens,
    output: response.usage.output_tokens,
    cacheRead: response.usage.cache_read_input_tokens ?? 0,
  }
  if (response.stop_reason === 'refusal' || response.stop_reason === 'max_tokens') return { draft: null, usage }
  const block = response.content.find((b) => b.type === 'text')
  return { draft: block && block.type === 'text' ? JSON.parse(block.text) : null, usage }
}

let writer: CoachWriter | null = null

export function setCoachWriter(fake: CoachWriter | null): void {
  writer = fake
}

/** Never throws: any failure is `{ draft: null }`. Usage comes back with the draft (no shared state between calls). */
export async function writeCoachText(prompt: CoachPrompt): Promise<CoachAnswer> {
  try {
    if (writer) return await writer(prompt)
    const p = provider()
    if (p === 'none') return NO_ANSWER
    if (p === 'openai') {
      const { writeWithOpenai } = await import('./llmOpenai.js')
      return await writeWithOpenai(prompt)
    }
    return await writeWithClaude(prompt)
  } catch (err) {
    console.warn('coach LLM call failed:', err instanceof Error ? err.name : 'error')
    return NO_ANSWER
  }
}
