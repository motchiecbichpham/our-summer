// Port of the parts of client/src/api/profile.ts that mobile screens use so far.
import { type AgeGroup, type Profile } from '../shared'
import { apiFetch } from './client'

type ProfileBody = { profile: Profile }

/** `PATCH /api/profile`: Home's age question sets the range this way. */
export const updateProfile = async (changes: { ageGroup?: AgeGroup }): Promise<Profile> =>
  (await apiFetch<ProfileBody>('/api/profile', { method: 'PATCH', body: changes })).profile

/** `POST /api/profile/tour`: the coach marks ended (finished or skipped); the server keeps the first time. */
export const markTourDone = async (): Promise<Profile> =>
  (await apiFetch<ProfileBody>('/api/profile/tour', { method: 'POST', body: {} })).profile
