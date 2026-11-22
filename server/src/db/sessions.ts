import { pool } from '../db.js'
import { type ContentLang } from '../types/caseStudy.js'
import { type PublicUser } from '../types/user.js'
import { toPublicUser } from './users.js'

export async function insertSession(tokenHash: Buffer, userId: number, expiresAt: Date): Promise<void> {
  await pool.query('insert into user_session (token_hash, user_id, expires_at) values ($1, $2, $3)', [
    tokenHash,
    userId,
    expiresAt,
  ])
}

export async function findUserBySessionHash(tokenHash: Buffer): Promise<PublicUser | null> {
  const { rows } = await pool.query<{ id: number; nickname: string; email: string; preferred_lang: ContentLang }>(
    `select u.id, u.nickname, u.email, u.preferred_lang
     from user_session s join app_user u on u.id = s.user_id
     where s.token_hash = $1 and s.expires_at > now()`,
    [tokenHash],
  )
  return rows[0] ? toPublicUser(rows[0]) : null
}

export async function deleteSession(tokenHash: Buffer): Promise<void> {
  await pool.query('delete from user_session where token_hash = $1', [tokenHash])
}

export async function deleteExpiredSessions(): Promise<void> {
  await pool.query('delete from user_session where expires_at < now()')
}

export async function deleteOtherSessions(userId: number, keepTokenHash: Buffer | null): Promise<void> {
  await pool.query('delete from user_session where user_id = $1 and ($2::bytea is null or token_hash <> $2)', [
    userId,
    keepTokenHash,
  ])
}
