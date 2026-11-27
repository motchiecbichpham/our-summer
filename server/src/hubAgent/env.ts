// The environment the agent runs in: the server's, minus anything that would bill the run to an API key instead
// of the owner's Claude Code login (spec anti-goal 2).
// The cloud-provider switches go too: they would bill the run outside the subscription as well.
const API_VARIABLES = [
  'ANTHROPIC_API_KEY',
  'ANTHROPIC_AUTH_TOKEN',
  'ANTHROPIC_BASE_URL',
  'CLAUDE_CODE_USE_BEDROCK',
  'CLAUDE_CODE_USE_VERTEX',
  'CLAUDE_CODE_USE_FOUNDRY',
] as const

export function agentEnv(source: NodeJS.ProcessEnv = process.env): Record<string, string> {
  const env: Record<string, string> = {}
  for (const [key, value] of Object.entries(source)) {
    if (value !== undefined && !(API_VARIABLES as readonly string[]).includes(key)) env[key] = value
  }
  env.CLAUDE_AGENT_SDK_CLIENT_APP = 'our-summer-hub-agent'
  return env
}
