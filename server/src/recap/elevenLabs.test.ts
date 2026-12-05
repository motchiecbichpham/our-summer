import { describe, expect, it, vi } from 'vitest'
import { voice, voiceConfig } from './elevenLabs.js'
import { steadyAlignment } from './testAlignment.js'

describe('voiceConfig', () => {
  it('needs a key and a voice', () => {
    expect(() => voiceConfig('en', {})).toThrow(/ELEVENLABS_API_KEY/)
    expect(() => voiceConfig('en', { ELEVENLABS_API_KEY: 'k' })).toThrow(/ELEVENLABS_VOICE_ID/)
  })

  it('takes a per-language voice and model over the defaults', () => {
    const env = { ELEVENLABS_API_KEY: 'k', ELEVENLABS_VOICE_ID: 'v', ELEVENLABS_VOICE_ID_VI: 'v-vi' }
    expect(voiceConfig('vi', env)).toEqual({ apiKey: 'k', voiceId: 'v-vi', modelId: 'eleven_flash_v2_5' })
    expect(voiceConfig('fr', { ...env, ELEVENLABS_MODEL_ID_FR: 'm' })).toEqual({ apiKey: 'k', voiceId: 'v', modelId: 'm' })
  })
})

describe('voice', () => {
  const config = { apiKey: 'key', voiceId: 'voice', modelId: 'eleven_flash_v2_5' }

  it('asks for timings and returns the audio bytes', async () => {
    const alignment = steadyAlignment('Xin chào')
    const fetchFn = vi.fn(async () =>
      new Response(JSON.stringify({ audio_base64: Buffer.from('mp3').toString('base64'), alignment })),
    )
    const voiced = await voice('Xin chào', 'vi', config, fetchFn as unknown as typeof fetch)
    expect(voiced.audio.toString()).toBe('mp3')
    expect(voiced.alignment).toEqual(alignment)
    const [url, init] = fetchFn.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toContain('/voice/with-timestamps?output_format=mp3_44100_64')
    expect((init.headers as Record<string, string>)['xi-api-key']).toBe('key')
    expect(JSON.parse(String(init.body))).toEqual({ text: 'Xin chào', model_id: 'eleven_flash_v2_5', language_code: 'vi' })
  })

  it('reports an error answer', async () => {
    const fetchFn = vi.fn(async () => new Response('bad key', { status: 401 }))
    await expect(voice('Hi', 'en', config, fetchFn as unknown as typeof fetch)).rejects.toThrow(/401: bad key/)
  })
})
