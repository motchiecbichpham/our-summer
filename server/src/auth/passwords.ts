import { randomBytes, scrypt, timingSafeEqual, type ScryptOptions } from 'node:crypto'

const LOG_N = 15
const R = 8
const P = 1
const KEY_LENGTH = 64
const SALT_BYTES = 16
const MAXMEM = 64 * 1024 * 1024

function scryptAsync(password: string, salt: Buffer, keyLength: number, options: ScryptOptions): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, keyLength, options, (err, key) => (err ? reject(err) : resolve(key)))
  })
}

/** Hashes a password as `scrypt$15$8$1$<salt>$<hash>` (base64url), so parameters can change later. */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(SALT_BYTES)
  const key = await scryptAsync(password, salt, KEY_LENGTH, { N: 2 ** LOG_N, r: R, p: P, maxmem: MAXMEM })
  return ['scrypt', LOG_N, R, P, salt.toString('base64url'), key.toString('base64url')].join('$')
}

/** True when `password` matches `stored`. A malformed `stored` value is never a match. */
export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const parts = stored.split('$')
  if (parts.length !== 6 || parts[0] !== 'scrypt') return false
  const [logN, r, p] = parts.slice(1, 4).map(Number)
  if (![logN, r, p].every((n) => Number.isInteger(n) && n > 0) || logN > 20 || r > 16 || p > 4) return false
  const salt = Buffer.from(parts[4], 'base64url')
  const expected = Buffer.from(parts[5], 'base64url')
  if (salt.length === 0 || expected.length === 0) return false
  const key = await scryptAsync(password, salt, expected.length, { N: 2 ** logN, r, p, maxmem: MAXMEM })
  return timingSafeEqual(key, expected)
}

let dummyHash: Promise<string> | null = null

/**
 * Checks a password against a fixed hash that matches nothing, so a sign-in with an unknown
 * email takes as long as one with a known email.
 */
export async function verifyAgainstDummy(password: string): Promise<void> {
  dummyHash ??= hashPassword(randomBytes(32).toString('base64url'))
  await verifyPassword(password, await dummyHash)
}
