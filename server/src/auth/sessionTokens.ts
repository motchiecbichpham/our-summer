import { createHash, randomBytes } from 'node:crypto'
import { type CookieOptions } from 'express'

export const SESSION_COOKIE = 'os_session'
export const SESSION_DAYS = 30
export const SESSION_MS = SESSION_DAYS * 24 * 60 * 60 * 1000

/** A new random session token (32 bytes, base64url). Only the cookie holds it. */
export const newToken = (): string => randomBytes(32).toString('base64url')

/** What the database stores for a token. */
export const hashToken = (token: string): Buffer => createHash('sha256').update(token).digest()

/** Options shared by setting and clearing the cookie (they must match for the browser to clear it). */
export function cookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
  }
}
