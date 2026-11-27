// One design round: the 3d-object agent through the Claude Agent SDK, on the owner's Claude Code login (never an
// API key), in the repo with its project settings, limited to the design tools (guard.ts).
import { query, type CanUseTool, type HookCallback, type SDKMessage } from '@anthropic-ai/claude-agent-sdk'
import { agentEnv } from './env.js'
import { checkToolUse, DESIGN_TOOLS } from './guard.js'
import { REPO_ROOT } from './paths.js'
import { progressOf, type Progress } from './progress.js'

export type RunInput = {
  draftId: string
  prompt: string
  /** The session to resume; null starts a new one. */
  resume: string | null
  scratch: string
}

export type RunHooks = {
  onSession: (sessionId: string) => void
  onProgress: (progress: Progress) => void
}

/** `text`: the agent's final reply, which ends with the round's JSON block. */
export type RunOutcome = { ok: true; text: string } | { ok: false; error: string }

export type DesignRunner = (input: RunInput, hooks: RunHooks) => Promise<RunOutcome>

export const NOT_LOGGED_IN = 'Claude Code is not logged in: run `claude` in a terminal and sign in.'
export const API_KEY_IN_USE = 'The design run would be billed to an API key, so it was stopped. Remove the key from the agent’s environment and sign in to Claude Code.'

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const looksLikeAuth = (text: string) => /not logged in|log ?in|authenticat|oauth|\/login|credential/i.test(text)

export const sdkRunner: DesignRunner = async (input, hooks) => {
  const abort = new AbortController()
  const guard: CanUseTool = async (tool, toolInput) => {
    const decision = checkToolUse(tool, toolInput, input.scratch)
    return decision.allow ? { behavior: 'allow', updatedInput: toolInput } : { behavior: 'deny', message: decision.reason }
  }
  // The hook runs on every call, even where a settings rule would allow it without asking canUseTool.
  const preToolUse: HookCallback = async (hookInput) => {
    if (hookInput.hook_event_name !== 'PreToolUse') return {}
    const toolInput = isRecord(hookInput.tool_input) ? hookInput.tool_input : {}
    const decision = checkToolUse(hookInput.tool_name, toolInput, input.scratch)
    if (decision.allow) {
      const progress = progressOf(hookInput.tool_name, toolInput)
      if (progress) hooks.onProgress(progress)
      return {}
    }
    return {
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        permissionDecision: 'deny',
        permissionDecisionReason: decision.reason,
      },
    }
  }

  let text: string | null = null
  let error: string | null = null
  try {
    const run = query({
      prompt: input.prompt,
      options: {
        abortController: abort,
        cwd: REPO_ROOT,
        env: agentEnv(),
        agent: '3d-object',
        settingSources: ['project'],
        tools: [...DESIGN_TOOLS],
        skills: ['figma-3d-object'],
        permissionMode: 'default',
        canUseTool: guard,
        hooks: { PreToolUse: [{ hooks: [preToolUse] }] },
        ...(input.resume ? { resume: input.resume } : {}),
      },
    })
    for await (const message of run as AsyncIterable<SDKMessage>) {
      if ('session_id' in message && typeof message.session_id === 'string' && message.session_id) {
        hooks.onSession(message.session_id)
      }
      if (message.type === 'system' && message.subtype === 'init' && message.apiKeySource !== 'none') {
        error = API_KEY_IN_USE
        abort.abort()
        break
      }
      if (message.type === 'auth_status' && message.error) {
        error = NOT_LOGGED_IN
        abort.abort()
        break
      }
      if (message.type === 'assistant' && message.error === 'authentication_failed') {
        error = NOT_LOGGED_IN
      }
      if (message.type === 'result') {
        if (message.subtype === 'success' && !message.is_error) text = message.result
        else if (!error) {
          const detail = message.subtype === 'success' ? message.result : message.subtype
          error = looksLikeAuth(detail) ? NOT_LOGGED_IN : `The design run stopped: ${detail}`
        }
      }
    }
  } catch (err) {
    if (!error) {
      const message = err instanceof Error ? err.message : String(err)
      error = looksLikeAuth(message) ? NOT_LOGGED_IN : `The design run failed: ${message}`
    }
  }
  if (error) return { ok: false, error }
  if (text === null) return { ok: false, error: 'The design run ended without a reply' }
  return { ok: true, text }
}
