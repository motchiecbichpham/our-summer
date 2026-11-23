import OpenAI from 'openai'
import { coachModel, MAX_TOKENS, OUTPUT_SCHEMA, TIMEOUT_MS, type CoachWriter } from './llm.js'

let client: OpenAI | null = null

export const writeWithOpenai: CoachWriter = async (prompt) => {
  if (!process.env.OPENAI_API_KEY) return { draft: null, usage: null }
  const model = coachModel()
  if (!model) return { draft: null, usage: null }
  client ??= new OpenAI()
  const response = await client.chat.completions.create(
    {
      model,
      max_completion_tokens: MAX_TOKENS,
      messages: [
        { role: 'system', content: `${prompt.system}\n\n${prompt.caseBlock}` },
        { role: 'user', content: prompt.situation },
      ],
      response_format: {
        type: 'json_schema',
        json_schema: { name: 'coach_message', strict: true, schema: OUTPUT_SCHEMA as unknown as Record<string, unknown> },
      },
    },
    { timeout: TIMEOUT_MS, maxRetries: 0 },
  )
  const usage = response.usage
    ? {
        input: response.usage.prompt_tokens,
        output: response.usage.completion_tokens,
        cacheRead: response.usage.prompt_tokens_details?.cached_tokens ?? 0,
      }
    : null
  const message = response.choices[0]?.message
  if (!message || message.refusal || !message.content) return { draft: null, usage }
  return { draft: JSON.parse(message.content), usage }
}
