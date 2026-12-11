// Port of the parts of client/src/api/profile.ts the app uses (docs/specs/profile.md, "API"). Errors stay
// `ApiRequestError`; components/profile/profileErrors.ts reads them with the shared profile rules.
import { type AgeGroup, type ContentLang, type Profile } from '../shared'
import { apiFetch } from './client'

type ProfileBody = { profile: Profile }

export type ProfileChanges = { nickname?: string; lang?: ContentLang; ageGroup?: AgeGroup }

/** `GET /api/profile`: the student's own account, with `createdAt`. */
export const getProfile = async (signal?: AbortSignal): Promise<Profile> =>
  (await apiFetch<ProfileBody>('/api/profile', { signal })).profile

/** `PATCH /api/profile`: nickname, language (sets `preferredLang`) or age range. */
export const updateProfile = async (changes: ProfileChanges): Promise<Profile> =>
  (await apiFetch<ProfileBody>('/api/profile', { method: 'PATCH', body: changes })).profile

/** `POST /api/profile/tour`: the coach marks ended (finished or skipped); the server keeps the first time. */
export const markTourDone = async (): Promise<Profile> =>
  (await apiFetch<ProfileBody>('/api/profile/tour', { method: 'POST', body: {} })).profile

/** `POST /api/profile/password`: needs the current password; signs out the student's other devices. */
export const changePassword = async (values: { currentPassword: string; newPassword: string }): Promise<Profile> =>
  (await apiFetch<ProfileBody>('/api/profile/password', { method: 'POST', body: values })).profile

/** `POST /api/profile/delete` (204): deletes the account and every session of it. */
export const deleteAccount = (password: string): Promise<void> =>
  apiFetch<void>('/api/profile/delete', { method: 'POST', body: { password } })
