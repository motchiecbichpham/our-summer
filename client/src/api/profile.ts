import { type AgeGroup, type Profile, type ProfileErrorField } from './types'

export class ProfileError extends Error {
  readonly status: number
  readonly field?: ProfileErrorField

  constructor(status: number, message: string, field?: ProfileErrorField) {
    super(message)
    this.name = 'ProfileError'
    this.status = status
    this.field = field
  }
}

const FIELDS: readonly ProfileErrorField[] = ['nickname', 'email', 'password', 'currentPassword', 'lang', 'ageGroup']

async function request<T>(method: 'GET' | 'POST' | 'PATCH', path: string, body?: unknown, signal?: AbortSignal): Promise<T> {
  let res: Response
  try {
    res = await fetch(`/api/profile${path}`, {
      method,
      signal,
      headers: method === 'GET' ? undefined : { 'Content-Type': 'application/json' },
      body: method === 'GET' ? undefined : JSON.stringify(body ?? {}),
    })
  } catch (err) {
    if (signal?.aborted) throw err
    throw new ProfileError(0, err instanceof Error ? err.message : 'Network error')
  }

  if (res.status === 204) return undefined as T
  let json: unknown = null
  try {
    json = await res.json()
  } catch {
  }
  if (!res.ok) {
    const { error, field } = (json ?? {}) as { error?: unknown; field?: unknown }
    throw new ProfileError(
      res.status,
      typeof error === 'string' ? error : `Request failed (${res.status})`,
      FIELDS.find((f) => f === field),
    )
  }
  return json as T
}

type ProfileBody = { profile: Profile }

export const getProfile = async (signal?: AbortSignal) => (await request<ProfileBody>('GET', '', undefined, signal)).profile

export const updateProfile = async (changes: { nickname?: string; lang?: Profile['preferredLang']; ageGroup?: AgeGroup }) =>
  (await request<ProfileBody>('PATCH', '', changes)).profile

/** The product tour ended (finished or skipped); the first time is kept. */
export const markTourDone = async () => (await request<ProfileBody>('POST', '/tour', {})).profile

export const changeEmail = async (values: { email: string; currentPassword: string }) =>
  (await request<ProfileBody>('POST', '/email', values)).profile

export const changePassword = async (values: { currentPassword: string; newPassword: string }) =>
  (await request<ProfileBody>('POST', '/password', values)).profile

export const deleteAccount = (password: string) => request<void>('POST', '/delete', { password })
