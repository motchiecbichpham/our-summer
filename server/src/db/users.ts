import { pool } from './pool.js'
import { type AgeGroup } from '../types/caseStudy.js'
import { type ContentLang } from '../types/lang.js'
import { type Profile, type PublicUser } from '../types/user.js'

export type UserRow = {
  id: number
  nickname: string
  email: string
  preferred_lang: ContentLang
  is_admin: boolean
  age_group: AgeGroup | null
  tour_done_at: Date | null
}

export const PUBLIC_COLUMNS = 'id, nickname, email, preferred_lang, is_admin, age_group, tour_done_at'

export const toPublicUser = (row: UserRow): PublicUser => ({
  id: row.id,
  nickname: row.nickname,
  email: row.email,
  preferredLang: row.preferred_lang,
  ageGroup: row.age_group,
  tourDoneAt: row.tour_done_at ? row.tour_done_at.toISOString() : null,
  isAdmin: row.is_admin,
})

export type NewUser = { nickname: string; email: string; passwordHash: string; lang: ContentLang; ageGroup: AgeGroup }

export async function insertUser(user: NewUser): Promise<PublicUser> {
  const { rows } = await pool.query<UserRow>(
    `insert into app_user (nickname, email, password_hash, preferred_lang, age_group, last_sign_in_at)
     values ($1, $2, $3, $4, $5, now())
     returning ${PUBLIC_COLUMNS}`,
    [user.nickname, user.email, user.passwordHash, user.lang, user.ageGroup],
  )
  return toPublicUser(rows[0])
}

export async function findUserForSignIn(email: string): Promise<{ user: PublicUser; passwordHash: string } | null> {
  const { rows } = await pool.query<UserRow & { password_hash: string }>(
    `select ${PUBLIC_COLUMNS}, password_hash from app_user where email = $1`,
    [email],
  )
  return rows[0] ? { user: toPublicUser(rows[0]), passwordHash: rows[0].password_hash } : null
}

export async function touchLastSignIn(id: number): Promise<void> {
  await pool.query('update app_user set last_sign_in_at = now() where id = $1', [id])
}

export const isUniqueViolation = (err: unknown): boolean =>
  typeof err === 'object' && err !== null && (err as { code?: unknown }).code === '23505'

type ProfileRow = UserRow & { created_at: Date }

const PROFILE_COLUMNS = `${PUBLIC_COLUMNS}, created_at`

const toProfile = (row: ProfileRow): Profile => ({ ...toPublicUser(row), createdAt: row.created_at.toISOString() })

export async function findProfile(id: number): Promise<Profile | null> {
  const { rows } = await pool.query<ProfileRow>(`select ${PROFILE_COLUMNS} from app_user where id = $1`, [id])
  return rows[0] ? toProfile(rows[0]) : null
}

export type ProfileChanges = { nickname?: string; lang?: ContentLang; ageGroup?: AgeGroup }

export async function updateProfileFields(id: number, changes: ProfileChanges): Promise<Profile | null> {
  const { rows } = await pool.query<ProfileRow>(
    `update app_user
     set nickname = coalesce($2, nickname),
         preferred_lang = coalesce($3, preferred_lang),
         age_group = coalesce($4, age_group)
     where id = $1
     returning ${PROFILE_COLUMNS}`,
    [id, changes.nickname ?? null, changes.lang ?? null, changes.ageGroup ?? null],
  )
  return rows[0] ? toProfile(rows[0]) : null
}

/** Marks the product tour done; the first time is kept. */
export async function markTourDone(id: number): Promise<Profile | null> {
  const { rows } = await pool.query<ProfileRow>(
    `update app_user set tour_done_at = coalesce(tour_done_at, now()) where id = $1 returning ${PROFILE_COLUMNS}`,
    [id],
  )
  return rows[0] ? toProfile(rows[0]) : null
}

export async function updateEmail(id: number, email: string): Promise<Profile | null> {
  const { rows } = await pool.query<ProfileRow>(
    `update app_user set email = $2 where id = $1 returning ${PROFILE_COLUMNS}`,
    [id, email],
  )
  return rows[0] ? toProfile(rows[0]) : null
}

export async function updatePasswordHash(id: number, passwordHash: string): Promise<Profile | null> {
  const { rows } = await pool.query<ProfileRow>(
    `update app_user set password_hash = $2 where id = $1 returning ${PROFILE_COLUMNS}`,
    [id, passwordHash],
  )
  return rows[0] ? toProfile(rows[0]) : null
}

export async function findPasswordHash(id: number): Promise<string | null> {
  const { rows } = await pool.query<{ password_hash: string }>('select password_hash from app_user where id = $1', [id])
  return rows[0]?.password_hash ?? null
}

export async function deleteUser(id: number): Promise<void> {
  await pool.query('delete from app_user where id = $1', [id])
}
