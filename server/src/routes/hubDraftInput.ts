// Request bodies and params of /api/admin/hub-drafts, checked before anything reaches the agent or the database.
import { HUB_DRAFT_SHELVES, type HubDraftCreateInput, type HubDraftShelf } from '../types/hubDraft.js'

export type HubDraftInputResult<T> = { ok: true; value: T } | { ok: false; field: string; error: string }

export const DRAFT_NAME_MAX = 60
export const DRAFT_DESCRIPTION_MAX = 500
export const DRAFT_COMMENT_MAX = 1000

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/

/** A draft id in a path; null when it isn't one (the route answers 404). */
export const parseDraftId = (value: unknown): string | null =>
  typeof value === 'string' && UUID.test(value) ? value : null

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

function text(body: Record<string, unknown>, field: string, max: number): HubDraftInputResult<string> {
  const value = body[field]
  if (typeof value !== 'string') return { ok: false, field, error: `${field} must be a string` }
  const trimmed = value.trim()
  if (trimmed.length === 0 || [...trimmed].length > max) {
    return { ok: false, field, error: `${field} must be 1 to ${max} characters` }
  }
  return { ok: true, value: trimmed }
}

export function parseHubDraftCreate(body: unknown): HubDraftInputResult<HubDraftCreateInput> {
  if (!isObject(body)) return { ok: false, field: 'body', error: 'body must be an object' }
  const shelf = body.shelf
  if (typeof shelf !== 'string' || !(HUB_DRAFT_SHELVES as readonly string[]).includes(shelf)) {
    return { ok: false, field: 'shelf', error: `shelf must be one of ${HUB_DRAFT_SHELVES.join(', ')}` }
  }
  const name = text(body, 'name', DRAFT_NAME_MAX)
  if (!name.ok) return name
  const description = text(body, 'description', DRAFT_DESCRIPTION_MAX)
  if (!description.ok) return description
  return { ok: true, value: { shelf: shelf as HubDraftShelf, name: name.value, description: description.value } }
}

export function parseHubDraftComment(body: unknown): HubDraftInputResult<string> {
  if (!isObject(body)) return { ok: false, field: 'body', error: 'body must be an object' }
  return text(body, 'comment', DRAFT_COMMENT_MAX)
}
