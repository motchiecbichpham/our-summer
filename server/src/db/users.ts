import { pool } from '../db.js'
import { type ContentLang } from '../types/caseStudy.js'
import { type PublicUser } from '../types/user.js'

type UserRow = { id: number; nickname: string; email: string; preferred_lang: ContentLang }

const PUBLIC_COLUMNS = 'id, nickname, email, preferred_lang'

export const toPublicUser = (row: UserRow): PublicUser => ({
  id: row.id,
  nickname: row.nickname,
  email: row.email,
  preferredLang: row.preferred_lang,
})

export type NewUser = { nickname: string; email: string; passwordHash: string; lang: ContentLang }

/** Inserts a user. Throws Postgres error 23505 when the email is taken. */
export async function insertUser(user: NewUser): Promise<PublicUser> {
  const { rows } = await pool.query<UserRow>(
    `insert into app_user (nickname, email, password_hash, preferred_lang, last_sign_in_at)
     values ($1, $2, $3, $4, now())
     returning ${PUBLIC_COLUMNS}`,
    [user.nickname, user.email, user.passwordHash, user.lang],
  )
  return toPublicUser(rows[0])
}

/** The only query that returns `password_hash`. `email` must already be normalised. */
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

/** True for a unique-violation error from Postgres (e.g. an email already registered). */
export const isUniqueViolation = (err: unknown): boolean =>
  typeof err === 'object' && err !== null && (err as { code?: unknown }).code === '23505'
