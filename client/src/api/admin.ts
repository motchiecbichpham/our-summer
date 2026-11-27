import {
  type AdminCaseStudy,
  type AdminCaseStudyInput,
  type AdminContentSummary,
  type AdminExperiment,
  type AdminExperimentInput,
  type AdminProblem,
} from './types'

export class AdminError extends Error {
  readonly status: number
  readonly field?: string
  readonly problems: AdminProblem[]

  constructor(status: number, message: string, field?: string, problems: AdminProblem[] = []) {
    super(message)
    this.name = 'AdminError'
    this.status = status
    this.field = field
    this.problems = problems
  }
}

type Method = 'GET' | 'POST' | 'PUT' | 'DELETE'

/** A request to `/api/admin/<path>`: JSON in and out, and an AdminError with the server's message on failure. */
export async function request<T>(method: Method, path: string, body?: unknown, signal?: AbortSignal): Promise<T> {
  const sendsBody = method === 'POST' || method === 'PUT'
  let res: Response
  try {
    res = await fetch(`/api/admin/${path}`, {
      method,
      signal,
      headers: sendsBody ? { 'Content-Type': 'application/json' } : undefined,
      body: sendsBody ? JSON.stringify(body ?? {}) : undefined,
    })
  } catch (err) {
    if (signal?.aborted) throw err
    throw new AdminError(0, err instanceof Error ? err.message : 'Network error')
  }

  if (res.status === 204) return undefined as T
  let json: unknown = null
  try {
    json = await res.json()
  } catch {
  }
  if (!res.ok) {
    const { error, field, problems } = (json ?? {}) as { error?: unknown; field?: unknown; problems?: unknown }
    throw new AdminError(
      res.status,
      typeof error === 'string' ? error : `Request failed (${res.status})`,
      typeof field === 'string' ? field : undefined,
      Array.isArray(problems) ? (problems as AdminProblem[]) : [],
    )
  }
  return json as T
}

/** The two content kinds the admin edits, by their API path. */
export type AdminKind = 'case-studies' | 'experiments'

export type AdminRecord<K extends AdminKind> = K extends 'case-studies' ? AdminCaseStudy : AdminExperiment
export type AdminInput<K extends AdminKind> = K extends 'case-studies' ? AdminCaseStudyInput : AdminExperimentInput

export const listAdminContent = async (kind: AdminKind, signal?: AbortSignal) =>
  (await request<{ items: AdminContentSummary[] }>('GET', kind, undefined, signal)).items

export const getAdminRecord = <K extends AdminKind>(kind: K, slug: string, signal?: AbortSignal) =>
  request<AdminRecord<K>>('GET', `${kind}/${slug}`, undefined, signal)

export const createAdminRecord = <K extends AdminKind>(kind: K, input: AdminInput<K>) =>
  request<AdminRecord<K>>('POST', kind, input)

export const updateAdminRecord = <K extends AdminKind>(kind: K, slug: string, input: AdminInput<K>) =>
  request<AdminRecord<K>>('PUT', `${kind}/${slug}`, input)

export const deleteAdminRecord = (kind: AdminKind, slug: string) => request<void>('DELETE', `${kind}/${slug}`)
