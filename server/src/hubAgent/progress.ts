// The design steps the draft page shows, read from the agent's tool calls. Steps are not stored.
import path from 'node:path'
import { type HubDraftStep } from '../types/hubDraft.js'

export type Progress = { step: HubDraftStep; detail: string }

const short = (text: string, max = 120) => (text.length > max ? `${text.slice(0, max - 1)}…` : text)

export function progressOf(tool: string, input: Record<string, unknown>): Progress | null {
  const str = (key: string) => (typeof input[key] === 'string' ? (input[key] as string) : '')
  if (tool === 'WebFetch') return { step: 'researching', detail: short(str('url')) }
  if (tool === 'WebSearch') return { step: 'researching', detail: short(str('query')) }
  if (tool === 'Write' || tool === 'Edit') {
    const file = str('file_path')
    if (/\.(mjs|sim\.json)$/.test(file)) return { step: 'modelling', detail: path.basename(file) }
    if (file.endsWith('.meta.json')) return { step: 'checking', detail: path.basename(file) }
    return null
  }
  if (tool === 'Bash') {
    const command = str('command')
    if (command.includes('hub-seed.mjs')) return { step: 'checking', detail: 'hub-seed.mjs' }
    if (command.includes('markers.html') || command.includes('markers.png')) return { step: 'checking', detail: 'markers.png' }
    if (command.includes('render.mjs')) return { step: 'rendering', detail: 'render.mjs' }
    if (command.includes('--screenshot')) return { step: 'rendering', detail: 'preview.png' }
    return null
  }
  if (tool === 'Read' && str('file_path').endsWith('markers.png')) return { step: 'checking', detail: 'markers.png' }
  return null
}
