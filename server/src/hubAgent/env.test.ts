import { describe, expect, it } from 'vitest'
import { agentEnv } from './env.js'

describe('the design agent environment', () => {
  it('drops every variable that would bill the run to an API key or a cloud provider', () => {
    const env = agentEnv({
      PATH: '/usr/bin',
      HOME: '/Users/owner',
      ANTHROPIC_API_KEY: 'sk-ant-test',
      ANTHROPIC_AUTH_TOKEN: 'token',
      ANTHROPIC_BASE_URL: 'https://proxy.example',
      CLAUDE_CODE_USE_BEDROCK: '1',
      CLAUDE_CODE_USE_VERTEX: '1',
      CLAUDE_CODE_USE_FOUNDRY: '1',
      DATABASE_URL: 'postgres://localhost/our_summer',
    })
    expect(env).toEqual({
      PATH: '/usr/bin',
      HOME: '/Users/owner',
      DATABASE_URL: 'postgres://localhost/our_summer',
      CLAUDE_AGENT_SDK_CLIENT_APP: 'our-summer-hub-agent',
    })
  })

  it('reads process.env by default and never changes it', () => {
    const before = process.env.ANTHROPIC_API_KEY
    process.env.ANTHROPIC_API_KEY = 'sk-ant-test'
    try {
      expect(agentEnv().ANTHROPIC_API_KEY).toBeUndefined()
      expect(process.env.ANTHROPIC_API_KEY).toBe('sk-ant-test')
    } finally {
      if (before === undefined) delete process.env.ANTHROPIC_API_KEY
      else process.env.ANTHROPIC_API_KEY = before
    }
  })
})
